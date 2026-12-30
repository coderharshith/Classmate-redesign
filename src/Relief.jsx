import React, { useRef, useState, useLayoutEffect } from 'react'
import { Rotate3D } from 'lucide-react'
import { useSite } from './context'
import './craft.css'

export default function Relief({ kind, alt, feed }) {
  const { reduce } = useSite()
  const ref = useRef(),
    model = useRef(),
    gesture = useRef(null),
    angle = useRef([0, 0])
  const [ready, set] = useState(false)
  const cover = kind === 'cover',
    desk = kind === 'desk'
  useLayoutEffect(() => {
    let gone = false,
      loading = false
    const node = ref.current
    const load = async () => {
      if (loading) return
      loading = true
      try {
        const { mountStage } = await import('./craft3d')
        if (gone) return
        const stage = await mountStage(node, kind, () => {
          if (!gone) set(false)
        })
        if (!stage) return
        if (gone) {
          stage.dispose()
          return
        }
        model.current = stage
        if (feed) feed.current.show = (t) => stage.progress(t)
        stage.progress(feed?.current.t ?? 1)
        set(true)
      } catch {
        if (!gone) set(false)
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load()
          observer.disconnect()
        }
      },
      { rootMargin: '560px' },
    )
    observer.observe(node)
    return () => {
      gone = true
      observer.disconnect()
      if (feed) feed.current.show = null
      model.current?.dispose()
      model.current = null
    }
  }, [kind, feed])
  function move(e) {
    if (!model.current || cover) return
    const d = gesture.current
    const limit = (t) => Math.min(1.14, Math.max(-1.14, t))
    if (d)
      angle.current = [limit(d.ax + (e.clientY - d.y) * 0.011), limit(d.ay + (e.clientX - d.x) * 0.011)]
    else if (!reduce && e.pointerType === 'mouse' && desk) {
      const r = e.currentTarget.getBoundingClientRect()
      angle.current = [
        0.36 * (0.5 - (e.clientY - r.top) / r.height),
        0.62 * ((e.clientX - r.left) / r.width - 0.5),
      ]
    } else return
    model.current.rotate(...angle.current)
  }
  function reset() {
    angle.current = [0, 0]
    model.current?.rotate(0, 0)
  }
  return (
    <div className={'relief kind-' + kind + (ready ? ' ready' : '')}>
      {!ready && (
        <img src={'/assets/' + (cover ? 'plume' : desk ? 'geometry' : kind) + '.webp'} alt={alt} />
      )}
      <canvas
        ref={ref}
        aria-label={alt}
        role="img"
        onPointerDown={(e) => {
          if (cover || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          gesture.current = { x: e.clientX, y: e.clientY, ax: angle.current[0], ay: angle.current[1] }
        }}
        onPointerMove={move}
        onLostPointerCapture={() => (gesture.current = null)}
        onPointerLeave={() => {
          if (desk && !gesture.current) reset()
        }}
      />
      {!cover && ready && (
        <button onClick={reset} className="relief-reset" title="Reset angle">
          <Rotate3D size={16} /> Drag to rotate
        </button>
      )}
    </div>
  )
}
