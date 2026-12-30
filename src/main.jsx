import React, { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import {
  Search,
  Bookmark,
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  PencilLine,
  Rows3,
  LayoutGrid,
  Check,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/caveat'
import '@fontsource-variable/playfair-display'
import { AppContext, useSite, read, persist, useMedia } from './context'
import {
  books,
  products,
  categories,
  colours,
  title,
  item,
  matches,
  clean,
  fmt,
  pathFor,
  store,
  company,
} from './catalog'
import Journal from './Journal'
import './book.css'
import Book from './Book'
import './main.css'
import './pages.css'
import { Chapters, Story, Paper, Campaigns, Contact, CaseStudy } from './Story'
const Product = lazy(() => import('./Product'))
const Studio = lazy(() => import('./Studio'))
const Reel = lazy(() => import('./Reel'))
const navs = [
  ['Discover', '/'],
  ['Notebooks', '/notebooks'],
  ['Pulse', '/pulse'],
  ['Writing', '/writing'],
  ['Creativity', '/creativity'],
  ['Our Story', '/our-story'],
]
const ranges = [
  ['All notebooks', '/notebooks'],
  ['School', '/school'],
  ['Pulse', '/pulse'],
  ['Practical', '/practical'],
  ['Drawing & scrap', '/drawing'],
  ['Spiral', '/spiral'],
]
function mark(str, q) {
  let i = clean(str).indexOf(clean(q))
  if (!q || i === -1) return str
  return (
    <>
      {str.slice(0, i)}
      <mark>{str.slice(i, i + q.length)}</mark>
      {str.slice(i + q.length)}
    </>
  )
}
function SearchBox() {
  const { query, setQuery, close } = useSite(),
    [pos, setPos] = useState(0),
    nav = useNavigate()
  const results = products.filter((p) => matches(p, query)),
    shown = results.slice(0, 7)
  return (
    <div className="search-box">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (shown[pos]) {
            close()
            nav(pathFor(shown[pos]))
          }
        }}
      >
        <Search />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPos(0)
          }}
          onKeyDown={(e) => {
            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault()
              setPos((pos + (e.key === 'ArrowUp' ? -1 : 1) + shown.length) % (shown.length || 1))
            }
          }}
          placeholder="Find your next notebook"
          aria-label="Search by cover or product"
          role="combobox"
          aria-expanded="true"
          aria-controls="results"
          aria-activedescendant={shown[pos] ? 'match' + pos : undefined}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setPos(0)
            }}
          >
            Clear
          </button>
        )}
        <button type="button" aria-label="Close search" onClick={close}>
          <X />
        </button>
      </form>
      <div id="results" aria-label="Matching products" role="listbox">
        {shown.map((p, i) => (
          <Link
            id={'match' + i}
            to={pathFor(p)}
            key={p.id}
            role="option"
            aria-selected={i === pos}
            onMouseMove={() => setPos(i)}
          >
            <img src={p.frontCoverImage} alt="" />
            <span>
              {mark(title(p), query)}
              <small>
                {mark([p.category, p.rulingType, p.bindingType].filter(Boolean).join(' · '), query)}
              </small>
            </span>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
      {results.length ? (
        <Link className="text-link" to={'/search?q=' + encodeURIComponent(query)}>
          See all {results.length} results <ArrowRight size={16} />
        </Link>
      ) : (
        <p role="status">No products match your search. Try “Pulse” or “ruled”.</p>
      )}
    </div>
  )
}
function Header() {
  const { overlay, open, close, saved } = useSite(),
    dialog = useRef(),
    loc = useLocation()
  useEffect(() => {
    if (!overlay) return
    const el = dialog.current
    el.showModal()
    el.querySelector('input')?.focus()
    return () => el.close()
  }, [overlay])
  const toggle = (name) => (overlay === name ? close() : open(name))
  return (
    <>
      <header>
        <Link
          className="brand"
          to="/"
          aria-label="Classmate home"
          onClick={() => {
            close()
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
        >
          <img src="/assets/logo.webp" alt="Classmate" />
        </Link>
        <nav>
          {navs.map(([name, path]) =>
            name === 'Notebooks' ? (
              <button
                className={'has-menu ' + (loc.pathname === path ? 'active' : '')}
                aria-expanded={overlay === 'menu'}
                key={path}
                onClick={() => toggle('menu')}
              >
                Notebooks
                <ChevronDown size={14} />
              </button>
            ) : (
              <NavLink
                key={path}
                to={path}
                onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                end
              >
                {name}
              </NavLink>
            ),
          )}
        </nav>
        <div className="head-tools">
          <button className="icon" title="Search (/)" aria-label="Search" onClick={() => open('search')}>
            <Search />
          </button>
          <Link
            aria-label={'My Collection, ' + saved.length + ' saved'}
            className="collection-link"
            to="/collection"
          >
            <Bookmark size={20} />
            <span>My Collection</span>
            {saved.length > 0 && <b key={saved.length}>{saved.length}</b>}
          </Link>
          <Link to="/personalise" className="primary dark">
            <PencilLine size={16} />
            Personalise
          </Link>
          <button className="icon hamburger" aria-label="Open menu" onClick={() => open('mobile')}>
            <Menu />
          </button>
        </div>
      </header>
      {overlay && (
        <dialog
          aria-label={overlay === 'search' ? 'Find your next notebook' : 'Navigation'}
          ref={dialog}
          className={overlay}
          onCancel={(e) => {
            e.preventDefault()
            close()
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget || e.target.closest('a')) close()
          }}
        >
          {overlay === 'search' ? (
            <SearchBox />
          ) : overlay === 'mobile' ? (
            <div className="mobile-nav">
              <button aria-label="Close menu" onClick={close}>
                <X />
              </button>
              {[
                ...navs,
                ['Personalise', '/personalise'],
                ['My Collection', '/collection'],
                ['School stationery', '/stationery'],
                ['Campaigns', '/campaigns'],
              ].map(([n, l]) => (
                <Link key={l} to={l}>
                  {n}
                  <ArrowUpRight />
                </Link>
              ))}
            </div>
          ) : (
            <div className="mega">
              <div>
                <span className="eyebrow">Browse notebooks</span>
                {ranges.map(([n, l]) => (
                  <Link key={l} to={l}>
                    {n}
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </div>
              {[books[1], books[5], books[2]].map((p) => (
                <Link key={p.id} to={pathFor(p)}>
                  <Book p={p} />
                  {p.coverTheme}
                </Link>
              ))}
              <button className="icon" onClick={close} aria-label="Close menu">
                <X />
              </button>
            </div>
          )}
        </dialog>
      )}
    </>
  )
}
export function Save({ p, compact = false }) {
  const { saved, toggleSave, reduce } = useSite(),
    on = saved.includes(p.id)
  function save(e) {
    if (!reduce && !on) {
      const pic =
        e.currentTarget.closest('article')?.querySelector('img') ||
        document.querySelector('.swatches img,.photo img')
      const destination = document.querySelector('.collection-link')
      if (pic && destination) {
        const from = pic.getBoundingClientRect(),
          to = destination.getBoundingClientRect(),
          ghost = pic.cloneNode()
        Object.assign(ghost.style, {
          position: 'fixed',
          top: from.top + 'px',
          left: from.left + 'px',
          width: '42px',
          zIndex: 500,
          pointerEvents: 'none',
          boxShadow: '0 6px 20px #0003',
        })
        document.body.append(ghost)
        const x = to.left - from.left,
          y = to.top - from.top
        const animation = ghost.animate(
          [
            { transform: 'rotate(0)' },
            {
              transform:
                'translate(' + x * 0.45 + 'px,' + (y * 0.55 - 85) + 'px) rotate(-18deg) scale(1.3)',
            },
            { transform: 'translate(' + x + 'px,' + y + 'px) rotate(15deg) scale(.12)', opacity: 0 },
          ],
          { duration: 690, easing: 'ease-in-out' },
        )
        animation.onfinish = animation.oncancel = () => ghost.remove()
      }
    }
    toggleSave(p)
  }
  return (
    <button
      aria-pressed={on}
      className={compact ? 'save icon' : 'primary dark'}
      aria-label={(on ? 'Remove ' : 'Save ') + title(p)}
      onClick={save}
    >
      {on ? <Check size={18} /> : <Bookmark size={18} />}
      {!compact && (on ? 'Saved to Collection' : 'Save to Collection')}
    </button>
  )
}
export function Tiles({ list, layout = 'shelf' }) {
  const root = useRef()
  const { reduce } = useSite()
  useEffect(() => {
    if (reduce || !window.IntersectionObserver) return
    const ob = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }, i) => {
          if (!isIntersecting) return
          target.animate(
            [
              { opacity: 0.44, transform: 'translateY(25px) scale(.976)' },
              { opacity: 1, transform: 'none' },
            ],
            {
              duration: 415,
              delay: Math.min(i, 3) * 38,
              easing: 'cubic-bezier(.18,.8,.2,1)',
              fill: 'backwards',
            },
          )
          ob.unobserve(target)
        })
      },
      { rootMargin: '55px 0px' },
    )
    for (const entry of root.current.children) ob.observe(entry)
    return () => ob.disconnect()
  }, [layout, reduce, list.map((p) => p.id).join(',')])
  return (
    <div ref={root} className={'tiles ' + layout}>
      {list.map((p, i) => (
        <article key={p.id}>
          <Link to={pathFor(p)}>
            <div className={'tile ' + p.category}>
              {p.family ? (
                <Book p={p} style={{ '--tilt': i % 2 ? '8deg' : '-8deg' }} />
              ) : (
                <img loading="lazy" alt={title(p)} src={p.frontCoverImage} />
              )}
            </div>
            <div className="listing-copy">
              <span className="listing-category">{p.category}</span>
              <h3>{p.name}</h3>
              <strong>{p.coverTheme}</strong>
              <p>
                {p.family
                  ? [p.pageCount + ' pages', p.rulingType].filter(Boolean).join(' · ')
                  : p.description}
              </p>
              <div>
                {p.mrpInr ? (
                  <span>
                    ₹{p.mrpInr} <small>2025 MRP</small>
                  </span>
                ) : (
                  <span>View details</span>
                )}{' '}
                <ArrowUpRight size={19} />
              </div>
            </div>
          </Link>
          <Save p={p} compact />
        </article>
      ))}
    </div>
  )
}
function Catalogue({ mode }) {
  const { saved } = useSite(),
    [filters, filter] = useState({}),
    [q, search] = useState(() => new URLSearchParams(location.search).get('q') || '')
  const [layout, setLayout] = useState('shelf'),
    [sort, order] = useState('featured')
  const [label, desc, pool] = {
    notebooks: ['All notebooks', 'Find a cover you love, then look inside.', books],
    school: [
      'School notebooks',
      'A fresh page for every lesson.',
      books.filter((p) => p.category === 'School'),
    ],
    practical: [
      'Practical books',
      'Make space for observations, diagrams and discoveries.',
      books.filter((p) => p.category === 'Practical'),
    ],
    pulse: [
      'Classmate Pulse',
      'Big covers for campus life, late nights and original ideas.',
      books.filter((p) => p.category === 'Pulse'),
    ],
    spiral: [
      'Spiral notebooks',
      'Turn over a page and keep your place.',
      books.filter((p) => p.family === 'spiral'),
    ],
    drawing: [
      'Drawing & scrap books',
      'Blank pages for mixed media and memories.',
      books.filter((p) => p.category === 'Creative'),
    ],
    writing: [
      'Writing instruments',
      'From the first outline to the final full stop.',
      products.filter((p) => p.category === 'Writing'),
    ],
    stationery: [
      'School stationery',
      'For straight lines, exact angles and the right tools.',
      products.filter((p) => p.category === 'Stationery'),
    ],
    creativity: [
      'Art & creativity',
      'Draw, collect and experiment with colour.',
      products.filter((p) => ['Creative', 'Art'].includes(p.category)),
    ],
    collection: ['My Collection', 'Saved on this device.', products.filter((p) => saved.includes(p.id))],
    search: ['Search results', 'Explore notebooks, stationery and cover designs.', products],
  }[mode]
  const specs = {
    size: ['Size', (p) => (p.widthMm ? fmt(p) : null)],
    subject: [
      'Subject',
      (p) =>
        p.name.includes('Practical')
          ? p.name.split(' ')[0]
          : p.subjectCount
            ? p.subjectCount + ' subjects'
            : null,
    ],
    pages: ['Pages', (p) => p.pageCount],
    ruling: ['Ruling', (p) => p.rulingType],
    binding: ['Binding / cover', (p) => p.bindingType || p.coverType],
    theme: ['Cover theme', (p) => p.coverTheme],
    price: [
      'Catalogue MRP',
      (p) =>
        p.mrpInr ? (p.mrpInr <= 50 ? 'Up to ₹50' : p.mrpInr <= 100 ? '₹51 – ₹100' : 'Over ₹100') : null,
    ],
  }
  const list = pool.filter(
    (p) =>
      matches(p, q) && Object.entries(filters).every(([k, v]) => !v || String(specs[k][1](p)) === v),
  )
  if (sort === 'name') list.sort((a, b) => title(a).localeCompare(title(b)))
  if (sort === 'price') list.sort((a, b) => (a.mrpInr ?? Infinity) - (b.mrpInr ?? Infinity))
  if (sort === 'pages') list.sort((a, b) => (b.pageCount || 0) - (a.pageCount || 0))
  const hide = ['writing', 'stationery', 'collection', 'search', 'creativity'].includes(mode)
  return (
    <main className={'page cat ' + mode}>
      <div className="page-title">
        <span className="eyebrow">Classmate / {mode === 'collection' ? 'Saved' : 'Discover'}</span>
        <h1>
          {label}
          <em>.</em>
        </h1>
        <p>{desc}</p>
      </div>
      {!hide && (
        <div className="tabs">
          {ranges.map(([t, path]) => (
            <NavLink key={path} to={path}>
              {t}
            </NavLink>
          ))}
        </div>
      )}
      {pool.length > 0 && (
        <div className="filters">
          <label>
            <Search size={17} />
            <input
              aria-label="Filter products"
              type="search"
              placeholder="Search designs"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {Object.entries(specs).map(([key, [name, get]]) => {
            const options = [...new Set(pool.map(get).filter(Boolean))].sort((a, b) =>
              typeof a === 'number' ? a - b : a.localeCompare(b),
            )
            return (
              options.length > 1 && (
                <select
                  key={key}
                  aria-label={name}
                  value={filters[key] || ''}
                  onChange={(e) => filter({ ...filters, [key]: e.target.value })}
                >
                  <option value="">{name}</option>
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )
            )
          })}
          {(q || Object.values(filters).some(Boolean)) && (
            <button
              className="clear-search"
              onClick={() => {
                filter({})
                search('')
              }}
            >
              Reset <X size={15} />
            </button>
          )}
        </div>
      )}
      {pool.length > 0 && (
        <div className="list-options">
          <span aria-live="polite">
            {list.length} {list.length === 1 ? 'result' : 'results'}
          </span>
          <select aria-label="Sort products" value={sort} onChange={(e) => order(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="name">Name A–Z</option>
            {pool.some((p) => p.mrpInr) && <option value="price">Lowest MRP</option>}
            {pool.some((p) => p.pageCount) && <option value="pages">Most pages</option>}
          </select>
          <button
            aria-pressed={layout === 'shelf'}
            aria-label="Gallery view"
            onClick={() => setLayout('shelf')}
          >
            <LayoutGrid size={19} />
          </button>
          <button
            aria-pressed={layout === 'index'}
            aria-label="List view"
            onClick={() => setLayout('index')}
          >
            <Rows3 size={19} />
          </button>
        </div>
      )}
      {list.length ? (
        <Tiles list={list} layout={layout} />
      ) : (
        <section className="empty">
          <Bookmark />
          <h2>{pool.length ? 'No matches' : 'Save a cover for later.'}</h2>
          {pool.length ? (
            <button
              className="primary"
              onClick={() => {
                filter({})
                search('')
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link className="primary" to="/notebooks">
              Explore notebooks <ArrowRight />
            </Link>
          )}
        </section>
      )}
      {mode === 'creativity' && (
        <section className="narrative">
          <div>
            <span className="eyebrow">Colour Crew</span>
            <h2>Start with colour.</h2>
            <p>
              Choose wax crayons for broad shapes, sketch pens for fine outlines or oil pastels for
              blending. Try mixing two colours in the margin before you start.
            </p>
            <a className="text-link" href={company}>
              Art stationery at ITC <ArrowUpRight />
            </a>
          </div>
          <img src="/assets/art.webp" alt="Classmate Colour Crew drawing set" />
        </section>
      )}
      <p className="note">
        Independent catalogue preview. Formats and MRPs refer to a 2025 catalogue. Cover designs vary.
        Online ordering is unavailable here.
      </p>
    </main>
  )
}
function Footer() {
  return (
    <footer>
      <div>
        <Link className="brand" to="/">
          <img src="/assets/logo.webp" alt="Classmate home" />
        </Link>
        <p>
          An independent redesign concept by Harsh.
          <br />
          Unaffiliated with Classmate or ITC Limited.
        </p>
        <a className="itc" href={company}>
          <img src="/assets/itc.webp" alt="ITC" loading="lazy" />
          Classmate is a brand of ITC Limited.
        </a>
      </div>
      <div>
        <strong>Discover</strong>
        <Link to="/notebooks">Notebooks</Link>
        <Link to="/writing">Writing</Link>
        <Link to="/stationery">School stationery</Link>
        <Link to="/creativity">Art & creativity</Link>
      </div>
      <div>
        <strong>Explore</strong>
        <Link to="/personalise">Personalise</Link>
        <Link to="/paper">Paper & craft</Link>
        <Link to="/our-story">Our story</Link>
        <Link to="/campaigns">Campaigns</Link>
      </div>
      <div>
        <strong>Get in touch</strong>
        <Link to="/contact">Customer support</Link>
        <Link to="/bulk">Bulk enquiries</Link>
        <a href={store}>Classmate Shop ↗</a>
        <a href={company}>ITC Limited ↗</a>
      </div>
      <div>
        <strong>Portfolio</strong>
        <Link to="/case-study">Case study</Link>
        <Link to="/reel">Play the Reel</Link>
      </div>
    </footer>
  )
}
function App() {
  const loc = useLocation(),
    reduce = useMedia('(prefers-reduced-motion: reduce)'),
    [overlay, open] = useState(''),
    [query, setQuery] = useState(''),
    [saved, setSaved] = useState(() => read('classmate.saves', [])),
    [msg, setMsg] = useState(''),
    timer = useRef()
  function toast(s) {
    setMsg(s)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), 2100)
  }
  function close() {
    open('')
    setQuery('')
  }
  function toggleSave(p) {
    const remove = saved.includes(p.id),
      next = remove ? saved.filter((i) => i !== p.id) : [...saved, p.id]
    setSaved(next)
    const ok = persist('classmate.saves', next)
    toast((remove ? 'Removed from' : 'Saved to') + ' My Collection' + (ok ? '' : ' for this visit'))
  }
  useEffect(() => {
    close()
    const id = loc.pathname.split('/').pop()
    document.title =
      (item(id) ? title(item(id)) : id.replaceAll('-', ' ') || 'Write your own future on our pages') +
      ' — Classmate'
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (loc.hash) setTimeout(() => document.getElementById(loc.hash.slice(1))?.scrollIntoView(), 150)
  }, [loc.pathname, loc.search])
  useEffect(() => {
    function key(e) {
      if (
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        loc.pathname !== '/reel'
      ) {
        e.preventDefault()
        open('search')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [loc])
  const reel = loc.pathname === '/reel'
  return (
    <AppContext.Provider
      value={{ toast, overlay, open, close, saved, toggleSave, query, setQuery, reduce }}
    >
      {!reel && <Header />}
      <Suspense
        fallback={
          <div className="loading" role="status">
            Opening the next page…
          </div>
        }
      >
        <Routes>
          <Route
            path="/"
            element={
              <main>
                <Journal />
                <Chapters />
              </main>
            }
          />
          {[
            'notebooks',
            'school',
            'practical',
            'pulse',
            'spiral',
            'drawing',
            'writing',
            'stationery',
            'creativity',
            'collection',
            'search',
          ].map((mode) => (
            <Route
              key={mode}
              path={'/' + mode}
              element={<Catalogue key={mode + loc.search} mode={mode} />}
            />
          ))}
          <Route path="/products/:id" element={<Product key={loc.pathname} />} />
          <Route path="/personalise" element={<Studio />} />
          <Route path="/paper" element={<Paper />} />
          <Route path="/our-story" element={<Story />} />
          <Route path="/campaigns/:slug?" element={<Campaigns />} />
          <Route path="/case-study" element={<CaseStudy />} />
          <Route path="/contact" element={<Contact key="support" />} />
          <Route path="/bulk" element={<Contact key="bulk" bulk />} />
          <Route path="/reel" element={<Reel />} />
          <Route
            path="*"
            element={
              <main className="empty">
                <h1>Page not found</h1>
                <Link className="primary" to="/">
                  Back to discovery
                </Link>
              </main>
            }
          />
        </Routes>
      </Suspense>
      {!reel && <Footer />}
      <div className={'toast ' + (msg ? 'show' : '')} role="status">
        {msg}
      </div>
    </AppContext.Provider>
  )
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
