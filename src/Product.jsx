import React, { useLayoutEffect, useRef } from 'react'
import { useNavigate, Link, useParams, useLocation, Navigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, X, ArrowUpRight, PencilLine } from 'lucide-react'
import Viewer from './Viewer'
import Relief from './Relief'

function DeskProduct({ p }) {
  const [photo, showPhoto] = React.useState(false)
  const model = ['geometry', 'loop', 'octane', 'spin'].includes(p.id)
  return (
    <div className={'tile photo ' + p.category + (model ? ' model-photo' : '')}>
      {model && !photo ? (
        <Relief kind={p.id} alt={'3D study of ' + p.name} />
      ) : (
        <img src={p.frontCoverImage} alt={title(p)} />
      )}
      {model && (
        <button className="change-photo" onClick={() => showPhoto(!photo)}>
          {photo ? '3D model' : 'Catalogue photo'}
        </button>
      )}
    </div>
  )
}
import { item, products, fmt, title, pathFor } from './catalog'
import { Save, Tiles } from './main'
import { useSite } from './context'
export default function Product() {
  const { id } = useParams(),
    nav = useNavigate(),
    loc = useLocation(),
    p = item(id),
    heading = useRef(),
    { overlay } = useSite()
  const group = products.filter((a) => !!p?.family === !!a.family),
    index = group.indexOf(p)
  const cycle = (dir) =>
    nav(pathFor(group[(index + dir + group.length) % group.length]), { replace: true, state: loc.state })
  function close() {
    if (loc.state?.fromDiscovery) nav(-1)
    else nav(p?.family ? '/notebooks' : p?.category === 'Writing' ? '/writing' : '/stationery')
  }
  useLayoutEffect(() => {
    if (overlay) return
    heading.current?.focus({ preventScroll: true })
    function key(e) {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') cycle(1)
      if (e.key === 'ArrowLeft') cycle(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [id, overlay])
  if (!p) return <Navigate to="/notebooks" replace />
  const related = products.filter((a) => a.category === p.category && a.id !== p.id)
  const rows = [
    ['Format', p.widthMm && fmt(p)],
    ['Pages', p.pageCount],
    ['Ruling', p.rulingType],
    ['Binding', p.bindingType],
    ['Cover', p.coverMaterial || p.coverType],
    ['Paper', p.paperGsm && p.paperGsm + ' GSM'],
    ['2025 MRP', p.mrpInr && '₹' + p.mrpInr],
  ]
  return (
    <main className="page product">
      <div className="product-nav">
        <button onClick={close}>
          <X size={20} /> Close
        </button>
        <div>
          <button className="circle" aria-label="Previous product" onClick={() => cycle(-1)}>
            <ArrowLeft />
          </button>
          {index + 1} / {group.length}
          <button className="circle" aria-label="Next product" onClick={() => cycle(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="product-layout">
        {p.family ? <Viewer p={p} /> : <DeskProduct p={p} key={p.id} />}
        <section className="details">
          <span className="eyebrow">
            {p.category} / {p.coverTheme}
          </span>
          <h1 ref={heading} tabIndex={-1}>
            {p.name}
          </h1>
          <p>{p.description}</p>
          <dl>
            {rows
              .filter((r) => r[1])
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          {p.family && (
            <div className="swatches">
              <span>Explore {p.category.toLowerCase()} covers</span>
              {[p, ...related].map((a) => (
                <Link key={a.id} to={pathFor(a)} title={a.coverTheme} aria-current={p === a}>
                  <img alt={a.coverTheme} src={a.frontCoverImage} />
                </Link>
              ))}
            </div>
          )}
          <div className="actions">
            <Save p={p} />
            {p.family && (
              <Link className="secondary" to={'/personalise?cover=' + id}>
                <PencilLine />
                Personalise
              </Link>
            )}
          </div>
          <p className="note">
            Independent preview.{' '}
            {['geometry', 'loop', 'octane', 'spin'].includes(p.id) && 'Illustrative exterior model. '}
            {p.family ? 'Sample format and interior. Cover designs vary. ' : ''}
            Online ordering is unavailable here.{' '}
            <a href={p.source} target="_blank" rel="noreferrer">
              {p.category === 'Art' ? 'Retail reference' : '2025 catalogue'} <ArrowUpRight size={13} />
            </a>
          </p>
          <details>
            <summary>Care and use</summary>
            {p.family
              ? 'Keep dry and store flat. Let wet ink dry before turning a page.'
              : 'Keep your tools dry and put them away after each use.'}
          </details>
        </section>
      </div>
      <h2 className="related">More to explore.</h2>
      <Tiles list={related.slice(0, 4)} />
    </main>
  )
}
