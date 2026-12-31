import { useRef, type FormEvent } from 'react'
import { explosion } from '../art/generated'
import { OldComputer } from '../art/OldComputer'
import { Shards } from '../components/Shards'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { hit } from '../lib/hit'
import { scrollToTarget } from '../lib/scroll'
import { useSite } from '../lib/site'
import { useScene } from '../lib/useScene'

/** Where in the scroll the boring website gives up. */
const BANG = 0.28
/** How much extra scroll the camera needs first, to back out of the headline. */
const BACK = 0.24

/**
 * The page so far turns out to be on the screen of an old computer. The visitor's boring website explodes into a loud
 * one, then the screen swallows the page.
 */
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

      // The section above shrinks until it is exactly the picture on the screen.
      const page = document.querySelector<HTMLElement>('#hi')!
      let top = 0
      const measure = () => void (top = section.offsetTop - page.offsetTop)
      const camera = { back: 0 }
      const backOut = () => {
        const { back } = camera
        page.classList.toggle('past', back === 1)
        if (back === 0 || back === 1) {
          page.style.transform = page.style.clipPath = ''
          return
        }
        const s = screen.getBoundingClientRect()
        const [w, h] = [innerWidth, innerHeight]
        const { interpolate } = gsap.utils
        const size = [interpolate(w, s.width, back), interpolate(h, s.height, back)]
        const middle = [interpolate(w / 2, s.left + s.width / 2, back), interpolate(h / 2, s.top + s.height / 2, back)]
        const k = size[0] / w
        // Where the page would be by now if it had only been scrolled.
        const y = section.getBoundingClientRect().top - top
        const cut = [h / 2 - size[1] / 2 / k - y, page.offsetHeight - (h / 2 + size[1] / 2 / k - y)]
        page.style.transformOrigin = '0 0'
        page.style.transform = `translate(${middle[0] - size[0] / 2}px,${middle[1] + k * (y - h / 2) - y}px) scale(${k})`
        page.style.clipPath = `inset(${cut[0]}px 0 ${Math.max(0, cut[1])}px round ${(back * 14) / k}px)`
      }
      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)

      let loud = false
      const scene = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: backOut,
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
      })
      const pop = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          const p = pop.progress()
          swallow(p)
          if (p > BANG !== loud) {
            loud = !loud
            if (loud) hit()
          }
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
      scene.to(camera, { back: 1, duration: BACK, ease: 'power2.inOut' }).add(pop)

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure)
        page.removeAttribute('style')
        page.classList.remove('past')
      }
    },
    { scope: root },
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!canMove()) return
    const { top, height } = root.current!.getBoundingClientRect()
    scrollToTarget(scrollY + top + ((height - innerHeight) * (BACK + 0.5)) / (BACK + 1), { duration: 1.6 })
  }

  // Reached with the keyboard, the form may still be under the shrinking page.
  const onFocus = () => {
    const { top, height } = root.current!.getBoundingClientRect()
    const clear = scrollY + top + (height - innerHeight) * ((BACK + 0.04) / (BACK + 1))
    if (canMove() && scrollY < clear) scrollToTarget(clear, { duration: 0.5 })
  }

  return (
    <section ref={root} id="crt" className="scene" style={{ '--len': 350 }}>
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
          <form id="biz" onSubmit={onSubmit} onFocus={onFocus}>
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
