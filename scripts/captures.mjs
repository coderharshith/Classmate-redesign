import { chromium } from 'playwright'
import sharp from 'sharp'
const b = await chromium.launch({
  channel: process.env.BROWSER || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
for (const [name, width, height, url] of [
  ['desktop', 1440, 900, ''],
  ['phone', 390, 844, ''],
  ['studio', 1240, 1010, 'personalise'],
  ['detail', 1310, 915, 'products/pulse-desert'],
]) {
  const page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: width < 500 ? 2 : 1 })
  await page.goto((process.env.URL || 'http://127.0.0.1:5173/') + url)
  await page.evaluate(() => document.fonts.ready)
  if (!url) {
    await page.waitForTimeout(2100)
    await page.waitForTimeout(800)
  } else {
    await page.waitForSelector('.scene.ready')
    await page.waitForTimeout(850)
  }
  const png = await page.screenshot()
  await sharp(png)
    .webp({ quality: 90 })
    .toFile('public/assets/screen-' + name + '.webp')
  await page.close()
}
await b.close()
