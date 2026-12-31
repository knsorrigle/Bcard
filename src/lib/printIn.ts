import { gsap } from './gsap'

const CELL = 19
const ANGLE = (24 * Math.PI) / 180
/** Drawings in one print. Shown for about two screen frames each, like cartoons. */
const FRAMES = 28

/**
 * A panel prints itself: blank paper, then pink and blue dots a little out of register, then the picture
 * swells through until the dots meet. From the dot grid of the React Bits PixelTransition, turned into a halftone.
 * All those dots are too much to draw while the page moves, so the frames are drawn ahead and played back like a film.
 * Returns the cleanup.
 */
export function printIn(panel: HTMLElement) {
  panel.classList.add('blank')
  let run: gsap.core.Tween | undefined
  let film: Film | undefined
  const load = () => (film ??= borrow(panel.clientWidth, panel.clientHeight))
  // Not during the entrance of the page, that one needs every frame.
  const soon = setTimeout(load, 3000)
  const watch = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      clearTimeout(soon)
      run = print(panel, load())
      // Panels that arrive together print left to right.
      run.delay((Math.max(0, entry.boundingClientRect.left) / innerWidth) * 0.15)
    },
    { threshold: 0.22 },
  )
  watch.observe(panel)
  return () => {
    clearTimeout(soon)
    watch.disconnect()
    run?.progress(1)
    film?.giveBack()
    panel.classList.remove('blank')
  }
}

/** Runs in the gaps between screen frames. Safari has no such thing, so there it is a slow drip. */
const inGaps = (job: () => void) => {
  if (!('requestIdleCallback' in window)) {
    const id = setTimeout(job, 60)
    return () => clearTimeout(id)
  }
  const id = requestIdleCallback(job)
  return () => cancelIdleCallback(id)
}

type Film = { w: number; h: number; frame: (i: number) => HTMLCanvasElement; giveBack: () => void }
/** Panels of the same size share one film. */
const films = new Map<string, { film: Film; users: number }>()

function borrow(w: number, h: number): Film {
  const key = `${w}x${h}`
  const shelf = films.get(key) ?? { film: shoot(w, h, () => films.delete(key)), users: 0 }
  shelf.users++
  films.set(key, shelf)
  let mine = true
  return {
    ...shelf.film,
    giveBack: () => {
      if (mine && --shelf.users === 0) shelf.film.giveBack()
      mine = false
    },
  }
}

function shoot(w: number, h: number, onEmpty: () => void): Film {
  // Dots this big do not need every pixel of a phone.
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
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
  const develop = (t: number) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    const plate = (at: number, dx: number, dy: number, size: number) => {
      for (const { x, y, wait } of dots) {
        const r = gsap.utils.clamp(0, 1, (at - wait) / 0.42) * size
        if (r < 0.4) continue
        // One circle at a time. A single path with all of them takes longer to fill.
        ctx.beginPath()
        ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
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
    return canvas
  }

  const frames: HTMLCanvasElement[] = []
  const frame = (i: number) => (frames[i] ??= develop(i / FRAMES))
  // One per gap. Whatever is not ready when the panel arrives is drawn on the spot.
  let next = 0
  let stop = () => {}
  const drip = () => {
    if (next === FRAMES) return
    frame(next++)
    stop = inGaps(drip)
  }
  drip()
  return {
    w: w * dpr,
    h: h * dpr,
    frame,
    giveBack: () => {
      stop()
      frames.length = 0
      onEmpty()
    },
  }
}

function print(panel: HTMLElement, film: Film) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.className = 'ink'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = film.w
  canvas.height = film.h
  ctx.globalCompositeOperation = 'copy'

  const at = { frame: 0 }
  let shown = -1
  const show = () => {
    const next = Math.min(FRAMES - 1, Math.floor(at.frame))
    if (next === shown) return
    shown = next
    ctx.drawImage(film.frame(next), 0, 0)
  }
  show()
  panel.append(canvas)
  panel.classList.remove('blank')

  return gsap.to(at, {
    frame: FRAMES,
    duration: 1.15,
    ease: 'power1.in',
    onUpdate: show,
    onComplete: () => {
      canvas.remove()
      film.giveBack()
    },
  })
}
