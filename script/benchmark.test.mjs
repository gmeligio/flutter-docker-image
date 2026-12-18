import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emptyTable, headline, hostedTable, imageHeadline, imageSummary, record, releaseNotes } from './benchmark.mjs'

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

const emptyJob = (rep, seconds) =>
  job(`Empty runner flutter-web (${rep})`, [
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
  emptyJob(1, 90), emptyJob(2, 80), emptyJob(3, 85),
  hostedJob(1, 70), hostedJob(2, 61), hostedJob(3, 66),
  job('Image flutter-web (4)', [['Pull the image', 0, 1], ['Build a new app', 1, 2]], 'failure'),
]

test('record keeps the median time of each kind of job per image, from setup to the first build', () => {
  const benchmark = record(undefined, jobs, { 'flutter-web': 616562688 }, '3.50.2', 'https://run/1')
  assert.deepEqual(benchmark, {
    version: '3.50.2',
    runUrl: 'https://run/1',
    images: {
      'flutter-web': { sizeBytes: 616562688, pullSeconds: 22, buildSeconds: 36, emptySeconds: 85, hostedSeconds: 66 },
    },
  })
})

test('record takes the empty runner time for flutter-windows from the release build of the image', () => {
  const release = job('Release Windows / Build Windows image', [['Clean runner disk', 0, 300], ['Build image', 300, 2326]])
  const benchmark = record(undefined, [release], {}, '3.50.2', 'https://run/1')
  assert.equal(benchmark.images['flutter-windows'].emptySeconds, 2026)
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
    'flutter-android': { sizeBytes: 3003121664, pullSeconds: 63, buildSeconds: 165, emptySeconds: 450, hostedSeconds: 219 },
    'flutter-linux': { sizeBytes: 847182218, pullSeconds: 26, buildSeconds: 29, emptySeconds: 216, hostedSeconds: 80 },
    'flutter-windows': { sizeBytes: 7114588160, pullSeconds: 679, buildSeconds: 70, emptySeconds: 2026, hostedSeconds: 185 },
  },
}

test('hostedTable compares pulling the image with flutter-action, and shows a time near 1.0× without a multiplier', () => {
  assert.equal(hostedTable(measured, ['flutter-android', 'flutter-linux', 'flutter-windows']), [
    '| Image | `subosito/flutter-action` | Pulling the image |',
    '| --- | --- | --- |',
    '| flutter-android | 3m39s | 3m48s |',
    '| flutter-linux | 1m20s | **55s (1.5× faster)** |',
    '| flutter-windows | 3m5s | 12m29s (4.0× slower) |',
  ].join('\n'))
})

test('emptyTable compares pulling the image and the image already pulled with an empty runner, and bolds the fastest', () => {
  assert.equal(emptyTable(measured, ['flutter-android', 'flutter-windows']), [
    '| Image | Empty runner | Pulling the image | Image already pulled |',
    '| --- | --- | --- | --- |',
    '| flutter-android | 7m30s | 3m48s (2.0× faster) | **2m45s (2.7× faster)** |',
    '| flutter-windows | 33m46s¹ | 12m29s (2.7× faster) | **1m10s (29× faster)** |',
  ].join('\n'))
})

test('headline gives the best hosted multiplier, names the images slower than flutter-action, and splits pulling the image from the image already pulled', () => {
  assert.equal(
    headline(measured, ['flutter-android', 'flutter-linux', 'flutter-windows']),
    'On GitHub-hosted runners, as fast as `subosito/flutter-action` or up to 1.5× faster, with a pinned toolchain (except Windows). On an empty runner, 2.0× to 3.9× faster pulling the image and up to 29× with the image already pulled.',
  )
})

test('headline says as fast when no image beats flutter-action', () => {
  assert.equal(
    headline(measured, ['flutter-android']),
    'On GitHub-hosted runners, as fast as `subosito/flutter-action`, with a pinned toolchain. On an empty runner, 2.0× faster pulling the image and up to 2.7× with the image already pulled.',
  )
})

test('headline still says the images are slower when none matches flutter-action', () => {
  assert.equal(
    headline(measured, ['flutter-windows']),
    'On GitHub-hosted runners, slower than `subosito/flutter-action`. On an empty runner, 2.7× faster pulling the image and up to 29× with the image already pulled.',
  )
})

test('imageHeadline says as fast when the image ties with flutter-action', () => {
  assert.equal(
    imageHeadline(measured, 'flutter-android'),
    'On GitHub-hosted runners, as fast as `subosito/flutter-action`, with a pinned toolchain. On an empty runner, 2.0× faster pulling the image and 2.7× with the image already pulled.',
  )
})

test('imageHeadline leads with flutter-action when the image beats it on GitHub-hosted runners', () => {
  assert.equal(
    imageHeadline(measured, 'flutter-linux'),
    'On GitHub-hosted runners, 1.5× faster than `subosito/flutter-action`, with a pinned toolchain. On an empty runner, 3.9× faster pulling the image and 7.4× with the image already pulled.',
  )
})

test('imageHeadline leads with the empty runner and names the pull when the image is slower than flutter-action', () => {
  assert.equal(
    imageHeadline(measured, 'flutter-windows'),
    'On an empty runner, 2.7× faster pulling the image and 29× with the image already pulled. On GitHub-hosted runners, 4.0× slower than `subosito/flutter-action` because of the 6.6 GiB pull.',
  )
})

test('imageSummary describes one image against each baseline', () => {
  assert.equal(imageSummary(measured, 'flutter-windows'), [
    '* **GitHub-hosted runner**: 12m29s, 4.0× slower than `subosito/flutter-action` (3m5s).',
    '* **Empty runner**: 12m29s pulling the image, 1m10s with the image already pulled, 29× faster than installing the toolchain (33m46s)¹.',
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
  '## Image size and CI build time',
  '',
  '| Image | Compressed size | CI build time | Change from 3.50.1 |',
  '| --- | --- | --- | --- |',
  '| flutter-android | 2.8 GiB | 3m48s | +98 MiB · +16s |',
  '| flutter-linux | 808 MiB | 55s | new |',
  '| flutter-windows | 6.6 GiB | 12m29s | = · = |',
  '',
  'Median of 3 runs on GitHub-hosted runners ([run](https://run/1)). Time saved compared with installing Flutter yourself: [README](https://github.com/gmeligio/flutter-docker-image#ci-build-time).',
  '<!-- /benchmark -->',
].join('\n')

test('releaseNotes appends image size and CI build time with the change from the previous release', () => {
  assert.equal(releaseNotes('## Changes\n\n- upgrade flutter\n', withPrevious), `## Changes\n\n- upgrade flutter\n\n${section}\n`)
})

test('releaseNotes replaces its own section when a release is benchmarked again', () => {
  const once = releaseNotes('## Changes\n', withPrevious)
  assert.equal(releaseNotes(once, withPrevious), once)
})
