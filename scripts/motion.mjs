import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { starts, chapterStop, trackLength, rollEnd } from '../src/scrapTrack.js'
const browser = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.URL || 'http://127.0.0.1:4173'
try {
  for (const [width, height] of [
    [1366, 820],
    [390, 844],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'no-preference',
      hasTouch: width < 500,
    })
    p.setDefaultTimeout(8500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(url)
    await p.waitForSelector('.journal')
    async function jump(d) {
      await p.evaluate((k) => {
        const section = document.querySelector('.journal'),
          pin = section.querySelector('.journal-pin')
        window.scrollTo({ top: k * (section.offsetHeight - pin.offsetHeight), behavior: 'instant' })
      }, d / trackLength)
    }
    const chapter = (n) =>
      p.waitForFunction((c) => Number(document.querySelector('.journal').dataset.chapter) === c, n)
    const open = async (n) => {
      await chapter(n)
      await p.waitForFunction((i) => {
        const d = document.querySelector('.diary-' + i)
        return (
          d.querySelector('.sheet-1').style.transform.includes('-180deg') &&
          !d.querySelector('.rear-board').style.transform.includes('rotateY') &&
          Math.abs(d.getBoundingClientRect().left) < innerWidth &&
          d.style.visibility === 'visible'
        )
      }, n - 1)
    }
    await p.waitForTimeout(1100)
    await jump(chapterStop(1, 12))
    await open(1)
    for (const n of [2, 3]) {
      const boundary = starts[n]
      await jump(boundary + 0.025)
      await chapter(n)
      for (const delta of [-0.025, 0.035, -0.04, 0.01]) {
        await jump(boundary + delta)
        await p.waitForTimeout(60)
        assert.equal(
          await p.locator('.journal').getAttribute('data-chapter'),
          String(n),
          'Small reversals must not switch chapters',
        )
      }
      await jump(boundary - 0.2)
      await open(n - 1)
      await jump(chapterStop(n, 12))
      await open(n)
      console.log(width, 'book', n, 'jitter and reversal OK')
    }
    // Coarse wheels can move multiple viewports in a single input event.
    await p.mouse.move(60, 140)
    await p.mouse.wheel(0, Math.round(5.4 * height))
    await chapter(4)
    await p.mouse.wheel(0, height)
    await p.waitForTimeout(450)
    const paper = p.locator('.artwork')
    assert.equal(Number(await paper.getAttribute('data-roll')), 0)
    assert.ok(
      await p.evaluate(() => document.querySelector('.journal-pin').getBoundingClientRect().top > 0),
    )
    await p.waitForFunction(() => document.querySelector('.artwork').style.clipPath === 'none')
    await p.waitForTimeout(1110)
    await p.mouse.wheel(0, Math.round(4.6 * height))
    await p.locator('.artwork.rolled').waitFor()
    const a = await p.evaluate(() => window.scrollY / innerHeight)
    assert.ok(Math.abs(a - (rollEnd + 0.13)) < 0.09, 'Download pause ' + a)
    await jump(chapterStop(4))
    await p.locator('.artwork:not(.rolling)').waitFor()
    await jump(starts[3] + 0.35)
    await chapter(3)
    await jump(0)
    await chapter(0)
    await p.waitForTimeout(1050)
    assert.ok(await p.locator('.diary-0 .printed-board').isVisible())
    assert.equal(await p.locator('.diary-1:visible,.diary-2:visible').count(), 0)
    const x = await p.locator('.diary-0 .printed-board').boundingBox()
    assert.ok(x.x >= 0 && x.x + x.width <= width)
    assert.deepEqual(errors, [])
    console.log(width, 'fast wheel pause, unroll and return to home OK')
    await p.close()
  }
} finally {
  await browser.close()
}
