import type { CSSProperties } from 'react'
import { bubble, lockup } from './pixels'

// Two compositions of the same sentence. Phones get the tall one.
const WIDE = lockup(['YOUR WEBSITE', 'IS TALKING', 'BEHIND YOUR', 'BACK'], {
  width: 1100,
  stretch: 0.92,
  swell: 0.1,
  cell: 16,
})
const TALL = lockup(['YOUR', 'WEBSITE', 'IS TALKING', 'BEHIND', 'YOUR BACK'], {
  width: 560,
  stretch: 1.1,
  swell: 0.07,
  cell: 14,
})

const LOOK = lockup(['LOOK'], { width: 560, stretch: 1.25, swell: 0.12, cell: 20 })

/** What it has been telling your customers. */
const GOSSIP = [
  { lines: ['PSST.'], tail: 0.9 },
  { lines: ["WE'RE PROBABLY", 'CLOSED'], tail: 0.1 },
  { lines: ['NOBODY READS', 'THE INBOX'], tail: 0.85 },
  { lines: ['LAST UPDATED', 'IN 2019'], tail: 0.15 },
].map(({ lines, tail }) => bubble(lines, tail))

/** The headline as one packed block of bent pixel letters. The last word is the loud one. */
const Block = ({ className, block }: { className: string; block: typeof WIDE }) => {
  const last = block.glyphs.at(-1)!.word
  return (
    <svg className={className} viewBox={`0 0 ${block.width} ${block.height}`}>
      <path className="glow" d={block.glow} />
      <path className="halo" d={block.halo} />
      {block.glyphs.map(({ d, word, x, y }, i) => (
        <path key={i} className={word === last ? 'px pop' : 'px'} d={d} data-o={`${x} ${y}`} fillRule="evenodd" />
      ))}
    </svg>
  )
}

export const PixelTitle = () => (
  <span className="lock" aria-hidden="true">
    <Block className="wide" block={WIDE} />
    <Block className="tall" block={TALL} />
    {GOSSIP.map(({ width, height, edge, body, text }, i) => (
      <span key={i} className={`gos g${i + 1}`} style={{ '--cells': width } as CSSProperties}>
        <svg viewBox={`0 0 ${width} ${height}`}>
          <path d={edge} transform="translate(1 1)" />
          <path d={edge} />
          <path d={body} fill="#fff" />
          <path d={text} />
        </svg>
      </span>
    ))}
  </span>
)

/** The one word between the headline and the proof. */
export const Look = () => (
  <span className="look lock" aria-hidden="true">
    <Block className="" block={LOOK} />
  </span>
)
