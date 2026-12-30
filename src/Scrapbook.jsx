import React, { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import './scrapbook.css'

// Every spread has twelve placements. A smaller arrangement shares the same
// placement numbers on phones, so changing orientation keeps the same story.

function Piece({ n, x, y, w, r = 0, kind = '', src, children, side }) {
  const from = side || (n % 3 === 1 ? 'top' : x < 38 ? 'left' : 'right')
  return (
    <div
      className={'cutout ' + kind}
      style={{ left: x + '%', top: y + '%', width: w + '%', '--tilt': r + 'deg', '--sequence-start': n }}
      data-tilt={r}
      data-piece={n}
      data-side={from}
    >
      {src && <img alt="" draggable="false" src={'/assets/scraps/' + src + '.webp'} />}
      {children}
    </div>
  )
}

function Letters({ text }) {
  return (
    <div className="snipped-letters" aria-label={text}>
      {Array.from(text).map((c, i) => (
        <b key={i} aria-hidden="true">
          {c}
        </b>
      ))}
    </div>
  )
}

function Stars() {
  return (
    <span className="ink-stamps" aria-hidden="true">
      ✳ ✳ ✳ ✳ ✳ ✳ ✳ ✳ ✳ ✳ ✳ ✳
    </span>
  )
}

function Kite() {
  return (
    <div className="paper-kite">
      <div className="kite-string">
        <i />
        <i />
        <i />
      </div>
      <div className="folded-kite">
        <b />
        <i />
        <span>K + A</span>
      </div>
    </div>
  )
}
function School() {
  return (
    <>
      <div className="foundation school-night rip-bottom">
        <Stars />
      </div>
      <Piece n={2} x={1} y={67} w={83} r={-5} kind="check-paper rip-top" />
      <Piece n={3} x={19} y={20} w={63} r={-7} kind="mat mustard rough" />
      <Piece n={4} x={11} y={7} w={59} r={-4} kind="club">
        <Letters text="Kite" />
        <span>club!</span>
      </Piece>
      <Piece n={5} x={28} y={30} w={42} r={-17} kind="kite-cut">
        <Kite />
      </Piece>
      <Piece n={6} x={41} y={25} w={23} r={5} src="tape" />
      <Piece n={7} x={68} y={6} w={24} r={16} src="rainbow" />
      <Piece n={8} x={7} y={43} w={14} r={-24} src="thread" />
      <Piece n={9} x={57} y={70} w={34} r={4} src="chips" kind="food" />
      <Piece n={10} x={12} y={70} w={44} r={-2} src="lays" kind="food" />
      <Piece n={11} x={63} y={57} w={30} r={-17} src="scissors" />
      <Piece n={12} x={28} y={88} w={40} r={-4} kind="lunch-tag">
        lunch break!
      </Piece>
    </>
  )
}

function Valentine({ memory }) {
  return (
    <>
      <div className="foundation check-paper love-ground rip-bottom" />
      <Piece n={2} x={6} y={19} w={84} r={-5} kind="mat rose rough" />
      <Piece n={3} x={14} y={25} w={69} r={7} kind="mat indigo rough" />
      <Piece n={4} x={9} y={6} w={65} r={-7} kind="love-title">
        <Letters text="Us" />
        <span>♡</span>
      </Piece>
      <Piece n={5} x={30} y={24} w={37} r={-9} kind="kept-wrapper">
        {memory}
      </Piece>
      <Piece n={6} x={26} y={21} w={32} r={-9} src="tape" />
      <Piece n={7} x={72} y={9} w={17} r={12} src="magic" />
      <Piece n={8} x={12} y={35} w={10} r={-11} src="heart" />
      <Piece n={9} x={54} y={57} w={37} r={9} src="tulips" />
      <Piece n={10} x={9} y={72} w={34} r={-26} src="newspaper" />
      <Piece n={11} x={12} y={83} w={64} r={-6} kind="caption-slip">
        Two buses later…
      </Piece>
      <Piece n={12} x={72} y={82} w={11} r={12} src="tiny" />
    </>
  )
}
function Work({ memory }) {
  return (
    <>
      <div className="foundation work-ground rip-bottom" />
      <Piece n={2} x={3} y={54} w={91} r={3} kind="grid-paper rip-top" />
      <Piece n={3} x={5} y={26} w={83} r={-9} kind="mat indigo rough" />
      <Piece n={4} x={7} y={9} w={60} r={-4} kind="work-title">
        <Letters text="Day 1" />
      </Piece>
      <Piece n={5} x={13} y={38} w={75} r={-5} kind="kept-ticket">
        {memory}
      </Piece>
      <Piece n={6} x={35} y={35} w={30} r={-8} src="tape" />
      <Piece n={7} x={77} y={1} w={17} r={-4} src="vine" />
      <Piece n={8} x={14} y={22} w={16} r={4} src="flower" />
      <Piece n={9} x={12} y={73} w={55} r={-4} kind="caption-slip">
        Off to work!
      </Piece>
      <Piece n={10} x={68} y={64} w={23} r={-6} src="brushes" />
      <Piece n={11} x={13} y={84} w={23} r={17} src="scissors" />
      <Piece n={12} x={49} y={83} w={13} r={-12} src="glue" />
    </>
  )
}

export function ArtPage({ index, memory }) {
  return (
    <div className={'collage design-' + index} aria-hidden="true">
      {index === 0 ? <School /> : index === 1 ? <Valentine memory={memory} /> : <Work memory={memory} />}
    </div>
  )
}

function Pocket({ index, memory }) {
  return (
    <div className="pocket" aria-hidden="true">
      {index === 0 ? (
        <>
          <Piece n={5} x={15} y={68} w={24} r={-12}>
            <Kite />
          </Piece>
          <Piece n={7} x={71} y={75} w={25} r={9} src="chips" kind="food" />
          <Piece n={8} x={45} y={72} w={33} r={-6} src="lays" kind="food" />
          <Piece n={10} x={27} y={86} w={37} r={-7} kind="lunch-tag">
            lunch break!
          </Piece>
        </>
      ) : index === 1 ? (
        <>
          <Piece n={5} x={38} y={68} w={22} r={-14} kind="kept-wrapper">
            {memory}
          </Piece>
          <Piece n={7} x={66} y={73} w={28} r={4} src="tulips" />
          <Piece n={8} x={17} y={69} w={12} r={-21} src="tiny" />
          <Piece n={10} x={26} y={67} w={24} r={-19} src="tape" />
        </>
      ) : (
        <>
          <Piece n={5} x={19} y={68} w={61} r={-4} kind="kept-ticket">
            {memory}
          </Piece>
          <Piece n={7} x={22} y={66} w={25} r={-7} src="tape" />
          <Piece n={8} x={78} y={69} w={15} r={8} src="brushes" />
          <Piece n={10} x={5} y={83} w={13} r={11} src="glue" />
        </>
      )}
    </div>
  )
}

export function DiaryPage({ data, index, memory }) {
  const top = ['flower', 'heartset', 'planter'][index]
  return (
    <div className={'collage journal-side design-' + index}>
      <div className="foundation corner rip-bottom">
        <Stars />
      </div>
      <Piece
        n={2}
        x={0}
        y={68}
        w={97}
        r={-2}
        kind={'lower-scrap rip-top ' + ['indigo', 'check-paper', 'grid-paper'][index]}
      />
      <Piece n={1} x={8} y={10} w={84} r={index === 1 ? 2 : -2} kind="torn-note">
        <div className="note-paper rough" />
        <time>{data.date}</time>
        <h3>{data.title}</h3>
        <p>{data.note}</p>
      </Piece>
      <Piece n={3} x={32} y={6} w={32} r={-4} src="tape" />
      <Piece
        n={4}
        x={index === 2 ? 86 : index === 0 ? 80 : 76}
        y={index === 2 ? 1 : 2}
        w={index === 2 ? 11 : index === 0 ? 14 : 18}
        r={index === 2 ? -3 : 7}
        src={top}
        kind="top-sticker"
      />
      <Piece n={6} x={4} y={32} w={9} r={-12} src={['heart', 'tiny', 'heart'][index]} />
      <Piece n={9} x={86} y={48} w={11} r={6} src="stitch" kind="strip" />
      <div className="desk-details" aria-hidden="true">
        <Piece n={7} x={12} y={74} w={18} r={-5} src={['palette', 'bouquet', 'palette'][index]} />
        <Piece n={10} x={36} y={77} w={35} r={-8} kind="hand-aside">
          {['best day ever!', '♡ + ♡', 'my first desk!'][index]}
        </Piece>
        <Piece
          n={11}
          x={72}
          y={73}
          w={index === 0 ? 16 : 22}
          r={5}
          src={['brushes', 'flower', 'rainbow'][index]}
        />
      </div>
      <Pocket memory={memory} index={index} />
      <Piece
        n={11}
        x={80}
        y={60}
        w={10}
        r={9}
        src={index === 2 ? 'button' : 'tiny'}
        kind="pocket-stamp"
      />
      <Piece n={12} x={10} y={91} w={26} r={-3} kind="brand-stamp">
        <img src="/assets/logo.webp" alt="Classmate" />
      </Piece>
    </div>
  )
}

// Scroll selects a finished placement. The short landing tween continues after a
// wheel notch, so a sticker never stays suspended halfway across the page.
export function usePaste(root, chapter, count, reduce) {
  const state = useRef({ chapter: 0, count: 0, ready: 0, animations: new Map() })
  useLayoutEffect(
    () => () => {
      const stateNow = state.current
      stateNow.animations.forEach((t) => t.kill())
      stateNow.animations.clear()
    },
    [],
  )
  useLayoutEffect(() => {
    const s = state.current
    const change = s.chapter !== chapter
    if (change) {
      s.animations.forEach((t, el) => {
        t.kill()
        el.style.willChange = ''
      })
      s.animations.clear()
      s.ready =
        performance.now() + (chapter === 1 && s.chapter === 0 ? 555 : chapter < s.chapter ? 0 : 1450)
      s.restoring = chapter < s.chapter
      s.chapter = chapter
      s.count = 0
    }
    if (chapter < 1 || chapter > 3) return
    const paper = root.current.querySelector('.diary-' + (chapter - 1))
    const previous = s.count
    const delay = Math.max(0, (s.ready - performance.now()) / 1000)
    s.count = count
    const ranks = new Map()
    for (const el of paper.querySelectorAll('[data-piece]')) {
      const k = Number(el.dataset.piece)
      const placed = k <= count
      if (!change && !reduce && k <= previous === placed) continue
      const old = s.animations.get(el)
      old?.kill()
      s.animations.delete(el)
      const side = el.dataset.side
      const dir = side === 'left' ? -1 : side === 'right' ? 1 : 0
      const lifted = {
        x: dir
          ? dir * (window.innerWidth * 0.55 + el.offsetWidth)
          : (k % 2 ? 1 : -1) * window.innerWidth * 0.14,
        y: dir ? (k % 2 ? -0.25 : 0.18) * innerHeight : -innerHeight * 0.79,
        rotation: (dir || 1) * (k % 2 ? -24 : 32),
        rotationX: dir ? -24 : 32,
        rotationY: dir * 39,
        scale: 1.25,
        opacity: 0,
      }
      const tilt = Number(el.dataset.tilt)
      const flat = {
        '--lift': 0,
        x: 0,
        y: 0,
        scale: 1,
        rotation: tilt,
        rotationX: 0,
        rotationY: 0,
        opacity: 1,
      }
      if (change || reduce) gsap.set(el, placed && (reduce || s.restoring) ? flat : lifted)
      if (reduce || (change && (!placed || s.restoring))) continue
      const rank = ranks.get(k) || 0
      ranks.set(k, rank + 1)
      const stagger =
        Math.min(0.52, Math.max(0, placed ? k - previous - 1 : previous - k) * 0.085) + rank * 0.045
      const timeline = gsap.timeline({ delay: delay + stagger })
      if (placed) {
        timeline
          .set(el, { willChange: 'transform', '--lift': 1 })
          .to(el, { opacity: 1, duration: 0.13 }, 0)
          .to(
            el,
            {
              x: 0,
              y: 0,
              rotation: tilt,
              rotationY: 0,
              rotationX: 0,
              scale: 1.04,
              duration: 0.53,
              ease: 'power2.out',
            },
            0,
          )
          .to(el, { '--lift': 0, duration: 0.42, ease: 'power1.in' }, 0.18)
          .to(el, { scale: 0.975, duration: 0.09, ease: 'power2.in' }, 0.53)
          .to(el, { scale: 1, duration: 0.15, ease: 'power2.out' })
          .set(el, { clearProps: 'willChange' })
      } else {
        timeline
          .to(el, { scale: 1.08, rotationX: 15, '--lift': 1, duration: 0.115 })
          .to(el, { ...lifted, duration: 0.31, ease: 'power2.in' })
      }
      s.animations.set(el, timeline)
    }
  }, [root, chapter, count, reduce])
}
