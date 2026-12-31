import { gsap } from './gsap'
import { play } from './sound'

/** Half of the ink outline, which is part of how big a balloon looks. */
const SKIN = 50
const STEP = 1 / 120

type Balloon = {
  el: SVGGElement
  /** Where it rests, and how wide it is from the middle. */
  cx: number
  cy: number
  r: number
  /** Offset from rest, and speed. */
  x: number
  y: number
  vx: number
  vy: number
  /** Lean, in radians. */
  a: number
  va: number
  /** How much the rubber is stretched along x, across, and along y. Negative is squashed. */
  xx: number
  xy: number
  yy: number
  vxx: number
  vxy: number
  vyy: number
  /** Where the finger is pulling it to. */
  pull: { x: number; y: number } | null
}

/** Push the rubber out along a direction and in across it, the way a balloon keeps its volume. */
function deform(b: Balloon, nx: number, ny: number, amount: number) {
  const across = amount * -0.55
  b.vxx += nx * nx * amount + ny * ny * across
  b.vyy += ny * ny * amount + nx * nx * across
  b.vxy += nx * ny * (amount - across)
}

/** Balloons on springs: they bump, squash against each other, stretch when dragged and snap back. */
export function inflate(svg: SVGSVGElement) {
  const balloons: Balloon[] = [...svg.querySelectorAll<SVGGElement>('.bp')].map((el) => {
    const box = el.getBBox()
    return {
      el,
      cx: box.x + box.width / 2,
      cy: box.y + box.height / 2,
      r: box.width / 2 + SKIN,
      ...{ x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, xx: 0, xy: 0, yy: 0, vxx: 0, vxy: 0, vyy: 0 },
      pull: null,
    }
  })
  // Neighbours touch at rest, so they only push once they are closer than that.
  const pairs = balloons.flatMap((a, i) =>
    balloons.slice(i + 1).map((b) => ({ a, b, rest: Math.min(a.r + b.r, (b.cx - a.cx) * 0.985), touching: false })),
  )

  const step = (dt: number) => {
    for (const p of pairs) {
      const { a, b } = p
      const dx = b.cx + b.x - a.cx - a.x
      // They are tall, so passing above or below counts for less.
      const dy = (b.cy + b.y - a.cy - a.y) * 0.75
      const gap = Math.hypot(dx, dy) || 1
      const squeeze = p.rest - gap
      if (squeeze <= 0) {
        p.touching = false
        continue
      }
      const nx = dx / gap
      const ny = dy / gap
      const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
      if (!p.touching && hit > 170) play('boing')
      p.touching = true
      const push = (squeeze * 620 + Math.max(0, hit) * 5) * dt
      if (!a.pull) {
        a.vx -= nx * push
        a.vy -= ny * push
      }
      if (!b.pull) {
        b.vx += nx * push
        b.vy += ny * push
      }
      deform(a, nx, ny, -squeeze * 3.4 * dt)
      deform(b, nx, ny, -squeeze * 3.4 * dt)
    }

    for (const b of balloons) {
      let tx = 0
      let ty = 0
      let k = 95
      let c = 5
      if (b.pull) {
        // Held at the far end: the middle only comes part of the way and the rubber does the rest.
        const far = Math.hypot(b.pull.x, b.pull.y) || 1
        const reach = 300 * (1 - Math.exp(-far / 300))
        tx = (b.pull.x / far) * reach * 0.62
        ty = (b.pull.y / far) * reach * 0.62
        k = 520
        c = 34
        deform(b, b.pull.x / far, b.pull.y / far, reach * 1.45 * dt)
      }
      b.vx += ((tx - b.x) * k - b.vx * c) * dt
      b.vy += ((ty - b.y) * k - b.vy * c) * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.va += ((b.vx * 0.00035 - b.a) * 130 - b.va * 7) * dt
      b.a += b.va * dt
      const damp = b.pull ? 26 : 8
      b.vxx -= (b.xx * 560 + b.vxx * damp) * dt
      b.vxy -= (b.xy * 560 + b.vxy * damp) * dt
      b.vyy -= (b.yy * 560 + b.vyy * damp) * dt
      b.xx = gsap.utils.clamp(-0.42, 0.9, b.xx + b.vxx * dt)
      b.yy = gsap.utils.clamp(-0.42, 0.9, b.yy + b.vyy * dt)
      b.xy = gsap.utils.clamp(-0.5, 0.5, b.xy + b.vxy * dt)
    }
  }

  const draw = (b: Balloon) => {
    const cos = Math.cos(b.a)
    const sin = Math.sin(b.a)
    const m = [1 + b.xx, b.xy, b.xy, 1 + b.yy]
    const A = cos * m[0] - sin * m[1]
    const B = sin * m[0] + cos * m[1]
    const C = cos * m[2] - sin * m[3]
    const D = sin * m[2] + cos * m[3]
    const e = b.cx + b.x - A * b.cx - C * b.cy
    const f = b.cy + b.y - B * b.cx - D * b.cy
    b.el.setAttribute('transform', `matrix(${[A, B, C, D, e, f].map((n) => n.toFixed(4)).join(' ')})`)
  }

  let awake = false
  let left = 0
  const tick = (_time: number, ms: number) => {
    left = Math.min(left + ms / 1000, 0.05)
    for (; left >= STEP; left -= STEP) step(STEP)
    balloons.forEach(draw)
    const busy = balloons.some(
      (b) =>
        b.pull ||
        Math.abs(b.x) + Math.abs(b.y) > 0.3 ||
        Math.abs(b.vx) + Math.abs(b.vy) > 3 ||
        Math.abs(b.xx) + Math.abs(b.yy) + Math.abs(b.xy) + Math.abs(b.a) > 0.004,
    )
    if (busy) return
    // Everything has settled. Stop until someone touches it again.
    awake = false
    gsap.ticker.remove(tick)
    balloons.forEach((b) => b.el.removeAttribute('transform'))
  }
  const wake = () => {
    if (awake) return
    awake = true
    left = 0
    gsap.ticker.add(tick)
  }

  const listening = new AbortController()
  const on = { signal: listening.signal }
  /** Pixels on screen to drawing units. */
  const units = () => 1 / svg.getScreenCTM()!.a

  for (const b of balloons) {
    let from = { x: 0, y: 0 }
    let moved = false
    b.el.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button) return
        // Capture would swallow the whole gesture on touch, pan-y in the css lets the page keep vertical swipes.
        b.el.setPointerCapture(e.pointerId)
        from = { x: e.clientX, y: e.clientY }
        moved = false
        deform(b, 0, 1, -5)
        b.pull = { x: 0, y: 0 }
        play('pop')
        wake()
      },
      on,
    )
    b.el.addEventListener(
      'pointermove',
      (e) => {
        const k = units()
        if (b.pull) {
          b.pull = { x: (e.clientX - from.x) * k, y: (e.clientY - from.y) * k }
          moved ||= Math.hypot(b.pull.x, b.pull.y) > 6
        } else if (e.pointerType === 'mouse') {
          // A mouse passing through nudges them along.
          const { movementX: mx, movementY: my } = e
          const speed = Math.min(60, Math.hypot(mx, my))
          if (speed < 2) return
          b.vx += gsap.utils.clamp(-60, 60, mx) * k * 1.6
          b.vy += gsap.utils.clamp(-60, 60, my) * k * 1.6
          deform(b, mx / (speed || 1), my / (speed || 1), -Math.min(0.9, speed * 0.03))
          wake()
        }
      },
      on,
    )
    b.el.addEventListener(
      'lostpointercapture',
      () => {
        if (!b.pull) return
        b.pull = null
        if (moved) play('boing')
        else {
          // Only a tap: it hops.
          b.vy -= 260
          deform(b, 0, 1, 7)
        }
      },
      on,
    )
  }

  return () => {
    listening.abort()
    gsap.ticker.remove(tick)
  }
}
