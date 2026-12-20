import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cacheSource, reuseReport } from './layerReuse.mjs'

test('cache source is the highest release at or below the version', () => {
  const tags = ['3.9.0', '3.50.1', '3.50.10', '3.50.2', '3.51.0', 'pr-695', 'branch-main', 'buildcache', 'sha256-abc.sig']
  assert.equal(cacheSource(tags, '3.50.10'), '3.50.10')
  assert.equal(cacheSource(tags, '3.50.9'), '3.50.2')
  assert.equal(cacheSource(tags, '3.10.0'), '3.9.0')
})

test('no cache source below the oldest release', () => {
  assert.equal(cacheSource(['3.50.1', 'pr-1'], '3.49.0'), undefined)
})

const debian = { digest: 'sha256:debian', size: 30_000_000 }
const sdk = { digest: 'sha256:sdk', size: 1_770_000_000 }
const flutter = { digest: 'sha256:flutter', size: 1_200_000_000 }

test('report counts only the layers missing from the cache source', () => {
  const report = reuseReport({ built: [debian, sdk, { digest: 'sha256:new', size: 1_250_000_000 }], source: [debian, sdk, flutter], sourceTag: '3.50.2', isRelease: false })
  assert.deepEqual(report, { summary: 'Re-pulls 1.2 GiB of 2.8 GiB vs 3.50.2' })
})

test('release warns when nothing above the Debian base was reused', () => {
  const built = [debian, { digest: 'sha256:sdk2', size: 1_770_000_000 }]
  assert.deepEqual(reuseReport({ built, source: [debian, sdk], sourceTag: '3.50.2', isRelease: true }), {
    summary: 'Re-pulls 1.6 GiB of 1.7 GiB vs 3.50.2',
    warning: 'Reused no layer above the Debian base from 3.50.2',
  })
  assert.equal(reuseReport({ built, source: [debian, sdk], sourceTag: '3.50.2', isRelease: false }).warning, undefined)
})

test('without a cache source everything is re-pulled', () => {
  assert.deepEqual(reuseReport({ built: [debian, sdk], source: [], sourceTag: undefined, isRelease: true }), {
    summary: 'Re-pulls 1.7 GiB of 1.7 GiB: no Cache source',
    warning: 'Reused no layer above the Debian base: no Cache source',
  })
})
