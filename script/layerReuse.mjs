#!/usr/bin/env node
// Picks a build's Cache source and reports how much of the built image users
// re-pull compared to it. Reads GHCR anonymously.
//
//   node script/layerReuse.mjs source <owner/name> <version>   prints tag=<Cache source tag or empty>
//   node script/layerReuse.mjs report <owner/name> <digest> <Cache source tag or empty> <release|candidate>
import { appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const semver = (tag) => tag.match(/^(\d+)\.(\d+)\.(\d+)$/)?.slice(1).map(Number)

const compare = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

export const cacheSource = (tags, version) => {
  const target = semver(version)
  return tags
    .filter((tag) => semver(tag) && compare(semver(tag), target) <= 0)
    .sort((a, b) => compare(semver(a), semver(b)))
    .at(-1)
}

const sum = (layers) => layers.reduce((total, layer) => total + layer.size, 0)

const gb = (bytes) => `${(bytes / 1e9).toFixed(2)} GB`

export const reuseReport = ({ built, source, sourceTag, isRelease }) => {
  const reused = new Set(source.map((layer) => layer.digest))
  const missing = built.filter((layer) => !reused.has(layer.digest))
  const summary = `Re-pulls ${gb(sum(missing))} of ${gb(sum(built))}`
  const [, ...aboveDebian] = built
  const report = { summary: sourceTag ? `${summary} vs ${sourceTag}` : `${summary}: no Cache source` }
  if (isRelease && !aboveDebian.some((layer) => reused.has(layer.digest))) {
    report.warning = sourceTag ? `Reused no layer above the Debian base from ${sourceTag}` : 'Reused no layer above the Debian base: no Cache source'
  }
  return report
}

const ACCEPT = [
  'application/vnd.oci.image.index.v1+json',
  'application/vnd.docker.distribution.manifest.list.v2+json',
  'application/vnd.oci.image.manifest.v1+json',
  'application/vnd.docker.distribution.manifest.v2+json',
].join(',')

const registry = async (repository) => {
  const { token } = await (await fetch(`https://ghcr.io/token?scope=repository:${repository}:pull`)).json()
  return (path) => fetch(`https://ghcr.io/v2/${repository}/${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: ACCEPT } })
}

const tags = async (get) => {
  const all = []
  for (let path = 'tags/list?n=1000'; path; ) {
    const response = await get(path)
    // GHCR denies anonymous reads of a repository that has no image yet.
    if ([403, 404].includes(response.status)) return all
    if (!response.ok) throw new Error(`GHCR tags: HTTP ${response.status}`)
    all.push(...((await response.json()).tags ?? []))
    path = response.headers.get('link')?.match(/<\/v2\/[^>]+?\/(tags\/list\?[^>]+)>/)?.[1]
  }
  return all
}

const layers = async (get, reference) => {
  const manifest = async (ref) => {
    const response = await get(`manifests/${ref}`)
    if (!response.ok) throw new Error(`GHCR manifest ${ref}: HTTP ${response.status}`)
    return response.json()
  }
  const image = await manifest(reference)
  // An index also lists attestations, as platform unknown/unknown.
  const runnable = image.manifests?.find((entry) => entry.platform?.os !== 'unknown')
  return (runnable ? await manifest(runnable.digest) : image).layers
}

const main = async ([command, repository, ...args]) => {
  const get = await registry(repository)
  if (command === 'source') {
    const [version] = args
    console.log(`tag=${cacheSource(await tags(get), version) ?? ''}`)
  } else if (command === 'report') {
    const [digest, sourceTag, kind] = args
    const report = reuseReport({
      built: await layers(get, digest),
      source: sourceTag ? await layers(get, sourceTag) : [],
      sourceTag,
      isRelease: kind === 'release',
    })
    console.log(`::notice title=Layer reuse::${report.summary}`)
    if (report.warning) console.log(`::warning title=Layer reuse::${report.warning}`)
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${repository}: ${report.summary}\n`)
  } else {
    throw new Error(`Unknown command: ${command}`)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
