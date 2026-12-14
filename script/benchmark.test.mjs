import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bareTable, headline, hostedTable, imageSummary, record, releaseNotes } from './benchmark.mjs'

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
    'flutter-android': { sizeBytes: 3003121664, pullSeconds: 63, buildSeconds: 165, bareSeconds: 450, hostedSeconds: 219 },
    'flutter-linux': { sizeBytes: 847182218, pullSeconds: 26, buildSeconds: 29, bareSeconds: 216, hostedSeconds: 80 },
    'flutter-windows': { sizeBytes: 7114588160, pullSeconds: 679, buildSeconds: 70, bareSeconds: 2026, hostedSeconds: 185 },
  },
}

test('hostedTable compares the pulled image with flutter-action, and shows a time near 1.0× without a multiplier', () => {
  assert.equal(hostedTable(measured, ['flutter-android', 'flutter-linux', 'flutter-windows']), [
    '| Image | `subosito/flutter-action` | Image pulled |',
    '| --- | --- | --- |',
    '| flutter-android | 3m39s | 3m48s |',
    '| flutter-linux | 1m20s | **55s (1.5× faster)** |',
    '| flutter-windows | 3m5s | 12m29s (4.0× slower) |',
  ].join('\n'))
})

test('bareTable compares the pulled image and the warm runner with a bare runner, and bolds the fastest', () => {
  assert.equal(bareTable(measured, ['flutter-android', 'flutter-windows']), [
    '| Image | Bare runner | Image pulled | Image on a warm runner |',
    '| --- | --- | --- | --- |',
    '| flutter-android | 7m30s | 3m48s (2.0× faster) | **2m45s (2.7× faster)** |',
    '| flutter-windows | 33m46s¹ | 12m29s (2.7× faster) | **1m10s (29× faster)** |',
  ].join('\n'))
})

test('headline gives the best hosted multiplier and the bare runner range', () => {
  assert.equal(
    headline(measured, ['flutter-android', 'flutter-linux', 'flutter-windows']),
    'On GitHub-hosted runners, up to 1.5× faster than `subosito/flutter-action`, with a pinned toolchain. On a bare runner, 2.0× to 29× faster.',
  )
})

test('headline says about as fast when no image beats flutter-action', () => {
  assert.equal(
    headline(measured, ['flutter-android']),
    'On GitHub-hosted runners, about as fast as `subosito/flutter-action`, with a pinned toolchain. On a bare runner, 2.0× to 2.7× faster.',
  )
})

test('imageSummary describes one image against each baseline', () => {
  assert.equal(imageSummary(measured, 'flutter-windows'), [
    '* **GitHub-hosted runner**: 12m29s, 4.0× slower than `subosito/flutter-action` (3m5s).',
    '* **Bare runner**: 12m29s pulling the image, 1m10s on a warm runner, 29× faster than installing the toolchain (33m46s)¹.',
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
  '| flutter-android | 2.8 GiB | 3m48s | +98 MiB · +16s |',
  '| flutter-linux | 808 MiB | 55s | new |',
  '| flutter-windows | 6.6 GiB | 12m29s | = · = |',
  '',
  'Median of 3 runs on GitHub-hosted runners ([run](https://run/1)). Time saved compared with installing Flutter yourself: [README](https://github.com/gmeligio/flutter-docker-image#time-to-first-build).',
  '<!-- /benchmark -->',
].join('\n')

test('releaseNotes appends image size and time to first build with the change from the previous release', () => {
  assert.equal(releaseNotes('## Changes\n\n- upgrade flutter\n', withPrevious), `## Changes\n\n- upgrade flutter\n\n${section}\n`)
})

test('releaseNotes replaces its own section when a release is benchmarked again', () => {
  const once = releaseNotes('## Changes\n', withPrevious)
  assert.equal(releaseNotes(once, withPrevious), once)
})
