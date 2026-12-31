import { useRef, type FormEvent } from 'react'
import { explosion } from '../art/generated'
import { OldComputer } from '../art/OldComputer'
import { Shards } from '../components/Shards'
import { canMove } from '../lib/env'
import { gsap } from '../lib/gsap'
import { scrollToTarget } from '../lib/scroll'
import { useSite } from '../lib/site'
import { play } from '../lib/sound'
import { useScene } from '../lib/useScene'

/** Where in the scroll the boring website gives up. */
const BANG = 0.28

/** The visitor's boring website explodes into a loud one, then its screen swallows the page. */
export function Computer() {
  const root = useRef<HTMLElement>(null)
  const { business, setBusiness } = useSite()

  useScene(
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
        const a = gsap.utils.clamp(0, 1, (progress - 0.62) / 0.16)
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

      let loud = false
      const pop = gsap.timeline({
        defaults: { ease: 'none' },
        // On the timeline, not the trigger: the scrub keeps easing after the scroll has stopped.
        onUpdate: () => {
          const p = pop.progress()
          swallow(p)
          if (p > BANG !== loud) {
            loud = !loud
            if (loud) play('slam')
          }
        },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
        },
      })
      pop
        .fromTo('#mon', { scale: 0.93 }, { scale: 1, duration: 0.26 }, 0)
        .to('#dull', { y: -66, duration: 0.2 }, 0.03)
        .to(
          '#mon',
          { keyframes: { x: [0, -9, 11, -12, 9, -6, 0], rotation: [0, -1, 1.4, -1.6, 1, 0] }, duration: 0.07 },
          BANG - 0.07,
        )
        .set('#after', { visibility: 'visible' }, BANG)
        .to('#bg2', { clipPath: 'circle(120% at 50% 56%)', duration: 0.13, ease: 'power2.out' }, BANG)
        .to(
          shards,
          {
            scale: () => Math.max(1, innerWidth / 1300),
            duration: 0.11,
            stagger: { amount: 0.04, from: 'random' },
            ease: 'back.out(1.6)',
          },
          BANG,
        )
        .to('#mon', { scale: 1.08, duration: 0.1, ease: 'back.out(3)' }, BANG)
        .to('#t1,#biz', { autoAlpha: 0, y: -60, duration: 0.03 }, BANG - 0.01)
        .fromTo('#t2', { scale: 2.2 }, { autoAlpha: 1, scale: 1, duration: 0.08, ease: 'back.out(1.6)' }, BANG + 0.02)
        .to('#boom svg', { rotation: 14, scale: 1.12, transformOrigin: '50% 50%', duration: 0.4 }, 0.4)
        .to('#mon', { scale: 1.5, duration: 0.2, ease: 'power1.in' }, 0.62)
        .to('#t2', { autoAlpha: 0, y: -80, duration: 0.05 }, 0.62)
        .to({}, { duration: 0.18 }, 0.82)
    },
    { scope: root },
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canMove()) return
    const { top, height } = root.current!.getBoundingClientRect()
    scrollToTarget(scrollY + top + (height - innerHeight) * 0.5, { duration: 1.6 })
  }

  return (
    <section ref={root} id="crt" className="scene" style={{ '--len': 300 }}>
      <div className="stage">
        <div id="bg2">
          <i className="dots" />
        </div>
        <div id="boom" aria-hidden="true">
          <svg viewBox="-1000 -1000 2000 2000">
            <Shards shards={explosion} />
          </svg>
        </div>
        <div className="tt">
          <h2 id="t1">Your website right now</h2>
          <h2 id="t2">Your website after me</h2>
          <form id="biz" onSubmit={onSubmit}>
            <label htmlFor="biz-name">What's your business called?</label>
            <input
              id="biz-name"
              placeholder="Company Name"
              maxLength={24}
              autoComplete="organization"
              enterKeyHint="go"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
            />
            <button className="b">Fix it</button>
          </form>
        </div>
        <div id="mon">
          <OldComputer name={business.trim()} />
        </div>
        <div id="flood" />
      </div>
    </section>
  )
}
