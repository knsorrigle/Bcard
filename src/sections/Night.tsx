import { useRef, useState } from 'react'
import { NightSky } from '../art/NightSky'
import { canMove, isTall } from '../lib/env'
import { gsap } from '../lib/gsap'
import { addLoop } from '../lib/loops'
import { useScene } from '../lib/useScene'

const BUBBLES = [
  { line: 'one more pixel…', time: "it's 2:38 am" },
  { line: 'ok, ONE more', time: "it's 4:12 am" },
  { line: 'shipped.', time: 'good morning' },
]

/** Nog works until the sun is up, then a planet in the lead colour rises and becomes the next section. */
export function Night() {
  const root = useRef<HTMLElement>(null)
  const [bubble, setBubble] = useState(0)

  useScene(
    (_, contextSafe) => {
      const tall = isTall()
      if (tall) {
        root.current!.querySelector('#nb')!.setAttribute('transform', 'translate(-300 -128)')
        root.current!.querySelector('#nh')!.setAttribute('transform', 'translate(-300 -70)')
      }
      if (!canMove()) return
      const lift = tall ? -70 : 0
      const all = gsap.utils.toArray
      let current = 0
      const speak = contextSafe((next: number) => {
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

      const sky = all<SVGCircleElement>('#dawn circle')
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            // The first part of the pin belongs to the tunnel that ends on this rooftop.
            start: () => `top+=${innerHeight * 1.35} top`,
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: ({ progress: p }) => speak(p < 0.14 ? 0 : p < 0.28 ? 1 : 2),
          },
        })
        .fromTo('#stars', { y: 0 }, { y: -150, duration: 1 }, 0)
        .to('#stars', { opacity: 0, duration: 0.2 }, 0.16)
        .fromTo(
          '#nh',
          { y: 60 + lift, scale: 0.8, transformOrigin: '50% 50%' },
          { y: -20 + lift, scale: tall ? 1.15 : 1.5, rotation: 20, duration: 1 },
          0,
        )
        // The sun comes up as rings of flat colour, the hot ones first.
        .fromTo(
          sky,
          { scale: 0, svgOrigin: '720 700' },
          { scale: 1, duration: 0.34, stagger: { each: 0.022, from: 'end' }, ease: 'power2.out' },
          0.05,
        )
        // The city goes to bed one window at a time.
        .to(
          gsap.utils.shuffle(all<SVGRectElement>('.lit')),
          { opacity: 0, duration: 0.004, stagger: { amount: 0.36 } },
          0.03,
        )
        .fromTo('#nn', { '--on': 1 }, { '--on': 0, duration: 0.16 }, 0.18)
        .to('#beam', { autoAlpha: 0, duration: 0.16 }, 0.18)
        .fromTo('#far', { y: 90 }, { y: -10, duration: 1 }, 0)
        .fromTo('#near', { y: 140 }, { y: 0, duration: 1 }, 0)
        .fromTo('#nn', { y: 30 }, { y: -26, scale: 1.08, transformOrigin: '50% 100%', duration: 1 }, 0)
        // The camera that came down the tunnel is still creeping in.
        .fromTo('.stage>svg', { '--push': 1 }, { '--push': 1.12, duration: 1 }, 0)
        .to(
          '#planet',
          {
            y: () => -(innerHeight + Math.max(innerWidth, innerHeight) * 0.16),
            duration: 0.36,
            ease: 'power1.inOut',
          },
          0.33,
        )

      // Whatever is on that laptop, it changes a lot.
      const flicker = gsap.timeline({ repeat: -1, defaults: { ease: 'steps(1)' } })
      for (let i = 0; i < 16; i++) {
        const light = gsap.utils.random(0.3, 1)
        const duration = gsap.utils.random(0.05, 0.5)
        flicker.to('#beam path', { opacity: light * 0.34, duration }).to('#nn', { '--fl': light, duration }, '<')
      }
      return addLoop(flicker, root.current!)
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="night"
      className="scene"
      style={{ '--len': 400 }}
      aria-label="Nog working late on a Bangalore rooftop"
    >
      <div className="stage">
        <NightSky {...BUBBLES[bubble]} />
        <div id="planet" />
      </div>
    </section>
  )
}
