/** A dead website. Fill is inherited, so every copy can have its own colour. */
export const DeadSite = () => (
  <g id="dead">
    <rect width="300" height="150" rx="14" className="o" />
    <path d="M0 36H300V14Q300 0 286 0H14Q0 0 0 14Z" fill="#0B0A12" />
    <circle cx="22" cy="18" r="6" fill="#FF2D6F" />
    <circle cx="42" cy="18" r="6" fill="var(--pop)" />
    <circle cx="62" cy="18" r="6" fill="#35D6FF" />
    <g className="o n">
      <path d="M96 66l24 24m0-24l-24 24M180 66l24 24m0-24l-24 24" />
      <path d="M128 112H172" />
    </g>
    <path d="M142 114V126Q142 138 153 138T164 126V114Z" fill="#FF7DA3" className="o4" />
  </g>
)
