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
  { kind: 'empty', pattern: /^Empty runner (\S+) \(\d+\)$/, from: ['Install the toolchain'], to: BUILD },
  {
    kind: 'hosted',
    pattern: /^GitHub-hosted (\S+) \(\d+\)$/,
    from: ["Select the image's JDK", 'Install the Linux desktop toolchain', 'Install Flutter'],
    to: BUILD,
  },
  // Reinstalling Visual Studio Build Tools per run takes 11-17 min, and every
  // release build of the image already does it from scratch, then builds an app.
  { kind: 'empty', pattern: /^(Build Windows image)$/, image: 'flutter-windows', from: ['Build image'], to: 'Build image' },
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
        pulledSeconds: median(runs('image').map((run) => run.seconds - run.pullSeconds)),
        emptySeconds: medianOf(runs('empty'), 'seconds'),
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

const ciBuildSeconds = (image) =>
  image.pullSeconds == null || image.pulledSeconds == null ? null : image.pullSeconds + image.pulledSeconds

const cell = (value, format = duration) => (value == null ? '—' : format(value))

const ratio = (seconds, baselineSeconds) => (seconds == null || baselineSeconds == null ? null : baselineSeconds / seconds)

const times = (value) => `${value < 10 ? value.toFixed(1) : Math.round(value)}×`

// A ratio above 1 means the image is faster than the baseline.
const label = (value) => {
  if (value == null) return null
  const text = value >= 1 ? `${times(value)} faster` : `${times(1 / value)} slower`
  return text.startsWith('1.0×') ? null : text
}

const faster = (value) => label(value)?.endsWith('faster') ?? false

const imageCells = (baselineSeconds, seconds) => {
  const ratios = seconds.map((value) => ratio(value, baselineSeconds))
  const best = Math.max(...ratios.filter(faster))
  return seconds.map((value, i) => {
    if (value == null) return '—'
    const text = label(ratios[i]) ? `${duration(value)} (${label(ratios[i])})` : duration(value)
    return ratios[i] === best ? `**${text}**` : text
  })
}

