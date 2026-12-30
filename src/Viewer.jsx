import React, { Suspense, lazy, useRef, useState, useEffect, Component } from 'react'
import {
  ScanSearch,
  BookOpen,
  Book as Closed,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  VolumeX,
  Volume2,
  Rotate3d,
  FlipHorizontal,
} from 'lucide-react'
import Book from './Book'
import { useSite } from './context'
import { clamp } from './physics'
import './viewer.css'
const Model = lazy(() => import('./Model'))
let supported
function webGL() {
  if (supported == null) {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onLoss()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
const initial = { x: 0.12, y: -0.28, z: -0.05, open: 0, page: 0, zoom: 1, explode: 0, dx: 0, dy: 0 }
export function Scene({ p, params, cover, revision, onReady }) {
  const [failed, fail] = useState(() => !webGL()),
    [loaded, setLoaded] = useState(false)
  const ready = () => {
    setLoaded(true)
    onReady?.()
  }
  return (
    <div
      className={'scene ' + (loaded && !failed ? 'ready' : '')}
      aria-label={'3D preview of ' + p.name}
      role="img"
    >
      <div className="scene-shadow" />
      {(!loaded || failed) && (
        <div className="fallback">
          <Book
            p={p}
            image={cover?.toDataURL()}
            style={{
              '--open': params.open,
              transform:
                'translateX(' +
                params.open * 45 +
                '%) rotateY(' +
                params.y +
                'rad) rotateX(' +
                params.x +
                'rad) scale(' +
                params.zoom +
                ')',
            }}
          >
            <span className={'ruled ' + (p.rulingType === 'Unruled' ? 'plain' : '')}>
              {' '}
              {params.page > 0 ? 'Page ' + (params.page * 2 + 1) : ''}
            </span>
          </Book>
          {failed && <small>Lightweight preview</small>}
        </div>
      )}
      {!failed && (
        <Boundary onLoss={() => fail(true)}>
          <Suspense fallback={null}>
            <Model
              product={p}
              params={params}
              cover={cover}
              revision={revision}
              onReady={ready}
              onLoss={() => fail(true)}
            />
          </Suspense>
        </Boundary>
      )}
    </div>
  )
}
const hot = {
  Cover: [{ zoom: 1.16 }, 'The front uses the original printed artwork.'],
  Back: [{ y: Math.PI + 0.19 }, 'Plain colour reverse. Back artwork is unavailable.'],
  Paper: [{ open: 1, page: 1, zoom: 2, dx: -0.52 }, 'Illustrative writing surface.'],
  Binding: [{ y: 1.24, x: 0.23, zoom: 1.65 }, 'Binding construction is illustrative.'],
  Spine: [{ y: 1.5, zoom: 1.15 }, 'A view along the fold.'],
  Ruling: [{ open: 1, page: 1, zoom: 1.55, dx: -0.32 }, 'Illustrative layout for this format.'],
  Edges: [{ x: -0.6, y: -1.1, zoom: 1.36 }, 'The model approximates page thickness.'],
  Finish: [{ x: 0.48, y: 0.6, zoom: 1.47 }, 'Printed surface under simulated studio light.'],
  Layers: [
    { x: 0.47, y: -0.85, z: -0.18, zoom: 0.82, explode: 1 },
    'The front, pages, block and back separate.',
  ],
}
export default function Viewer({ p, cover, revision, studio = false }) {
  const { reduce } = useSite()
  const [pins, showPins] = useState(false)
  const [view, setView] = useState(initial),
    [sound, setSound] = useState(false),
    [sel, setSel] = useState(''),
    [loaded, ready] = useState(false)
  const drag = useRef(),
    touched = useRef(),
    audio = useRef()
  function change(a, key = '') {
    showPins(false)
    touched.current = true
    setSel(key)
    setView((v) => ({ ...v, ...a }))
  }
  function inspect(key) {
    change({ ...initial, ...hot[key][0] }, key)
  }
  useEffect(() => {
    if (!loaded || studio || reduce) return
    const t = setTimeout(() => {
      if (!touched.current) setView({ ...initial, open: 1, x: 0.02, y: 0.04, z: 0 })
    }, 1800)
    return () => clearTimeout(t)
  }, [loaded])
  function play() {
    if (sound) {
      const a = (audio.current ??= new Audio('/assets/turn.mp3'))
      a.currentTime = 0
      a.volume = 0.3
      a.play().catch(() => {})
    }
  }
  function turn(next) {
    change({ ...initial, open: 1, x: 0, y: 0, z: 0, page: clamp(next, 0, 5) })
    play()
  }
  function open() {
    change(view.open ? initial : { ...initial, open: 1, x: 0, y: 0, z: 0 })
    play()
  }
  const markers = view.open
    ? [
        ['Paper', 36, 45],
        ['Ruling', 65, 52],
        ['Binding', 50, 60],
      ]
    : [
        ['Finish', 54, 35],
        ['Spine', 38, 48],
        ['Cover', 53, 59],
        ['Edges', 63, 68],
      ]
  const controls = [
    ['Rotate left', Rotate3d, () => change({ y: view.y - 0.58 })],
    ['Zoom in', ZoomIn, () => change({ zoom: Math.min(view.zoom + 0.25, 2.5) })],
    ['Zoom out', ZoomOut, () => change({ zoom: Math.max(0.5, view.zoom - 0.25) })],
    ['Reset view', RotateCcw, () => change(initial)],
    [
      sound ? 'Mute page turns' : 'Enable page sounds',
      sound ? Volume2 : VolumeX,
      () => setSound(!sound),
    ],
  ]
  return (
    <div className="viewer">
      <div
        className="viewer-frame"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const r = e.currentTarget.getBoundingClientRect()
          touched.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            view,
            page:
              view.open &&
              (e.clientY - r.top > r.height * 0.6 ||
                (e.pointerType === 'touch' && Math.abs(e.clientX - r.x - r.width / 2) > r.width * 0.16)),
            w: r.width,
          }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y
          if (d.page) {
            change({ page: clamp(d.view.page - dx / (d.w * 0.39), 0, 5) })
            return
          }
          change({ y: d.view.y + dx * 0.013, x: clamp(d.view.x + dy * 0.011, -1.49, 1.49) })
        }}
        onPointerUp={(e) => {
          const d = drag.current
          if (d?.page) {
            const n = d.view.page - Math.sign(e.clientX - d.x)
            turn(Math.abs(e.clientX - d.x) > d.w * 0.08 ? n : d.view.page)
          }
          drag.current = null
        }}
        onPointerCancel={() => {
          if (drag.current?.page) turn(drag.current.view.page)
          drag.current = null
        }}
      >
        <Scene
          p={p}
          params={{ ...view, instant: reduce || !!drag.current }}
          cover={cover}
          revision={revision}
          onReady={() => ready(true)}
        />
        {pins &&
          markers.map(([label, left, top]) => (
            <button
              className="pin-label"
              key={label}
              style={{ left: left + '%', top: top + '%' }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => inspect(label)}
            >
              {label}
            </button>
          ))}
      </div>
      <div className="view-top">
        {!studio && (
          <button
            className="icon"
            aria-label="Show inspection points"
            aria-pressed={pins}
            title="Show inspection points"
            onClick={() => {
              touched.current = true
              showPins(!pins)
              setSel('')
              setView({ ...initial, open: view.open, page: view.page })
            }}
          >
            <ScanSearch />
          </button>
        )}
        {controls.map(([t, I, action]) => (
          <button key={t} className="icon" aria-label={t} title={t} onClick={action}>
            <I />
          </button>
        ))}
      </div>
      <div className="view-bottom">
        <span>{view.open ? 'Drag a lower corner to turn a page' : 'Drag to rotate 360°'}</span>
        <div>
          {!!view.open && (
            <button
              className="circle"
              aria-label="Previous page"
              disabled={view.page <= 0}
              onClick={() => turn(view.page - 1)}
            >
              <ChevronLeft />
            </button>
          )}
          <button className="primary dark" onClick={open}>
            {view.open ? <Closed /> : <BookOpen />}
            {view.open ? 'Close' : 'Open'} notebook
          </button>
          {!!view.open && (
            <button
              className="circle"
              aria-label="Next page"
              disabled={view.page >= 5}
              onClick={() => turn(view.page + 1)}
            >
              <ChevronRight />
            </button>
          )}
          {studio && (
            <button
              className="circle"
              title="Preview back"
              aria-label="Preview back"
              onClick={() => (sel === 'Back' ? change(initial) : inspect('Back'))}
            >
              <FlipHorizontal />
            </button>
          )}
        </div>
      </div>
      {!studio && (
        <div className="inspect">
          <div>
            {Object.keys(hot).map((k) => (
              <button
                key={k}
                aria-pressed={k === sel}
                onClick={() => (sel === k ? change(initial) : inspect(k))}
              >
                {k}
              </button>
            ))}
          </div>
          <p aria-live="polite">{sel ? hot[sel][1] : 'Select a detail to inspect the model.'}</p>
        </div>
      )}
    </div>
  )
}
