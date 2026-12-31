/** Nog's head: a black hole with an accretion ring. Pupils follow the pointer through --px / --py. */
export const Head = () => (
  <g id="head">
    <g transform="translate(0 24) rotate(-13)" fill="none" strokeLinecap="round">
      <path d="M-108 0A108 31 0 0 1 108 0" stroke="#0B0A12" strokeWidth="30" />
      <path d="M-108 0A108 31 0 0 1 108 0" stroke="#C4144D" strokeWidth="16" />
    </g>
    <circle r="83" fill="#0B0A12" />
    <circle r="76" fill="#fff" />
    <circle r="67" fill="#0B0A12" />
    {/* Light from a screen on the visor. Off unless something sets --glow. */}
    <path d="M58 -33A67 67 0 0 1 -20 64Q48 44 58 -33Z" fill="#35D6FF" style={{ opacity: 'var(--glow, 0)' }} />
    <path d="M-46 -34A57 57 0 0 1 -18 -54" fill="none" stroke="#3b3850" strokeWidth="7" strokeLinecap="round" />
    <g className="lid">
      <path d="M-49 -13H-9C-9 13 -17 20 -29 20S-49 13 -49 -13ZM9 -13H49C49 13 41 20 29 20S9 13 9 -13Z" fill="#fff" />
      <g className="pup">
        <circle cx="-28" cy="0" r="8" fill="#0B0A12" />
        <circle cx="28" cy="0" r="8" fill="#0B0A12" />
      </g>
      <path d="M-55 -22L-6 -9M55 -22L6 -9" stroke="#0B0A12" strokeWidth="13" />
    </g>
    <g transform="translate(0 24) rotate(-13)" fill="none" strokeLinecap="round">
      <path d="M-108 0A108 31 0 0 0 108 0" stroke="#0B0A12" strokeWidth="30" />
      <path d="M-108 0A108 31 0 0 0 108 0" stroke="#FF2D6F" strokeWidth="17" />
      <path d="M-96 11A108 31 0 0 0 40 28" stroke="#FFB3CB" strokeWidth="5" />
    </g>
  </g>
)
