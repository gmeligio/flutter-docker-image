#!/usr/bin/env node
// Turns the benchmark workflow's timed runs into config/benchmark.json, and
// renders it for readme.md, the Docker Hub descriptions and the release notes.
//
//   node script/benchmark.mjs record <samples-dir> <sizes.json> <version> <run-url>
//   node script/benchmark.mjs notes <release-notes.md>
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const median = (values) => {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2)
}

const medianOf = (runs, field) => median(runs.map((run) => run[field]).filter((value) => value != null))

export const record = (previous, samples, sizes, version, runUrl) => {
  const names = [...new Set(samples.map((sample) => sample.image))].sort()
  const images = Object.fromEntries(
    names.map((name) => {
      const runs = (kind) => samples.filter((sample) => sample.image === name && sample.kind === kind)
      return [name, {
        sizeBytes: sizes[name] ?? null,
        pullSeconds: medianOf(runs('image'), 'pullSeconds'),
        buildSeconds: medianOf(runs('image'), 'seconds'),
        bareSeconds: medianOf(runs('bare'), 'seconds'),
        hostedSeconds: medianOf(runs('hosted'), 'seconds'),
      }]
    }),
  )
  const baseline = previous?.version === version ? previous.previous : previous
  return {
    version,
    runUrl,
    images,
    ...(baseline && { previous: { version: baseline.version, images: baseline.images } }),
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

const cell = (seconds) => (seconds == null ? '—' : duration(seconds))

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

const change = (image, before) => {
  if (!before) return 'new'
  const sizeDelta = image.sizeBytes == null || before.sizeBytes == null ? null : image.sizeBytes - before.sizeBytes
  const now = firstBuildSeconds(image)
  const then = firstBuildSeconds(before)
  const timeDelta = now == null || then == null ? null : now - then
  return [sizeDelta == null ? '—' : signed(sizeDelta, size), timeDelta == null ? '—' : signed(timeDelta, duration)].join(' · ')
}

const START = '<!-- benchmark -->'
const END = '<!-- /benchmark -->'
const README_SAVINGS = 'https://github.com/gmeligio/flutter-docker-image#how-much-time-it-saves'

const notesSection = (benchmark) => {
  const { previous } = benchmark
  const header = ['Image', 'Compressed size', 'Time to first build', ...(previous ? [`Change from ${previous.version}`] : [])]
  const rows = Object.entries(benchmark.images).map(([name, image]) => [
    name,
    image.sizeBytes == null ? '—' : size(image.sizeBytes),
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

export const readBenchmark = () => (existsSync(BENCHMARK) ? JSON.parse(readFileSync(BENCHMARK, 'utf8')) : undefined)

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))

const commands = {
  record: (samplesDir, sizesFile, version, runUrl) => {
    const samples = readdirSync(samplesDir)
      .filter((file) => file.endsWith('.json'))
      .map((file) => readJson(join(samplesDir, file)))
    const benchmark = record(readBenchmark(), samples, readJson(sizesFile), version, runUrl)
    writeFileSync(BENCHMARK, `${JSON.stringify(benchmark, null, 2)}\n`)
  },
  notes: (notesFile) => process.stdout.write(releaseNotes(readFileSync(notesFile, 'utf8'), readBenchmark())),
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2)
  if (!commands[command]) {
    console.error('usage: benchmark.mjs record <samples-dir> <sizes.json> <version> <run-url> | notes <release-notes.md>')
    process.exit(2)
  }
  commands[command](...args)
}
