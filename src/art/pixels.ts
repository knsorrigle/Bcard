/**
 * Pixel art from small text grids: letters, speech bubbles, cursors and the ragged glow around the headline.
 * A grid is traced into one outline, so nothing shows a seam however it is scaled, bent or rotated.
 */
type Grid = (x: number, y: number) => boolean
type Point = [number, number]

/** The outline of every filled cell, as closed loops of grid points. */
function trace(filled: Grid, w: number, h: number) {
  const next = new Map<string, Point[]>()
  const add = (x: number, y: number, to: Point) => {
    const key = `${x} ${y}`
    next.set(key, [...(next.get(key) ?? []), to])
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!filled(x, y)) continue
      if (!filled(x, y - 1)) add(x, y, [x + 1, y])
      if (!filled(x + 1, y)) add(x + 1, y, [x + 1, y + 1])
      if (!filled(x, y + 1)) add(x + 1, y + 1, [x, y + 1])
      if (!filled(x - 1, y)) add(x, y + 1, [x, y])
    }
  const loops: Point[][] = []
  for (const [start, ways] of next)
    while (ways.length) {
      const loop: Point[] = []
      let at = start.split(' ').map(Number) as Point
      let from: Point = at
      do {
        loop.push(at)
        const options = next.get(`${at[0]} ${at[1]}`)!
        // Where two cells only touch at a corner, turn right, so they stay two shapes.
        const [dx, dy] = [at[0] - from[0], at[1] - from[1]]
        const i = Math.max(
          0,
          options.findIndex(([x, y]) => x - at[0] === -dy && y - at[1] === dx),
        )
        from = at
        at = options.splice(i, 1)[0]
      } while (`${at[0]} ${at[1]}` !== start)
      loops.push(loop)
    }
  return loops
}

/** Loops to a path. Points that sit on a straight line between their neighbours are dropped. */
function toPath(loops: Point[][], place: (p: Point) => Point = (p) => p, digits = 0) {
  return loops
    .map((loop) => {
      const kept: Point[] = []
      const all = loop.map(place)
      all.forEach((p, i) => {
        const a = kept.at(-1) ?? all.at(-1)!
        const b = all[(i + 1) % all.length]
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const off = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / long
        if (off > (digits ? 0.35 : 0.01)) kept.push(p)
      })
      return 'M' + kept.map(([x, y]) => `${+x.toFixed(digits)} ${+y.toFixed(digits)}`).join('L') + 'Z'
    })
    .join('')
}

const grid = (rows: string[]): Grid => {
  return (x, y) => rows[y]?.[x] === '#'
}
/** A drawing made of # and spaces. */
export const pixels = (rows: string[]) => toPath(trace(grid(rows), Math.max(...rows.map((r) => r.length)), rows.length))

/** Fat letters, two cells thick, for the headline and the SentinelAI banner. */
const FAT: Record<string, string> = {
  A: '.####.|######|##..##|######|######|##..##|##..##',
  B: '#####.|######|##..##|#####.|##..##|######|#####.',
  C: '.#####|######|##....|##....|##....|######|.#####',
  D: '#####.|######|##..##|##..##|##..##|######|#####.',
  E: '######|######|##....|#####.|##....|######|######',
  G: '.#####|######|##....|##.###|##..##|######|.####.',
  H: '##..##|##..##|######|######|##..##|##..##|##..##',
  I: '##|##|##|##|##|##|##',
  K: '##..##|##.###|#####.|####..|#####.|##.###|##..##',
  L: '##...|##...|##...|##...|##...|#####|#####',
  N: '##...##|###..##|####.##|#######|##.####|##..###|##...##',
  O: '.####.|######|##..##|##..##|##..##|######|.####.',
  R: '#####.|######|##..##|#####.|######|##..##|##..##',
  S: '.#####|######|##....|.####.|....##|######|#####.',
  T: '######|######|..##..|..##..|..##..|..##..|..##..',
  U: '##..##|##..##|##..##|##..##|##..##|######|.####.',
  W: '##....##|##....##|##.##.##|##.##.##|########|.######.|.##..##.',
  Y: '##..##|##..##|##..##|.####.|..##..|..##..|..##..',
}

export type Glyph = { d: string; word: number; x: number; y: number }
type Lockup = { width: number; height: number; glyphs: Glyph[]; halo: string; glow: string }

