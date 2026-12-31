/** Project scene: Earth Jukebox. */
export const Jukebox = () => (
  <symbol id="juke" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="#FF2D6F" />
    <g fill="#FF5C8F">
      <path d="M200 210L-40 60V-40H40ZM200 210L120 -20H220ZM200 210L300 -20H420V60ZM200 210L420 150V260ZM200 210L-20 160V270ZM200 210L420 340V420H330ZM200 210L-20 350V420H80Z" />
    </g>
    <path d="M82 384V176Q82 50 200 50T318 176V384Z" fill="var(--pop)" className="o" />
    <path d="M288 380V176Q288 100 240 66Q314 90 314 176V380Z" fill="color-mix(in srgb, var(--pop) 78%, #0B0A12)" />
    <path d="M112 246V178Q112 80 200 80T288 178V246Z" fill="#0B0A12" />
    <g className="spin" style={{ '--t': '12s' }}>
      <circle cx="200" cy="170" r="72" fill="#1E7BFF" stroke="#fff" strokeWidth="5" />
      <path
        d="M150 128q26-24 48-12t10 32-34 14-10 30-22-10-8-34zM226 162q30-16 40 6t-12 42-30-8 2-40zM176 214q14-10 28 2t-6 18-26-6z"
        fill="#3EDB6B"
      />
    </g>
    <circle cx="200" cy="170" r="13" fill="var(--pop)" className="o4" />
    <path
      d="M286 104L262 150L232 162"
      className="n"
      stroke="#fff"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="106" y="264" width="188" height="30" rx="8" fill="#fff" className="o4" />
    <g className="o4">
      <rect x="116" y="270" width="22" height="18" fill="#35D6FF" />
      <rect x="146" y="270" width="22" height="18" fill="#FF2D6F" />
      <rect x="176" y="270" width="22" height="18" fill="#3EDB6B" />
      <rect x="206" y="270" width="22" height="18" fill="#35D6FF" />
      <rect x="236" y="270" width="22" height="18" fill="#FF2D6F" />
      <rect x="264" y="270" width="22" height="18" fill="#3EDB6B" />
    </g>
    <path d="M112 312H288V384H112Z" fill="#35D6FF" className="o4" />
    <path
      d="M130 312V384M152 312V384M174 312V384M196 312V384M218 312V384M240 312V384M262 312V384"
      stroke="#0B0A12"
      strokeWidth="5"
    />
    <g fill="#fff" className="o4 bob">
      <path d="M40 150V92L74 84V140" />
      <ellipse cx="30" cy="152" rx="13" ry="10" />
      <ellipse cx="64" cy="142" rx="13" ry="10" />
    </g>
    <g fill="#fff" className="o4 bob">
      <path d="M360 242V186L382 204" />
      <ellipse cx="350" cy="244" rx="13" ry="10" />
    </g>
  </symbol>
)
