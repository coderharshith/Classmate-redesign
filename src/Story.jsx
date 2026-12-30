import React, { useEffect, useState, useRef } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Play, PenLine, Mail } from 'lucide-react'
import { gsap } from 'gsap'
import { useSite } from './context'
import { books, company, store, item } from './catalog'
import Book from './Book'
import { edition } from './editions'
import './story.css'
import CollectionEdit from './CollectionEdit'
import { CoverStory, DeskStory } from './StudioScenes'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

function useEditorialMotion(ref) {
  const { reduce } = useSite()
  React.useLayoutEffect(() => {
    if (reduce) return
    const scope = ref.current
    const ctx = gsap.context(() => {
      for (const section of scope.querySelectorAll('.browse,.promo,.story-block')) {
        const trigger = {
          trigger: section,
          start: 'top 91%',
          end: 'top 22%',
          scrub: 0.55,
          invalidateOnRefresh: true,
        }
        const words = section.querySelector('.story-words,.promo-copy,.split,h2')
        if (words)
          gsap.from(words, {
            y: 40,
            scale: 0.965,
            transformOrigin: 'left center',
            opacity: 0.15,
            duration: 0.9,
            ease: 'back.out(1.25)',
            scrollTrigger: { trigger: section, start: 'top 91%', toggleActions: 'play none none reset' },
          })
        const ranges = section.querySelector('.ranges')
        if (ranges)
          gsap.from(ranges.children, {
            yPercent: 14,
            opacity: 0,
            stagger: 0.1,
            duration: 0.82,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: ranges,
              start: 'top 96%',
              toggleActions: 'play none none reset',
            },
          })
        const fan = section.querySelector('.fanned')
        if (fan)
          gsap.from(fan.children, {
            '--arrive': 1,
            stagger: 0.2,
            ease: 'power2.out',
            scrollTrigger: trigger,
          })
        const picture = section.querySelector('.edition-stage')
        if (picture)
          gsap.from(picture, {
            yPercent: 13,
            rotation: section.classList.contains('life') ? -9 : 9,
            scale: 0.87,
            ease: 'power1.out',
            scrollTrigger: trigger,
          })
        const tabs = section.querySelector('.story-tabs')
        if (tabs)
          gsap.from(tabs, {
            '--draw': 0,
            ease: 'none',
            scrollTrigger: { trigger: tabs, start: 'top bottom', end: 'top 76%', scrub: 0.45 },
          })
      }
    }, scope)
    return () => ctx.revert()
  }, [ref, reduce])
}
const samples = [
  ['plume', 'A a   B b   C c', 'My name is Ria.', 'rainbow'],
  ['physics', 'The moon', 'Where does it go by day?', 'tiny'],
  ['boats', 'Window seat', 'I drew the lake on the way home.', 'palette'],
  ['dance', 'Our first show', 'Find a stage. Call the band!', 'scissors'],
  ['manarola', 'Monday', 'Remember to call home.', 'tulips'],
]
const covers = ['manarola', 'plume', 'canopy', 'river', 'dance', 'physics', 'urban', 'magnets']
function StoryArt({ index, lifeMode }) {
  const [cover, line, note, sticker] = samples[index % samples.length]
  return (
    <div className="edition-stage">
      <div key={index} className={'story-picture' + (cover === 'boats' ? ' landscape' : '')}>
        {lifeMode ? (
          <>
            <Book p={edition(cover)} />
            <div className="sample-page" aria-hidden="true">
              <span>{line}</span>
              <strong>{note}</strong>
              <img loading="lazy" src={'/assets/scraps/' + sticker + '.webp'} alt="" />
            </div>
          </>
        ) : (
          <>
            <Book p={edition(covers[(index + 3) % covers.length])} />
            <Book p={edition(covers[index % covers.length])} />
            <small>Contemporary Classmate covers</small>
          </>
        )}
      </div>
    </div>
  )
}

const report =
  'https://itcportal.com/content/dam/itc-corporate/pdfs/report-and-accounts/ITC-Annual-Report-2007.pdf#page=39'
