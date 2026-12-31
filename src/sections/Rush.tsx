import { useRef } from 'react'
import { Tunnel } from '../art/Tunnel'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { addLoop } from '../lib/loops'
import { scrollToTarget } from '../lib/scroll'
import { useScene } from '../lib/useScene'

/** Size of the far end of the tunnel next to its mouth. Must match --far in the styles. */
const FAR = 0.24
/** How far the camera falls into the O before the O is bigger than any screen. */
const DEEP = 13
/** The inside of the O in the drawing: half its width and half its height, in drawing units. */
const HOLE = [49, 67]

const { clamp, interpolate } = gsap.utils
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * One camera move across three sections. It falls into the O of the name, rushes down a tunnel of words, and the far
 * end of the tunnel turns out to be the rooftop. The hero, this scene and the rooftop are pinned on top of each other.
 */
export function Rush() {
  const root = useRef<HTMLElement>(null)

  useScene(
    () => {
      if (!canMove()) return
      const section = root.current!
      const stage = section.querySelector<HTMLElement>('.stage')!
      const tunnel = section.querySelector<HTMLElement>('.tun')!
      const hero = document.querySelector<HTMLElement>('#top')!
      const nog = hero.querySelector<SVGElement>('#hn')!
      const night = document.querySelector<HTMLElement>('#night .stage')!
      const sky = night.querySelector('svg')!
      const runs = [...section.querySelectorAll<HTMLElement>('.run')].map((el) => {
        const wall = el.closest('.wall')!.classList
        const upright = wall.contains('up') || wall.contains('dn')
        return { el, upright, way: wall.contains('dn') || wall.contains('rt') ? 1 : -1, size: 1 }
      })

      const at = { w: 0, h: 0, x: 0, y: 0, rx: 0, ry: 0 }
      const measure = () => {
        at.w = stage.offsetWidth
        at.h = stage.offsetHeight
        for (const run of runs) run.size = (run.upright ? run.el.offsetHeight : run.el.offsetWidth) / 2
        // Where the hero comes to rest, and where the middle of its O is by then.
        const rest = Math.min(0, at.h - hero.offsetHeight)
        hero.style.setProperty('--rest', rest + 'px')
        section.style.setProperty('--over', -Math.min(at.h, hero.offsetHeight) + 'px')
        const svg = [...hero.querySelectorAll<SVGSVGElement>('.hs>.w,.hs>.m')].find((s) => s.getClientRects().length)!
        const unit = svg.clientWidth / svg.viewBox.baseVal.width
        let top = 0
        for (let el: HTMLElement | null = svg.parentElement; el && el !== hero; el = el.offsetParent as HTMLElement)
          top += el.offsetTop
        const pad = parseFloat(getComputedStyle(svg.parentElement!).paddingTop)
        const left = parseFloat(getComputedStyle(svg.parentElement!).paddingLeft)
        at.x = left + (218 + 115) * unit
        at.y = top + pad + 170 * unit
        at.rx = HOLE[0] * unit
        at.ry = HOLE[1] * unit
        hero.style.transformOrigin = nog.style.transformOrigin = `${at.x}px ${at.y}px`
        at.y += rest
      }

      // dive: into the O. drift: along the tunnel, slow enough to read. fly: out of the far end.
      const camera = { dive: 0, drift: 0, fly: 0 }
      let walked = 0
      const draw = () => {
        const { dive, drift, fly } = camera
        const zoom = DEEP ** dive
        const swing = smooth(clamp(0, 1, dive * 1.6))
        const x = interpolate(at.x, at.w / 2, swing)
        const y = interpolate(at.y, at.h / 2, swing)
        const open = clamp(0, 1, dive * 9)
        const inside = dive >= 1

        hero.classList.toggle('past', inside)
        // Only while it moves. A layer that keeps this hint also keeps its biggest size, and 13 times the hero is more
        // than a graphics card can hold: the browser drops the background and leaves holes.
        hero.classList.toggle('dives', dive > 0 && !inside)
        hero.style.transform = dive ? `translate(${x - at.x}px,${y - at.y}px) scale(${zoom})` : ''
        // He stands closer to the camera than the letters, so he leaves first.
        nog.style.scale = String(zoom ** 0.4)
        const hole = inside ? '' : `ellipse(${at.rx * zoom * open}px ${at.ry * zoom * open}px at ${x}px ${y}px)`
        stage.style.clipPath = night.style.clipPath = hole
        stage.style.visibility = dive && fly < 1 ? 'visible' : 'hidden'
        night.style.visibility = dive ? 'visible' : 'hidden'

        // The far end grows from FAR to the whole screen, and the rooftop is painted on it.
        const near = clamp(0.3, 1, (at.ry * zoom * 2.1) / at.h)
        const end = FAR ** (1 - fly)
        const p = at.w * 0.237
        const move = `translate(${x - at.w / 2}px,${y - at.h / 2}px) scale(${near})`
        tunnel.style.transform = `${move} perspective(${p}px) translateZ(${p / FAR - p / end}px)`
        sky.style.transform = end * near < 1 ? `${move} scale(${end})` : ''

        const travel = at.w * (dive * 1.5 + drift * 0.5 + fly * 1.6) + walked
        for (const { el, upright, way, size } of runs) {
          const step = (((way * travel) % size) - size) % size
          el.style.transform = upright ? `translate3d(0,${step}px,0)` : `translate3d(${step}px,0,0)`
        }
      }

      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)
      const move = gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35 },
          onUpdate: draw,
        })
        .to(camera, { dive: 1, duration: 0.5, ease: 'power1.in' }, 0)
        .to(camera, { drift: 1, duration: 0.3 }, 0.45)
        .to(camera, { fly: 1, duration: 0.32, ease: 'power1.inOut' }, 0.68)
      draw()

      // Tabbing into the hero must not fall into it, and tabbing back has to bring it back.
      const onFocus = (e: FocusEvent) => {
        const low = (e.target as Element).closest('.say')
        // After the browser has done its own scrolling.
        requestAnimationFrame(() => {
          const { start } = move.scrollTrigger!
          if (scrollY > start) scrollToTarget(low ? start : 0, { duration: 0.6 })
        })
      }
      hero.addEventListener('focusin', onFocus)

      // The words never quite stop.
      const idle = gsap.to({}, { duration: 1, repeat: -1 })
      let last = 0
      idle.eventCallback('onUpdate', () => {
        const now = gsap.ticker.time
        walked += at.w * 0.16 * Math.min(0.05, now - last)
        last = now
        if (camera.dive && camera.fly < 1) draw()
      })
      const stop = addLoop(idle, section)
      return () => {
        stop()
        hero.removeEventListener('focusin', onFocus)
        hero.classList.remove('past', 'dives')
        ScrollTrigger.removeEventListener('refreshInit', measure)
        for (const el of [hero, nog, stage, night, sky, tunnel]) el.removeAttribute('style')
      }
    },
    { scope: root },
  )

  return (
    <section ref={root} id="tapes" className="scene" style={{ '--len': 235 }} aria-label="Open for work">
      <div className="stage">
        <Tunnel />
      </div>
    </section>
  )
}
