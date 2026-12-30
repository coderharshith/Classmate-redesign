import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { getFrame, chapterStop, trackLength, rollAt, starts, rollEnd } from './scrapTrack'

const COVER = 0.62,
  OPEN = 1.28,
  BACK = 1.92,
  OUT = 2.54

// Build once. Every position, including a partly turned page, can be played in
// either direction. The controller only seeks across an unseen book.
function sequence(book, index) {
  const leaves = [...book.querySelectorAll('.turn')]
  const rear = [...book.querySelectorAll('.end-leaf')].reverse()
  const side = index ? 1 : -1
  const track = gsap.timeline({ paused: true })
  gsap.set(book, {
    x: side * 113 + 'vw',
    rotation: side * 6,
    visibility: 'hidden',
    '--shut': 1,
    '--rear': 0,
  })
  gsap.set([...leaves, ...rear], { rotationY: 0, skewY: 0 })
  track
    .to(book, { x: '0vw', rotation: 0, duration: COVER, ease: index ? 'power2.inOut' : 'power2.out' }, 0)
    .to(book, { '--shut': 0, duration: OPEN - COVER, ease: 'power2.inOut' }, COVER)
  leaves.forEach((page, i) => {
    const at = COVER + i * 0.07
    track
      .to(page, { rotationY: -180, duration: 0.52, ease: 'power2.inOut' }, at)
      .to(page, { skewY: -1.65, duration: 0.26, ease: 'power2.in' }, at)
      .to(page, { skewY: 0, duration: 0.26, ease: 'power2.out' }, at + 0.26)
  })
  track
    .to(rear, { rotationY: -180, stagger: 0.08, duration: 0.48, ease: 'power2.inOut' }, OPEN)
    .to(book, { '--rear': 1, duration: 0.47, ease: 'power2.inOut' }, OPEN + 0.13)
    .to(book, { x: '-113vw', rotation: -6, duration: OUT - BACK, ease: 'power2.inOut' }, BACK)
  return { book, track, driver: null }
}

export function useBookMotion(root, chapter, reduce) {
  const state = useRef(null)
  useLayoutEffect(() => {
    const books = [...root.current.querySelectorAll('.diary')].map(sequence)
    state.current = { books, previous: -1 }
    return () =>
      books.forEach(({ track, driver }) => {
        driver?.kill()
        track.kill()
      })
  }, [root])
  useLayoutEffect(() => {
    const { books, previous } = state.current
    const forward = chapter > previous
    const active = Math.max(0, chapter - 1)
    for (const [i, model] of books.entries()) {
      const { book, track } = model
      model.driver?.kill()
      const here = i === active
      const target = here ? (chapter === 0 ? COVER : OPEN) : i < active ? OUT : 0
      if (chapter === 0 && i !== 0) {
        track.time(0)
        book.style.visibility = 'hidden'
        continue
      }
      const hidden = book.style.visibility === 'hidden'
      if (!here && (hidden || track.time() === 0 || track.time() === OUT)) {
        book.style.visibility = 'hidden'
        track.time(target)
        continue
      }
      if (hidden) track.time(forward || chapter === 0 ? 0 : OUT)
      const distance = Math.abs(track.time() - target)
      const done = () => {
        book.style.visibility = here ? 'visible' : 'hidden'
      }
      if (reduce || distance < 0.001) {
        track.time(target)
        done()
        continue
      }
      // Give the outgoing book just enough time to clear the spine. Interrupted
      // turns resume at their current angles, with no replay of the entrance.
      const delay =
        here && hidden && previous >= 0 && previous <= books.length && chapter !== 0 ? 0.57 : 0
      book.style.visibility = 'visible'
      const duration = distance / (previous < 0 ? 0.85 : !here && distance > 1.3 ? 1.7 : 1.12)
      model.driver = track.tweenTo(target, { duration, delay, ease: 'none', onComplete: done })
    }
    state.current.previous = chapter
  }, [chapter, reduce])
}

export function useChapter(root, reduce, paper, manual) {
  const [frame, setFrame] = useState({ chapter: 0, count: 0 })
  useLayoutEffect(() => {
    const node = root.current,
      pin = node.querySelector('.journal-pin')
    let range,
      origin,
      last = 0,
      current = -1,
      count = -1,
      raf = 0,
      until = 0,
      limit = 0,
      gesture = -Infinity,
      releaseTimer
    function blockMomentum(e) {
      if (
        e.cancelable &&
        !e.ctrlKey &&
        e.deltaY > 0 &&
        performance.now() < until &&
        last >= limit - 0.01
      )
        e.preventDefault()
    }
    function release() {
      until = 0
      clearTimeout(releaseTimer)
      window.removeEventListener('wheel', blockMomentum)
    }
    function hold(at, ms) {
      release()
      limit = at
      until = performance.now() + ms
      window.addEventListener('wheel', blockMomentum, { passive: false })
      releaseTimer = setTimeout(release, ms)
    }
    const manualMove = () => {
      manual.current = performance.now() + 1050
      release()
    }
    const cancelHold = () => {
      manualMove()
      gesture = -Infinity
    }
    const wheel = (e) => {
      if (e.ctrlKey || !e.deltaY) return
      gesture = performance.now()
      if (e.deltaY < 0) {
        release()
        return
      }
      if (!until) manual.current = 0
    }
    const touch = () => {
      gesture = performance.now()
      if (!until) manual.current = 0
    }
    const key = (e) => {
      if (['Home', 'End', 'PageUp', 'PageDown', ' '].includes(e.key)) cancelHold()
    }
    function update() {
      raf = 0
      const time = performance.now()
      if (time > until) until = 0
      let d = ((window.scrollY - origin) * trackLength) / range
      const forward = d > last + 0.001
      const writing = chapterStop(4)
      // Absorb just the tail of a forward flick. Upward motion, keyboard jumps,
      // explicit buttons and reduced motion always have a direct route out.
      if (
        !reduce &&
        forward &&
        time > Number(manual.current || 0) &&
        (time - gesture < 480 || (!location.hash && d <= trackLength))
      ) {
        if (last < starts[4] && d >= starts[4]) {
          hold(writing, 1840)
        } else if (last < rollEnd && d >= rollEnd && time >= until) {
          hold(rollEnd + 0.13, 1090)
        }
        if (time < until && d > limit + 0.001) {
          d = limit
          window.scrollTo({ top: Math.round(origin + (range * d) / trackLength), behavior: 'instant' })
        }
      }
      if (until && d < last - 0.025) release()
      last = d
      const next = getFrame(d, reduce, current)
      if (current === 4 || next.chapter === 4) paper.current?.roll(next.chapter === 4 ? rollAt(d) : 0)
      if (next.chapter !== current || next.count !== count) {
        current = next.chapter
        count = next.count
        setFrame(next)
      }
    }
    const scroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const resize = () => {
      origin = node.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top)
      range = Math.max(1, node.offsetHeight - pin.offsetHeight)
      scroll()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    observer.observe(pin)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('touchmove', touch, { passive: true })
    window.addEventListener('keydown', key)
    node.addEventListener('journal-jump', manualMove)
    resize()
    return () => {
      release()
      observer.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchmove', touch)
      window.removeEventListener('keydown', key)
      node.removeEventListener('journal-jump', manualMove)
    }
  }, [root, reduce, paper, manual])
  return frame
}
