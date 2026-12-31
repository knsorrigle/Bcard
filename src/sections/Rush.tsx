import { useRef } from 'react'
import { Tunnel } from '../art/Tunnel'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { addLoop } from '../lib/loops'
import { scrollToTarget } from '../lib/scroll'
import { useScene } from '../lib/useScene'

/** Size of the far end of the tunnel next to its mouth. Must match --far in the styles. */
const FAR = 0.24
/** How far the camera falls into the O before the hole in it is bigger than any screen. */
const DEEP = 15
/** The O in the drawing, in drawing units: its middle, half its width and height, and the same for the hole in it. */
const O = { x: 115, y: 170, rx: 115, ry: 170, holeX: 49, holeY: 67 }

const { clamp, interpolate } = gsap.utils
const smooth = (t: number) => t * t * (3 - 2 * t)
/** The rest of the hero follows the O, but never gets twice as big. That is what a graphics card can hold. */
const follow = (zoom: number) => 1 + 0.8 * (1 - Math.exp((1 - zoom) / 0.8))

/**
 * One camera move across three sections. The O of the name comes at the camera and eats the page, a tunnel of words
 * rushes past inside it, and the far end of the tunnel turns out to be the rooftop. The hero, this scene and the
 * rooftop are pinned on top of each other. The O that grows is a drawing the size of the screen: scaling the hero
 * itself that far up runs the browser out of graphics memory, and the hero comes back black.
 */
