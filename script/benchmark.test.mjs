import { test } from 'node:test'
import assert from 'node:assert/strict'
import { record, releaseNotes, savingsTable } from './benchmark.mjs'

const samples = [
  { image: 'flutter-web', kind: 'image', seconds: 40, pullSeconds: 22 },
  { image: 'flutter-web', kind: 'image', seconds: 34, pullSeconds: 20 },
  { image: 'flutter-web', kind: 'image', seconds: 36, pullSeconds: 30 },
  { image: 'flutter-web', kind: 'bare', seconds: 90 },
  { image: 'flutter-web', kind: 'bare', seconds: 80 },
  { image: 'flutter-web', kind: 'bare', seconds: 85 },
  { image: 'flutter-web', kind: 'hosted', seconds: 70 },
  { image: 'flutter-web', kind: 'hosted', seconds: 61 },
  { image: 'flutter-web', kind: 'hosted', seconds: 66 },
]

test('record keeps the median of each kind of run per image', () => {
  const benchmark = record(undefined, samples, { 'flutter-web': 616562688 }, '3.50.2', 'https://run/1')
  assert.deepEqual(benchmark, {
    version: '3.50.2',
    runUrl: 'https://run/1',
    images: {
      'flutter-web': { sizeBytes: 616562688, pullSeconds: 22, buildSeconds: 36, bareSeconds: 85, hostedSeconds: 66 },
    },
  })
})

test('record keeps the previous release to compare against, also when a release is benchmarked again', () => {
  const older = record(undefined, samples, {}, '3.50.1', 'https://run/0')
  const first = record(older, samples, {}, '3.50.2', 'https://run/1')
  const rerun = record(first, samples, {}, '3.50.2', 'https://run/2')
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
