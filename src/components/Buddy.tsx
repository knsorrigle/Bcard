import { useEffect, useRef } from 'react'
import { NogFace } from '../art/icons'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'

/** What Nog says when a section takes over the screen. */
const LINES: Record<string, string> = {
  top: 'hire me',
  tapes: 'yes, really',
  night: 'that was last night',
  hi: 'poke the letters',
  crt: 'go on, type it',
  card: 'it flips',
  work: 'open one',
  make: 'pick one',
  win: "we don't talk about 2nd",
}

/** Nog in the corner: a one-tap link to the form, a scroll progress ring and a running commentary. */
export function Buddy() {
  const root = useRef<HTMLAnchorElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      if (!canMove()) return
      const ring = root.current!.querySelector('circle')!
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => ring.setAttribute('stroke-dashoffset', (1 - s.progress).toFixed(4)),
      })
    },
    { scope: root },
  )

  // Outside useGSAP, because the button has to work without motion too.
  useEffect(() => {
    const button = root.current!
    const text = bubble.current!
    const heroButton = document.querySelector('.bar .b')!
    let current = ''
    let talk: gsap.core.Timeline | undefined

    const look = () => {
      const middle = innerHeight * 0.55
      let id = ''
      for (const key in LINES) {
        // Sections overlap where one turns into the next. The first one that has not left yet has the floor.
        const section = document.getElementById(key)!
        const box = section.getBoundingClientRect()
        const here = box.top < middle && box.bottom > middle && !section.classList.contains('past')
        // The card lies on top of the computer for a whole screen, so it takes over as soon as it has arrived.
        if (here && (!id || (key === 'card' && box.top < innerHeight * 0.3))) id = key
      }
      // The hero has its own button on wide screens. Two on one screen is begging.
      if (id === 'top' && heroButton.getBoundingClientRect().bottom > 0) id = ''
      if (id === current) return
      current = id
      talk?.kill()
      button.classList.toggle('on', !!id)
      button.classList.toggle('pitch', id === 'top')
      if (!id) return
      if (!canMove()) {
        text.textContent = LINES[id]
        return
      }
      talk = gsap
        .timeline()
        .to(text, { scale: 0, duration: 0.12 })
        .add(() => void (text.textContent = LINES[id]))
        .to(text, { scale: 1, duration: 0.5, ease: 'back.out(2.4)', transformOrigin: '100% 50%' })
      // "hire me" stays up. Everything else is a passing remark.
      if (id !== 'top') talk.to(text, { scale: 0, duration: 0.25, ease: 'back.in(2)' }, '+=2.4')
    }
    // Measuring every section is slow, and nobody minds a remark that is a tenth of a second late.
    let waiting = 0
    const onScroll = () => {
      waiting ||= window.setTimeout(() => {
        waiting = 0
        look()
      }, 100)
    }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', look)
    look()
    return () => {
      talk?.kill()
      clearTimeout(waiting)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', look)
    }
  }, [])

  return (
    <a ref={root} id="bud" href="#talk" aria-label="Hire me: go to the form">
      <svg className="pr" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="#FF2D6F"
          strokeWidth="7"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset="1"
        />
      </svg>
      <NogFace />
      <span ref={bubble} id="bt" aria-hidden="true">
        hire me
      </span>
    </a>
  )
}