export function Rush() {
  const root = useRef<HTMLElement>(null)

  useScene(
    () => {
      if (!canMove()) return
      const section = root.current!
      const stage = section.querySelector<HTMLElement>('.stage')!
      const bore = section.querySelector<HTMLElement>('.bore')!
      const tunnel = section.querySelector<HTMLElement>('.tun')!
      const rim = section.querySelector<SVGSVGElement>('.rim')!
      const ring = rim.querySelector('g')!
      const hero = document.querySelector<HTMLElement>('#top')!
      const nog = hero.querySelector<SVGElement>('#hn')!
      const night = document.querySelector<HTMLElement>('#night .stage')!
      const sky = night.querySelector('svg')!
      const rays = hero.querySelector<HTMLElement>('#rays')!
      const spin = gsap.getTweensOf(rays)[0]
      const runs = [...section.querySelectorAll<HTMLElement>('.run')].map((el) => {
        const wall = el.closest('.wall')!.classList
        const upright = wall.contains('up') || wall.contains('dn')
        return { el, upright, way: wall.contains('dn') || wall.contains('rt') ? 1 : -1, size: 1 }
      })

      /** The middle of the O, the size of a drawing unit, the zoom at which the O covers the screen, and Nog's way out. */
      const at = { w: 0, h: 0, x: 0, y: 0, unit: 1, full: 1, outX: 0, outY: 0 }
      const measure = () => {
        at.w = stage.offsetWidth
        at.h = stage.offsetHeight
        for (const run of runs) run.size = (run.upright ? run.el.offsetHeight : run.el.offsetWidth) / 2
        // Where the hero comes to rest, and where the middle of its O is by then.
        const rest = Math.min(0, at.h - hero.offsetHeight)
        hero.style.setProperty('--rest', rest + 'px')
        section.style.setProperty('--over', -Math.min(at.h, hero.offsetHeight) + 'px')
        const svg = [...hero.querySelectorAll<SVGSVGElement>('.hs>.w,.hs>.m')].find((s) => s.getClientRects().length)!
        at.unit = svg.clientWidth / svg.viewBox.baseVal.width
        let top = 0
        for (let el: HTMLElement | null = svg.parentElement; el && el !== hero; el = el.offsetParent as HTMLElement)
          top += el.offsetTop
        const { paddingTop, paddingLeft } = getComputedStyle(svg.parentElement!)
        at.x = parseFloat(paddingLeft) + (218 + O.x) * at.unit
        at.y = top + parseFloat(paddingTop) + O.y * at.unit
        at.full = Math.hypot(at.w / 2 / (O.rx * at.unit), at.h / 2 / (O.ry * at.unit)) * 1.03
        // Straight away from the O, wherever he stands on this screen.
        const across = at.w / 2 - at.x
        const down = nog.clientHeight * 0.6
        const far = Math.hypot(across, down)
        at.outX = (across / far) * O.rx * at.unit
        at.outY = (down / far) * O.ry * at.unit
        hero.style.transformOrigin = `${at.x}px ${at.y}px`
        at.y += rest
      }

      let walked = 0
      const camera = { t: 0 }
      // The words never quite stop, and run at one speed until the camera takes off for the far end.
      const walk = () => {
        const travel = at.w * (camera.t * 2.6 + fly() * 1.2) + walked
        for (const { el, upright, way, size } of runs) {
          const step = (((way * travel) % size) - size) % size
          el.style.transform = upright ? `translate3d(0,${step}px,0)` : `translate3d(${step}px,0,0)`
        }
      }
      // Every part of the move is a smooth function of the scroll, and the next part starts before the last one ends.
      const dive = () => Math.min(1, camera.t / 0.52) ** 1.5
      const fly = () => smooth(clamp(0, 1, (camera.t - 0.5) / 0.5))
      const draw = () => {
        const into = dive()
        const zoom = DEEP ** into
        const swing = smooth(clamp(0, 1, into * 1.6))
        const x = interpolate(at.x, at.w / 2, swing)
        const y = interpolate(at.y, at.h / 2, swing)
        const open = clamp(0, 1, into * 9)
        const inside = into >= 1
        const covered = swing === 1 && zoom >= at.full
        const moving = into > 0 && !covered

        hero.classList.toggle('past', covered)
        if (moving !== hero.classList.contains('dives')) {
          // Only while it moves, because a layer with this hint also keeps the biggest size it ever had. The rays stop
          // turning for that long, which lets the browser paint them into the hero instead of keeping them apart.
          hero.classList.toggle('dives', moving)
          hero.style.setProperty('--turn', gsap.getProperty(rays, 'rotation') + 'deg')
          spin?.timeScale(moving ? 0 : 1)
        }
        const size = follow(zoom)
        hero.style.transform = moving ? `translate(${x - at.x}px,${y - at.y}px) scale(${size})` : ''
        // He is standing closer to the camera than the letters, so he goes first.
        const push = (zoom - 1) / size
        nog.style.transform = moving ? `translate(${at.outX * push}px,${at.outY * push}px)` : ''

        rim.style.visibility = into > 0 && !inside ? 'visible' : 'hidden'
        const u = at.unit * zoom
        ring.setAttribute('transform', `matrix(${u} 0 0 ${u} ${x - O.x * u} ${y - O.y * u})`)
        const hole = inside ? '' : `ellipse(${O.holeX * u * open}px ${O.holeY * u * open}px at ${x}px ${y}px)`
        bore.style.clipPath = night.style.clipPath = hole
        bore.style.visibility = into && camera.t < 1 ? 'visible' : 'hidden'
        night.style.visibility = into ? 'visible' : 'hidden'

        // The mouth of the tunnel always covers the hole. The far end grows from FAR to the whole screen, and the
        // rooftop is painted on it.
        const mouth = interpolate(0.3, 1, smooth(clamp(0, 1, (into - 0.1) / 0.5)))
        const near = Math.min(1, Math.max(mouth, ((O.holeY * u) / at.h) * 2.05, ((O.holeX * u) / at.w) * 2.05))
        const end = FAR ** (1 - fly())
        const p = at.w * 0.237
        const move = `translate(${x - at.w / 2}px,${y - at.h / 2}px) scale(${near})`
        tunnel.style.transform = `${move} perspective(${p}px) translateZ(${p / FAR - p / end}px)`
        sky.style.transform = end * near < 1 ? `${move} scale(${end})` : ''
        walk()
      }

      measure()
      ScrollTrigger.addEventListener('refreshInit', measure)
      const move = gsap.to(camera, {
        t: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
      })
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

      const idle = gsap.to({}, { duration: 1, repeat: -1 })
      let last = 0
      idle.eventCallback('onUpdate', () => {
        const now = gsap.ticker.time
        walked += at.w * 0.16 * Math.min(0.05, now - last)
        last = now
        if (camera.t > 0 && camera.t < 1) walk()
      })
      const stop = addLoop(idle, section)
      return () => {
        stop()
        hero.removeEventListener('focusin', onFocus)
        hero.classList.remove('past', 'dives')
        spin?.timeScale(1)
        ScrollTrigger.removeEventListener('refreshInit', measure)
        for (const el of [hero, nog, bore, rim, night, sky, tunnel]) el.removeAttribute('style')
      }
    },
    { scope: root },
  )

  return (
    <section ref={root} id="tapes" className="scene" style={{ '--len': 235 }} aria-label="Open for work">
      <div className="stage">
        <div className="bore">
          <Tunnel />
        </div>
        {/* The O of the name, as big as it needs to be. */}
        <svg className="rim" aria-hidden="true">
          <g>
            <path
              d="M0 170A115 170 0 0 1 230 170A115 170 0 0 1 0 170ZM66 170A49 67 0 0 0 164 170A49 67 0 0 0 66 170Z"
              fillRule="evenodd"
            />
            <use href="#ringO" />
          </g>
        </svg>
      </div>
    </section>
  )
}
