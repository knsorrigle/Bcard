import { useRef, type FormEvent } from 'react'
import { explosion } from '../art/generated'
import { Junk } from '../art/Junk'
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
/** Where the next section turns up on the screen of the computer, starts to grow, and is the whole page. */
const [NEXT, GROW, FULL] = [0.53, 0.56, 0.86]
/** How much extra scroll the camera needs first, to back out of the headline. */
const BACK = 0.24

const { clamp, interpolate } = gsap.utils
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * The page so far turns out to be on the screen of an old computer. The visitor's boring website explodes into a loud
 * one, and the next section comes out of that same screen.
 */
export function Computer() {
  const root = useRef<HTMLElement>(null)
  const { business, setBusiness } = useSite()

  useScene(
    () => {
      if (!canMove()) return
      const section = root.current!
      const stage = section.querySelector<HTMLElement>('.stage')!
      const screen = section.querySelector('#scr rect')!
      const frame = section.querySelector<HTMLElement>('#frame')!
      const shards = gsap.utils.toArray<SVGGElement>('#boom .sh')
      const junk = gsap.utils.toArray<HTMLElement>('.jk')
      gsap.set(shards, { scale: 0, svgOrigin: '0 0' })
      gsap.set('#t2', { autoAlpha: 0 })

      // Both neighbours stand still behind and in front of this stage, see .turn and .deck in the styles. So where they
      // are on the screen is known, and all that is left is to fit them to the screen of the computer.
      const page = document.querySelector<HTMLElement>('#hi')!
      const deck = document.querySelector<HTMLElement>('.deck')!
      const size = { w: 0, h: 0, page: 0, deck: 0 }
      const measure = () => {
        size.w = stage.offsetWidth
        size.h = stage.offsetHeight
        size.page = page.offsetHeight
        size.deck = deck.offsetHeight
        page.style.setProperty('--stick', size.h - size.page + 'px')
      }

      /** An ink line around whatever is between the page and the screen of the computer. */
      const draw = (left: number, top: number, width: number, height: number, round: number) => {
        const line = 5
        const edges = [top, size.w - left - width, size.h - top - height, left]
        frame.style.visibility = 'visible'
        frame.style.clipPath = `inset(${edges.map((e) => e - line + 'px').join(' ')} round ${round + line}px)`
      }

      // The section above shrinks until its end is exactly the picture on the screen.
      const camera = { back: 0 }
      const backOut = () => {
        const { back } = camera
        const moving = back > 0 && back < 1
        page.classList.toggle('past', back === 1)
        page.classList.toggle('shrinks', moving)
        if (!moving) {
          page.style.transform = page.style.clipPath = ''
          return
        }
        const s = screen.getBoundingClientRect()
        const width = interpolate(size.w, s.width, back)
        const height = interpolate(size.h, s.height, back)
        const k = width / size.w
        const x = interpolate(0, s.left, back)
        const y = interpolate(size.h, s.bottom, back) - (size.h - size.page) - k * size.page
        page.style.transformOrigin = '0 0'
        page.style.transform = `translate(${x}px,${y}px) scale(${k})`
        page.style.clipPath = `inset(${size.page - height / k}px 0 0 round ${(back * 14) / k}px)`
        draw(x, interpolate(size.h, s.bottom, back) - height, width, height, back * 14)
      }

      // The section below scrolls into that screen like the next part of the loud website, and grows out of it.
      const grow = (progress: number) => {
        const up = smooth(clamp(0, 1, (progress - NEXT) / (GROW + 0.04 - NEXT)))
        const out = smooth(clamp(0, 1, (progress - GROW) / (FULL - GROW)))
        const moving = up > 0 && out < 1
        deck.classList.toggle('past', up === 0)
        deck.classList.toggle('shrinks', moving)
        if (!moving) {
          deck.style.transform = deck.style.clipPath = ''
          return
        }
        const s = screen.getBoundingClientRect()
        const box = {
          left: interpolate(s.left, 0, out),
          top: interpolate(s.top, 0, out),
          width: interpolate(s.width, size.w, out),
          height: interpolate(s.height, size.h, out),
        }
        const k = Math.max(box.width / size.w, box.height / size.h)
        const x = box.left + (box.width - k * size.w) / 2
        const y = box.top + (box.height - k * size.h) / 2 + (1 - up) * box.height
        const cut = [
          (box.top - y) / k,
          size.w - (box.left + box.width - x) / k,
          size.deck - (box.top + box.height - y) / k,
          (box.left - x) / k,
        ]
        if (out > 0) draw(box.left, box.top, box.width, box.height, (1 - out) * 14)
        deck.style.transformOrigin = '0 0'
        deck.style.transform = `translate(${x}px,${y}px) scale(${k})`
        deck.style.clipPath = `inset(${cut.map((c) => Math.max(0, c) + 'px').join(' ')} round ${((1 - out) * 14) / k}px)`
      }
      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)

      let loud = false
      const pop = gsap.timeline({ defaults: { ease: 'none' } })
      pop
        .fromTo('#mon', { scale: 0.93 }, { scale: 1, duration: 0.26 }, 0)
        .to('#dull', { y: -66, duration: 0.2 }, 0.03)
        // The first two are already there. The others cannot wait.
        .from(junk.slice(2), { scale: 0, duration: 0.05, stagger: 0.04, ease: 'back.out(1.8)' }, 0.01)
        .to(
          '#mon',
          { keyframes: { x: [0, -9, 11, -12, 9, -6, 0], rotation: [0, -1, 1.4, -1.6, 1, 0] }, duration: 0.07 },
          BANG - 0.07,
        )
        .set('#after', { visibility: 'visible' }, BANG)
        .to('#bg2', { clipPath: 'circle(120% at 50% 56%)', duration: 0.13, ease: 'power2.out' }, BANG)
        .to(
          junk,
          {
            x: (_, el: HTMLElement) => (el.offsetLeft + el.offsetWidth / 2 < innerWidth / 2 ? -0.7 : 0.7) * innerWidth,
            y: (i) => ((i % 3) - 1.2) * innerHeight * 0.5,
            rotation: (i) => (i % 2 ? 140 : -140),
            duration: 0.12,
            ease: 'power1.out',
          },
          BANG,
        )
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
        .to('#boom svg', { rotation: 14, scale: 1.12, transformOrigin: '50% 50%', duration: 0.5 }, 0.36)
        .to('#mon', { scale: 1.5, duration: FULL - GROW, ease: 'sine.in' }, GROW)
        .to('#t2', { autoAlpha: 0, y: -80, duration: 0.05 }, GROW + 0.04)
        .to({}, { duration: 1 - FULL }, FULL)
      const scene = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          const progress = clamp(0, 1, (scene.time() - BACK) / pop.duration())
          frame.style.visibility = 'hidden'
          backOut()
          grow(progress)
          if (progress > BANG !== loud) {
            loud = !loud
            if (loud) hit()
          }
        },
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      scene.to(camera, { back: 1, duration: BACK, ease: 'sine.inOut' }).add(pop)
      grow(0)

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', measure)
        for (const el of [page, deck]) {
          el.removeAttribute('style')
          el.classList.remove('past', 'shrinks')
        }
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
        <Junk />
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
        <div id="frame" />
      </div>
    </section>
  )
}
