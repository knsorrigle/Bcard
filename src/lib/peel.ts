import { gsap } from './gsap'

/** Half a sticker's viewBox. */
const R = 110
const REST = 0.12
const HOVER = 0.22
const HELD = 0.34

/** Everything on one side of a line, as a clip-path for a sticker's box. The line is square to n, d away from the middle. */
const half = (nx: number, ny: number, d: number, side: 1 | -1) => {
  const far = 600
  const points = [
    [d, -far],
    [d, far],
    [d + side * far, far],
    [d + side * far, -far],
  ].map(([along, across]) => {
    const x = nx * along - ny * across
    const y = ny * along + nx * across
    return `${(50 + (x / R) * 50).toFixed(2)}% ${(50 + (y / R) * 50).toFixed(2)}%`
  })
  return `polygon(${points.join(',')})`
}

/**
 * Lifts the corner of a sticker nearest the pointer. The idea is from the React Bits StickerPeel,
 * but folded flat: the front is cut along a line, and its back is the same shape mirrored over that line.
 */
export function peel(sticker: HTMLElement, corner = 45) {
  const [front, ...flap] = sticker.querySelectorAll<SVGElement>('svg')
  let box: DOMRect | undefined
  const state = { depth: 0, angle: (corner * Math.PI) / 180 }

  const draw = () => {
    // Measured on the first peel, not on load.
    box ??= front.querySelector('use')!.getBBox()
    const depth = Math.max(0, state.depth)
    const nx = Math.cos(state.angle)
    const ny = Math.sin(state.angle)
    // How far the art reaches that way, taking it for an oval. 15 is the white border.
    const reach =
      Math.hypot((box.width / 2 + 15) * nx, (box.height / 2 + 15) * ny) +
      (box.x + box.width / 2) * nx +
      (box.y + box.height / 2) * ny
    const fold = reach * (1 - 2 * depth)
    front.style.clipPath = half(nx, ny, fold, -1)
    const shift = (fold * 2 * sticker.offsetWidth) / (2 * R)
    const mirror = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${shift * nx},${shift * ny})`
    // Three copies, each cut a bit further in: the ink line of the fold, its shaded side, the paper.
    const cuts = [0, 3.5, 3.5 + (reach - fold) * 0.22]
    flap.forEach((copy, i) => {
      copy.style.visibility = depth > 0.004 ? 'visible' : 'hidden'
      copy.style.transform = mirror
      copy.style.clipPath = half(nx, ny, fold + cuts[i], 1)
    })
  }

  const to = (depth: number, duration: number, ease: string) =>
    gsap.to(state, { depth, duration, ease, overwrite: 'auto', onUpdate: draw })
  const turn = (e: PointerEvent, duration: number) => {
    const b = sticker.getBoundingClientRect()
    const dx = e.clientX - b.left - b.width / 2
    const dy = e.clientY - b.top - b.height / 2
    if (Math.hypot(dx, dy) < b.width * 0.1) return
    const lean = (parseFloat(getComputedStyle(sticker).rotate) * Math.PI) / 180 || 0
    const wanted = Math.atan2(dy, dx) - lean
    const angle = state.angle + Math.atan2(Math.sin(wanted - state.angle), Math.cos(wanted - state.angle))
    gsap.to(state, { angle, duration, ease: 'power2.out', overwrite: 'auto', onUpdate: draw })
  }

  let held = false
  const listening = new AbortController()
  const on = { signal: listening.signal }
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse' && !held
  sticker.addEventListener('pointerenter', (e) => void (mouse(e) && to(HOVER, 0.5, 'back.out(2.2)')), on)
  sticker.addEventListener('pointermove', (e) => void (mouse(e) && turn(e, 0.3)), on)
  sticker.addEventListener('pointerleave', (e) => void (mouse(e) && to(REST, 0.7, 'elastic.out(1,.4)')), on)

  return {
    grab(e: PointerEvent) {
      turn(e, 0.2)
      held = true
      to(HELD, 0.25, 'back.out(2)')
    },
    /** Pressed down flat, then the corner comes loose again. */
    stick() {
      held = false
      gsap
        .timeline({ onUpdate: draw })
        .to(state, { depth: 0, duration: 0.12, ease: 'power3.in', overwrite: 'auto' })
        .to(state, { depth: REST, duration: 0.9, ease: 'elastic.out(1,.4)' }, '+=.35')
    },
    kill() {
      listening.abort()
      gsap.killTweensOf(state)
    },
  }
}