/**
 * Words packed into one block. Every line is as wide as the block, the middle swells like a bubble, and each
 * letter sits a little crooked. The glow is the block grown outwards on a coarse grid.
 */
export function lockup(
  lines: string[],
  {
    width,
    stretch,
    swell,
    cell,
    crooked = 1,
  }: { width: number; stretch: number; swell: number; cell: number; crooked?: number },
): Lockup {
  let seed = 11
  const random = (a: number, b: number) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)
  const pad = cell * 6
  const gap = width * 0.026
  const sizes = lines.map((line) => {
    const cells = [...line].reduce((n, c) => n + (c === ' ' ? 2 : FAT[c].split('|')[0].length + 1), -1)
    return { x: width / cells, y: (width / cells) * stretch }
  })
  const tall = sizes.reduce((n, s) => n + s.y * 7 + gap, -gap)
  const glyphs: Glyph[] = []
  const dots: Point[] = []
  let top = 0
  let word = 0
  lines.forEach((line, i) => {
    const size = sizes[i]
    let left = 0
    for (const c of line) {
      if (c === ' ') {
        left += size.x * 2
        word++
        continue
      }
      const rows = FAT[c].split('|')
      const wide = rows[0].length * size.x
      const [cx, cy] = [left + wide / 2, top + size.y * 3.5]
      const angle = (random(-3.2, 3.2) * crooked * Math.PI) / 180
      const lift = random(-0.18, 0.18) * size.y * crooked
      const place = ([gx, gy]: Point): Point => {
        const dx = gx * size.x - wide / 2
        const dy = (gy - 3.5) * size.y
        const x = cx + dx * Math.cos(angle) - dy * Math.sin(angle)
        const y = cy + lift + dx * Math.sin(angle) + dy * Math.cos(angle)
        const u = x / (width / 2) - 1
        return [x + pad, tall / 2 + (y - tall / 2) * (1 + swell * (1 - u * u)) + (tall * swell) / 2 + pad]
      }
      const filled = grid(rows)
      const [px, py] = place([rows[0].length / 2, 7])
      glyphs.push({ d: toPath(trace(filled, rows[0].length, 7), place, 1), word, x: Math.round(px), y: Math.round(py) })
      rows.forEach((row, y) => [...row].forEach((v, x) => v === '#' && dots.push(place([x + 0.5, y + 0.5]))))
      left += wide + size.x
    }
    top += size.y * 7 + gap
    word++
  })

  const w = Math.ceil((width + pad * 2) / cell)
  const h = Math.ceil((tall * (1 + swell) + pad * 2) / cell)
  // How far each cell is from the nearest bit of letter, up to 7 cells.
  const near = new Float32Array(w * h).fill(7)
  for (const [a, b] of dots) {
    const [cx, cy] = [Math.floor(a / cell), Math.floor(b / cell)]
    for (let y = Math.max(0, cy - 7); y <= Math.min(h - 1, cy + 7); y++)
      for (let x = Math.max(0, cx - 7); x <= Math.min(w - 1, cx + 7); x++) {
        const d = Math.hypot(a / cell - x - 0.5, b / cell - y - 0.5)
        if (d < near[y * w + x]) near[y * w + x] = d
      }
  }
  // Ragged in clumps of two, like something scaled up from a tiny picture.
  const ragged = Array.from({ length: Math.ceil(w / 2) * Math.ceil(h / 2) }, () => random(0, 1.5))
  const rag = (i: number) => ragged[Math.floor(Math.floor(i / w) / 2) * Math.ceil(w / 2) + Math.floor((i % w) / 2)]
  const inside = Array.from(near, (d, i) => d < 1.7 + rag(i))
  const around = Array.from(near, (d, i) => d < 3 + rag(i) * 1.3 || (d < 5.6 && random(0, 1) < 0.05))
  const of =
    (cells: boolean[]): Grid =>
    (x, y) =>
      x >= 0 && y >= 0 && x < w && y < h && cells[y * w + x]
  const big = ([x, y]: Point): Point => [x * cell, y * cell]
  return {
    width: w * cell,
    height: h * cell,
    glyphs,
    halo: toPath(trace(of(inside), w, h), big),
    glow: toPath(trace(of(around), w, h), big),
  }
}

