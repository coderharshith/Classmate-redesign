import React, { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Book from './Book'
import { item } from './catalog'
import { edition } from './editions'
import { useSite } from './context'
import './collection.css'

gsap.registerPlugin(ScrollTrigger)
const groups = [
  ['School', 'school', 'plume', 'dance', 'From the first bell to the last', '#e9f2ec', '#165947'],
  ['Pulse', 'pulse', 'pulse-desert', 'urban', 'Spirals for campus life', '#ebe7fd', '#4e3499'],
  [
    'Practical',
    'practical',
    'magnets',
    'physics',
    'Experiments, diagrams and results',
    '#e6eff9',
    '#1d4789',
  ],
  ['Creative', 'drawing', 'parrots', 'boats', 'Sketchbooks and scrapbooks', '#faf0da', '#83401b'],
]
export default function CollectionEdit() {
  const [index, set] = useState(0),
    root = useRef(),
    stage = useRef(),
    { reduce } = useSite()
  const [category, path, a, b, note, tint, accent] = groups[index]
  const next = (d) => set((index + d + groups.length) % groups.length)
  useLayoutEffect(() => {
    if (reduce) return
    const ctx = gsap.context(() => {
      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top 84%',
          toggleActions: 'play none none reset',
        },
      })
      reveal
        .from('.chooser-copy h2', { opacity: 0, y: 36, duration: 0.68, ease: 'power3.out' })
        .from(
          '.chooser-list a',
          { opacity: 0, y: 23, duration: 0.46, stagger: 0.074, ease: 'power2.out' },
          0.16,
        )
        .from(
          '.chooser-frame',
          { opacity: 0, scale: 0.88, y: 40, rotation: -4, ease: 'back.out(1.35)', duration: 0.85 },
          0.04,
        )
    }, root)
    return () => ctx.revert()
  }, [reduce])
  useLayoutEffect(() => {
    if (reduce) return
    const node = stage.current
    const x = gsap.quickTo(node, 'rotationX', { duration: 0.47, ease: 'power2.out' })
    const y = gsap.quickTo(node, 'rotationY', { duration: 0.47, ease: 'power2.out' })
    function tilt(e) {
      if (e.pointerType === 'touch') return
      const r = root.current.getBoundingClientRect()
      x(10 - (20 * (e.clientY - r.top)) / r.height)
      y(22 * ((e.clientX - r.left) / r.width - 0.5))
    }
    function reset() {
      x(0)
      y(0)
    }
    const section = root.current
    section.addEventListener('pointermove', tilt)
    section.addEventListener('pointerleave', reset)
    return () => {
      section.removeEventListener('pointermove', tilt)
      section.removeEventListener('pointerleave', reset)
      gsap.killTweensOf(node)
    }
  }, [reduce])
  return (
    <section className="chooser" id="explore" ref={root} style={{ '--wash': tint, '--accent': accent }}>
      <div className="chooser-copy">
        <span className="eyebrow">The notebook edit</span>
        <h2>
          Find your
          <br />
          <em>Classmate.</em>
        </h2>
        <nav className="chooser-list" aria-label="Notebook collections">
          {groups.map(([label, url], i) => (
            <Link
              to={'/' + url}
              key={url}
              onFocus={() => set(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') set(i)
              }}
              data-active={index === i}
            >
              <small>0{i + 1}</small>
              {label}
              <ArrowUpRight />
            </Link>
          ))}
        </nav>
        <Link to="/notebooks" className="text-link">
          All notebooks <ArrowRight />
        </Link>
      </div>
      <div className="chooser-frame">
        <div className="chooser-figure">
          <Link to={'/' + path} aria-label={'Explore ' + category} className="chooser-pair" ref={stage}>
            <div key={index} className={path}>
              <Book p={item(a) || edition(a)} />
              <Book p={edition(b)} />
            </div>
          </Link>
        </div>
        <div className="chooser-footer">
          <div aria-live="polite">
            <b>
              0{index + 1} <span>/ 04</span>
            </b>
            <i>{note}</i>
          </div>
          <button className="circle" onClick={() => next(-1)} aria-label="Previous collection">
            <ChevronLeft />
          </button>
          <button className="circle" onClick={() => next(1)} aria-label="Next collection">
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  )
}
