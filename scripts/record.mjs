import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('.work/frames', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log(e.message))
await page.goto((process.env.URL || 'http://127.0.0.1:5173/') + 'reel?capture')
await page.waitForFunction(() => !!window.renderReel)
await page.evaluate(() => document.fonts.ready)
const fps = Number(process.env.FPS || 24)
for (let j = Number(process.env.FIRST || 0); j < Number(process.env.END || 45 * fps); j++) {
  const t = j / fps
  await page.evaluate(async (t) => {
    window.renderReel(t)
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame)
  }, t)
  if (j === 17 * fps || j === 32 * fps) {
    await page.waitForSelector('.scene.ready')
    await page.waitForTimeout(300)
  }
  if (j % fps === 0) {
    await page.evaluate(() => Promise.all([...document.images].map((im) => im.decode().catch(() => {}))))
    console.log('time', t)
  }
  const img = await page.screenshot({ type: 'jpeg', quality: 92 })
  writeFileSync('.work/frames/f' + String(j).padStart(4, '0') + '.jpg', img)
}
await browser.close()
