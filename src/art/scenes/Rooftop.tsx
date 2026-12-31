/** Project scene: Align. */
export const Rooftop = () => (
  <symbol id="date" viewBox="0 0 400 400">
    <linearGradient id="g5" x2="0" y2="1">
      <stop stopColor="#2A1B6B" />
      <stop offset=".6" stopColor="#C2338F" />
      <stop offset="1" stopColor="#FF5C8F" />
    </linearGradient>
    <rect width="400" height="400" fill="url(#g5)" />
    <circle cx="200" cy="112" r="62" fill="var(--pop)" />
    <g fill="#1A1240">
      <path d="M0 250H30V206H74V236H96V180H140V250H170V216H206V250H236V170H284V228H300V198H344V240H366V210H400V400H0Z" />
    </g>
    <g fill="var(--pop)">
      <path d="M106 194h8v12h-8zM122 194h8v12h-8zM106 216h8v12h-8zM246 186h8v12h-8zM264 206h8v12h-8zM246 226h8v12h-8zM310 212h8v12h-8zM40 220h8v12h-8z" />
    </g>
    <path d="M-10 330H410V410H-10Z" fill="#0B0A12" />
    <path d="M-10 330H410" stroke="#FF2D6F" strokeWidth="7" />
    <path d="M44 336Q48 268 106 268T168 336Z" fill="#35D6FF" className="o" />
    <path d="M232 336Q236 268 294 268T356 336Z" fill="var(--pop)" className="o" />
    <g style={{ '--px': '8px', '--py': '2px' }}>
      <use href="#head" transform="translate(106 212) scale(.7)" />
    </g>
    <g style={{ '--px': '-8px', '--py': '2px' }}>
      <use href="#head" transform="translate(294 212) scale(-.7 .7)" />
    </g>
    <path
      d="M106 112Q200 40 294 112"
      className="n"
      stroke="#fff"
      strokeWidth="7"
      strokeDasharray="2 17"
      strokeLinecap="round"
    />
    <path
      className="bob"
      d="M200 100C174 78 162 66 170 50 178 36 194 40 200 54 206 40 222 36 230 50 238 66 226 78 200 100Z"
      fill="#FF2D6F"
      stroke="#0B0A12"
      strokeWidth="7"
    />
  </symbol>
)