/** Thin letters, one cell thick, for speech bubbles. */
const THIN: Record<string, string> = {
  A: '.#.|#.#|###|#.#|#.#',
  B: '##.|#.#|##.|#.#|##.',
  C: '.##|#..|#..|#..|.##',
  D: '##.|#.#|#.#|#.#|##.',
  E: '###|#..|##.|#..|###',
  F: '###|#..|##.|#..|#..',
  G: '.##|#..|#.#|#.#|.##',
  H: '#.#|#.#|###|#.#|#.#',
  I: '#|#|#|#|#',
  J: '..#|..#|..#|#.#|.#.',
  K: '#.#|#.#|##.|#.#|#.#',
  L: '#..|#..|#..|#..|###',
  M: '#...#|##.##|#.#.#|#...#|#...#',
  N: '#..#|##.#|#.##|#..#|#..#',
  O: '###|#.#|#.#|#.#|###',
  P: '###|#.#|###|#..|#..',
  R: '##.|#.#|##.|#.#|#.#',
  S: '###|#..|###|..#|###',
  T: '###|.#.|.#.|.#.|.#.',
  U: '#.#|#.#|#.#|#.#|###',
  V: '#.#|#.#|#.#|#.#|.#.',
  W: '#...#|#...#|#.#.#|##.##|#...#',
  X: '#.#|#.#|.#.|#.#|#.#',
  Y: '#.#|#.#|.#.|.#.|.#.',
  Z: '###|..#|.#.|#..|###',
  '0': '###|#.#|#.#|#.#|###',
  '1': '##|.#|.#|.#|.#',
  '2': '###|..#|###|#..|###',
  '9': '###|#.#|###|..#|###',
  '.': '.|.|.|.|#',
  '!': '#|#|#|.|#',
  '?': '###|..#|.##|...|.#.',
  "'": '#|#|.|.|.',
  '-': '..|..|##|..|..',
  ' ': '..|..|..|..|..',
}

/** Lines of thin letters as rows of # and dots. */
const write = (lines: string[]) =>
  lines.flatMap((line, i) => {
    const rows = ['', '', '', '', '']
    for (const c of line) THIN[c].split('|').forEach((row, y) => (rows[y] += row + '.'))
    return i ? ['', '', ...rows] : rows
  })

/** A speech bubble with stepped corners. `tail` is where it points, as a share of its width. */
export function bubble(lines: string[], tail: number) {
  const text = write(lines)
  const w = Math.max(...text.map((r) => r.length)) - 1 + 8
  const h = text.length + 6
  // Steps in from the corner on each of the outer three rows.
  const step = [3, 1, 1]
  const at = Math.round(3 + (w - 13) * tail)
  const body: Grid = (x, y) => {
    if (y >= h && y < h + 4) return x >= at + (y - h) && x < at + 7 - (y - h)
    const cut = step[Math.min(y, h - 1 - y)] ?? 0
    return y >= 0 && y < h && x >= cut && x < w - cut
  }
  const edge: Grid = (x, y) => body(x, y) || body(x - 1, y) || body(x + 1, y) || body(x, y - 1) || body(x, y + 1)
  const move = ([x, y]: Point): Point => [x + 1, y + 1]
  const back =
    (g: Grid): Grid =>
    (x, y) =>
      g(x - 1, y - 1)
  return {
    width: w + 3,
    height: h + 7,
    edge: toPath(trace(back(edge), w + 2, h + 7)),
    body: toPath(trace(body, w, h + 4), move),
    text: toPath(trace(grid(text), w, text.length), ([x, y]) => [x + 5, y + 4]),
  }
}

/** Loose pixels scattered in clumps over a grid, thicker towards the sides. */
export function pixelGrid(w: number, h: number, share: number) {
  let seed = 5
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const on = Array.from({ length: Math.ceil(w / 2) * Math.ceil(h / 2) }, (_, i) => {
    const side = Math.abs((i % Math.ceil(w / 2)) / (w / 4) - 1)
    return random() < share + side * side * 0.45
  })
  return toPath(trace((x, y) => x >= 0 && y >= 0 && x < w && y < h && on[(y >> 1) * Math.ceil(w / 2) + (x >> 1)], w, h))
}
