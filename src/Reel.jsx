import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  RotateCcw,
  Maximize2,
  Smartphone,
  Monitor,
} from 'lucide-react'
import { Scene } from './Viewer'
import { item } from './catalog'
import { Notebook, chapters } from './Journal'
import { edition } from './editions'
import { clamp } from './physics'
import Book from './Book'
import './reel.css'
import { rollSheet } from './Ink'
const segment = (t, a, b) => clamp((t - a) / (b - a), 0, 1)
const ease = (t, a, b) => {
  const x = segment(t, a, b)
  return x * x * (3 - 2 * x)
}
const shots = [0, 4, 13, 17, 21, 26, 32, 38, 42, 45]
const titles = [
  'What if Classmate felt new again?',
  'A lifetime of firsts.',
  'What will you write?',
  'Find your Classmate.',
  'Turn the page.',
  'Your notebook. Your rules.',
  'One book, layer by layer.',
  'Made for every screen.',
  'Classmate — Reimagined',
]
const camera = (t) => ({
  x: 0.1 + 0.44 * ease(t, 32, 34),
  y: -0.48 + 0.71 * ease(t, 17, 20) - 1.18 * ease(t, 32, 34) + 0.76 * ease(t, 36, 38),
  z: -0.07 + 0.09 * ease(t, 17, 19) - 0.15 * ease(t, 33, 36),
  zoom: 1.02 + 0.09 * Math.sin(t * 1.75) - 0.23 * (ease(t, 33, 34) - ease(t, 36, 38)),
  open: t >= 32 ? 0 : ease(t, 20.7, 22),
  page: t >= 32 ? 0 : ease(t, 22, 23.3) + ease(t, 23.6, 25),
  explode: ease(t, 32.7, 34.6) - ease(t, 36, 37.8),
  instant: true,
})

