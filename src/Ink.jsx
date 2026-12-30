const KEY = 'classmate.memory.v1'
const W = 2400,
  H = 1700
const inks = {
  Blue: '#174ac0',
  Black: '#151d2a',
  Rose: '#bb2644',
  Green: '#08745b',
  Violet: '#743cb7',
  Glitter: '#c38717',
}

function penCursor(color) {
  const shape =
    '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 34 34"><path d="M2 32l4-11L25 2Q27 0 29 2l3 3q2 2 0 4L13 28Z" fill="' +
    color +
    '" stroke="white" stroke-width="1.7"/><path d="M3 31l4-10 6 6z" fill="#ebd2ac" stroke="#222a" stroke-width=".6"/><path d="M2 32l2-5 3 3Z" fill="' +
    color +
    '"/><path d="M8 20L25 3M12 24L30 6" stroke="#fff9"/><path d="M21 6l7 7" stroke="#e4c274" stroke-width="2"/></svg>'
  return 'url("data:image/svg+xml,' + encodeURIComponent(shape) + '") 2 32, crosshair'
}

// Points live in the coordinate system of the page, independent of display density.
function segment(ctx, { ink, points }, i) {
  const [x, y, p] = points[i]
  const [ax, ay] = points[i - 1] || points[i]
  const sparkle = ink === 'Glitter',
    erase = ink === 'Eraser'
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over'
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.strokeStyle = inks[ink] || '#000'
  ctx.lineWidth = erase ? 60 : (sparkle ? 12 : 5.5) * (0.6 + p * 0.8)
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.lineTo(x === ax && y === ay ? x + 0.2 : x, y)
  ctx.stroke()
  if (!sparkle) return
  // Deterministic metallic flecks stay in the same places on undo, refresh and export.
  for (let k = 0, n = Math.max(1, Math.ceil(Math.hypot(x - ax, y - ay) / 3)); k < n; k++) {
    const t = k / n,
      sx = x + (ax - x) * t,
      sy = y + (ay - y) * t
    const r = Math.sin(sx * 8.23 + sy * 32.7) * 9135.36,
      seed = r - Math.floor(r)
    ctx.fillStyle = seed > 0.85 ? '#fff' : seed > 0.32 ? '#ffe783' : '#925004'
    ctx.beginPath()
    ctx.arc(sx + Math.sin(r) * 4, sy + Math.cos(r) * 4, 1 + 2 * seed, 0, Math.PI * 2)
    ctx.fill()
    if (seed > 0.972) {
      ctx.fillStyle = '#fffce6'
      ctx.beginPath()
      for (let a = 0; a < 8; a++) {
        const d = a % 2 ? 2 : 11
        ctx.lineTo(sx + Math.cos((a * Math.PI) / 4) * d, sy + Math.sin((a * Math.PI) / 4) * d)
      }
      ctx.fill()
    }
  }
}

export { KEY, W, H, inks, penCursor, segment }

// Flatten exactly the layers visible on the desk, omitting all editing controls.
export function flatten(page, ink) {
  const result = document.createElement('canvas')
  const w = (result.width = ink.width),
    h = (result.height = ink.height)
  const ctx = result.getContext('2d')
  const unit = w / page.clientWidth,
    gap = (parseFloat(getComputedStyle(page).getPropertyValue('--rule')) || 40) * unit
  ctx.fillStyle = '#fffef9'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#d1dfea'
  for (let y = 0; y < h; y += gap) ctx.fillRect(0, y, w, unit)
  ctx.fillStyle = '#ebbbbb'
  ctx.fillRect(w * 0.08, 0, unit, h)
  ctx.drawImage(ink, 0, 0)
  for (const img of page.querySelectorAll('img[data-art]')) {
    if (!img.naturalWidth) continue
    const box = img.parentElement
    const scale = (unit * box.offsetWidth) / Math.max(img.naturalWidth, img.naturalHeight)
    const iw = img.naturalWidth * scale,
      ih = img.naturalHeight * scale
    ctx.save()
    ctx.translate(box.offsetLeft * unit, box.offsetTop * unit)
    ctx.rotate((Number(img.dataset.art) * Math.PI) / 180)
    ctx.shadowBlur = 3 * unit
    ctx.shadowOffsetY = unit * 2
    ctx.shadowColor = '#29160035'
    ctx.filter = 'brightness(1.25) saturate(1.43) contrast(1.12)'
    ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih)
    ctx.restore()
  }
  return result
}

// Feed the leading edge over a cylinder. The changing arc length near the
// silhouette compresses the printed lines, like looking across real paper.
export function rollSheet(canvas, page, t) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const width = w * (1 - 0.43 * t),
    height = h * (1 - 0.56 * t),
    x = (w - width) / 2,
    y = height * t
  const r = Math.min(h * 0.078, width * 0.102) * Math.sqrt(t)
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(w / 2, y - r)
  ctx.rotate(-0.048 * t)
  ctx.translate(-w / 2, r)
  const sw = page.width,
    sh = page.height
  if (t < 1) {
    ctx.shadowColor = '#37230638'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 8
    ctx.drawImage(page, 0, t * sh, sw, sh * (1 - t), x, 0, width, height * (1 - t))
  }
  ctx.shadowBlur = r * 0.57
  ctx.shadowOffsetY = r * 0.31
  ctx.shadowColor = '#261c0f65'
  ctx.fillStyle = '#fcf8ed'
  ctx.fillRect(x, -r * 2, width, r * 2)
  ctx.shadowColor = 'transparent'
  ctx.globalAlpha = 0.25
  for (let j = 0; j < 2 * r; j += 2) {
    const angle = Math.acos(Math.min(1, j / r - 1))
    const src = Math.max(0, t * sh - (angle * r * sh) / h)
    ctx.drawImage(page, 0, src, sw, Math.max(1, (3 * sh) / h), x, j - 2 * r, width, 2.4)
  }
  ctx.globalAlpha = 1
  const shade = ctx.createLinearGradient(0, -r * 2, 0, 0)
  ;['#6a594d66', '#c1b9a448', '#ffffffcc', '#fffefaaa', '#e0d9c753', '#a2968077', '#554739a6'].forEach(
    (c, i) => shade.addColorStop([0, 0.08, 0.26, 0.44, 0.7, 0.91, 1][i], c),
  )
  ctx.fillStyle = shade
  ctx.fillRect(x, -r * 2, width, r * 2)
  for (let i = 10; i > 0; i--) {
    ctx.beginPath()
    ctx.ellipse(x + width, -r, r * 0.022 * i, r * i * 0.1, 0, 0, Math.PI * 2)
    ctx.fillStyle = i < 5 ? '#4e4034' : i % 2 ? '#bbb29f' : '#fffdf6'
    ctx.fill()
  }
  ctx.restore()
}
