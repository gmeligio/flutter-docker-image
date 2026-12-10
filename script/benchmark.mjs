#!/usr/bin/env node
// Turns the benchmark and release jobs' step timings (GitHub jobs API) into
// config/benchmark.json, and renders it for readme.md, the Docker Hub
// descriptions and the release notes.
//
//   node script/benchmark.mjs record <jobs.json> <sizes.json> <version> <run-url>
//   node script/benchmark.mjs notes <release-notes.md >new-release-notes.md
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const median = (values) => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2)
}

const BUILD = 'Build a new app'

const PULL = 'Pull the image'

const KINDS = [
  { kind: 'image', pattern: /^Image (\S+) \(\d+\)$/, from: [PULL], to: BUILD },
  { kind: 'bare', pattern: /^Bare runner (\S+) \(\d+\)$/, from: ['Install the toolchain'], to: BUILD },
  {
    kind: 'hosted',
    pattern: /^GitHub-hosted (\S+) \(\d+\)$/,
    from: ["Select the image's JDK", 'Install the Linux desktop toolchain', 'Install Flutter'],
    to: BUILD,
  },
  // Reinstalling Visual Studio Build Tools per run takes 11-17 min, and every
  // release build of the image already does it cold, then builds an app.
  { kind: 'bare', pattern: /^(Build Windows image)$/, image: 'flutter-windows', from: ['Build image'], to: 'Build image' },
]

const epoch = (iso) => Date.parse(iso) / 1000

const span = (job, from, to) => {
  const ran = job.steps.filter((step) => step.conclusion === 'success')
  const starts = ran.filter((step) => from.includes(step.name)).map((step) => epoch(step.started_at))
  const end = ran.find((step) => step.name === to)
  return starts.length && end ? epoch(end.completed_at) - Math.min(...starts) : null
}

const samplesFrom = (jobs) =>
  jobs
    .filter((job) => job.conclusion === 'success')
    .flatMap((job) => {
      const name = job.name.split(' / ').at(-1)
      for (const kind of KINDS) {
        const match = name.match(kind.pattern)
        if (match) {
          return [{
            image: kind.image ?? match[1],
            kind: kind.kind,
            seconds: span(job, kind.from, kind.to),
            pullSeconds: kind.kind === 'image' ? span(job, [PULL], PULL) : null,
          }]
        }
      }
      return []
    })
    .filter((sample) => sample.seconds != null)

const medianOf = (runs, field) => median(runs.map((run) => run[field]).filter((value) => value != null))

export const record = (previous, jobs, sizes, version, runUrl) => {
  const samples = samplesFrom(jobs)
  const names = [...new Set(samples.map((sample) => sample.image))].sort()
  const images = Object.fromEntries(
    names.map((name) => {
      const runs = (kind) => samples.filter((sample) => sample.image === name && sample.kind === kind)
      return [name, {
        sizeBytes: sizes[name] ?? null,
        pullSeconds: medianOf(runs('image'), 'pullSeconds'),
        buildSeconds: median(runs('image').map((run) => run.seconds - run.pullSeconds)),
        bareSeconds: medianOf(runs('bare'), 'seconds'),
        hostedSeconds: medianOf(runs('hosted'), 'seconds'),
      }]
    }),
  )
  const prior = previous?.version === version ? previous.previous : previous
  return {
    version,
    runUrl,
    images,
    ...(prior && { previous: { version: prior.version, images: prior.images } }),
  }
}

const duration = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  return minutes ? `${minutes}m${seconds % 60}s` : `${seconds}s`
}

const firstBuildSeconds = (image) =>
  image.pullSeconds == null || image.buildSeconds == null ? null : image.pullSeconds + image.buildSeconds

const saving = (image, baselineSeconds) => {
  const withImage = firstBuildSeconds(image)
  if (withImage == null || baselineSeconds == null) return '—'
  const saved = baselineSeconds - withImage
  return saved < 0 ? `${duration(-saved)} slower` : duration(saved)
}

const cell = (value, format = duration) => (value == null ? '—' : format(value))

export const savingsTable = (benchmark, names) =>
  [
    '| Image | With the image | Of which pull | Saved vs bare runner | Saved vs GitHub-hosted runner |',
    '| --- | --- | --- | --- | --- |',
    ...names
      .filter((name) => benchmark.images[name])
      .map((name) => {
        const image = benchmark.images[name]
        return `| ${name} | ${cell(firstBuildSeconds(image))} | ${cell(image.pullSeconds)} | ${saving(image, image.bareSeconds)} | ${saving(image, image.hostedSeconds)} |`
      }),
  ].join('\n')

const MiB = 2 ** 20
const GiB = 2 ** 30

const size = (bytes) => (bytes >= GiB ? `${(bytes / GiB).toFixed(1)} GiB` : `${Math.round(bytes / MiB)} MiB`)

const signed = (delta, format) => (delta === 0 ? '=' : `${delta > 0 ? '+' : '-'}${format(Math.abs(delta))}`)

const delta = (now, then, format) => (now == null || then == null ? '—' : signed(now - then, format))

const change = (image, before) =>
  before
    ? `${delta(image.sizeBytes, before.sizeBytes, size)} · ${delta(firstBuildSeconds(image), firstBuildSeconds(before), duration)}`
    : 'new'

const START = '<!-- benchmark -->'
const END = '<!-- /benchmark -->'
const README_SAVINGS = 'https://github.com/gmeligio/flutter-docker-image#how-much-time-it-saves'

const notesSection = (benchmark) => {
  const { previous } = benchmark
  const header = ['Image', 'Compressed size', 'Time to first build', ...(previous ? [`Change from ${previous.version}`] : [])]
  const rows = Object.entries(benchmark.images).map(([name, image]) => [
    name,
    cell(image.sizeBytes, size),
    cell(firstBuildSeconds(image)),
    ...(previous ? [change(image, previous.images[name])] : []),
  ])
  return [
    START,
    '## Image size and build time',
    '',
    ...[header, header.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`),
    '',
    `Median of 3 runs on GitHub-hosted runners ([run](${benchmark.runUrl})). Time saved compared with installing Flutter yourself: [README](${README_SAVINGS}).`,
    END,
  ].join('\n')
}

export const releaseNotes = (notes, benchmark) => {
  const start = notes.indexOf(START)
  const end = notes.indexOf(END)
  const rest = start === -1 || end === -1 ? notes : notes.slice(0, start) + notes.slice(end + END.length)
  return `${rest.trimEnd()}\n\n${notesSection(benchmark)}\n`
}

const BENCHMARK = resolve(fileURLToPath(import.meta.url), '../../config/benchmark.json')

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

export const readBenchmark = () => (existsSync(BENCHMARK) ? readJson(BENCHMARK) : undefined)

const commands = {
  record: (jobsFile, sizesFile, version, runUrl) => {
    const benchmark = record(readBenchmark(), readJson(jobsFile), readJson(sizesFile), version, runUrl)
    for (const [name, image] of Object.entries(benchmark.images)) {
      for (const [field, value] of Object.entries(image)) {
        if (value == null) console.log(`::warning::No ${field} measured for ${name}.`)
      }
    }
    writeFileSync(BENCHMARK, `${JSON.stringify(benchmark, null, 2)}\n`)
  },
  notes: () => process.stdout.write(releaseNotes(readFileSync(0, 'utf8'), readBenchmark())),
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2)
  if (!commands[command]) {
    console.error('usage: benchmark.mjs record <jobs.json> <sizes.json> <version> <run-url> | notes <release-notes.md')
    process.exit(2)
  }
  commands[command](...args)
}
