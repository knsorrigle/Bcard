import { Slouch } from './NogClimber'

/** Nog riding a rubber stamp. He is not holding on, because he does not care. */
export const NogStamp = () => (
  <svg className="rd" viewBox="0 0 320 640" aria-hidden="true">
    <g className="hop">
      <path d="M128 474H192L204 540H116Z" fill="#8E6FE8" className="o" />
      <path d="M160 478H190L200 536H160Z" fill="#7A5AD6" />
      <path d="M82 452Q82 424 160 424T238 452Q238 484 160 484T82 452Z" fill="#B9A0FF" className="o" />
      <path d="M196 429Q238 435 238 452Q238 476 188 482Q222 462 196 429Z" fill="#8E6FE8" />
      <path d="M100 448Q104 438 128 435" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" />
      <rect x="20" y="532" width="280" height="66" rx="14" fill="#2B2940" className="o" />
      <rect x="44" y="548" width="196" height="34" rx="6" fill="#fff" className="o4" />
      {/* The label on a real stamp shows what it prints. */}
      <text x="142" y="574" textAnchor="middle" fontFamily="Dela Gothic One,sans-serif" fontSize="25" fill="#0B0A12">
        SENT
      </text>
      <circle cx="270" cy="565" r="9" fill="#B8FF1F" className="o4" />
      <path d="M34 602H286V626Q286 634 278 634H42Q34 634 34 626Z" fill="#FF2D6F" className="o" />
      <Slouch />
    </g>
  </svg>
)

/** What the stamp leaves behind. The specks are where the ink didn't take. */
export const SentMark = () => (
  <svg className="mk" viewBox="0 0 460 210" aria-hidden="true">
    <mask id="ink" maskUnits="userSpaceOnUse" x="0" y="0" width="460" height="210">
      <rect width="460" height="210" fill="#fff" />
      <g fill="#000">
        {SPECKS.map(([x, y, r]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
        ))}
        <path d="M300 0L322 0L250 210L240 210ZM96 210L108 120L112 210Z" opacity=".5" />
      </g>
    </mask>
    <g className="spl" fill="#FF2D6F">
      {SPLATS.map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
    <g mask="url(#ink)" fill="none" stroke="#FF2D6F" strokeLinejoin="round">
      <rect x="24" y="24" width="412" height="162" rx="20" strokeWidth="11" />
      <rect x="40" y="40" width="380" height="130" rx="10" strokeWidth="4" />
      <text
        x="230"
        y="124"
        textAnchor="middle"
        fontFamily="Dela Gothic One,sans-serif"
        fontSize="96"
        textLength="350"
        lengthAdjust="spacingAndGlyphs"
        fill="#FF2D6F"
        stroke="none"
      >
        SENT
      </text>
      <text
        x="230"
        y="156"
        textAnchor="middle"
        fontFamily="Dela Gothic One,sans-serif"
        fontSize="21"
        textLength="350"
        fill="#FF2D6F"
        stroke="none"
      >
        BY NOG, RELUCTANTLY
      </text>
    </g>
  </svg>
)

const SPECKS = [
  [62, 34, 6],
  [120, 72, 4],
  [146, 104, 7],
  [171, 60, 3],
  [214, 92, 5],
  [262, 118, 4],
  [288, 66, 6],
  [352, 84, 4],
  [381, 112, 7],
  [404, 30, 5],
  [436, 128, 8],
  [24, 132, 7],
  [318, 184, 6],
  [152, 188, 5],
  [90, 150, 3],
  [330, 148, 3],
]
const SPLATS = [
  [8, 60, 7],
  [16, 168, 4],
  [128, 6, 5],
  [330, 8, 8],
  [452, 74, 6],
  [446, 178, 9],
  [250, 202, 5],
  [84, 200, 7],
]
