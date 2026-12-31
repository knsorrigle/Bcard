import { useRef, type KeyboardEvent } from 'react'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { scrollToTarget, scrollVelocity } from '../lib/scroll'
import { useHeadingReveal } from '../lib/useHeadingReveal'

type Project = { art: string; name: string; text: string; href?: string; link?: string }

const SITE = 'https://singularity0.vip'
const PROJECTS: Project[] = [
  {
    art: 'cafe',
    name: 'Malnad Mist',
    text: 'Landing page for a café. Designed, built and put online for a real client.',
  },
  {
    art: 'hole',
    name: 'Event Horizon',
    text: 'My portfolio is a live 3D black hole, and the projects orbit it.',
    href: SITE,
    link: 'Fall in ↗',
  },
  {
    art: 'juke',
    name: 'Earth Jukebox',
    text: "Turns NASA's Earth data into sound. Won our local NASA Space Apps event.",
    href: `${SITE}/work/earth-jukebox`,
  },
  {
    art: 'mandi',
    name: 'Moulya',
    text: 'Shows farmers live mandi prices and how much of the shop price they actually kept.',
    href: `${SITE}/work/moulya`,
  },
  {
    art: 'date',
    name: 'Align',
    text: 'A dating app where effort counts for more than swiping. Being tested in Bangalore.',
    href: `${SITE}/work/align`,
  },
  {
    art: 'shade',
    name: 'MetalShade',
    text: 'Open-source Mac app that regrades how games look while you play them.',
    href: `${SITE}/work/metalshade`,
  },
]

/** One project. On hover the scene splits into a four-colour print. */
function Panel({ art, name, text, href, link = 'See the project ↗' }: Project) {
  const body = (
    <>
      <div className="im" aria-hidden="true">
        {['', 'pop', 'pop', 'pop', 'pop'].map((c, i) => (
          <svg key={i} className={c || undefined}>
            <use href={`#${art}`} />
          </svg>
        ))}
      </div>
      <h3>{name}</h3>
      <p>{text}</p>
      {href && <em>{link}</em>}
    </>
  )
  return href ? (
    <a className="pn" href={href} target="_blank" rel="noopener">
      {body}
    </a>
  ) : (
    <div className="pn">{body}</div>
  )
}

/** On wide screens scrolling down drives the strip sideways. Everywhere else it is a swipeable row. */
export function Work() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLSpanElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const drive = useRef<gsap.core.Tween>(null)

  useHeadingReveal(heading)
  useGSAP(
    () => {
      if (!canMove()) return
      const mm = gsap.matchMedia()
      mm.add('(min-width:900px) and (min-height:560px)', () => {
        const section = root.current!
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

        const skew = gsap.quickTo(scenes, 'skewX', { duration: 0.4, ease: 'power3' })
        const lean = () => void skew(gsap.utils.clamp(-7, 7, scrollVelocity() * -0.12))
        gsap.ticker.add(lean)

        // Tabbing to a panel scrolls the page to where that panel is on screen.
        const onFocus = (e: FocusEvent) => {
          const panel = (e.target as Element).closest<HTMLElement>('.pn')
          if (!panel?.matches(':focus-visible')) return
          const { start, end } = tween.scrollTrigger!
          row.parentElement!.scrollLeft = 0
          const at = Math.min(1, (panel.offsetLeft / distance()) * 0.9)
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
      return () => mm.revert()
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
              ←
            </button>
            <button className="b ar" aria-label="Next project" onClick={() => step(1)}>
              →
            </button>
          </div>
        </div>
        <div className="strip">
          <div ref={strip} id="sc" tabIndex={0} role="region" aria-label="Projects" onKeyDown={onKeyDown}>
            {PROJECTS.map((p) => (
              <Panel key={p.name} {...p} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
