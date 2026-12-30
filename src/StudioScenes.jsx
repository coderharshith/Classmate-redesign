import React, { useRef, useLayoutEffect } from 'react'
import { ArrowUpRight, ArrowRight, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSite } from './context'
import Relief from './Relief'
gsap.registerPlugin(ScrollTrigger)

function useScene(cover) {
  const root = useRef(),
    feed = useRef({ t: 1 }),
    playback = useRef(),
    { reduce } = useSite()
  useLayoutEffect(() => {
    const el = root.current
    const front = el.querySelector('.little-painter')
    const clamp = (x, a, b) => gsap.utils.clamp(0, 1, (x - a) / (b - a))
    const ease = gsap.parseEase('power2.inOut')
    function draw(t) {
      feed.current.t = t
      feed.current.show?.(t)
      if (!front) return
      const run = clamp(t, 0.03, 0.43),
        paint = clamp(t, 0.35, 0.71),
        gone = ease(clamp(t, 0.67, 0.87))
      const step = Math.sin(run * 9 * Math.PI) * (run < 1 ? 1 : 0)
      front.style.opacity = Math.min(1, t * 10, 1 - gone)
      front.style.transform =
        'translate3d(' +
        (91 - 91 * run - 80 * gone) +
        '%,' +
        (-Math.abs(step) * 7 - 54 * gone) +
        '%,0) rotate(' +
        (-step * 4 - gone * 23) +
        'deg) scale(' +
        (1 - gone * 0.68) +
        ')'
      front.style.setProperty('--stride', step * 42 + 'deg')
      front.style.setProperty('--paint', -11 + step * 14 + 57 * Math.sin(paint * 3 * Math.PI) + 'deg')
      for (const [i, s] of [...el.querySelectorAll('.splashes i')].entries()) {
        const k = clamp(t, 0.3 + i * 0.027, 0.63 + i * 0.028)
        s.style.transform =
          'translate(' +
          -i * 18 * k +
          '%, ' +
          -Math.sin(k * Math.PI) * 150 * i +
          '%) scale(' +
          Math.sin(k * Math.PI) +
          ')'
      }
    }
    if (reduce) {
      draw(1)
      return
    }
    const ctx = gsap.context(() => {
      draw(0)
      const progress = { value: 0 }
      gsap.to(progress, {
        value: 1,
        ease: 'none',
        onUpdate: () => {
          if (!playback.current?.isActive()) draw(progress.value)
        },
        scrollTrigger: {
          trigger: el,
          start: cover ? 'top 26%' : 'top 95%',
          end: cover ? 'bottom bottom' : 'center 61%',
          scrub: cover ? 0.4 : 0.6,
          invalidateOnRefresh: true,
          onUpdate: () => {
            if (playback.current?.isActive()) playback.current.kill()
          },
        },
      })
      gsap.from(el.querySelectorAll('.scene-copy>*'), {
        y: 30,
        scale: 0.96,
        opacity: 0,
        stagger: 0.075,
        duration: 0.65,
        ease: 'back.out(1.28)',
        scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none reset' },
      })
    }, el)
    feed.current.draw = draw
    return () => {
      ctx.revert()
      playback.current?.kill()
    }
  }, [reduce, cover])
  const replay = () => {
    const state = { v: 0 }
    playback.current?.kill()
    playback.current = gsap.to(state, {
      v: 1,
      ease: 'none',
      duration: 3.8,
      onUpdate: () => feed.current.draw(state.v),
    })
  }
  return { root, feed, replay, reduce }
}

