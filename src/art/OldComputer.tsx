import { FitText } from './FitText'
import { keys } from './generated'

/** Long names break at the space nearest the middle, so they can stay big. */
const twoLines = (name: string) => {
  if (name.length < 11) return [name]
  const cuts = [...name.matchAll(/\s+/g)].map((m) => m.index)
  if (!cuts.length) return [name]
  const cut = cuts.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a))
  return [name.slice(0, cut), name.slice(cut).trim()]
}

/** The NOGTRON 3000: #before is the boring site, #after is the loud one. Both carry the visitor's business name. */
export const OldComputer = ({ name }: { name: string }) => (
  <svg
    viewBox="0 0 900 700"
    role="img"
    aria-label="An old beige computer showing a boring website, which then explodes into a loud one"
  >
    <path d="M120 640H800L860 690H60Z" fill="#0B0A12" opacity=".25" />
    <path
      d="M170 60Q170 34 196 34H704Q730 34 730 60V452Q730 478 704 478H196Q170 478 170 452Z"
      fill="#DCD3BC"
      className="o"
    />
    <path d="M650 34H704Q730 34 730 60V452Q730 478 704 478H650Z" fill="#B9AE92" />
    <path d="M170 60Q170 34 196 34H704Q730 34 730 60V452Q730 478 704 478H196Q170 478 170 452Z" className="o n" />
    <rect x="200" y="62" width="436" height="348" rx="22" fill="#8C836B" className="o4" />
    <g id="scr">
      <rect x="222" y="82" width="392" height="306" rx="16" fill="#fff" className="o" />
    </g>
    <clipPath id="sc1">
      <rect x="225" y="85" width="386" height="300" rx="13" />
    </clipPath>
    <g clipPath="url(#sc1)">
      <g id="before">
        <rect x="222" y="82" width="392" height="306" fill="#F4F4F0" />
        <g id="dull" fontFamily="Times New Roman,Times,serif">
          <rect x="222" y="82" width="392" height="44" fill="#7C8CA8" />
          <FitText lines={[name || 'Company Name Pvt Ltd']} x={240} y={111} size={21} width={356} fill="#fff" />
          <FitText
            lines={[name ? `Welcome to ${name}` : 'Welcome to our website']}
            x={418}
            y={162}
            size={25}
            width={364}
            textAnchor="middle"
            fill="#222"
          />
          <g fill="#B9BBC2">
            <rect x="244" y="182" width="164" height="9" />
            <rect x="244" y="199" width="150" height="9" />
            <rect x="244" y="216" width="160" height="9" />
            <rect x="244" y="233" width="96" height="9" />
          </g>
          <rect x="428" y="180" width="160" height="66" fill="#D5D7DD" />
          <path d="M428 246l50-40 30 24 28-18 52 34z" fill="#A4A8B4" />
          <text x="244" y="274" fontSize="17" fill="#1a3fbf" textDecoration="underline">
            Click here
          </text>
          <text x="244" y="300" fontSize="15" fill="#444">
            Best viewed on a computer.
          </text>
          <g fill="#B9BBC2">
            <rect x="244" y="316" width="344" height="9" />
            <rect x="244" y="333" width="320" height="9" />
            <rect x="244" y="350" width="338" height="9" />
            <rect x="244" y="367" width="210" height="9" />
            <rect x="244" y="396" width="344" height="60" />
          </g>
        </g>
      </g>
      <g id="after">
        <rect x="222" y="82" width="392" height="306" fill="#B8FF1F" />
        <path
          d="M418 240L200 60H290ZM418 240L360 60H460ZM418 240L560 60H660ZM418 240L660 190V290ZM418 240L640 420H540ZM418 240L460 420H360ZM418 240L270 420H190ZM418 240L190 280V180Z"
          fill="#35D6FF"
        />
        <use href="#head" transform={name ? 'translate(418 192) scale(.94)' : 'translate(418 214) scale(1.06)'} />
        <FitText
          lines={name ? twoLines(name.toUpperCase()) : ['OH HELLO']}
          x={418}
          y={364}
          size={45}
          width={352}
          textAnchor="middle"
          fontFamily="Dela Gothic One,sans-serif"
          fill="#FF2D6F"
          stroke="#0B0A12"
          strokeWidth="13"
          paintOrder="stroke"
          strokeLinejoin="round"
        />
      </g>
    </g>
    <path d="M240 104Q300 92 380 92" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".7" />
    <g className="o4">
      <circle cx="682" cy="120" r="19" fill="#DCD3BC" />
      <circle cx="682" cy="176" r="19" fill="#DCD3BC" />
      <circle cx="682" cy="232" r="19" fill="#DCD3BC" />
      <path d="M682 120v-14M682 176l11-9M682 232l-12-8" />
      <path d="M664 330h36M664 346h36M664 362h36M664 378h36" />
    </g>
    <circle cx="222" cy="444" r="8" fill="#2BD75C" className="o4" />
    <text x="246" y="451" fontFamily="Dela Gothic One,sans-serif" fontSize="18" fill="#6B624B">
      NOGTRON 3000
    </text>
    <path d="M140 492H760V584H140Z" fill="#CFC5AB" className="o" />
    <path d="M660 492H760V584H660Z" fill="#B9AE92" />
    <path d="M140 492H760V584H140Z" className="o n" />
    <rect x="420" y="514" width="190" height="14" rx="4" fill="#0B0A12" />
    <rect x="420" y="546" width="190" height="14" rx="4" fill="#0B0A12" />
    <rect x="170" y="512" width="150" height="50" rx="4" fill="#8C836B" className="o4" />
    <path d="M186 526h118M186 538h118M186 550h118" stroke="#0B0A12" strokeWidth="4" />
    <g transform="rotate(-6 230 520)">
      <rect x="330" y="478" width="70" height="66" fill="var(--pop)" className="o4" />
      <path d="M342 498h44M342 512h36M342 526h40" stroke="#0B0A12" strokeWidth="4" />
    </g>
    <path d="M176 600H724L776 672H124Z" fill="#DCD3BC" className="o" />
    <path d="M124 672H776V690H124Z" fill="#B9AE92" className="o" />
    <g id="keys">
      {keys.map((k, i) => (
        <rect key={i} {...k} />
      ))}
    </g>
  </svg>
)
