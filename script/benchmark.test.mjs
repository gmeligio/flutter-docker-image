import { test } from 'node:test'
import assert from 'node:assert/strict'
import { record, releaseNotes, savingsTable } from './benchmark.mjs'

const at = (seconds) => new Date(Date.UTC(2026, 11, 10, 12, 0, seconds)).toISOString().replace('.000', '')

const job = (name, steps, conclusion = 'success') => ({
  name,
  conclusion,
  steps: steps.map(([stepName, start, end, stepConclusion = 'success']) => ({
    name: stepName,
    conclusion: stepConclusion,
    started_at: at(start),
    completed_at: at(end),
  })),
})

const imageJob = (rep, pull, build) =>
  job(`Benchmark / Image flutter-web (${rep})`, [
    ['Clean runner disk', 0, 100],
    ['Pull the image', 100, 100 + pull],
    ['Build a new app', 100 + pull, 100 + pull + build],
  ])

const bareJob = (rep, seconds) =>
  job(`Bare runner flutter-web (${rep})`, [
    ['Clean runner disk', 0, 100],
    ['Install the toolchain', 100, 100 + seconds - 30],
    ['Build a new app', 100 + seconds - 30, 100 + seconds],
  ])

const hostedJob = (rep, seconds) =>
  job(`GitHub-hosted flutter-web (${rep})`, [
    ['Harden runner', 0, 5],
    ["Select the image's JDK", 5, 5, 'skipped'],
    ['Install Flutter', 5, 5 + seconds - 30],
    ['Build a new app', 5 + seconds - 30, 5 + seconds],
  ])

const jobs = [
  imageJob(1, 22, 40), imageJob(2, 20, 34), imageJob(3, 30, 36),
  bareJob(1, 90), bareJob(2, 80), bareJob(3, 85),
  hostedJob(1, 70), hostedJob(2, 61), hostedJob(3, 66),
  job('Image flutter-web (4)', [['Pull the image', 0, 1], ['Build a new app', 1, 2]], 'failure'),
]

test('record keeps the median time of each kind of job per image, from setup to the first build', () => {
  const benchmark = record(undefined, jobs, { 'flutter-web': 616562688 }, '3.50.2', 'https://run/1')
  assert.deepEqual(benchmark, {
    version: '3.50.2',
    runUrl: 'https://run/1',
    images: {
      'flutter-web': { sizeBytes: 616562688, pullSeconds: 22, buildSeconds: 36, bareSeconds: 85, hostedSeconds: 66 },
    },
  })
})

test('record takes the bare runner time for flutter-windows from the release build of the image', () => {
  const release = job('Release Windows / Build Windows image', [['Clean runner disk', 0, 300], ['Build image', 300, 2326]])
  const benchmark = record(undefined, [release], {}, '3.50.2', 'https://run/1')
  assert.equal(benchmark.images['flutter-windows'].bareSeconds, 2026)
})

test('record keeps the previous release to compare against, also when a release is benchmarked again', () => {
  const older = record(undefined, jobs, {}, '3.50.1', 'https://run/0')
  const first = record(older, jobs, {}, '3.50.2', 'https://run/1')
  const rerun = record(first, jobs, {}, '3.50.2', 'https://run/2')
  assert.equal(first.previous.version, '3.50.1')
  assert.equal(rerun.previous.version, '3.50.1')
  assert.equal(rerun.previous.previous, undefined)
})

const measured = {
  version: '3.50.2',
  runUrl: 'https://run/1',
  images: {
    'flutter-android': { sizeBytes: 3003121664, pullSeconds: 60, buildSeconds: 144, bareSeconds: 300, hostedSeconds: 192 },
    'flutter-windows': { sizeBytes: 7114588160, pullSeconds: 960, buildSeconds: 63, bareSeconds: 1560, hostedSeconds: null },
  },
}

test('savingsTable shows time saved per runner type, and says slower instead of a negative saving', () => {
  assert.equal(savingsTable(measured, ['flutter-android', 'flutter-windows']), [
    '| Image | With the image | Of which pull | Saved vs bare runner | Saved vs GitHub-hosted runner |',
    '| --- | --- | --- | --- | --- |',
    '| flutter-android | 3m24s | 1m0s | 1m36s | 12s slower |',
    '| flutter-windows | 17m3s | 16m0s | 8m57s | — |',
  ].join('\n'))
})

const withPrevious = {
  ...measured,
  previous: {
    version: '3.50.1',
    images: {
      'flutter-android': { ...measured.images['flutter-android'], sizeBytes: 2900000000, buildSeconds: 149 },
      'flutter-windows': measured.images['flutter-windows'],
    },
  },
}

const section = [
  '<!-- benchmark -->',
  '## Image size and build time',
  '',
  '| Image | Compressed size | Time to first build | Change from 3.50.1 |',
  '| --- | --- | --- | --- |',
  '| flutter-android | 2.8 GiB | 3m24s | +98 MiB · -5s |',
  '| flutter-windows | 6.6 GiB | 17m3s | = · = |',
  '',
  'Median of 3 runs on GitHub-hosted runners ([run](https://run/1)). Time saved compared with installing Flutter yourself: [README](https://github.com/gmeligio/flutter-docker-image#how-much-time-it-saves).',
  '<!-- /benchmark -->',
].join('\n')

test('releaseNotes appends image size and time to first build with the change from the previous release', () => {
  assert.equal(releaseNotes('## Changes\n\n- upgrade flutter\n', withPrevious), `## Changes\n\n- upgrade flutter\n\n${section}\n`)
})

test('releaseNotes replaces its own section when a release is benchmarked again', () => {
  const once = releaseNotes('## Changes\n', withPrevious)
  assert.equal(releaseNotes(once, withPrevious), once)
})
