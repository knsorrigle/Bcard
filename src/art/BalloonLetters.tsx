/** Every letter is a line: where it sits, how it is drawn, and where the light hits it. */
const LETTERS = [
  { x: 0, d: 'M150 62C122 18 48 24 48 82C48 138 152 128 152 188C152 246 66 254 40 210', shine: 'M70 56q-14 12-10 32' },
  { x: 212, d: 'M34 226L98 48L164 226M66 168H132', shine: 'M84 58l-22 60' },
  { x: 408, d: 'M36 46L98 132L160 46M98 132V226', shine: 'M42 48l22 32' },
  { x: 668, d: 'M44 46V226M150 46V226M44 136H150', shine: 'M34 48v52M140 48v40' },
  { x: 878, d: 'M50 46V226', shine: 'M40 48v66' },
  { x: 986, d: 'M52 40V146M52 222v1', shine: 'M42 42v52M44 216v1', ink: 98 },
]

/** SAY HI! in balloons. The entrance moves .bl, the physics in lib/balloons.ts moves .bp inside it. */
export const BalloonLetters = () => (
  <svg id="say" viewBox="-20 -10 1120 330" aria-hidden="true">
    <path d="M150 60H980V240H1010V270H900V300H700V270H300V240H150Z" fill="#0B0A12" />
    <path d="M20 300h40v-20h30v-30h-30v-20h-40zM1040 20h40v40h-20v20h-40v-40h20z" fill="#0B0A12" />
    {LETTERS.map(({ x, d, shine, ink = 104 }) => (
      <g key={x} className="bl">
        <g className="bp">
          <g transform={`translate(${x} 24)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke="#0B0A12" strokeWidth={ink} />
            <path d={d} stroke="var(--balloon)" strokeWidth="88" />
            <path d={shine} stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
          </g>
        </g>
      </g>
    ))}
  </svg>
)
