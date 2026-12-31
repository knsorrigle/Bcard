import { useRef, type PointerEvent } from 'react'
import { ArrowIcon } from '../art/icons'
import { canMove, finePointer } from '../lib/env'
import { gsap } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { useSite } from '../lib/site'
import { useHeadingReveal } from '../lib/useHeadingReveal'
import { useScene } from '../lib/useScene'

const SERVICES = [
  {
    name: 'Brand sites',
    text: 'For a business that wants people to remember it after they close the tab.',
    need: 'a brand site',
    art: 'cafe',
    colour: 'var(--lead)',
  },
  {
    name: 'Landing pages',
    text: 'One page, one job: a launch, a café, a product or a waitlist.',
    need: 'a landing page',
    art: 'mandi',
    colour: '#35D6FF',
  },
  {
    name: 'Apps',
    text: 'Web and mobile, from the first screen to the backend.',
    need: 'a web or mobile app',
    art: 'date',
    colour: '#FF2D6F',
  },
  {
    name: 'Events',
    text: 'Registration sites, posters and ID cards for clubs, colleges and orgs.',
    need: 'an event site and posters',
    art: 'juke',
    colour: '#B8FF1F',
  },
  {
    name: '3D and motion',
    text: 'WebGL, Blender and scroll animation for a site that already exists.',
    need: '3D and motion',
    art: 'hole',
    colour: '#fff',
  },
]

/** Picking a service fills in the form and takes the visitor straight to it. */
export function Services() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const peek = useRef<HTMLDivElement>(null)
  const { setNeed } = useSite()

  useHeadingReveal(heading, 'right')
  useScene(
    (_, contextSafe) => {
      if (!canMove()) return
      // The projects left to the left, so the list comes in from the right.
      gsap.utils.toArray<HTMLElement>('.sv').forEach((row) => {
        gsap.from(row.children, {
          x: () => innerWidth,
          skewX: -24,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: row, start: 'top 104%', end: 'top 66%', scrub: 0.3, invalidateOnRefresh: true },
        })
      })
      if (!finePointer()) return

      // A preview of the work chases the mouse down the list.
      const box = peek.current!
      const x = gsap.quickTo(box, 'x', { duration: 0.5, ease: 'power3' })
      const y = gsap.quickTo(box, 'y', { duration: 0.5, ease: 'power3' })
      const tilt = gsap.quickTo(box, 'rotation', { duration: 0.6, ease: 'power3' })
      gsap.set(box, { scale: 0, autoAlpha: 0 })
      let lastX = 0
      const show = contextSafe((art: string) => {
        box.querySelector('use')!.setAttribute('href', `#${art}`)
        gsap.to(box, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(2)', overwrite: 'auto' })
      })
      const hide = contextSafe(() => {
        gsap.to(box, { scale: 0, autoAlpha: 0, duration: 0.25, overwrite: 'auto' })
      })
      const listening = new AbortController()
      const on = { signal: listening.signal }
      gsap.utils.toArray<HTMLElement>('.sv').forEach((row, i) => {
        row.addEventListener('mouseenter', () => show(SERVICES[i].art), on)
        row.addEventListener('mouseleave', hide, on)
        row.addEventListener(
          'mousemove',
          (e) => {
            x(Math.min(innerWidth - box.offsetWidth - 90, e.clientX + 26))
            y(e.clientY - box.offsetHeight / 2)
            tilt(gsap.utils.clamp(-16, 16, (e.clientX - lastX) * 1.2))
            lastX = e.clientX
          },
          on,
        )
      })
      return () => listening.abort()
    },
    { scope: root },
  )

  // The colour fills the row from whichever edge the pointer came in.
  const fillFrom = (e: PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--from', e.clientY < b.top + b.height / 2 ? '0%' : '100%')
  }
  const pick = (need: string) => {
    setNeed(need)
    scrollToTarget(document.getElementById('talk')!)
    document.getElementById('b-name')!.focus({ preventScroll: true })
  }

  return (
    <>
      <section ref={root} id="make">
        <h2 ref={heading}>What do you need?</h2>
        {SERVICES.map((s) => (
          <button
            key={s.name}
            className="sv"
            style={{ '--h': s.colour }}
            onPointerEnter={fillFrom}
            onClick={() => pick(s.need)}
          >
            <span>{s.name}</span>
            <p>{s.text}</p>
            <ArrowIcon />
          </button>
        ))}
      </section>
      <div ref={peek} id="peek" aria-hidden="true">
        <svg>
          <use href="#cafe" />
        </svg>
      </div>
    </>
  )
}
