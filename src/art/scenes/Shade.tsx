/** Project scene: MetalShade. */
export const Shade = () => (
  <symbol id="shade" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="#35D6FF" />
    <circle cx="200" cy="190" r="190" fill="#8AE8FF" />
    <rect x="38" y="66" width="324" height="224" rx="16" fill="#0B0A12" className="o" />
    <clipPath id="shade-scr">
      <rect x="52" y="80" width="296" height="194" rx="4" />
    </clipPath>
    <clipPath id="shade-scl">
      <path d="M52 80H214L168 274H52Z" />
    </clipPath>
    <g clipPath="url(#shade-scr)">
      <rect x="52" y="80" width="296" height="194" fill="#3A0F6B" />
      <circle cx="200" cy="164" r="58" fill="#FF2D6F" />
      <path d="M142 156H258M146 176H254M156 196H244" stroke="#3A0F6B" strokeWidth="7" />
      <path d="M52 200V130H84V108H116V170H140V200ZM262 200V140H282V100H316V126H348V200Z" fill="#160634" />
      <path d="M92 122h8v10h-8zM92 142h8v10h-8zM292 114h8v10h-8zM292 136h8v10h-8zM326 142h8v10h-8z" fill="var(--pop)" />
      <path d="M52 200H348V274H52Z" fill="#1B0A3D" />
      <path
        d="M200 200L90 280M200 200L310 280M200 200L200 280M52 222H348M52 246H348"
        stroke="#35D6FF"
        strokeWidth="4"
      />
      <g clipPath="url(#shade-scl)">
        <rect x="52" y="80" width="296" height="194" fill="#A6A8AE" />
        <circle cx="200" cy="164" r="58" fill="#BFC0C5" />
        <path d="M52 200V130H84V108H116V170H140V200Z" fill="#8B8D94" />
        <path d="M52 200H348V274H52Z" fill="#999BA2" />
        <path d="M200 200L90 280M52 222H348M52 246H348" stroke="#8B8D94" strokeWidth="4" />
      </g>
      <path d="M214 76L166 280" stroke="#fff" strokeWidth="8" />
    </g>
    <circle cx="191" cy="178" r="20" fill="#fff" className="o" />
    <path d="M185 170l-8 8 8 8M197 170l8 8-8 8" className="o4 n" />
    <path d="M14 296H386L366 334Q360 344 346 344H54Q40 344 34 334Z" fill="#fff" className="o" />
    <path d="M160 298H240L234 314H166Z" fill="#D9DCEC" className="o4" />
    <g className="o4">
      <circle cx="330" cy="62" r="27" fill="var(--pop)" />
      <path d="M330 46V62L342 70" fill="none" />
    </g>
  </symbol>
)
