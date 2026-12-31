import { useRef, type KeyboardEvent } from 'react'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { printIn } from '../lib/printIn'
import { scrollToTarget, scrollVelocity } from '../lib/scroll'
import { useHeadingReveal } from '../lib/useHeadingReveal'
import { useScene } from '../lib/useScene'
import { ComicPage, type ComicHandle } from './ComicPage'
import { PROJECTS, type Project } from './projects'

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true" transform={back ? 'scale(-1 1)' : undefined}>
    <path d="M5 20H33M21 8L33 20L21 32" fill="none" stroke="currentColor" strokeWidth="7" />
  </svg>
)

/** One project. On hover the scene splits into a four-colour print, on click it opens as a comic page. */
function Panel({ project, onOpen }: { project: Project; onOpen: (project: Project, from: HTMLElement) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { art, name, text } = project
  return (
    <article ref={ref} className="pn">
      <div className="im" aria-hidden="true" data-flip-id={art}>
        {['', 'pop', 'pop', 'pop', 'pop'].map((c, i) => (
          <svg key={i} className={c || undefined}>
            <use href={`#${art}`} />
          </svg>
        ))}
      </div>
      <h3>
        {/* The button covers the whole panel, see .op::after */}
        <button className="op" aria-haspopup="dialog" onClick={() => onOpen(project, ref.current!)}>
          {name}
        </button>
      </h3>
      <p>{text}</p>
      <em aria-hidden="true">Open it</em>
    </article>
  )
}

/** On wide screens scrolling down drives the strip sideways. Everywhere else it is a swipeable row. */
export function Work() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLSpanElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const drive = useRef<gsap.core.Tween>(null)
  const comic = useRef<ComicHandle>(null)

  useHeadingReveal(heading, 'right')
  useScene(
    () => {
      if (!canMove()) return
      // Panels that are already on screen have been seen, so they stay as they are.
      const unseen = [...strip.current!.querySelectorAll<HTMLElement>('.im')].filter(
        (panel) => panel.getBoundingClientRect().top > innerHeight,
      )
      const unprint = unseen.map(printIn)
      // The panels whip in from the right and slow down to exactly the speed the strip runs at from here on.
      const ride = strip.current!.parentElement
      const speed = 1.1
      const whip = (p: number) => 1 - ((1 - p) * innerHeight + (1 - p) ** 2 * innerWidth * speed) / far()
      const far = () => innerHeight + innerWidth * speed
      gsap.from(ride, {
        x: far,
        ease: whip,
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      })
      // The strip only hangs straight once the section fills the screen, so the keyboard takes the page there.
      const section = root.current!
      const settle = (e: FocusEvent) => {
        const focused = e.target as HTMLElement
        const panel = focused.closest<HTMLElement>('.pn')
        const sideways = document.documentElement.classList.contains('hz')
        if (!focused.matches(':focus-visible') || focused.closest('dialog') || (panel && sideways)) return
        if (section.getBoundingClientRect().top > 0) scrollToTarget(section, { duration: 0.5 })
        if (!panel) return
        // After the browser has done its own scrolling.
        requestAnimationFrame(() => {
          const row = strip.current!
          const edge = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft)
          row.scrollTo({ left: row.scrollLeft + panel.getBoundingClientRect().left - edge })
        })
      }
      section.addEventListener('focusin', settle)
      const mm = gsap.matchMedia()
      mm.add('(min-width:900px) and (min-height:560px)', () => {
        const row = strip.current!
        const html = document.documentElement
        const scenes = section.querySelectorAll('.pn .im')
        const distance = () => Math.max(0, row.scrollWidth - innerWidth * 1.06)
        const fit = () => section.style.setProperty('--len', String((distance() / innerHeight + 1) * 100))

        html.classList.add('hz')
        fit()
        ScrollTrigger.addEventListener('refreshInit', fit)
        const tween = gsap.to(row, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        })
        drive.current = tween

        // Past the last panel the strip lets go and leaves the way it was heading.
        gsap.fromTo(
          ride,
          { x: 0 },
          {
            x: () => -innerHeight - innerWidth * 0.6,
            ease: (p) => (p * innerHeight + p * p * innerWidth * 0.6) / (innerHeight + innerWidth * 0.6),
            immediateRender: false,
            scrollTrigger: {
              trigger: section,
              start: 'bottom bottom',
              end: 'bottom top',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          },
        )

        const skew = gsap.quickTo(scenes, 'skewX', { duration: 0.4, ease: 'power3' })
        let leaning = 0
        const lean = () => {
          const next = gsap.utils.clamp(-7, 7, scrollVelocity() * -0.12)
          if (next === leaning || section.classList.contains('far')) return
          leaning = next
          skew(next)
        }
        gsap.ticker.add(lean)

        // Tabbing to a panel scrolls the page to where that panel is on screen.
        const onFocus = (e: FocusEvent) => {
          const button = e.target as HTMLElement
          const panel = button.closest<HTMLElement>('.pn')
          // Coming back from the comic page also lands here, with the panel already in view.
          const { left, right } = button.getBoundingClientRect()
          if (!panel || !button.matches(':focus-visible') || (left > 0 && right < innerWidth)) return
          const { start, end } = tween.scrollTrigger!
          row.closest('.strip')!.scrollLeft = 0
          const first = (row.firstElementChild as HTMLElement).offsetLeft
          const at = Math.min(1, ((panel.offsetLeft - first) / distance()) * 0.9)
          scrollToTarget(start + (end - start) * at, { duration: 0.5 })
        }
        row.addEventListener('focusin', onFocus)

        return () => {
          html.classList.remove('hz')
          section.style.removeProperty('--len')
          gsap.ticker.remove(lean)
          ScrollTrigger.removeEventListener('refreshInit', fit)
          row.removeEventListener('focusin', onFocus)
          drive.current = null
          gsap.set([row, ...scenes], { clearProps: 'transform' })
        }
      })
      return () => {
        section.removeEventListener('focusin', settle)
        mm.revert()
        unprint.forEach((stop) => stop())
      }
    },
    { scope: root },
  )

  const step = (direction: 1 | -1) => {
    const row = strip.current!
    const width = (row.firstElementChild as HTMLElement).offsetWidth + 26
    const trigger = drive.current?.scrollTrigger
    if (trigger) {
      const to = gsap.utils.clamp(trigger.start, trigger.end, scrollY + direction * width)
      scrollToTarget(to, { duration: 0.7 })
    } else row.scrollBy({ left: direction * width, behavior: canMove() ? 'smooth' : 'auto' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    step(e.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <section ref={root} id="work" className="scene">
      <div className="stage">
        <div className="hd">
          <h2>
            <span className="spray">No</span>{' '}
            <span ref={heading} className="tx">
              Boring stuff
            </span>
          </h2>
          <div className="bs">
            <button className="b ar" aria-label="Previous project" onClick={() => step(-1)}>
              <Arrow back />
            </button>
            <button className="b ar" aria-label="Next project" onClick={() => step(1)}>
              <Arrow />
            </button>
          </div>
        </div>
        <div className="strip">
          <div>
            <div ref={strip} id="sc" tabIndex={0} role="region" aria-label="Projects" onKeyDown={onKeyDown}>
              {PROJECTS.map((p) => (
                <Panel key={p.name} project={p} onOpen={(project, from) => comic.current!.open(project, from)} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ComicPage ref={comic} />
    </section>
  )
}
