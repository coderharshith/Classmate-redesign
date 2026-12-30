import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Download, Save, RotateCcw, Upload } from 'lucide-react'
import { item, books } from './catalog'
import { useSite, persist, read } from './context'
import Viewer from './Viewer'
import './studio.css'
const fonts = {
  Handwritten: 'Caveat Variable',
  Classic: 'Playfair Display Variable',
  Modern: 'Inter Tight Variable',
}
const formats = { A5: [148, 210], School: [180, 240], A4: [210, 297] }
const defaults = {
  name: 'Aarav',
  message: 'Notes & ideas',
  style: 'Handwritten',
  colour: '#1d51cd',
  ink: '#ffffff',
  layout: 'Frame',
  size: 'A5',
  ruling: 'Single line',
  photo: null,
  x: 0,
  y: 0,
  zoom: 1,
  angle: 0,
  id: 'lighthouse',
}
const storage = 'classmate.studio.v1'
const palette = ['#1d51cd', '#132338', '#e35e56', '#368469', '#8066c5', '#ffcc44', '#ff96b0']
function getImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
export async function paint(canvas, d) {
  const [photo, logo] = await Promise.all([
    getImage(d.photo || item(d.id).frontCoverImage),
    getImage('/assets/logo.webp'),
    document.fonts.load('700 94px "' + fonts[d.style] + '"'),
    document.fonts.load('500 30px "Inter Variable"'),
  ])
  const [width, height] = formats[d.size],
    W = 900,
    H = Math.round((900 * height) / width)
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = d.colour
  ctx.fillRect(0, 0, W, H)
  const full = d.layout === 'Full bleed',
    band = d.layout === 'Band'
  const [x, y, w, h] = full
    ? [0, 0, W, H]
    : band
      ? [0, H * 0.27, W, H * 0.7]
      : [50, 50, W - 100, H * 0.69]
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  const scale = d.zoom * Math.max(w / photo.width, h / photo.height)
  ctx.translate(x + w / 2 + d.x * w * 0.01, y + h / 2 + d.y * h * 0.01)
  ctx.rotate((d.angle * Math.PI) / 180)
  ctx.drawImage(
    photo,
    (-photo.width * scale) / 2,
    (-photo.height * scale) / 2,
    photo.width * scale,
    photo.height * scale,
  )
  ctx.restore()
  if (full) {
    ctx.fillStyle = d.colour
    ctx.fillRect(48, H * 0.69, W - 96, H * 0.245)
  }
  if (d.photo) ctx.drawImage(logo, W - 275, y + 35, 184, 41)
  ctx.fillStyle = d.ink
  ctx.textAlign = 'center'
  ctx.font = '700 106px "' + fonts[d.style] + '"'
  const baseline = band ? H * 0.135 : full ? H * 0.81 : H * 0.863
  ctx.fillText(d.name, W / 2, baseline, 730)
  ctx.font = '500 36px "Inter Variable"'
  ctx.fillText(d.message, W / 2, baseline + 69, 730)
}
function download(canvas, name) {
  const a = document.createElement('a')
  a.download = name + '.png'
  a.href = canvas.toDataURL('image/png')
  a.click()
}
export default function Studio() {
  const { toast } = useSite()
  const from = new URLSearchParams(location.search).get('cover')
  const [d, set] = useState(() =>
    item(from)?.family ? { ...defaults, id: from } : read(storage, defaults),
  )
  const canvas = useMemo(() => document.createElement('canvas'), []),
    stage = useRef()
  const [version, refresh] = useState(0),
    [hasSaved, saveFlag] = useState(!!read(storage, null))
  const [widthMm, heightMm] = formats[d.size]
  const p = { ...item(d.id), widthMm, heightMm, rulingType: d.ruling, spineColour: d.colour }
  useEffect(() => {
    let disposed = false
    const cache = document.createElement('canvas')
    paint(cache, d)
      .then(() => {
        if (disposed) return
        canvas.width = cache.width
        canvas.height = cache.height
        canvas.getContext('2d').drawImage(cache, 0, 0)
        refresh((v) => v + 1)
      })
      .catch(() => {
        if (!disposed) toast('Unable to load this artwork.')
      })
    return () => {
      disposed = true
    }
  }, [d])
  const change = (key, v) => set((old) => ({ ...old, [key]: v }))
  const input = (key) => ({ value: d[key], onChange: (e) => change(key, e.target.value) })
  const select = (key, label, list) => (
    <label>
      {label}
      <select {...input(key)}>
        {list.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
  async function upload(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    const supported = file.type
      ? ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
      : /\.(png|webp|jpe?g)$/i.test(file.name)
    if (!supported || file.size > 12000000) {
      toast('Choose a JPG, PNG or WebP under 12 MB.')
      return
    }
    const url = URL.createObjectURL(file)
    try {
      const img = await getImage(url)
      const thumb = document.createElement('canvas'),
        ratio = Math.min(1, 1450 / Math.max(img.width, img.height))
      thumb.width = ratio * img.width
      thumb.height = ratio * img.height
      thumb.getContext('2d').drawImage(img, 0, 0, thumb.width, thumb.height)
      set((old) => ({
        ...old,
        photo: thumb.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.9),
        x: 0,
        y: 0,
        zoom: 1,
        angle: 0,
      }))
    } catch {
      toast('This image could not be read.')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  function preview() {
    const source = stage.current.querySelector('canvas')
    if (!source) {
      download(canvas, 'classmate-cover')
      toast('3D unavailable. Saved your flat cover.')
      return
    }
    const out = document.createElement('canvas')
    out.width = source.width
    out.height = source.height
    const ctx = out.getContext('2d')
    ctx.fillStyle = '#edece6'
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(source, 0, 0)
    download(out, 'classmate-preview')
  }
  return (
    <main className="page studio">
      <div className="page-title">
        <span className="eyebrow">Personalisation studio</span>
        <h1>
          Your notebook. <em>Your rules.</em>
        </h1>
        <p>Personalisation preview — independent design concept.</p>
      </div>
      <div className="studio-layout">
        <div ref={stage} className="studio-stage">
          {!!version && <Viewer key={p.family} p={p} studio cover={canvas} revision={version} />}
          <div className="actions">
            <button className="primary" onClick={() => download(canvas, 'classmate-cover')}>
              <Download />
              Cover
            </button>
            <button className="secondary" onClick={preview}>
              <Download />
              3D preview
            </button>
          </div>
        </div>
        <section className="editor">
          <h3>Choose your artwork</h3>
          <div className="swatches">
            {books.map((a) => (
              <button
                key={a.id}
                aria-pressed={a.id === d.id && !d.photo}
                title={a.coverTheme}
                onClick={() => set({ ...d, id: a.id, photo: null, x: 0, y: 0, zoom: 1, angle: 0 })}
              >
                <img src={a.frontCoverImage} alt={a.coverTheme} />
              </button>
            ))}
          </div>
          <label className="secondary upload">
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />
            <Upload />
            Upload a photo
          </label>
          <p>JPG, WebP or PNG up to 12 MB. Images stay in your browser.</p>
          <details open={!!d.photo}>
            <summary>Crop and rotate</summary>
            <div className="form-grid">
              {[
                ['zoom', 'Scale', 0.5, 3, 0.01],
                ['angle', 'Angle', -180, 180, 1],
                ['x', 'Horizontal', -70, 70, 1],
                ['y', 'Vertical', -70, 70, 1],
              ].map(([k, label, min, max, step]) => (
                <label key={k}>
                  {label}
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={d[k]}
                    onChange={(e) => change(k, Number(e.target.value))}
                  />
                </label>
              ))}
            </div>
          </details>
          <div className="form-grid">
            <label>
              Name
              <input placeholder="Your name" maxLength={24} {...input('name')} />
            </label>
            <label>
              Message
              <input maxLength={44} {...input('message')} />
            </label>
            {select('layout', 'Layout', ['Frame', 'Band', 'Full bleed'])}
            {select('style', 'Lettering', Object.keys(fonts))}
            {select('size', 'Size', Object.keys(formats))}
            {select('ruling', 'Ruling', [
              'Single line',
              'Four lines',
              'Square grid',
              'Unruled',
              'Single line / blank',
            ])}
            <label>
              Background
              <input type="color" {...input('colour')} />
            </label>
            <label>
              Text colour
              <input type="color" {...input('ink')} />
            </label>
          </div>
          <div className="swatches">
            {palette.map((c) => (
              <button
                key={c}
                style={{ background: c }}
                className="paint"
                aria-label={'Background ' + c}
                aria-pressed={d.colour === c}
                onClick={() => change('colour', c)}
              />
            ))}
          </div>
          <div className="actions">
            <button
              className="primary dark"
              onClick={() => {
                const ok = persist(storage, d)
                saveFlag(ok)
                toast(ok ? 'Design saved on this device.' : 'Storage full. Download your design.')
              }}
            >
              <Save />
              Save locally
            </button>
            {hasSaved && (
              <button className="secondary" onClick={() => set(read(storage, defaults))}>
                Restore
              </button>
            )}
            <button className="text-link" onClick={() => set(defaults)}>
              <RotateCcw />
              Reset
            </button>
          </div>
          <p>
            {widthMm} × {heightMm} mm · Layouts, reverse and ruling options are simulated. For private
            preview only.
          </p>
        </section>
      </div>
    </main>
  )
}
