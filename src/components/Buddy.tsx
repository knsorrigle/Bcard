import { useRef } from 'react'
import { NogFace } from '../art/icons'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'

/** What Nog says when a section takes over the screen. */
const LINES: Record<string, string> = {
  tapes: 'yes, really',
  night: 'that was last night',
  hi: 'poke the letters',
  crt: 'keep scrolling…',
  card: 'it flips',
  work: 'hover these',
  make: 'pick one',
  win: "we don't talk about 2nd",
}

/** Nog in the corner: a one-tap link to the form, a scroll progress ring and a running commentary. */
export function Buddy() {
  const root = useRef<HTMLAnchorElement>(null)
  const bubble = useRef<HTMLSpanElement>(null)

  useGSAP(
    (_, contextSafe) => {
      if (!canMove()) return
      const ring = root.current!.querySelector('circle')!
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => ring.setAttribute('stroke-dashoffset', (1 - s.progress).toFixed(4)),
      })

      let current = ''
      let talk: gsap.core.Timeline | undefined
      const look = contextSafe!(() => {
        const middle = innerHeight * 0.55
        let id = ''
        for (const key in LINES) {
          const box = document.getElementById(key)!.getBoundingClientRect()
          if (box.top < middle && box.bottom > middle) id = key
        }
        if (id === current) return
        current = id
        talk?.kill()
        root.current!.classList.toggle('on', !!id)
        if (!id) return
        talk = gsap
          .timeline()
          .to(bubble.current, { scale: 0, duration: 0.12 })
          .add(() => void (bubble.current!.textContent = LINES[id]))
          .to(bubble.current, { scale: 1, duration: 0.5, ease: 'back.out(2.4)', transformOrigin: '100% 50%' })
          .to(bubble.current, { scale: 0, duration: 0.25, ease: 'back.in(2)' }, '+=2.4')
      })
      addEventListener('scroll', look, { passive: true })
      look()
      return () => removeEventListener('scroll', look)
    },
    { scope: root },
  )

  return (
    <a ref={root} id="bud" href="#talk" aria-label="Say hi to Rohith">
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
      <span ref={bubble} id="bt">
        hey
      </span>
    </a>
  )
}
