/** Project scene: Event Horizon. */
export const EventHorizon = () => (
  <symbol id="hole" viewBox="0 0 400 400">
    <radialGradient id="g2" cx=".45" cy=".5">
      <stop stopColor="#4A1C7A" />
      <stop offset=".55" stopColor="#1A1240" />
      <stop offset="1" stopColor="#0B0A12" />
    </radialGradient>
    <rect width="400" height="400" fill="url(#g2)" />
    <g fill="#fff">
      <circle cx="40" cy="60" r="3" />
      <circle cx="110" cy="30" r="2" />
      <circle cx="350" cy="50" r="4" />
      <circle cx="376" cy="190" r="2" />
      <circle cx="60" cy="330" r="3" />
      <circle cx="180" cy="370" r="2" />
      <circle cx="24" cy="210" r="2" />
      <circle cx="250" cy="24" r="2" />
    </g>
    <g transform="translate(170 190) rotate(-16)" fill="none">
      <ellipse rx="196" ry="50" stroke="var(--pop)" strokeWidth="26" />
      <ellipse rx="164" ry="38" stroke="#FF2D6F" strokeWidth="16" />
      <circle r="104" fill="#FF8A3C" />
      <circle r="97" fill="#fff" />
      <circle r="86" fill="#0B0A12" />
      <path d="M-196 0A196 50 0 0 0 196 0" stroke="#0B0A12" strokeWidth="38" />
      <path d="M-196 0A196 50 0 0 0 196 0" stroke="var(--pop)" strokeWidth="26" />
      <path d="M-164 4A164 38 0 0 0 164 4" stroke="#FF2D6F" strokeWidth="13" />
      <path d="M-150 38A196 50 0 0 0 60 50" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g className="bob">
      <use href="#nog" transform="translate(180 270) rotate(-38) scale(.42)" />
    </g>
  </symbol>
)