// Original articulated doodle. The running stride and paintbrush pivot follow the scroll position.
function Painter() {
  return (
    <svg
      className="little-painter"
      viewBox="0 0 210 270"
      fill="none"
      stroke="#172945"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="4"
      aria-hidden="true"
    >
      <g className="step-b">
        <path d="M137 174l24 33 19 22" strokeWidth="21" />
        <path d="M137 174l24 33 19 22" stroke="#365ba7" strokeWidth="13" />
        <path fill="#f8ce46" d="M172 225l12-8 12 16-27 15c-9 1-11-6-5-12z" />
      </g>
      <g className="step-a">
        <path d="M124 174l-24 24-8 37" strokeWidth="22" />
        <path d="M124 174l-24 24-8 37" stroke="#2861cf" strokeWidth="14" />
        <path fill="#ffcd46" d="M82 229h20l-1 19H64c-4-5-1-10 4-12z" />
        <path d="M67 242h32" />
      </g>
      <path d="M143 126l33 23 16-19" strokeWidth="19" />
      <path d="M143 126l33 23 16-19" stroke="#c67e55" strokeWidth="11" />
      <path fill="#ffce4f" d="M99 111q34-13 49 5l27 24-16 19-12-8 10 24-63 11 7-60z" />
      <path d="M109 156l10 4 7-9" stroke="#f26951" strokeWidth="8" />
      <path d="M79 76Q53 40 85 28q8-27 43-12 35-9 44 36 21 18-6 39l-46 4z" fill="#162841" />
      <path
        d="M83 54Q98 60 114 42q1 17 17 24 14-13 21 1 3 16-17 16-6 31-42 27-17-1-22-17l-7-7 9-7z"
        fill="#da9062"
      />
      <path d="M86 68v5m21-6v5m-13 17q6 4 12-3M80 59l9-2" />
      <circle cx="114" cy="81" r="5" stroke="none" fill="#e96b58" />
      <g className="brush-arm">
        <path strokeWidth="10" d="M91 141L40 95" />
        <path stroke="#cd844b" strokeWidth="5" d="M91 141L40 95" />
        <path fill="#e6edf9" d="M35 84l20 17-9 10-22-15z" />
        <path fill="#1aa269" d="M35 86Q29 60 6 68q9 4 7 17 1 13 13 12z" />
        <path d="M110 125l-23 16-22-19" strokeWidth="22" />
        <path d="M110 125l-23 16-22-19" stroke="#d9956c" strokeWidth="14" />
        <path fill="#ffce4f" d="M117 113l-13 1-20 13 14 24 19-13" />
      </g>
    </svg>
  )
}
export function CoverStory() {
  const { root, feed, reduce, replay } = useScene(true)
  return (
    <section ref={root} className="cover-story" aria-label="Painting a notebook cover">
      <div className="cover-spread">
        <div className="cover-stage">
          <Relief feed={feed} kind="cover" alt="A blank 3D notebook becomes a Classmate peacock cover" />
          <div className="splashes" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <Painter />
        </div>
        <div className="scene-copy">
          <span className="eyebrow">Personalisation studio</span>
          <h2>
            Your notebook.
            <br />
            <em>Your rules.</em>
          </h2>
          <p>Give your cover a little colour. Start with a favourite photo or a drawing of your own.</p>
          <div>
            <Link className="primary dark" to="/personalise">
              Make it yours <ArrowRight />
            </Link>
            {!reduce && (
              <button className="play-paint" onClick={replay}>
                <RotateCcw size={16} /> Replay
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
export function DeskStory() {
  const { root, feed } = useScene(false)
  return (
    <section ref={root} className="desk-story">
      <div className="scene-copy">
        <span className="eyebrow">The desk edit</span>
        <h2>
          Little tools.
          <br />
          <em>Big ideas.</em>
        </h2>
        <div className="desk-links">
          {[
            ['Writing instruments', 'writing'],
            ['School stationery', 'stationery'],
            ['Art & creativity', 'creativity'],
          ].map(([n, l]) => (
            <Link key={l} to={'/' + l}>
              {n}
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </div>
      <Relief
        kind="desk"
        feed={feed}
        alt="Closed Classmate Octane geometry box with three capped gel pens"
      />
    </section>
  )
}