const challenge = 'https://itcportal.com/media-centre/press-releases/itc-completes-100-years.html'
const history = [
  ['2003', 'A new classmate.', 'ITC introduces Classmate notebooks in India.'],
  [
    '2007',
    'Across the country.',
    'ITC reports that Classmate has become India’s largest notebook brand.',
  ],
  [
    '2007–09',
    'Beyond notebooks.',
    'Practical records and drawing books arrive alongside geometry boxes, pens and pencils.',
  ],
  [
    '2010',
    'Ideas for India.',
    'A student challenge invites young people to propose solutions for the country’s future.',
  ],
  [
    '2014',
    'A school favourite.',
    'Classmate wins the school accessories category at the Child’s Most Popular Awards.',
  ],
  [
    '2018',
    'South Asia recognition.',
    'Classmate earns gold in consumer products at the SABRE Awards South Asia.',
  ],
  [
    '2021',
    'An online chapter.',
    'Classmate Shop receives silver for education at the ET Brand Equity Disruption Awards.',
  ],
  [
    '2026',
    'Twenty-three years.',
    'From notebooks to pens, geometry instruments and art supplies, the range now fills much more than a school bag.',
  ],
  [
    '1910',
    'Before the notebook.',
    'ITC is established in India. A century later the company will mark its anniversary with a student challenge.',
  ],
  [
    '2002',
    'The first stationery line.',
    'ITC enters the stationery business with Paperkraft, one year before Classmate.',
  ],
]
const life = [
  [
    'The first letter',
    'First a wobble, then a loop. One morning you write your name without looking at the example.',
    'learn',
  ],
  [
    'The curious mind',
    'Why does the moon change shape? One question fills the margin. The answer takes two pages.',
    'orbit',
  ],
  [
    'The creative years',
    'You turn the notebook sideways. The view from the bus window becomes a drawing.',
    'forest',
  ],
  [
    'The big dreams',
    'In the back row of a college classroom, you sketch the plan for your first project.',
    'college',
  ],
  [
    'The next chapter',
    'A new desk, a first job and a familiar habit. You start tomorrow’s list before heading home.',
    'style',
  ],
]
const making = [
  ['Prepare the fibres', 'Pulp is mixed with water to distribute the fibres.'],
  [
    'Make paper',
    'A moving screen drains the water. The web is pressed and dried into a continuous roll.',
  ],
  ['Cut the sheets', 'Large sheets are cut to suit the notebook format.'],
  [
    'Print the ruling',
    'Lines, grids and margins give each page its structure. Drawing pages can stay blank.',
  ],
  ['Print the cover', 'Artwork is printed on the cover stock before assembly.'],
  ['Bind the book', 'Pages are gathered, aligned and secured at the spine or along a spiral.'],
  ['Check the finish', 'The cut, page order, ruling and binding are inspected.'],
  ['Pack and distribute', 'Finished notebooks are grouped and packed for distribution.'],
]
function LinkButton({ to, children }) {
  return (
    <Link className="primary" to={to}>
      {children} <ArrowRight />
    </Link>
  )
}
function StoryBlock({ lifeMode = false }) {
  const data = lifeMode ? life : history
  const [index, set] = useState(0),
    [label, title, text] = data[index]
  return (
    <section className={'story-block ' + (lifeMode ? 'life' : 'history')}>
      <div className="story-words">
        <span className="eyebrow">{lifeMode ? 'Chapter 0' + (index + 1) : 'Our story / India'}</span>
        <h2 className={label.length > 4 ? 'long-label' : ''}>
          {lifeMode ? (
            <>
              Growing up,
              <br />
              <em>one page at a time.</em>
            </>
          ) : (
            label
          )}
        </h2>
        <div key={label}>
          <h3>{lifeMode ? label : title}</h3>
          <p>{lifeMode ? title : text}</p>
        </div>
        <div className="actions">
          <button
            aria-label="Previous chapter"
            className="circle"
            onClick={() => set((index + data.length - 1) % data.length)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Next chapter"
            className="circle"
            onClick={() => set((index + 1) % data.length)}
          >
            <ChevronRight />
          </button>
          {!lifeMode && (
            <a
              href={
                ['2010', '1910'].includes(label)
                  ? challenge
                  : label === '2007–09'
                    ? 'https://itcportal.com/about-itc/history-and-evolution.html'
                    : company
              }
              className="text-link"
            >
              Read at ITC <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
      <StoryArt lifeMode={lifeMode} index={index} />
      <div className="story-tabs">
        {(lifeMode ? life : history.slice(-2).concat(history.slice(0, -2))).map((row) => (
          <button aria-pressed={label === row[0]} key={row[0]} onClick={() => set(data.indexOf(row))}>
            {row[0]}
          </button>
        ))}
      </div>
    </section>
  )
}
function Ruling() {
  const [rule, choose] = useState('Single line'),
    [example, pick] = useState('Notes')
  const holder = useRef(),
    { reduce } = useSite()
  const examples = {
    Notes: 'Every great idea starts with a page.',
    Maths: 'x² + 6x + 9 = (x + 3)²',
    Science: 'Light + water → growth',
    Poetry: 'The rain writes on my window.',
    Journal: 'Today I tried something new.',
  }
  useEffect(() => {
    if (reduce) return
    let ctx
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        observer.disconnect()
        ctx = gsap.context(() => {
          gsap.fromTo(
            '.writing',
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 2.4, ease: 'none' },
          )
          gsap.fromTo('.nib', { left: '0%' }, { left: '100%', duration: 2.4, ease: 'none' })
        }, holder)
      },
      { threshold: 0.24 },
    )
    observer.observe(holder.current)
    return () => {
      observer.disconnect()
      ctx?.revert()
    }
  }, [rule, example, reduce])
  return (
    <section className="paper-block" ref={holder}>
      <div>
        <span className="eyebrow">The writing experience</span>
        <h2>
          It’s not just paper.
          <br />
          It’s where possibilities begin.
        </h2>
        <div className="choices-row">
          {['Single line', 'Four lines', 'Square grid', 'Unruled'].map((r) => (
            <button className="secondary" key={r} aria-pressed={rule === r} onClick={() => choose(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className={'paper-sample format-' + rule.split(' ')[0]}>
          <div>
            <span className="writing">{examples[example]}</span>
            <PenLine className="nib" />
          </div>
        </div>
        <div className="choices-row">
          {Object.keys(examples).map((k) => (
            <button key={k} aria-pressed={k === example} onClick={() => pick(k)}>
              {k}
            </button>
          ))}
        </div>
        <small>Illustrative ruling and writing samples. No performance testing.</small>
      </div>
    </section>
  )
}
export function Chapters() {
  const root = useRef(null)
  useEditorialMotion(root)
  return (
    <div className="editorial" ref={root}>
      <CollectionEdit />
      <section className="promo pulse-edit">
        <div className="fanned">
          <Book p={item('pulse-desert')} />
          <Book p={edition('urban')} />
        </div>
        <div className="promo-copy">
          <span className="eyebrow">Classmate Pulse</span>
          <h2>
            Turn up
            <br />
            the colour.
          </h2>
          <p>One subject or six. Pick a notebook as bold as your next idea.</p>
          <LinkButton to="/pulse">Explore Pulse</LinkButton>
        </div>
      </section>
      <CoverStory />
      <StoryBlock lifeMode />
      <StoryBlock />
      <DeskStory />
    </div>
  )
}
export function Story() {
  const root = useRef(null)
  useEditorialMotion(root)
  return (
    <main ref={root}>
      <section className="story-title">
        <span className="eyebrow">Classmate by ITC</span>
        <h1>
          From the first letter
          <br />
          to the <em>next chapter.</em>
        </h1>
      </section>
      <StoryBlock />
      <StoryBlock lifeMode />
      <div className="browse">
        <LinkButton to="/campaigns">Explore campaigns</LinkButton>
      </div>
    </main>
  )
}
export function Paper() {
  const [n, set] = useState(0)
  return (
    <main>
      <Ruling />
      <section className="narrative">
        <div>
          <span className="eyebrow">From the archive</span>
          <h2>Alfa Plus paper.</h2>
          <p>
            ITC’s 2007 report describes making Alfa Plus at Bhadrachalam for Classmate. It highlights
            whiteness, brightness, smoothness and an elemental chlorine-free process. Paper
            specifications can vary by notebook.
          </p>
          <a className="text-link" href={report}>
            ITC annual report <ArrowUpRight />
          </a>
        </div>
        <Book p={item('forest')} />
      </section>
      <section className="making">
        <span className="eyebrow">How a notebook is made / illustrative process</span>
        <h2>From pulp to page.</h2>
        <div>
          {making.map(([name, copy], i) => (
            <button key={name} onClick={() => set(i)} aria-expanded={i === n}>
              <b>0{i + 1}</b>
              <strong>{name}</strong>
              <span>{i === n ? copy : '+'}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
export const campaigns = [
  [
    'purpose',
    'Every Page Has a Purpose',
    'A formula at nine. A new song at lunch. A diary entry on the bus home.',
    'astronaut',
    'Try the writing demo',
    '/paper',
    '#d8e8ff',
  ],
  [
    'memories',
    'A Page to Keep',
    'A kite, a chocolate wrapper, a bus ticket. What would you tuck between these pages?',
    'kite',
    'Open the diary',
    '/',
    '#e7e5f5',
  ],
  [
    'find',
    'Find Your Classmate',
    'From courtside to the coast. Pick a cover that feels like you.',
    'basketball',
    'Find a cover',
    '/notebooks',
    '#9ce3c0',
  ],
  [
    'scribbles',
    'From Scribbles to Success',
    'The first letter was a wobble. The next page is yours to write.',
    'mountains',
    'Our story',
    '/our-story',
    '#fff0a2',
  ],
  [
    'yours',
    'Make It Yours',
    'A favourite photograph. A line that makes you smile. A notebook with your name on it.',
    'lighthouse',
    'Design a cover',
    '/personalise',
    '#f6bdd1',
  ],
]
export function Campaigns() {
  const { slug } = useParams(),
    c = campaigns.find((c) => c[0] === slug)
  const variant = new URLSearchParams(location.search).get('layout')
  if (slug && !c) return <Navigate to="/campaigns" />
  return (
    <main className={variant ? 'print ' + variant : 'page campaigns'}>
      {!slug && (
        <div className="page-title">
          <span className="eyebrow">Five independent campaign concepts</span>
          <h1>Classmate, reimagined.</h1>
        </div>
      )}
      {(c ? [c] : campaigns).map(([id, name, desc, cover, cta, path, bg]) => (
        <section key={id} className="campaign" style={{ background: bg }}>
          <div>
            <img className="brand" src="/assets/logo.webp" alt="Classmate" />
            <h2>{name}.</h2>
            <p>{desc}</p>
            {variant ? (
              <small>Independent redesign concept by Harsh</small>
            ) : (
              <LinkButton to={c ? path : '/campaigns/' + id}>{c ? cta : 'View campaign'}</LinkButton>
            )}
          </div>
          <Book p={item(cover) || edition(cover)} />
        </section>
      ))}
      {c && !variant && (
        <Link className="text-link" to="/campaigns">
          All campaigns <ArrowRight />
        </Link>
      )}
    </main>
  )
}
export function CaseStudy() {
  return (
    <main className="page study">
      <div className="page-title">
        <span className="eyebrow">Independent design study • Harsh</span>
        <h1>Classmate, reimagined.</h1>
        <p>How could a student recognise the right notebook before reading a single specification?</p>
        <Link className="primary dark" to="/reel">
          <Play />
          Play 45-second film
        </Link>
      </div>
      <div className="study-art">
        <img src="/assets/screen-desktop.webp" alt="Desktop notebook journal" />
        <img src="/assets/screen-phone.webp" alt="Phone notebook journal" />
      </div>
      <article>
        <h2>Start with recognition.</h2>
        <div>
          <p>
            Classmate joined ITC’s stationery range in 2003. Its covers span everything from biology
            illustrations to campus graphics. We use that variety as a visual index. A student can start
            with basketball, while a parent can start with page count.
          </p>
          <a href={company}>ITC brand history ↗</a>
        </div>
      </article>
      <article>
        <h2>Shopping on pause.</h2>
        <div>
          <p>
            The public store’s indexed pages show bag and personalisation flows, alongside a notice about
            new orders. The live catalogue could not be audited end to end. This concept explores how
            people might browse and keep a shortlist without committing to a purchase.
          </p>
          <a href={store + 'AI-GeneratePage'}>Store notice ↗</a>　
          <a href={store + 'reupload'}>Cover controls ↗</a>
        </div>
      </article>
      <article>
        <h2>Two routes to a cover.</h2>
        <div>
          <p>
            A ruled page invites visitors to write, arrange stickers and download a memory. Keyboard
            search and format filters give students, parents and teachers a direct route. Visitors can
            also use the product pages, saved collection and local studio. The audience assumptions are
            hypotheses for testing.
          </p>
          <Link to="/notebooks">Browse the catalogue ↗</Link>
        </div>
      </article>
      <img src="/assets/screen-detail.webp" alt="Interactive notebook product detail" />
      <article>
        <h2>Paper, ink and motion.</h2>
        <div>
          <p>
            Playfair Display sets the journal and collection headlines. Inter Tight labels the products.
            Inter carries specifications, and Caveat adds a handwritten accent. Paper, navy and electric
            blue frame catalogue artwork. Hinged pages turn as you scroll. Three.js takes over for the
            hinged covers and curling pages.
          </p>
          <div className="pal">
            {['#F8F7F2', '#101D34', '#1959E8', '#FFDC51'].map((c) => (
              <span
                key={c}
                style={{ background: c, color: ['#F8F7F2', '#FFDC51'].includes(c) ? 'black' : 'white' }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </article>
      <img src="/assets/screen-studio.webp" alt="Local personalisation studio" />
      <article>
        <h2>What to test next.</h2>
        <div>
          <p>
            Compare the time it takes to locate a required ruling from the homepage and via search. Ask
            students to personalise a cover, save it and find it again. Track task completion and
            misclicks before drawing conclusions about shopping convenience or engagement.
          </p>
          <Link to="/campaigns">Five campaign proposals ↗</Link>
        </div>
      </article>
      <article>
        <h2>Source notes.</h2>
        <div>
          <p>
            The catalogue is an archived range reference. Current stock, artwork-to-SKU matches and
            prices are unverified. Model dimensions are adapted per format. Backs, bindings and page
            layouts are illustrative. Replace the print crops with licensed high-resolution masters
            before publication.
          </p>
          <a href={books[0].source}>Product catalogue ↗</a>　<a href={item('art').source}>Art set ↗</a>　
          <a href={item('pastels').source}>Pastels ↗</a>
        </div>
      </article>
    </main>
  )
}
export function Contact({ bulk = false }) {
  const [link, create] = useState('')
  const email = bulk ? 'kr.arun@itc.in' : 'classmate@itc.in'
  return (
    <main className="page contact">
      <div className="page-title">
        <span className="eyebrow">{bulk ? 'Institutions' : 'Customer support'}</span>
        <h1>{bulk ? 'Plan a bulk enquiry.' : 'Contact Classmate.'}</h1>
        <p>
          Prepare an email to the address published by ITC. Your mail app handles sending. This
          independent site collects no messages.
        </p>
        <a className="text-link" href={'mailto:' + email}>
          {email} <ArrowUpRight />
        </a>
      </div>
      <form
        key={email}
        onSubmit={(e) => {
          e.preventDefault()
          const values = new FormData(e.currentTarget)
          create(
            'mailto:' +
              email +
              '?subject=' +
              encodeURIComponent(bulk ? 'Institutional enquiry' : 'Classmate product enquiry') +
              '&body=' +
              encodeURIComponent([...values].map(([k, v]) => k + ' — ' + v).join('\n')),
          )
        }}
        onChange={() => create('')}
      >
        {['Name', 'Email', ...(bulk ? ['Institution', 'Quantity'] : ['Product'])].map((k) => (
          <label key={k}>
            {k}
            <input
              required
              name={k}
              maxLength="100"
              type={k === 'Email' ? 'email' : k === 'Quantity' ? 'number' : 'text'}
              min="1"
            />
          </label>
        ))}
        <label>
          Message
          <textarea required name="Message" rows="4" maxLength={900} />
        </label>
        {link ? (
          <a className="primary" href={link}>
            <Mail />
            Open mail app
          </a>
        ) : (
          <button className="primary">
            Prepare email <ArrowRight />
          </button>
        )}
        <a className="text-link" href={company}>
          Verify contact at ITC <ArrowUpRight />
        </a>
      </form>
    </main>
  )
}
