import test from 'node:test'
import assert from 'node:assert/strict'
import {
  starts,
  rollAt,
  rollStart,
  rollEnd,
  getFrame,
  chapterStop,
  trackLength,
  PIECES,
} from '../src/scrapTrack.js'

test('Each pause in the notebook gives the same cutouts in either scroll direction', () => {
  const route = []
  for (let chapter = 1; chapter <= 3; chapter++) {
    for (let count = 1; count <= PIECES; count++) {
      const distance = chapterStop(chapter, count)
      assert.deepEqual(getFrame(distance), { chapter, count })
      assert.deepEqual(getFrame(distance, true), { chapter, count: PIECES })
      route.push({ distance, chapter, count })
    }
  }
  for (let i = route.length - 1; i >= 0; i--) {
    const { distance, chapter, count } = route[i]
    assert.ok(i === 0 || distance > route[i - 1].distance)
    assert.deepEqual(getFrame(distance), { chapter, count })
  }
})
test('Cover and writing remain outside the paste sequence, including scroll overshoot', () => {
  for (const d of [-1, 0, chapterStop(0)]) assert.deepEqual(getFrame(d), { chapter: 0, count: 0 })
  for (const d of [chapterStop(4), trackLength, trackLength + 10])
    assert.deepEqual(getFrame(d), { chapter: 4, count: 0 })
})
test('The sheet rolls up continuously and unrolls on the same path', () => {
  assert.equal(rollAt(chapterStop(4)), 0)
  assert.equal(rollAt(trackLength), 1)
  assert.ok(rollEnd < trackLength)
  for (const t of [0, 0.1, 0.5, 0.9, 1, 0.9, 0.5, 0.1, 0]) {
    assert.ok(Math.abs(rollAt(rollStart + t * (rollEnd - rollStart)) - t) < 0.00001)
  }
})

test('Minor reverse travel keeps the spread, deliberate travel goes back', () => {
  for (const n of [1, 2, 3, 4]) {
    assert.equal(getFrame(starts[n] + 0.016, false, n - 1).chapter, n)
    assert.equal(getFrame(starts[n] - 0.04, false, n).chapter, n)
    assert.equal(getFrame(starts[n] - 0.18, false, n).chapter, n - 1)
  }
  assert.ok(rollStart - chapterStop(4) > 0.85)
})
