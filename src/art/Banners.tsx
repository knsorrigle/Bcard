import { lockup, pixelGrid } from './pixels'

/** A line of the display font, as wide and as tall as it is told to be, whatever the word. */
const Line = ({
  y,
  x = 0,
  width,
  tall,
  children,
}: {
  y: number
  x?: number
  width: number
  tall: number
  children: string
}) => (
  <text
    transform={`translate(${x} ${y}) scale(1 ${tall / 73})`}
    fontSize="100"
    textLength={width}
    lengthAdjust="spacingAndGlyphs"
  >
    {children}
  </text>
)

/** The scenes are square pictures. These cut the main thing out of them. */
export const Crate = () => (
  <svg viewBox="34 98 332 300" className="cut">
    <clipPath id="ccrate">
      <circle cx="112" cy="250" r="48" />
      <circle cx="290" cy="250" r="48" />
      <circle cx="200" cy="206" r="70" />
      <path d="M44 268H356V390H44Z" />
      <path d="M200 148l-34-12 24-7 5-27 15 23 28-7-14 23 20 16z" />
    </clipPath>
    <g clipPath="url(#ccrate)">
      <use href="#mandi" width="400" height="400" />
    </g>
  </svg>
)
export const Jukebox = () => (
  <svg viewBox="66 34 268 362" className="cut">
    <clipPath id="cjuke">
      <path d="M79 387V176Q79 47 200 47T321 176V387Z" />
    </clipPath>
    <g clipPath="url(#cjuke)">
      <use href="#juke" width="400" height="400" />
    </g>
  </svg>
)

/** White on a leaning black slab, with the kind of contest boxed underneath. */
export const Krishimanthan = () => (
  <svg className="lk" viewBox="0 0 640 330" aria-hidden="true">
    <path d="M52 8L632 8L596 250L560 250L551 322L300 322L309 250L14 250Z" fill="#0B0A12" />
    <g transform="skewX(-8)" fill="#fff">
      <Line x={78} y={122} width={536} tall={92}>
        KRISHI
      </Line>
      <Line x={78} y={232} width={536} tall={92}>
        MANTHAN
      </Line>
      <g fill="var(--pop)">
        <Line x={364} y={304} width={210} tall={34}>
          HACKATHON
        </Line>
      </g>
    </g>
  </svg>
)

/** Two words that fill a block, with the year standing on its side. */
export const SpaceApps = () => (
  <svg className="lk" viewBox="0 0 640 330" aria-hidden="true">
    <g fill="none" stroke="var(--p)" strokeWidth="14">
      <ellipse cx="320" cy="170" rx="330" ry="92" transform="rotate(-12 320 170)" />
    </g>
    <g className="ol" fill="var(--lead)">
      <Line x={30} y={150} width={500} tall={128}>
        SPACE
      </Line>
      <Line x={30} y={306} width={500} tall={128}>
        APPS
      </Line>
    </g>
    <g className="ol" fill="var(--pop)" transform="translate(612 306) rotate(-90)">
      <Line y={0} width={284} tall={52}>
        2026
      </Line>
    </g>
    <path d="M-4 226Q300 226 642 108" fill="none" stroke="var(--p)" strokeWidth="14" />
  </svg>
)

const SENTINEL = lockup(['SENTINEL'], { width: 640, stretch: 2, swell: 0, cell: 8, crooked: 0 })
const AI = lockup(['AI'], { width: 120, stretch: 1, swell: 0, cell: 8, crooked: 0 })
export const Sentinel = () => (
  <svg className="lk" viewBox="0 0 640 330" aria-hidden="true">
    <g transform="translate(-48 -30)" fill="#0B0A12">
      {SENTINEL.glyphs.map(({ d }, i) => (
        <path key={i} d={d} fillRule="evenodd" />
      ))}
    </g>
    <path d="M400 206H606V326H400Z" fill="#0B0A12" />
    <g transform="translate(374 172)" fill="var(--c)">
      {AI.glyphs.map(({ d }, i) => (
        <path key={i} d={d} fillRule="evenodd" />
      ))}
    </g>
    <path className="cur" d="M556 296H596V313H556Z" fill="var(--w)" />
    <path d="M0 206H376V230H0ZM0 254H248V278H0Z" fill="#0B0A12" />
  </svg>
)

const noise = pixelGrid(96, 26, 0.12)
/** The flat patterns behind the banners: a ploughed field, an orbit chart, a screen full of dead pixels. */
export const Field = () => (
  <svg className="pt" viewBox="0 0 1200 324" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path
      fill="#A3E616"
      d="M600 -60L-900 400H-640ZM600 -60L-420 400H-220ZM600 -60L-40 400H110ZM600 -60L250 400H370ZM600 -60L500 400H610ZM600 -60L740 400H860ZM600 -60L1000 400H1140ZM600 -60L1300 400H1500ZM600 -60L1700 400H1960Z"
    />
  </svg>
)
export const Orbits = () => (
  <svg className="pt" viewBox="0 0 1200 324" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="none" stroke="#2A1B6B" strokeWidth="26">
      {[110, 190, 270, 350, 430, 510, 590, 670].map((r) => (
        <circle key={r} cx="600" cy="170" r={r} />
      ))}
    </g>
    <g fill="#fff">
      {[60, 250, 330, 410, 905, 1010, 1120, 1160].map((x, i) => (
        <circle key={x} cx={x} cy={[40, 292, 26, 250, 38, 286, 60, 210][i]} r={i % 3 ? 3 : 5} />
      ))}
    </g>
  </svg>
)
export const DeadPixels = () => (
  <svg className="pt" viewBox="0 0 96 26" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d={noise} fill="#6BE2FF" />
  </svg>
)
