import { gsap } from './gsap'
import { scrollVelocity } from './scroll'

/**
 * Everything that loops forever, so one button can stop all of it:
 * CSS animations (through --run), the tapes, and any GSAP loop passed to addLoop.
 */
let running = true
/** For loops that draw their own frames. */
export const isRunning = () => running
/** Each loop, and whether the thing it moves is on screen. */
const loops = new Map<gsap.core.Animation, boolean>()
const apply = (onScreen: boolean, loop: gsap.core.Animation) => void loop.paused(!(running && onScreen))

export function setRunning(next: boolean) {
  running = next
  document.documentElement.style.setProperty('--run', next ? 'running' : 'paused')
  loops.forEach(apply)
}

/** Pass the element it lives in, and the loop also rests while that is off screen. */
export function addLoop(loop: gsap.core.Animation, home: Element) {
  const watch = new IntersectionObserver(([entry]) => {
    loops.set(loop, entry.isIntersecting)
    apply(entry.isIntersecting, loop)
  })
  loops.set(loop, false)
  loop.pause()
  watch.observe(home)
  return () => {
    watch.disconnect()
    loops.delete(loop)
  }
}

type Tape = { el: HTMLElement; home: Element | null; speed: number; x: number; width: number }
const tapes = new Set<Tape>()

export function addTape(el: HTMLElement, speed: number) {
  const tape: Tape = { el, home: el.closest('section, footer'), speed, x: 0, width: 0 }
  tapes.add(tape)
  return () => void tapes.delete(tape)
}

export const measureTapes = () => tapes.forEach((t) => (t.width = t.el.scrollWidth / 2))

/** Tape speed, lean and direction follow the scroll. Returns the cleanup. */
export function startTapes() {
  let dir = 1
  let boost = 0
  const tick = (_time: number, dt: number) => {
    const v = scrollVelocity()
    if (Math.abs(v) > 0.5) dir = v > 0 ? 1 : -1
    boost += (Math.min(Math.abs(v), 60) * 0.16 - boost) * 0.1
    if (!running) return
    for (const t of tapes) {
      if (!t.width || t.home?.classList.contains('far')) continue
      t.x -= (t.speed * dir * (1 + boost) * Math.min(dt, 50)) / 1000
      t.x = ((t.x % t.width) - t.width) % t.width
      t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${(-dir * boost * 2.2).toFixed(2)}deg)`
    }
  }
  gsap.ticker.add(tick)
  addEventListener('resize', measureTapes)
  return () => {
    gsap.ticker.remove(tick)
    removeEventListener('resize', measureTapes)
  }
}
