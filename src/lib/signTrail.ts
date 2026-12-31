import { gsap } from './gsap'
import { play } from './sound'

const NS = 'http://www.w3.org/2000/svg'
/** Enough for five signatures. After that the oldest letters fade out. */
const MOST = 45

/** Hold and drag, and the signature writes itself along the line. Let go and it goes home. */
export function signTrail(area: HTMLElement, signature: SVGSVGElement, paper: SVGSVGElement) {
  const letters = [...signature.querySelectorAll('path')]
  const boxes = letters.map((l) => l.getBBox())
  // The letters are joined up, so each one is as wide as the distance to the next.
  const widths = boxes.map((b, i) => (boxes[i + 1] ? boxes[i + 1].x - b.x : b.width))

  let line: { x: number; y: number; at: number }[] = []
  let next = 0
  let written = 0
  let signing = false
  const live: SVGGElement[] = []

  /** The point on the line this far along it. */
  const along = (at: number) => {
    let i = line.findIndex((p) => p.at >= at)
    if (i < 1) i = Math.max(1, i)
    const a = line[i - 1]
    const b = line[Math.min(i, line.length - 1)]
    const t = b.at > a.at ? (at - a.at) / (b.at - a.at) : 0
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  }

  const write = (k: number) => {
    const i = written % letters.length
    const width = widths[i] * k
    if (line.at(-1)!.at < next + width) return false
    const from = along(next)
    const to = along(next + width)
    const g = document.createElementNS(NS, 'g')
    const path = letters[i].cloneNode() as SVGPathElement
    path.removeAttribute('style')
    const turn = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI
    // The line runs through the middle of the small letters.
    g.setAttribute(
      'transform',
      `translate(${from.x} ${from.y}) rotate(${turn}) scale(${k}) translate(${-boxes[i].x} 120)`,
    )
    g.append(path)
    paper.append(g)
    live.push(g)
    gsap
      .timeline()
      .fromTo(path, { drawSVG: 0, fillOpacity: 0 }, { drawSVG: '100%', duration: 0.4, ease: 'power1.inOut' })
      .to(path, { fillOpacity: 1, duration: 0.2 }, 0.25)
    if (live.length > MOST) fade(live.shift()!)
    next += width
    written++
    // A breath between signatures.
    if (written % letters.length === 0) next += 260 * k
    return true
  }
  const fade = (g: SVGGElement, wait = 0) =>
    gsap.to(g, { autoAlpha: 0, duration: 0.3, delay: wait, onComplete: () => g.remove() })

  const listening = new AbortController()
  const on = { signal: listening.signal }
  const spot = (e: PointerEvent) => {
    const b = area.getBoundingClientRect()
    return { x: e.clientX - b.left, y: e.clientY - b.top }
  }
  area.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || signing) return
      area.setPointerCapture(e.pointerId)
      line = [{ ...spot(e), at: 0 }]
      next = 0
      written = 0
      signing = true
    },
    on,
  )
  area.addEventListener(
    'pointermove',
    (e) => {
      if (!signing) return
      const last = line.at(-1)!
      const p = spot(e)
      const far = Math.hypot(p.x - last.x, p.y - last.y)
      if (far < 4) return
      line.push({ ...p, at: last.at + far })
      // Bigger letters on bigger screens. The signature is about 3300 units long.
      const k = gsap.utils.clamp(0.075, 0.13, area.offsetWidth / 11000)
      if (!written && last.at > 12) {
        gsap.killTweensOf(letters)
        gsap.to(signature, { opacity: 0.1, duration: 0.25, overwrite: true })
      }
      while (write(k));
    },
    on,
  )
  area.addEventListener(
    'lostpointercapture',
    () => {
      signing = false
      if (!written) return void gsap.to(signature, { opacity: 1, duration: 0.2 })
      play('tape')
      live.splice(0).forEach((g, i) => fade(g, 0.5 + i * 0.025))
      gsap
        .timeline({ delay: 0.5 })
        .set(signature, { opacity: 1, fillOpacity: 0 })
        .fromTo(letters, { drawSVG: 0 }, { drawSVG: '100%', duration: 0.6, stagger: 0.1, ease: 'power1.inOut' })
        .to(signature, { fillOpacity: 1, duration: 0.3 }, '-=.3')
    },
    on,
  )
  return () => {
    listening.abort()
    live.forEach((g) => g.remove())
  }
}