const table = (header, rows) =>
  [header, header.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')

const present = (benchmark, names) => names.filter((name) => benchmark.images[name])

export const WINDOWS_NOTE = '¹'

const emptyCell = (name, image) => `${cell(image.emptySeconds)}${name === 'flutter-windows' && image.emptySeconds != null ? WINDOWS_NOTE : ''}`

export const hostedTable = (benchmark, names) =>
  table(
    ['Image', '`subosito/flutter-action`', 'Pulling the image'],
    present(benchmark, names).map((name) => {
      const image = benchmark.images[name]
      return [name, cell(image.hostedSeconds), ...imageCells(image.hostedSeconds, [ciBuildSeconds(image)])]
    }),
  )

export const emptyTable = (benchmark, names) =>
  table(
    ['Image', 'Empty runner', 'Pulling the image', 'Image already pulled'],
    present(benchmark, names).map((name) => {
      const image = benchmark.images[name]
      return [name, emptyCell(name, image), ...imageCells(image.emptySeconds, [ciBuildSeconds(image), image.pulledSeconds])]
    }),
  )

const slower = (value) => label(value)?.endsWith('slower') ?? false

const hostedRatio = (image) => ratio(ciBuildSeconds(image), image.hostedSeconds)

const platform = (name) => name.replace(/^flutter-(.)/, (_, letter) => letter.toUpperCase())

const range = (values) => {
  const [low, high] = [Math.min(...values), Math.max(...values)].map(times)
  return low === high ? low : `${low} to ${high}`
}

const known = (values) => values.filter((value) => value != null)

const hostedSentence = (ratios, excepted) => {
  if (ratios.length === 0) return excepted.length ? 'On GitHub-hosted runners, slower than `subosito/flutter-action`.' : null
  const best = Math.max(...ratios)
  const speed = !faster(best)
    ? 'as fast as `subosito/flutter-action`'
    : ratios.every(faster)
      ? `up to ${times(best)} faster than \`subosito/flutter-action\``
      : `as fast as \`subosito/flutter-action\` or up to ${times(best)} faster`
  const except = excepted.length ? ` (except ${excepted.map(platform).join(', ')})` : ''
  return `On GitHub-hosted runners, ${speed}, with a pinned toolchain${except}.`
}

const withPullRatio = (image) => ratio(ciBuildSeconds(image), image.emptySeconds)
const alreadyPulledRatio = (image) => ratio(image.pulledSeconds, image.emptySeconds)
const than = (value) => (label(value) ? `${label(value)} than` : 'as fast as')

export const headline = (benchmark, names) => {
  const images = present(benchmark, names).map((name) => [name, benchmark.images[name]])
  const hosted = images.map(([name, image]) => [name, hostedRatio(image)]).filter(([, r]) => r != null)
  const excepted = hosted.filter(([, r]) => slower(r)).map(([name]) => name)
  const kept = hosted.filter(([, r]) => !slower(r)).map(([, r]) => r)
  const withPull = known(images.map(([, image]) => withPullRatio(image)))
  const alreadyPulled = known(images.map(([, image]) => alreadyPulledRatio(image)))
  return [
    hostedSentence(kept, excepted),
    withPull.length > 0 && alreadyPulled.length > 0 &&
      `On an empty runner, ${range(withPull)} faster pulling the image and up to ${times(Math.max(...alreadyPulled))} with the image already pulled.`,
  ].filter(Boolean).join(' ')
}

export const imageHeadline = (benchmark, name) => {
  const image = benchmark.images[name]
  const [withPull, alreadyPulled, r] = [withPullRatio(image), alreadyPulledRatio(image), hostedRatio(image)]
  const empty = withPull != null && alreadyPulled != null &&
    `On an empty runner, ${times(withPull)} faster pulling the image and ${times(alreadyPulled)} with the image already pulled.`
  const tail = !slower(r) ? ', with a pinned toolchain' : image.sizeBytes == null ? '' : ` because of the ${size(image.sizeBytes)} pull`
  const hosted = r != null && `On GitHub-hosted runners, ${than(r)} \`subosito/flutter-action\`${tail}.`
  return (slower(r) ? [empty, hosted] : [hosted, empty]).filter(Boolean).join(' ') || null
}

const against = (seconds, baselineSeconds, baseline) => {
  return `${than(ratio(seconds, baselineSeconds))} ${baseline} (${duration(baselineSeconds)})`
}

export const imageSummary = (benchmark, name) => {
  const image = benchmark.images[name]
  const ciBuild = ciBuildSeconds(image)
  if (ciBuild == null) return null
  return [
    image.hostedSeconds != null &&
      `* **GitHub-hosted runner**: ${duration(ciBuild)}, ${against(ciBuild, image.hostedSeconds, '`subosito/flutter-action`')}.`,
    image.emptySeconds != null &&
      `* **Empty runner**: ${duration(ciBuild)} pulling the image, ${duration(image.pulledSeconds)} with the image already pulled, ${against(image.pulledSeconds, image.emptySeconds, `installing the toolchain`)}${name === 'flutter-windows' ? WINDOWS_NOTE : ''}.`,
  ].filter(Boolean).join('\n')
}

const MiB = 2 ** 20
const GiB = 2 ** 30

export const size = (bytes) => (bytes >= GiB ? `${(bytes / GiB).toFixed(1)} GiB` : `${Math.round(bytes / MiB)} MiB`)

const signed = (delta, format) => (delta === 0 ? '=' : `${delta > 0 ? '+' : '-'}${format(Math.abs(delta))}`)

const delta = (now, then, format) => (now == null || then == null ? '—' : signed(now - then, format))

const change = (image, before) =>
  before
    ? `${delta(image.sizeBytes, before.sizeBytes, size)} · ${delta(ciBuildSeconds(image), ciBuildSeconds(before), duration)}`
    : 'new'

const START = '<!-- benchmark -->'
const END = '<!-- /benchmark -->'
const README_CI_BUILD_TIME = 'https://github.com/gmeligio/flutter-docker-image#ci-build-time'

const notesSection = (benchmark) => {
  const { previous } = benchmark
  const header = ['Image', 'Compressed size', 'CI build time', ...(previous ? [`Change from ${previous.version}`] : [])]
  const rows = Object.entries(benchmark.images).map(([name, image]) => [
    name,
    cell(image.sizeBytes, size),
    cell(ciBuildSeconds(image)),
    ...(previous ? [change(image, previous.images[name])] : []),
  ])
  return [
    START,
    '## Image size and CI build time',
    '',
    ...[header, header.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`),
    '',
    `Median of 3 runs on GitHub-hosted runners ([run](${benchmark.runUrl})). Compared with installing Flutter yourself: [README](${README_CI_BUILD_TIME}).`,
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
