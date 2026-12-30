import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('portfolio/campaigns', { recursive: true })
const b = await chromium.launch({ channel: 'chrome' })
for (const [layout, width, height] of [
  ['poster', 1080, 1350],
  ['banner', 1600, 900],
]) {
  const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  for (const name of ['purpose', 'memories', 'find', 'scribbles', 'yours']) {
    await p.goto(
      (process.env.URL || 'http://127.0.0.1:4173') + '/campaigns/' + name + '?layout=' + layout,
    )
    await p.waitForSelector('.campaign')
    await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll('.campaign img')].map((i) => i.decode()))
    })
    await p.screenshot({ path: 'portfolio/campaigns/' + name + '-' + layout + '.png' })
  }
  await p.close()
}
await b.close()
