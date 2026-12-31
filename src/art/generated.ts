/**
 * Art that is drawn by code instead of by hand: stars, skylines, keyboard and comic bursts.
 * One seeded generator feeds all of it in a fixed order, so the page looks the same on every visit
 * and the prerendered HTML matches what the browser draws. Changing the order changes the art.
 */
let seed = 7
const r = (a: number, b: number) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)

export type Block = { x: number; y: number; width: number; height: number; fill?: string; className?: string }
export type Shard = { d: string; fill: string; dots?: 'pw' | 'pd' }

export const stars = Array.from({ length: 90 }, () => ({ cx: r(0, 1440), cy: r(-20, 400), r: r(1, 3.2) }))

/** A row of buildings, each followed by its lit windows. */
const skyline = (top: [number, number], lit: number) => {
  const out: Block[] = []
  for (let x = -20; x < 1460;) {
    const w = r(56, 120)
    const h = r(...top)
    out.push({ x, y: h, width: w + 1, height: 760 - h })
    for (let a = x + 12; a < x + w - 14; a += 20)
      for (let y = h + 16; y < 610; y += 28)
        if (r(0, 1) < lit)
          out.push({
            x: a,
            y,
            width: 9,
            height: 13,
            fill: r(0, 1) < 0.75 ? 'var(--pop)' : '#35D6FF',
            className: 'lit',
          })
    x += w
  }
  return out
}
export const farRow = skyline([380, 500], 0.16)
export const nearRow = skyline([470, 580], 0.3)

export const keys = Array.from({ length: 60 }, (_, n) => {
  const i = Math.floor(n / 15)
  const j = n % 15
  return {
    x: 188 - i * 10 + j * (35.4 + i * 1.35),
    y: 608 + i * 15,
    width: 29,
    height: 11,
    rx: 3,
    fill: (j * 7 + i * 5) % 11 === 0 ? '#8C836B' : '#F4EEDC',
    stroke: '#0B0A12',
    strokeWidth: 2.5,
  }
})

/** Jagged comic shards around a centre. `keep` drops the angles that should stay empty. */
const burst = (n: number, r0: number, r1: number, keep: (angle: number) => boolean = () => true) => {
  const colours = ['#FF2D6F', 'var(--pop)', '#35D6FF', '#B8FF1F', '#fff', '#0B0A12', '#4F9BFF']
  const out: Shard[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r(-0.06, 0.06)
    if (!keep(a)) continue
    const R = r(r0, r1)
    const w = r(0.05, 0.13)
    const pt = (angle: number, d: number) => (Math.cos(angle) * d).toFixed(0) + ' ' + (Math.sin(angle) * d).toFixed(0)
    const fill = colours[i % colours.length]
    out.push({
      d: `M${pt(a - w, R * 0.12)}L${pt(a - w * 1.5, R * 0.62)} ${pt(a - w * 0.55, R * 0.58)} ${pt(a, R)} ${pt(a + w * 0.75, R * 0.5)} ${pt(a + w * 1.4, R * 0.66)} ${pt(a + w, R * 0.12)}Z`,
      fill,
      dots: i % 3 === 1 ? (fill === '#0B0A12' || fill === '#FF2D6F' ? 'pw' : 'pd') : undefined,
    })
  }
  return out
}
export const explosion = burst(34, 620, 1150)
export const heroBurst = burst(26, 300, 440, (a) => Math.sin(a) > -0.42)
