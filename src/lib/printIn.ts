import { gsap } from './gsap'

const CELL = 17
const ANGLE = (24 * Math.PI) / 180

/**
 * A panel prints itself: blank paper, then pink and blue dots a little out of register, then the picture
 * swells through until the dots meet. From the dot grid of the React Bits PixelTransition, turned into a halftone.
 * Returns the cleanup.
 */
export function printIn(panel: HTMLElement) {
  panel.classList.add('blank')
  let run: gsap.core.Tween | undefined
  const watch = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      run = print(panel)
      // Panels that arrive together print left to right.
      run.delay((Math.max(0, entry.boundingClientRect.left) / innerWidth) * 0.15)
    },
    { threshold: 0.22 },
  )
  watch.observe(panel)
  return () => {
    watch.disconnect()
    run?.progress(1)
    panel.classList.remove('blank')
  }
}

function print(panel: HTMLElement) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.className = 'ink'
  canvas.setAttribute('aria-hidden', 'true')

  const dpr = Math.min(devicePixelRatio || 1, 2)
  const w = panel.clientWidth
  const h = panel.clientHeight
  canvas.width = w * dpr
  canvas.height = h * dpr
  const css = getComputedStyle(document.documentElement)
  const [pink, blue] = ['--p', '--c'].map((name) => css.getPropertyValue(name))

  // A tilted grid, like a real screen. Each dot starts later the further it is from the corner the paper feeds from.
  const dots: { x: number; y: number; wait: number }[] = []
  const n = Math.ceil(Math.hypot(w, h) / CELL / 2) + 1
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const x = w / 2 + (i * Math.cos(ANGLE) - j * Math.sin(ANGLE)) * CELL
      const y = h / 2 + (i * Math.sin(ANGLE) + j * Math.cos(ANGLE)) * CELL
      if (x < -CELL || y < -CELL || x > w + CELL || y > h + CELL) continue
      dots.push({ x, y, wait: (x / w) * 0.75 + (y / h) * 0.25 })
    }

  const FULL = CELL * 0.76
  const plate = (at: number, dx: number, dy: number, size: number) => {
    ctx.beginPath()
    for (const { x, y, wait } of dots) {
      const r = gsap.utils.clamp(0, 1, (at - wait) / 0.42) * size
      if (r < 0.4) continue
      ctx.moveTo(x + dx + r, y + dy)
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2)
    }
    ctx.fill()
  }
  const draw = (t: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    // The three plates run one after the other.
    const at = t * 2.02
    ctx.fillStyle = blue
    plate(at, -3, 2, FULL * 0.62)
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = pink
    plate(at - 0.22, 3, -2, FULL * 0.62)
    ctx.globalCompositeOperation = 'destination-out'
    plate(at - 0.6, 0, 0, FULL)
  }
  draw(0)
  panel.append(canvas)
  panel.classList.remove('blank')

  const state = { t: 0 }
  return gsap.to(state, {
    t: 1,
    duration: 1.15,
    ease: 'power1.in',
    onUpdate: () => draw(state.t),
    onComplete: () => canvas.remove(),
  })
}
