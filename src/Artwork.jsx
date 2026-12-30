import React, { useRef, useImperativeHandle, useState, useLayoutEffect } from 'react'
import gsap from 'gsap'
import {
  ArrowDown,
  ArrowLeft,
  Download,
  Undo2,
  Eraser,
  Trash2,
  Sparkles,
  Sticker,
  RotateCw,
  Minus,
  Plus,
  X,
  ChevronUp,
} from 'lucide-react'
import { useSite, read, persist } from './context'
import { KEY, W, H, inks, penCursor, segment, flatten, rollSheet } from './Ink'
import './artwork.css'

const decals =
  'rainbow flower scissors tulips lays chips heart brushes palette thread bouquet magic brush glue tape stitch tiny vine planter button heartset newspaper chip snip mini'.split(
    ' ',
  )
const decalURL = (name) => '/assets/scraps/' + name + '.webp'
const STICKERS = 'classmate.stickers.v1'
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function Tool({ name, children, ...rest }) {
  return (
    <button type="button" aria-label={name} title={name} {...rest}>
      {children}
    </button>
  )
}
function redraw(surface, marks) {
  const ctx = surface.getContext('2d')
  ctx.setTransform(surface.width / W, 0, 0, surface.height / H, 0, 0)
  ctx.clearRect(0, 0, W, H)
  for (const s of marks) s.points.forEach((_, i) => segment(ctx, s, i))
}
function spread(t) {
  if (t === 1) return 'none'
  const edge = []
  for (let i = 0; i <= 36; i++) {
    const u = i / 36,
      v = 1.18 - t * 1.42 + 0.145 * Math.sin(6 * u - 4 * t) + 0.054 * Math.sin(13 * u + 7 * t)
    edge.push(u * 100 + '% ' + v * 100 + '%')
  }
  return 'polygon(' + edge.join(',') + ',100% 100%,0 100%)'
}
export default function Artwork({ ref, active, onBack, onRoll, explore }) {
  const { reduce } = useSite()
  const root = useRef(null),
    page = useRef(null),
    canvas = useRef(null),
    rollCanvas = useRef(null)
  const snapshot = useRef(null),
    history = useRef([]),
    drawing = useRef(null),
    drag = useRef(null)
  const [doc, setDoc] = useState(() => ({ marks: read(KEY, []), pieces: read(STICKERS, []) }))
  const { marks, pieces } = doc
  const [ink, setInk] = useState('Blue'),
    [selected, select] = useState(null),
    [tray, setTray] = useState(false)
  const [progress, setProgress] = useState(0),
    [status, setStatus] = useState(''),
    [started, start] = useState(false)
  const marksRef = useRef(marks)
  // Repaint only after history edits or a resize. Live strokes are already on the canvas.
  const painted = useRef(null)
  useLayoutEffect(() => {
    marksRef.current = marks
    if (active && painted.current !== marks) redraw(canvas.current, marks)
    painted.current = marks
  }, [active, marks])
  const rolling = progress > 0,
    finished = progress >= 0.99
  const current = pieces.find((p) => p.id === selected)
  const dirty = !!(marks.length || pieces.length)
  const reveal = useRef({ v: 0 }),
    roller = useRef({ v: 0, goal: 0 }),
    rollTween = useRef(null)
  // Paint intermediate frames directly. React only handles the flat, curling
  // and fully rolled states, keeping the sticker DOM stable during a flick.
  function rollFrame() {
    const t = roller.current.v
    root.current.dataset.roll = t
    const mode = t === 0 ? 0 : t >= 0.99 ? 1 : 0.5
    if (mode !== roller.current.mode) {
      roller.current.mode = mode
      setProgress(mode)
    }
    if (active && t > 0) paintRoll(t)
  }
  useImperativeHandle(
    ref,
    () => ({
      roll(t) {
        const state = roller.current
        const goal = reduce ? Number(t >= 0.5) : t
        if (goal === state.goal) return
        state.goal = goal
        rollTween.current?.kill()
        if (reduce || !active) {
          state.v = goal
          rollFrame()
          return
        }
        rollTween.current = gsap.to(state, {
          v: goal,
          duration: 0.16 + 0.34 * Math.abs(goal - state.v),
          ease: 'power1.out',
          onUpdate: rollFrame,
        })
      },
    }),
    [reduce, active],
  )
  useLayoutEffect(() => () => rollTween.current?.kill(), [])
  useLayoutEffect(() => {
    const el = root.current,
      state = reveal.current
    const draw = () => {
      el.style.visibility = state.v > 0 ? 'visible' : 'hidden'
      el.style.clipPath = spread(state.v)
    }
    if (reduce || (!active && state.v === 0)) {
      state.v = Number(active)
      draw()
      return
    }
    const tween = gsap.to(state, {
      v: Number(active),
      duration: active ? 0.84 : 0.36,
      delay: active && state.v === 0 ? 0.38 : 0,
      ease: 'power2.inOut',
      onUpdate: draw,
    })
    return () => tween.kill()
  }, [active, reduce])
  useLayoutEffect(() => {
    if (!active) return
    const el = page.current,
      surface = canvas.current
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight
      if (!w || !h) return
      const factor = clamp(Math.max(w, h) * devicePixelRatio, 2400, 3200) / Math.max(w, h)
      el.style.setProperty('--rule', clamp(h / 19, 28, 56) + 'px')
      if (
        surface.width === Math.round(w * factor) &&
        surface.height === Math.round(h * factor) &&
        rollCanvas.current.width === Math.round(w * Math.min(devicePixelRatio, 1.5))
      )
        return
      surface.width = Math.round(w * factor)
      surface.height = Math.round(h * factor)
      const roll = rollCanvas.current
      roll.width = Math.round(w * Math.min(devicePixelRatio, 1.5))
      roll.height = Math.round(h * Math.min(devicePixelRatio, 1.5))
      redraw(surface, marksRef.current)
      snapshot.current = null
      if (root.current.dataset.roll > 0) paintRoll(Number(root.current.dataset.roll))
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [active])
  function paintRoll(t) {
    snapshot.current ??= flatten(page.current, canvas.current)
    rollSheet(rollCanvas.current, snapshot.current, t)
  }
  useLayoutEffect(() => {
    if (!active || !rolling) {
      snapshot.current = null
      return
    }
    setTray(false)
    select(null)
    paintRoll(roller.current.v)
  }, [active, rolling, pieces])
  function commit(next, previous = doc) {
    if (previous) {
      history.current.push(previous)
      if (history.current.length > 48) history.current.shift()
    }
    setDoc(next)
    snapshot.current = null
    setStatus(
      persist(KEY, next.marks) && persist(STICKERS, next.pieces)
        ? 'Saved on this device'
        : 'Storage full. Download to keep your page.',
    )
  }
  function undo() {
    if (history.current.length) commit(history.current.pop(), null)
    select(null)
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return
    if (tray) {
      setTray(false)
      return
    }
    select(null)
    start(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = { ink, points: [] }
    draw(e)
  }
  function draw(e) {
    const stroke = drawing.current
    if (!stroke || !e.isPrimary) return
    const r = canvas.current.getBoundingClientRect()
    const samples = e.nativeEvent.getCoalescedEvents?.()
    const ctx = canvas.current.getContext('2d')
    for (const s of samples?.length ? samples : [e]) {
      stroke.points.push([
        ((s.clientX - r.left) * W) / r.width,
        ((s.clientY - r.top) * H) / r.height,
        s.pressure || 0.5,
      ])
      segment(ctx, stroke, stroke.points.length - 1)
    }
  }
  function finish(e) {
    if (!drawing.current || !e.isPrimary) return
    painted.current = [...marks, drawing.current]
    commit({ ...doc, marks: painted.current })
    drawing.current = null
    start(false)
  }
  function drop(e) {
    const name = e.dataTransfer.getData('application/x-classmate')
    if (!decals.includes(name)) return
    e.preventDefault()
    const r = page.current.getBoundingClientRect()
    add(
      name,
      clamp((e.clientX - r.left) / r.width, 0.015, 0.985),
      clamp((e.clientY - r.top) / r.height, 0.015, 0.985),
    )
  }
  function add(name, x, y) {
    const piece = {
      id: Date.now(),
      name,
      x: x ?? 0.44 + (pieces.length % 4) * 0.042,
      y: y ?? 0.46 + (pieces.length % 3) * 0.04,
      size: 0.25,
      angle: pieces.length % 2 ? 6 : -6,
    }
    commit({ ...doc, pieces: [...pieces, piece] })
    select(piece.id)
    setTray(false)
  }
  function change(piece, patch) {
    const rest = pieces.filter((p) => p.id !== piece.id)
    commit({ ...doc, pieces: patch ? [...rest, { ...piece, ...patch }] : rest })
    if (!patch) select(null)
  }
  function beginMove(e, p) {
    if (!e.isPrimary || e.button !== 0) return
    select(p.id)
    setTray(false)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, p, doc }
  }
  function move(e) {
    const d = drag.current
    if (!d || !e.isPrimary) return
    const x = clamp(d.p.x + (e.clientX - d.x) / page.current.clientWidth, 0.015, 0.985)
    const y = clamp(d.p.y + (e.clientY - d.y) / page.current.clientHeight, 0.015, 0.985)
    const moved = { ...d.p, x, y }
    setDoc({ ...doc, pieces: [...pieces.filter((p) => p.id !== d.p.id), moved] })
  }
  function placed(e) {
    if (!drag.current || !e.isPrimary) return
    if (doc !== drag.current.doc) commit(doc, drag.current.doc)
    drag.current = null
  }
  function keyMove(e, p) {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (e.key === 'Delete' || e.key === 'Backspace') change(p, null)
    if (!dir) return
    e.preventDefault()
    change(p, {
      x: clamp(p.x + 0.015 * dir[0], 0.015, 0.985),
      y: clamp(p.y + 0.015 * dir[1], 0.015, 0.985),
    })
  }
  async function download() {
    try {
      await Promise.all([...page.current.querySelectorAll('img')].map((i) => i.decode()))
      const out = flatten(page.current, canvas.current)
      out.toBlob((blob) => {
        if (!blob) {
          setStatus('Download failed. Try again.')
          return
        }
        const a = document.createElement('a')
        a.download = 'My-Classmate-artwork.png'
        a.href = URL.createObjectURL(blob)
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      })
    } catch {
      setStatus('A sticker could not be loaded. Try again.')
    }
  }
  return (
    <section
      className={'artwork' + (rolling ? ' rolling' : '') + (finished ? ' rolled' : '')}
      ref={root}
      data-roll="0"
      inert={!active}
      aria-label="Your artwork"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          select(null)
          setTray(false)
        }
      }}
    >
      <div
        className="art-page"
        ref={page}
        inert={rolling}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('application/x-classmate')) e.preventDefault()
        }}
        onDrop={drop}
      >
        <canvas
          className="ink-surface"
          aria-label="Write or draw on your page"
          style={{ cursor: ink === 'Eraser' ? 'cell' : penCursor(inks[ink]) }}
          ref={canvas}
          onPointerDown={down}
          onPointerMove={draw}
          onPointerUp={finish}
          onLostPointerCapture={finish}
          onPointerCancel={finish}
        />
        {pieces.map((p) => (
          <button
            key={p.id}
            className="art-sticker"
            aria-label={'Move ' + p.name + ' sticker'}
            aria-pressed={selected === p.id}
            onFocus={() => select(p.id)}
            style={{
              left: p.x * 100 + '%',
              top: p.y * 100 + '%',
              width: p.size * 100 + 'cqmin',
              transform: 'translate(-50%,-50%) rotate(' + p.angle + 'deg)',
            }}
            onPointerDown={(e) => beginMove(e, p)}
            onPointerMove={move}
            onPointerUp={placed}
            onLostPointerCapture={placed}
            onPointerCancel={placed}
            onKeyDown={(e) => keyMove(e, p)}
          >
            <img
              draggable="false"
              src={decalURL(p.name)}
              data-art={p.angle}
              alt=""
              onLoad={() => {
                snapshot.current = null
                if (rolling) paintRoll(roller.current.v)
              }}
            />
          </button>
        ))}
      </div>
      <div className="art-tools" inert={rolling}>
        <div className="art-top">
          <Tool name="Previous memory" onClick={onBack}>
            <ArrowLeft />
          </Tool>
          <span>Your page</span>
          <small role="status">{status}</small>
          <Tool name="Undo" disabled={!history.current.length} onClick={undo}>
            <Undo2 />
          </Tool>
          <Tool
            name="Clear page"
            disabled={!dirty}
            onClick={() => {
              commit({ marks: [], pieces: [] })
              select(null)
            }}
          >
            <Trash2 />
          </Tool>
        </div>
        {!dirty && !tray && !started && (
          <div className="art-hint">
            What do you want
            <br /> to remember?<small>Write, draw or add a sticker.</small>
          </div>
        )}
        <div className="pens" aria-label="Choose your ink">
          {[...Object.keys(inks), 'Eraser'].map((n) => (
            <Tool
              key={n}
              name={n === 'Eraser' ? n : n + ' ink'}
              aria-pressed={ink === n}
              style={{ '--pigment': inks[n] || '#fff' }}
              onClick={() => {
                setInk(n)
                select(null)
                setTray(false)
              }}
            >
              <i>{n === 'Eraser' ? <Eraser /> : n === 'Glitter' ? <Sparkles /> : null}</i>
            </Tool>
          ))}
        </div>
        {current && (
          <div
            className="piece-tools"
            style={{
              left: 'clamp(116px,' + current.x * 100 + '%,100% - 116px)',
              top:
                'clamp(83px,calc(' +
                current.y * 100 +
                '% + ' +
                (current.y > 0.53 ? -1 : 1) * (current.size * 50 + 6) +
                'cqmin),100% - 92px)',
            }}
          >
            <Tool
              name="Shrink sticker"
              onClick={() => change(current, { size: Math.max(0.08, current.size - 0.04) })}
            >
              <Minus />
            </Tool>
            <Tool
              name="Enlarge sticker"
              onClick={() => change(current, { size: Math.min(0.65, current.size + 0.04) })}
            >
              <Plus />
            </Tool>
            <Tool name="Rotate sticker" onClick={() => change(current, { angle: current.angle + 15 })}>
              <RotateCw />
            </Tool>
            <Tool name="Remove sticker" onClick={() => change(current, null)}>
              <Trash2 />
            </Tool>
            <Tool name="Finish placing" onClick={() => select(null)}>
              <X />
            </Tool>
          </div>
        )}
        {tray && (
          <div className="art-tray">
            <strong>Pick a sticker</strong>
            <small>Drag it anywhere on the page.</small>
            <div>
              {decals.map((name) => (
                <Tool key={name} name={'Add ' + name + ' sticker'} onClick={() => add(name)}>
                  <img
                    alt=""
                    src={decalURL(name)}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-classmate', name)
                      e.dataTransfer.effectAllowed = 'copy'
                    }}
                  />
                </Tool>
              ))}
            </div>
          </div>
        )}
        <div className="art-bottom">
          <Tool
            name="Stickers"
            aria-expanded={tray}
            onClick={() => {
              setTray(!tray)
              select(null)
            }}
          >
            {tray ? <X /> : <Sticker />}Stickers
          </Tool>
          <Tool name="Roll up page" onClick={() => onRoll(true)}>
            Roll up <ArrowDown />
          </Tool>
          <Tool name="Download artwork" onClick={download}>
            <Download />
            <span>Download</span>
          </Tool>
        </div>
      </div>
      <canvas className="art-roll" ref={rollCanvas} aria-hidden="true" />
      {finished && (
        <div className="art-result">
          <h2>
            A page to <em>keep.</em>
          </h2>
          <div>
            <Tool name="Download artwork" onClick={download}>
              <Download /> Download artwork
            </Tool>
            <Tool name="Unroll page" onClick={() => onRoll(false)}>
              <ChevronUp /> Unroll
            </Tool>
          </div>
          {status.includes('failed') || status.includes('could not') ? (
            <small role="alert">{status}</small>
          ) : null}
          <button onClick={explore}>
            Find your Classmate <ArrowDown />
          </button>
        </div>
      )}
    </section>
  )
}
