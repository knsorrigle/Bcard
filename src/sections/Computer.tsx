import { useRef } from 'react'
import { explosion } from '../art/generated'
import { OldComputer } from '../art/OldComputer'
import { Shards } from '../components/Shards'
import { canMove } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'

/** A boring website explodes into a loud one, then its screen swallows the page. */
export function Computer() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!canMove()) return
      const section = root.current!
      const screen = section.querySelector('#scr rect')!
      const flood = section.querySelector<HTMLElement>('#flood')!
      const shards = gsap.utils.toArray<SVGGElement>('#boom .sh')
      gsap.set(shards, { scale: 0, svgOrigin: '0 0' })
      gsap.set('#t2', { autoAlpha: 0 })

      // The flood starts as the exact shape of the screen and grows to the edges of the stage.
      const swallow = (progress: number) => {
        const a = gsap.utils.clamp(0, 1, (progress - 0.74) / 0.24)
        if (a === 0) {
          flood.style.visibility = 'hidden'
          return
        }
        const k = 1 - a * a * (3 - 2 * a)
        const s = screen.getBoundingClientRect()
        const f = flood.getBoundingClientRect()
        const edges = [s.top - f.top, f.right - s.right, f.bottom - s.bottom, s.left - f.left]
        flood.style.visibility = 'visible'
        flood.style.clipPath = `inset(${edges.map((e) => Math.max(0, e * k) + 'px').join(' ')} round ${16 * k}px)`
      }

      const pop = gsap.timeline({
        defaults: { ease: 'none' },
        // On the timeline, not the trigger: the scrub keeps easing after the scroll has stopped.
        onUpdate: () => swallow(pop.progress()),
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
        },
      })
      pop
        .fromTo('#mon', { scale: 0.82 }, { scale: 0.94, duration: 0.3 }, 0)
        .to('#dull', { y: -66, duration: 0.22 }, 0.04)
        .to(
          '#mon',
          { keyframes: { x: [0, -9, 11, -12, 9, -6, 0], rotation: [0, -1, 1.4, -1.6, 1, 0] }, duration: 0.08 },
          0.24,
        )
        .set('#after', { visibility: 'visible' }, 0.32)
        .to('#bg2', { clipPath: 'circle(120% at 50% 56%)', duration: 0.14, ease: 'power2.out' }, 0.32)
        .to(
          shards,
          {
            scale: () => Math.max(1, innerWidth / 1300),
            duration: 0.12,
            stagger: { amount: 0.05, from: 'random' },
            ease: 'back.out(1.6)',
          },
          0.32,
        )
        .to('#mon', { scale: 1.05, duration: 0.1, ease: 'back.out(3)' }, 0.32)
        .to('#t1', { autoAlpha: 0, y: -60, duration: 0.03 }, 0.31)
        .fromTo('#t2', { scale: 2.2 }, { autoAlpha: 1, scale: 1, duration: 0.09, ease: 'back.out(1.6)' }, 0.34)
        .to('#boom svg', { rotation: 14, scale: 1.12, transformOrigin: '50% 50%', duration: 0.5 }, 0.46)
        .to('#mon', { scale: 1.5, duration: 0.26, ease: 'power1.in' }, 0.74)
        .to('#t2', { autoAlpha: 0, y: -80, duration: 0.06 }, 0.74)
    },
    { scope: root },
  )

  return (
    <section ref={root} id="crt" className="scene" style={{ '--len': 360 }}>
      <div className="stage">
        <div id="bg2">
          <i className="dots" />
        </div>
        <div id="boom" aria-hidden="true">
          <svg viewBox="-1000 -1000 2000 2000">
            <Shards shards={explosion} />
          </svg>
        </div>
        <h2 id="t1">Your website right now</h2>
        <h2 id="t2">Your website after me</h2>
        <div id="mon">
          <OldComputer />
        </div>
        <div id="flood" />
      </div>
    </section>
  )
}