function FilmSheet({ s }) {
  const canvas = useRef(null),
    sheet = useRef(null),
    images = useRef([])
  React.useLayoutEffect(() => {
    const paper = (sheet.current ??= document.createElement('canvas'))
    const w = (paper.width = 1000),
      h = (paper.height = 1200)
    const ctx = paper.getContext('2d')
    ctx.fillStyle = '#fffef9'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ccdbee'
    for (let i = 0; i < h; i += 68) ctx.fillRect(0, i, w, 2)
    ctx.fillStyle = '#eebebe'
    ctx.fillRect(88, 0, 2, h)
    ctx.fillStyle = '#214dbd'
    ctx.font = '530 94px "Caveat Variable"'
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w * ease(s, 0.48, 1.82), h)
    ctx.clip()
    ctx.fillText('Dear future me…', 134, 396)
    ctx.restore()
    for (const [index, img] of images.current.entries()) {
      if (!img?.naturalWidth) continue
      const t = ease(s, 1.1 + index * 0.34, 1.68 + index * 0.34)
      const scale = 340 / Math.max(img.naturalWidth, img.naturalHeight)
      ctx.save()
      ctx.translate(295 + index * 345, 660 + index * 160 - 1200 * (1 - t))
      ctx.rotate(index ? 0.22 : -0.16)
      ctx.filter = 'brightness(1.23) saturate(1.35)'
      const iw = scale * img.naturalWidth,
        ih = scale * img.naturalHeight
      ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih)
      ctx.restore()
    }
    for (const [i, color] of [
      '#174ac0',
      '#151d2a',
      '#bb2644',
      '#08745b',
      '#743cb7',
      '#c38717',
    ].entries()) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(934, 400 + i * 75, 26, 0, 2 * Math.PI)
      ctx.fill()
    }
    const dest = canvas.current
    const roll = ease(s, 2.6, 3.62)
    if (roll) rollSheet(dest, paper, roll)
    else dest.getContext('2d').drawImage(paper, 0, 0)
  }, [s])
  return (
    <>
      <canvas
        ref={canvas}
        style={{
          width: '100%',
          clipPath:
            'ellipse(' + ease(s, 0, 0.78) * 140 + '% ' + ease(s, 0, 0.78) * 110 + '% at 48% 95%)',
        }}
        width="1000"
        height="1200"
      />
      {['rainbow', 'tulips'].map((n, i) => (
        <img
          key={n}
          src={'/assets/scraps/' + n + '.webp'}
          alt=""
          hidden
          ref={(e) => {
            images.current[i] = e
          }}
        />
      ))}
    </>
  )
}
function DiarySequence({ t }) {
  if (t >= 13) return <FilmSheet s={t - 13} />
  const index = Math.floor((t - 4) / 3)
  const s = t - 4 - index * 3
  const entering = ease(s, 0, 0.48),
    leaving = ease(s, 2.61, 3)
  const open = ease(s, 0.3, 1.17)
  const angle = (i) => -180 * ease(s, 0.32 + i * 0.09, 1 + i * 0.09) + 'deg'
  const close = (i) => -180 * ease(s, 2.05 + i * 0.085, 2.54 + i * 0.085) + 'deg'
  return (
    <div
      className="reel-diary"
      style={{
        '--cover': angle(0),
        '--one': angle(1),
        '--two': angle(2),
        '--end-one': close(0),
        '--end-two': close(1),
        '--end-board': close(2),
        '--resting': 1 - open,
        '--sequence': (s - 0.72) * 13.2,
        transform:
          'translateX(' +
          125 * ((index === 0 ? -1 : 1) * (1 - entering) - leaving) +
          '%) scale(' +
          (1 + open * 0.065) +
          ')',
      }}
    >
      <Notebook data={chapters[index]} index={index} shown />
    </div>
  )
}
function Film({ t }) {
  const i = shots.findLastIndex((v) => v <= Math.min(t, 44.99)),
    s = t - shots[i],
    fade = Math.min(
      1,
      i === 2 || i === 4 ? 1 : segment(s, 0, 0.38),
      i === 8 || i === 1 || i === 3 ? 1 : segment(shots[i + 1] - t, 0, 0.35),
    )
  const studio = i === 5,
    start = i === 0
  const name = ['A', 'Aa', 'Aar', 'Aara', 'Aarav'][Math.floor(ease(s, 1, 2.3) * 4)]
  return (
    <div className={'film shot' + i}>
      <img className="reel-logo" alt="Classmate" src="/assets/logo.webp" />
      <div className="reel-stage" style={{ opacity: fade }}>
        {(i === 1 || i === 2) && <DiarySequence t={t} />}
        {start && (
          <div
            className="opening-book"
            style={{
              transform:
                'scale(' +
                (0.7 + 0.3 * ease(t, 0, 3.6)) +
                ') rotateZ(' +
                (-11 + 17 * ease(t, 0, 4)) +
                'deg) rotateY(' +
                (74 - 92 * ease(t, 0, 3.5)) +
                'deg)',
            }}
          >
            <Book p={edition('canopy')} />
          </div>
        )}
        {(i === 3 || i === 4 || i === 6) && <Scene p={item('pulse-desert')} params={camera(t)} />}
        {studio && (
          <>
            <div
              className="reel-custom"
              style={{
                background: s < 2.9 ? '#1959e8' : '#105a49',
                transform: 'rotateY(' + Math.sin(s) * 19 + 'deg) rotateZ(-5deg)',
              }}
            >
              <img src={s < 3.9 ? '/assets/friends.webp' : '/assets/kite.webp'} />
              {name}
              <small>Notes & ideas</small>
            </div>
            <div className="choices">
              <span>Name　 {name} |</span> <b /> <b /> <b />
            </div>
          </>
        )}
        {i === 7 && (
          <div
            className="devices"
            style={{ transform: 'scale(' + (0.89 + 0.11 * ease(s, 0, 3.9)) + ')' }}
          >
            <img src="/assets/screen-desktop.webp" alt="Desktop" />
            <img src="/assets/screen-phone.webp" alt="Mobile" />
          </div>
        )}
        {i === 8 && (
          <div className="outro">
            CLASSMATE
            <br />
            <em>REIMAGINED</em>
            <small>
              Independent website redesign concept
              <br />
              by Harsh
            </small>
          </div>
        )}
      </div>
      {i !== 1 && i !== 8 && (
        <h2 style={{ opacity: fade, transform: 'translateY(' + (1 - fade) * 25 + 'px)' }}>
          {titles[i]}
        </h2>
      )}
      {i === 1 && <h2 style={{ opacity: fade }}>{chapters[Math.floor((t - 4) / 3)].name}.</h2>}
    </div>
  )
}
export default function Reel() {
  const capture = location.search.includes('capture')
  const [time, set] = useState(0),
    [playing, play] = useState(false),
    [vertical, orient] = useState(innerWidth < innerHeight || capture),
    [mute, muteSound] = useState(false)
  const audio = useRef(),
    start = useRef(0)
  useEffect(() => {
    if (!capture) return
    window.renderReel = set
    return () => {
      delete window.renderReel
    }
  }, [])
  useEffect(() => {
    if (!playing) return
    let frame
    function animate(t) {
      const pos = Math.min(45, (t - start.current) / 1000)
      set(pos)
      if (pos < 45) frame = requestAnimationFrame(animate)
      else play(false)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  function run(from) {
    audio.current.currentTime = from
    audio.current.play().catch(() => {})
    start.current = performance.now() - from * 1000
    play(true)
  }
  function stop() {
    play(false)
    audio.current.pause()
  }
  return (
    <main className={'cinema ' + (capture ? 'capture ' : '') + (playing ? 'playing' : '')}>
      <audio ref={audio} src="/assets/score.mp3" muted={mute} />
      <div className={'screen ' + (vertical ? 'vertical' : 'wide')}>
        <Film t={!capture && !playing && !time ? 0.8 : time} />
      </div>
      {!capture && (
        <>
          <Link to="/case-study" className="exit-reel icon" aria-label="Close presentation">
            <X />
          </Link>
          <div className="transport">
            <button
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={() => (playing ? stop() : run(time === 45 ? 0 : time))}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button aria-label="Replay" onClick={() => run(0)}>
              <RotateCcw />
            </button>
            <input
              aria-label="Reel timeline"
              type="range"
              min="0"
              max="45"
              step=".05"
              value={time}
              onChange={(e) => {
                stop()
                set(+e.target.value)
              }}
            />
            <span>{Math.floor(time)} / 45s</span>
            <button aria-label="Toggle sound" onClick={() => muteSound(!mute)}>
              {mute ? <VolumeX /> : <Volume2 />}
            </button>
            <button aria-label="Switch orientation" onClick={() => orient(!vertical)}>
              {vertical ? <Monitor /> : <Smartphone />}
            </button>
            {document.fullscreenEnabled && (
              <button
                aria-label="Fullscreen"
                onClick={() =>
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen()
                }
              >
                <Maximize2 />
              </button>
            )}
          </div>
        </>
      )}
    </main>
  )
}
