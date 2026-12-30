import React, { useRef } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, PenLine, Heart } from 'lucide-react'
import { useBookMotion, useChapter } from './journalMotion'
import { useSite } from './context'
import Artwork from './Artwork'
import './journal.css'
import { ArtPage, DiaryPage, usePaste } from './Scrapbook'
import { chapterStop, trackLength, PIECES, rollEnd } from './scrapTrack'

export const chapters = [
  {
    name: 'School days',
    cover: 'canopy',
    alt: 'Blue bird among tropical leaves',
    color: '#275285',
    date: '12 June 2012',
    title: 'My first friend!',
    note: (
      <>
        First day in Class VI. Kabir shared his chips with me at lunch.
        <br />
        <br />
        We made a kite after school. It flew for five whole minutes! Now it lives in the mango tree.
        <br />
        <br />
        <mark>Tomorrow we try again!</mark>
      </>
    ),
  },
  {
    name: 'A first crush',
    cover: 'dance',
    alt: 'Dancers at a festival',
    color: '#137897',
    date: '14 February 2019',
    title: 'She saved me half.',
    note: (
      <>
        Meera waited after class. We missed two buses talking about absolutely nothing.
        <br />
        <br />
        She saved me half her chocolate. I think I’m falling for her.
        <br />
        <br />
        <mark>I kept the wrapper.</mark>
      </>
    ),
  },
  {
    name: 'Day one at work',
    cover: 'manarola',
    alt: 'Painted hillside in Manarola, Italy',
    color: '#c75628',
    date: '6 July 2023',
    title: 'My very own desk',
    note: (
      <>
        I wore Dad’s watch on my first day. I was forty minutes early.
        <br />
        <br />I drew until six. They picked my sketch for the window.
        <br />
        <br />
        <mark>I get to go back tomorrow!</mark>
      </>
    ),
  },
]
const labels = ['Cover', ...chapters.map((c) => c.name), 'Your page']
const LAST = chapters.length + 1

function Memento({ index }) {
  if (index === 0) return null
  if (index === 1)
    return (
      <div className="souvenir chocolate">
        <img src="/assets/wrapper.webp" alt="Chocolate wrapper taped to the page" draggable="false" />
        <Heart />
      </div>
    )
  return (
    <div className="souvenir ticket">
      <div>
        <b>BUS TICKET</b> <small>06 JUL 23</small>
      </div>
      <strong>Indiranagar&nbsp; → &nbsp;Domlur</strong>
      <div>
        <small>08:12 AM</small>
        <small>1 ADULT</small>
      </div>
      <span>№ 044318</span>
    </div>
  )
}

