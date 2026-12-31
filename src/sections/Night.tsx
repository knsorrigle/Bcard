import { useRef, useState } from 'react'
import { NightSky } from '../art/NightSky'
import { canMove, isTall } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'

const BUBBLES = [
  { line: 'one more pixel…', time: "it's 2:38 am" },
  { line: 'ok, ONE more', time: "it's 4:12 am" },
  { line: 'shipped.', time: 'good morning' },
]

/** Nog works through the night, then a planet in the lead colour rises and becomes the next section. */
export function Night() {
  const root = useRef<HTMLElement>(null)
  const [bubble, setBubble] = useState(0)

  useGSAP(
    (_, contextSafe) => {
      const tall = isTall()
      if (tall) {
        root.current!.querySelector('#nb')!.setAttribute('transform', 'translate(-300 -128)')
        root.current!.querySelector('#nh')!.setAttribute('transform', 'translate(-300 -70)')
      }
      if (!canMove()) return
      const lift = tall ? -70 : 0
      let current = 0
      const speak = contextSafe!((next: number) => {
        if (next === current) return
        current = next
        setBubble(next)
        if (next)
          gsap.fromTo(
            '#nb',
            { scale: 0.7 },
            { scale: 1, transformOrigin: '0% 100%', duration: 0.6, ease: 'elastic.out(1.2,.4)' },
          )
      })
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: ({ progress: p }) => speak(p < 0.24 ? 0 : p < 0.46 ? 1 : 2),
          },
        })
        .fromTo('#stars', { y: 0 }, { y: -150, duration: 1 }, 0)
        .fromTo(
          '#nh',
          { y: 60 + lift, scale: 0.8, transformOrigin: '50% 50%' },
          { y: -20 + lift, scale: tall ? 1.15 : 1.5, rotation: 20, duration: 1 },
          0,
        )
        .fromTo('#far', { y: 90 }, { y: -10, duration: 1 }, 0)
        .fromTo('#near', { y: 140 }, { y: 0, duration: 1 }, 0)
        .fromTo('#nn', { y: 30 }, { y: -26, scale: 1.08, transformOrigin: '50% 100%', duration: 1 }, 0)
        .to(
          '#planet',
          { y: () => -(innerHeight + Math.max(innerWidth, innerHeight) * 0.16), duration: 0.46, ease: 'power1.inOut' },
          0.54,
        )
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="night"
      className="scene"
      style={{ '--len': 300 }}
      aria-label="Nog working late on a Bangalore rooftop"
    >
      <div className="stage">
        <NightSky {...BUBBLES[bubble]} />
        <div id="planet" />
      </div>
    </section>
  )
}
