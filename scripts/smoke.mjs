import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { chapterStop, trackLength } from '../src/scrapTrack.js'
import { mkdirSync } from 'node:fs'
mkdirSync('test-results', { recursive: true })
const url = process.env.URL || 'http://127.0.0.1:4173'
const engine = process.env.BROWSER || 'chrome',
  browser = await ({ webkit, firefox }[engine] || chromium).launch(
    ['firefox', 'webkit'].includes(engine)
      ? {}
      : { channel: engine, args: ['--enable-unsafe-swiftshader'] },
  )
let errors = []
const create = async (width, height, motion = 'no-preference', touch = false) => {
  const pg = await browser.newPage({
    viewport: { width, height },
    reducedMotion: motion,
    hasTouch: touch,
  })
  pg.setDefaultTimeout(18000)
  pg.on('pageerror', (e) => {
    errors.push(e.message)
    console.error('error', e.message)
  })
  pg.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url() + ' ' + res.status())
  })
  return pg
}
const checkWidth = async (p) =>
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
    'Overflow in ' + p.url(),
  )
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let p
try {
  p = await create(1366, 820)
  const go = async (path) => {
    await p.goto(url + path)
    await p.waitForSelector('main')
    await checkWidth(p)
  }
  await go('/')
  const page = p.locator('.journal')
  const chapter = async (n) =>
    p.waitForFunction((k) => document.querySelector('.journal')?.dataset.chapter === String(k), n)
  await chapter(0)
  assert.equal(await p.locator('.journey,.orbiter').count(), 0)
  await p.mouse.wheel(0, 460)
  await chapter(1)
  await p.getByRole('heading', { name: 'School days' }).waitFor()
  const place = async (n) => {
    await p.locator('.journal').evaluate(
      (node, progress) =>
        window.scrollTo({
          top: progress * (node.offsetHeight - node.querySelector('.journal-pin').offsetHeight),
          behavior: 'instant',
        }),
      chapterStop(1, n) / trackLength,
    )
    await p.waitForFunction(
      (count) => document.querySelector('.journal').dataset.pieces === String(count),
      n,
    )
    await p.waitForFunction(
      (count) =>
        Array.from(document.querySelectorAll('.diary-0 [data-piece]')).every(
          (el) => Number(getComputedStyle(el).opacity) === (Number(el.dataset.piece) <= count ? 1 : 0),
        ),
      n,
    )
  }
  await place(4)
  await p.locator('.turn-hint').click()
  await p.waitForFunction(() => document.querySelector('.diary-0 .kite-cut').style.opacity === '1')
  assert.equal(await page.getAttribute('data-pieces'), '5')
  await place(10)
  await place(6)
  await place(12)
  await wait(920)
  assert.ok(
    await p
      .locator('.diary-0 .collage img')
      .evaluateAll((images) => images.every((image) => image.naturalWidth > 0)),
  )
  console.log('Scrapbook scroll, next sticker, reversal and completed collage OK')
  await p.screenshot({ path: 'test-results/' + engine + '-scrapbook.png' })
  await p.getByLabel('Next memory').click()
  await chapter(2)
  await p.waitForFunction(() =>
    document.querySelector('.diary-1 .sheet-1').style.transform.includes('-180deg'),
  )
  await p.screenshot({ path: 'test-results/' + engine + '-memory.png' })
  await p.getByLabel('Next memory').click()
  await chapter(3)
  await page.getByText('Write a memory').click()
  await chapter(4)
  const ready = () =>
    p.waitForFunction(
      () => document.querySelector('.artwork:not([inert]):not(.rolling)')?.style.clipPath === 'none',
    )
  await ready()
  const canvas = p.locator('.ink-surface')
  const bounds = await canvas.boundingBox()
  const draw = async (x, y) => {
    await p.mouse.move(bounds.x + x * bounds.width, bounds.y + y * bounds.height)
    await p.mouse.down()
    await p.mouse.move(bounds.x + (x + 0.09) * bounds.width, bounds.y + (y - 0.035) * bounds.height, {
      steps: 7,
    })
    await p.mouse.up()
  }
  const marks = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem('classmate.memory.v1') || '[]').map((s) => s.ink))
  const visibleInk = () =>
    canvas.evaluate((el) =>
      el
        .getContext('2d')
        .getImageData(0, 0, el.width, el.height)
        .data.some((v) => v > 0),
    )
  await draw(0.22, 0.35)
  await p.getByLabel('Glitter ink').click()
  await draw(0.64, 0.45)
  assert.deepEqual(await marks(), ['Blue', 'Glitter'])
  assert.equal(await visibleInk(), true)
  await p.getByLabel('Black ink').click()
  await draw(0.68, 0.65)
  await p.getByLabel('Undo', { exact: true }).click()
  assert.deepEqual(await marks(), ['Blue', 'Glitter'])
  await p.getByLabel('Clear page').click()
  assert.equal(await visibleInk(), false)
  await p.getByLabel('Undo', { exact: true }).click()
  await p.getByRole('button', { name: 'Stickers', exact: true }).click()
  await p.getByLabel('Add rainbow sticker').click()
  const sticker = p.getByLabel('Move rainbow sticker')
  const rect = await sticker.boundingBox()
  await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await p.mouse.down()
  await p.mouse.move(355, 490, { steps: 9 })
  await p.mouse.up()
  await p.getByLabel('Rotate sticker').click()
  await p.getByLabel('Enlarge sticker').click()
  const piece = await p.evaluate(() => JSON.parse(localStorage.getItem('classmate.stickers.v1'))[0])
  assert.ok(Math.abs(piece.x * 1366 - 355) < 3 && piece.size > 0.25 && piece.angle === 9)
  await p.getByLabel('Finish placing').click()
  await p.screenshot({ path: 'test-results/' + engine + '-drawing.png' })
  await p.getByLabel('Roll up page').click()
  await page.getByText('A page to', { exact: false }).waitFor()
  await wait(900)
  const download = p.waitForEvent('download')
  await p.getByRole('button', { name: 'Download artwork', exact: true }).click()
  await (await download).saveAs('test-results/' + engine + '-journal.png')
  await p.getByRole('button', { name: 'Unroll page' }).click()
  await ready()
  assert.equal(await visibleInk(), true)
  await go('/')
  await chapter(0)
  await p.getByRole('button', { name: 'Write a memory' }).click()
  await ready()
  assert.deepEqual(await marks(), ['Blue', 'Glitter'])
  assert.equal(await visibleInk(), true)
  await p.getByLabel('Move rainbow sticker').waitFor()
  await p.getByLabel('Roll up page').click()
  await p.getByRole('button', { name: 'Find your Classmate' }).click()
  await wait(1100)
  await p.locator('#explore .chooser-list a[href="/practical"]').click()
  await p.waitForURL('**/practical')
  await p.locator('.tiles a[href="/products/science"]').first().click()
  console.log(engine, 'Scrolling, paper turns, ink, glitter, undo, clear, PNG and persistence OK')
  await p.waitForURL('**/products/*')
  await p.waitForSelector('.scene.ready,.fallback small', { timeout: 22000 })
  console.log('3D accelerated', await p.locator('.scene.ready').count())
  const open = p.getByRole('button', { name: 'Open notebook', exact: true })
  if (await open.isVisible()) await open.click()
  await p.getByLabel('Next page').click()
  await wait(850)
  await p.getByLabel('Previous page').click()
  await p.getByRole('button', { name: 'Layers', exact: true }).click()
  await p.getByLabel('Zoom in').click()
  await p.getByLabel('Reset view').click()
  await p.getByText('Save to Collection', { exact: true }).click()
  await p.keyboard.press('ArrowRight')
  await p.waitForURL('**/products/lighthouse')
  await p.getByText('School / Lighthouse').waitFor()
  await p.keyboard.press('Escape')
  await p.waitForURL('**/notebooks')
  await p.waitForSelector('.cat.notebooks')
  await p.keyboard.press('/')
  await p.locator('input[role="combobox"]').fill('lîghthouse')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/products/lighthouse')
  await p
    .getByRole('link', { name: /My Collection/ })
    .first()
    .click()
  await p.waitForSelector('.collection .tile')
  assert.equal(await p.locator('.tile').count(), 1)
  await go('/notebooks')
  await p.getByLabel('List view').click()
  await p.getByLabel('Sort products').selectOption('price')
  await p.locator('.tiles.index article').first().waitFor()
  await p.getByLabel('Gallery view').click()
  await p.getByLabel('Ruling', { exact: true }).selectOption({ label: 'Unruled' })
  assert.equal(await p.locator('.tile').count(), 3)
  console.log('Search, filters, opening, paging, saved items OK')
  await go('/personalise')
  await p.waitForSelector('.scene.ready,.fallback small', { timeout: 18000 })
  await p.getByLabel('Name', { exact: true }).fill('Nisha')
  await p.getByLabel('Message').fill('Try again')
  await p.locator('input[type=file]').setInputFiles('public/assets/learn.webp')
  await p.locator('input[type=range]').first().waitFor()
  await p.getByLabel('Layout').selectOption({ label: 'Band' })
  await p.getByText('Save locally').click()
  await p.reload()
  await p.getByLabel('Name', { exact: true }).waitFor()
  assert.equal(await p.getByLabel('Name', { exact: true }).inputValue(), 'Nisha')
  await p.waitForSelector('.scene.ready,.fallback small', { timeout: 18000 })
  for (const name of ['Cover', '3D preview']) {
    const download = p.waitForEvent('download')
    await p.getByRole('button', { name, exact: true }).click()
    const d = await download
    await d.saveAs('test-results/' + engine + '-' + name + '.png')
  }
  await p.getByText('Reset', { exact: true }).click()
  assert.equal(await p.getByLabel('Name', { exact: true }).inputValue(), 'Aarav')
  console.log('studio OK')
  await go('/')
  await p.locator('#explore').scrollIntoViewIfNeeded()
  const milestone = p.locator('.story-tabs button').last()
  await milestone.scrollIntoViewIfNeeded()
  await wait(750)
  await milestone.click()
  await p.getByText('Twenty-three years.').waitFor()
  await p.close()
  p = await create(390, 844, 'reduce', true)
  await go('/')
  await chapter(0)
  await p.getByRole('button', { name: 'Open notebook', exact: true }).tap()
  await chapter(1)
  assert.equal(await p.locator('.journal').getAttribute('data-pieces'), '12')
  await p.locator('.diary-0 .pocket .food').first().waitFor()
  await p.getByRole('button', { name: 'Write a memory' }).tap()
  await chapter(4)
  await ready()
  await p.getByLabel('Rose ink').tap()
  const r = await p.locator('.ink-surface').boundingBox()
  await p.touchscreen.tap(235, r.y + r.height * 0.4)

  await p.touchscreen.tap(170, r.y + r.height * 0.6)
  assert.deepEqual(await marks(), ['Rose', 'Rose'])
  const pageNumbers = await p.evaluate(() =>
    JSON.parse(localStorage.getItem('classmate.memory.v1')).map((s) => (s.points[0][0] > 1200 ? 2 : 1)),
  )
  assert.deepEqual(pageNumbers, [2, 1])
  await p.getByRole('button', { name: 'Stickers', exact: true }).tap()
  await p.getByLabel('Add tulips sticker').tap()
  await p.getByLabel('Rotate sticker').tap()
  await p.getByLabel('Roll up page').tap()
  await p.getByRole('button', { name: 'Unroll page' }).tap()
  await ready()
  await p.getByLabel('Roll up page').tap()
  await p.getByRole('button', { name: 'Find your Classmate' }).tap()
  await p.locator('#explore .chooser-list a[href="/school"]').tap()
  await p.waitForURL('**/school')
  await go('/')
  await p.getByLabel('Open menu').tap()
  await p.locator('.mobile-nav').getByText('Notebooks').tap()
  await p.waitForURL('**/notebooks')
  await checkWidth(p)
  for (const path of [
    '/school',
    '/pulse',
    '/drawing',
    '/practical',
    '/spiral',
    '/writing',
    '/creativity',
    '/stationery',
    '/contact',
    '/bulk',
    '/our-story',
    '/paper',
    '/case-study',
    '/campaigns',
    '/campaigns/memories',
    '/personalise',
    '/products/biology',
    '/reel',
  ]) {
    await go(path)
    await wait(120)
    await checkWidth(p)
  }
  if (engine === 'chrome') {
    await p.close()
    p = await create(1024, 768)
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (t, ...rest) {
        return t === 'webgl2' ? null : get.call(this, t, ...rest)
      }
    })
    await go('/products/science')
    await p.getByText('Lightweight preview').waitFor()
    await p.getByText('Open notebook', { exact: true }).click()
    await p.getByLabel('Next page').click()
    console.log('WebGL unavailable fallback OK')
  }
  console.log(engine, 'Mobile, routes, reduced motion OK')
  assert.deepEqual(errors, [])
} catch (e) {
  console.error('at', p?.url(), e)
  try {
    await p?.screenshot({ path: 'test-results/' + engine + '-failure.png' })
  } catch {}
  process.exitCode = 1
} finally {
  await browser.close()
}