export function Notebook({ data, index, shown }) {
  return (
    <section
      className={'diary diary-' + index}
      style={{ '--cloth': data.color }}
      aria-label={data.name}
      aria-hidden={!shown}
    >
      <div className="binding">
        <div className="end-leaf rear-board">
          <div className="back-art">
            <img src="/assets/logo.webp" alt="" />
            <span>Every great idea starts with a page.</span>
          </div>
        </div>
        <div className="end-leaf final-sheet">
          <div className="journal-paper" />
        </div>

        <div className="end-leaf last-entry">
          <div className="journal-paper right-page">
            <DiaryPage data={data} index={index} memory={<Memento index={index} />} />
          </div>
        </div>
        <div className="turn lid">
          <div className="printed-board">
            <img
              draggable="false"
              src={'/assets/' + data.cover + '.webp'}
              alt={'Classmate notebook. ' + data.alt}
              fetchPriority={index === 0 ? 'high' : 'auto'}
            />
          </div>
          <div className="under-board" />
        </div>
        {[0, 1].map((n) => (
          <div className={'turn sheet sheet-' + n} key={n}>
            <div className="journal-paper blank" />
            <div className="journal-paper verso">
              {n === 1 && <ArtPage index={index} memory={<Memento index={index} />} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Intro({ go }) {
  return (
    <div className="journal-intro">
      <span className="journal-label">Classmate notebooks</span>
      <h1>
        Write your <br />
        own future
        <br />
        <em>on our pages.</em>
      </h1>
      <p>
        First days, first crushes, first big dreams.
        <br />
        Give the moments you love a place to stay.
      </p>
      <div className="journal-actions">
        <button className="primary dark" onClick={() => go(1)}>
          Open notebook <ArrowRight />
        </button>
        <button className="memory-link" onClick={() => go(LAST)}>
          <PenLine /> Write a memory
        </button>
      </div>
    </div>
  )
}

function navigateTo(root, page, at, distance, smooth = false) {
  if (page !== 4 || smooth) root.dispatchEvent(new Event('journal-jump'))
  const pin = root.querySelector('.journal-pin')
  const start = root.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(pin).top)
  const range = root.offsetHeight - pin.offsetHeight
  // Move the scroll track immediately. The hinged pages provide the transition.
  window.scrollTo({
    top: Math.round(start + (range * (distance ?? chapterStop(page, at))) / trackLength),
    behavior: smooth ? 'smooth' : 'instant',
  })
}

export default function Journal() {
  const root = useRef(null),
    paper = useRef(null),
    manual = useRef(0)
  const { reduce } = useSite(),
    { chapter, count } = useChapter(root, reduce, paper, manual)
  const intro = chapter === 0,
    writing = chapter === LAST
  useBookMotion(root, chapter, reduce)
  usePaste(root, chapter, count, reduce)
  const assembling = chapter > 0 && !writing && count < PIECES
  function advance() {
    if (assembling) navigateTo(root.current, chapter, count + 1)
    else go(chapter + 1)
  }
  function go(next) {
    if (next > LAST) root.current.dispatchEvent(new Event('journal-jump'))
    if (next > LAST)
      document.getElementById('explore')?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' })
    else navigateTo(root.current, Math.max(0, next))
  }
  return (
    <section
      className={'journal ' + (intro ? 'is-shut' : '') + (writing ? ' is-writing' : '')}
      ref={root}
      aria-label="A notebook of memories"
      data-chapter={chapter}
      data-pieces={count}
    >
      <div className="journal-pin">
        <div className="paper-ground" />
        {intro && <Intro go={go} />}
        {intro && (
          <div className="desk-pen" aria-hidden="true">
            <i />
            <b />
          </div>
        )}
        <div className="journal-stage">
          {chapters.map((data, index) => (
            <Notebook
              key={index}
              data={data}
              index={index}
              shown={!writing && index === Math.max(0, chapter - 1)}
            />
          ))}
        </div>
        {intro && <button className="cover-hit" aria-label="Open school diary" onClick={() => go(1)} />}
        {!intro && !writing && (
          <div className="chapter-heading" key={chapter}>
            <span className="journal-label">Chapter 0{chapter}</span>
            <h2>{labels[chapter]}</h2>
          </div>
        )}
        <Artwork
          ref={paper}
          active={writing}
          onBack={() => go(3)}
          onRoll={(rolled) =>
            navigateTo(root.current, LAST, null, rolled ? rollEnd + 0.25 : chapterStop(LAST), !reduce)
          }
          explore={() => go(LAST + 1)}
        />
        {!writing && (
          <nav className="page-nav" aria-label="Notebook chapters">
            <div className="page-index" aria-label={labels[chapter]}>
              <span>0{chapter + 1}</span>
              <div>
                {labels.map((name, i) => (
                  <button
                    key={name}
                    aria-label={'Go to ' + name}
                    aria-current={i === chapter ? 'step' : undefined}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              <span>05</span>
            </div>
            <button className="turn-hint" onClick={advance}>
              {assembling ? (
                <>
                  Scroll to add pieces{' '}
                  <b>
                    {count} / {PIECES}
                  </b>
                </>
              ) : (
                <>Scroll to turn the page</>
              )}{' '}
              <ArrowDown />
            </button>
            <div className="page-buttons">
              {assembling && (
                <button className="mobile-stick" onClick={advance}>
                  Stick next · {count}/{PIECES}
                </button>
              )}
              {!intro && (
                <button
                  className={assembling ? 'memory-link skip-paste' : 'memory-link'}
                  onClick={() => go(LAST)}
                >
                  Write a memory <PenLine />
                </button>
              )}
              <button
                className="circle"
                aria-label="Previous memory"
                disabled={intro}
                onClick={() => go(chapter - 1)}
              >
                <ArrowLeft />
              </button>
              <button className="circle" aria-label="Next memory" onClick={() => go(chapter + 1)}>
                <ArrowRight />
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  )
}
