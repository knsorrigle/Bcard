/** SAY HI! in balloons. Every .bl is one letter. */
export const BalloonLetters = () => (
  <svg id="say" viewBox="-20 -10 1120 330" aria-hidden="true">
    <path d="M150 60H980V240H1010V270H900V300H700V270H300V240H150Z" fill="#0B0A12" />
    <path d="M20 300h40v-20h30v-30h-30v-20h-40zM1040 20h40v40h-20v20h-40v-40h20z" fill="#0B0A12" />
    <g className="bl">
      <g transform="translate(0 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M150 62C122 18 48 24 48 82C48 138 152 128 152 188C152 246 66 254 40 210"
          stroke="#0B0A12"
          strokeWidth="104"
        />
        <path
          d="M150 62C122 18 48 24 48 82C48 138 152 128 152 188C152 246 66 254 40 210"
          stroke="var(--balloon)"
          strokeWidth="88"
        />
        <path d="M70 56q-14 12-10 32" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
    <g className="bl">
      <g transform="translate(212 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34 226L98 48L164 226M66 168H132" stroke="#0B0A12" strokeWidth="104" />
        <path d="M34 226L98 48L164 226M66 168H132" stroke="var(--balloon)" strokeWidth="88" />
        <path d="M84 58l-22 60" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
    <g className="bl">
      <g transform="translate(408 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M36 46L98 132L160 46M98 132V226" stroke="#0B0A12" strokeWidth="104" />
        <path d="M36 46L98 132L160 46M98 132V226" stroke="var(--balloon)" strokeWidth="88" />
        <path d="M42 48l22 32" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
    <g className="bl">
      <g transform="translate(668 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M44 46V226M150 46V226M44 136H150" stroke="#0B0A12" strokeWidth="104" />
        <path d="M44 46V226M150 46V226M44 136H150" stroke="var(--balloon)" strokeWidth="88" />
        <path d="M34 48v52M140 48v40" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
    <g className="bl">
      <g transform="translate(878 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M50 46V226" stroke="#0B0A12" strokeWidth="104" />
        <path d="M50 46V226" stroke="var(--balloon)" strokeWidth="88" />
        <path d="M40 48v66" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
    <g className="bl">
      <g transform="translate(986 24)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 40V146M52 222v1" stroke="#0B0A12" strokeWidth="98" />
        <path d="M52 40V146M52 222v1" stroke="var(--balloon)" strokeWidth="88" />
        <path d="M42 42v52M44 216v1" stroke="#fff" strokeWidth="13" transform="translate(-18 -8)" />
      </g>
    </g>
  </svg>
)
