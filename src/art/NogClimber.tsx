/** Nog off duty: hands in the hoodie, no comment. The silver medal is optional. He insists it is. */
export const Slouch = ({ medal }: { medal?: boolean }) => (
  <>
    <path d="M112 300L106 402H152L160 330L170 402H216L208 300Z" fill="#2B2940" className="o" />
    <path d="M150 426H70Q66 398 92 394Q104 380 150 386Z" fill="#35D6FF" className="o" />
    <path d="M170 426H252Q256 398 230 394Q218 380 170 386Z" fill="#35D6FF" className="o" />
    <path d="M68 420H152M168 420H254" stroke="#fff" strokeWidth="8" />
    <path d="M66 427H153M167 427H256" className="o n" />
    {['M114 218L68 268L116 300', 'M206 218L252 268L204 300'].map((d) => (
      <g key={d} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={d} stroke="#0B0A12" strokeWidth="54" />
        <path d={d} stroke="#FF2D6F" strokeWidth="40" />
      </g>
    ))}
    <path d="M104 200Q160 180 216 200Q236 256 228 330Q160 350 92 330Q84 256 104 200Z" fill="#FF2D6F" className="o" />
    <path d="M206 204Q230 256 222 326Q200 334 178 336Q212 280 206 204Z" fill="#C4144D" />
    <path d="M112 264H208L222 320Q160 332 98 320Z" fill="#FF5C8F" className="o4" />
    <path d="M96 210Q160 250 224 210Q216 178 160 178Q104 178 96 210Z" fill="#C4144D" className="o" />
    {medal ? (
      <>
        <path d="M126 226L160 274L194 226" className="n" stroke="#0B0A12" strokeWidth="20" strokeLinejoin="round" />
        <path d="M126 226L160 274L194 226" className="n" stroke="#35D6FF" strokeWidth="9" strokeLinejoin="round" />
        <circle cx="160" cy="290" r="25" fill="#D9DCEC" className="o" />
        <text x="160" y="300" textAnchor="middle" fontFamily="Dela Gothic One,sans-serif" fontSize="27" fill="#0B0A12">
          2
        </text>
      </>
    ) : (
      <path d="M140 222V252M180 222V248" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    )}
    <g className="hh">
      <use href="#head" x="160" y="106" />
    </g>
  </>
)

/** Three fingers over the edge of the block. */
const Grip = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 416)`}>
    <g className="grip">
      {[-20, 0, 20].map((dx) => (
        <rect key={dx} x={dx - 11} y="-14" width="22" height="46" rx="11" fill="#fff" className="o" />
      ))}
    </g>
  </g>
)

/** The bottom edge of the drawing is the top of the block, so sliding the body down hides it behind the ledge. */
export const NogClimber = () => (
  <div className="nc" style={{ '--px': '-11px', '--py': '-4px' }} aria-hidden="true">
    <svg className="cs" viewBox="0 0 320 432">
      <path
        className="o"
        fill="#fff"
        d="M160 -22L189 60L247 -13L245 79L331 23L282 124L367 107L324 166L406 183L323 226L438 275L317 283L398 363L288 334L331 430L241 365L251 476L190 399L160 487L130 396L68 477L80 364L-14 434L30 335L-58 352L11 280L-112 274L-7 226L-106 179L-5 166L-73 91L25 113L-4 30L73 75L72 -16L129 52Z"
      />
    </svg>
    <svg className="cb" viewBox="0 0 320 432">
      <g className="cl">
        <Slouch medal />
      </g>
    </svg>
    <svg className="ch" viewBox="0 0 320 432">
      <Grip x={84} />
      <Grip x={238} />
    </svg>
  </div>
)
