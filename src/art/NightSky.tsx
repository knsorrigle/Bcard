import { farRow, nearRow, stars, type Block } from './generated'

const Skyline = ({ blocks }: { blocks: Block[] }) => blocks.map((b, i) => <rect key={i} {...b} />)

/** The sky is flat bands, poster style. The night ones sit low, the morning ones grow over them on scroll. */
const NIGHT = ['#17113F', '#241A5C', '#3A2A7D']
const MORNING = ['#4F9BFF', '#35D6FF', '#A9E9FA', '#FFB3CB', '#FF5C8F', '#FF2D6F']

/** Nog working late on a Bangalore rooftop. The bubble text is passed in. */
export const NightSky = ({ line, time }: { line: string; time: string }) => (
  <svg viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect y="-20" width="1440" height="900" fill="#0B0A12" />
    {NIGHT.map((fill, i) => (
      <circle key={fill} cx="720" cy="700" r={760 - i * 190} fill={fill} />
    ))}
    <g id="stars" fill="#fff">
      {stars.map((s, i) => (
        <circle key={i} {...s} />
      ))}
    </g>
    <g id="dawn">
      {MORNING.map((fill, i) => (
        <circle key={fill} cx="720" cy="700" r={1000 - i * 140} fill={fill} />
      ))}
    </g>
    <g id="nh">
      <g transform="translate(1090 200) rotate(-15)" fill="none">
        <ellipse rx="230" ry="50" stroke="var(--pop)" strokeWidth="20" />
        <circle r="112" fill="#fff" />
        <circle r="100" fill="#0B0A12" />
        <path d="M-230 0A230 50 0 0 0 230 0" stroke="var(--pop)" strokeWidth="20" />
        <path d="M-196 4A196 38 0 0 0 196 4" stroke="#0B0A12" strokeWidth="6" />
      </g>
    </g>
    <g id="far" fill="#2A1B6B">
      <Skyline blocks={farRow} />
    </g>
    <g id="near" fill="#150F38">
      <Skyline blocks={nearRow} />
    </g>
    <g fill="#0B0A12">
      <path d="M96 640Q112 480 92 350L112 348Q134 480 128 640Z" />
      <path d="M102 350Q30 300-30 352Q40 330 102 356Q50 350 16 412Q70 360 104 358Q100 400 128 438Q124 380 108 354Q160 350 204 410Q180 344 108 348Q170 300 226 338Q170 270 104 344Q100 290 48 262Q90 300 102 350Z" />
    </g>
    <g>
      <path d="M230 640V560H250V500Q250 470 300 470T350 500V560H370V640Z" fill="#0B0A12" />
      <path d="M262 506H338M262 528H338M262 550H338" stroke="#2A1B6B" strokeWidth="6" />
      <path d="M1200 640V540H1330V640Z" fill="#0B0A12" />
      <path d="M1240 540V420M1210 440H1270M1218 460H1262" stroke="#0B0A12" strokeWidth="7" />
    </g>
    <path d="M-10 620H1450V880H-10Z" fill="#241A52" />
    <path d="M-10 620H1450V652H-10Z" fill="#3A2A7D" />
    <path d="M-10 620H1450" stroke="#0B0A12" strokeWidth="8" />
    <path
      d="M0 720H1440M0 800H1440M200 652V720M520 652V720M840 652V720M1160 652V720M360 720V800M1000 720V800"
      stroke="#1A1240"
      strokeWidth="6"
    />
    <g id="beam">
      <path d="M560 600Q640 470 900 470L960 620H540Z" fill="#35D6FF" opacity=".2" />
    </g>
    {/* --on fades out as the sun comes up, --fl is the flicker */}
    <g id="nn" style={{ '--glow': 'calc(var(--on, 1) * var(--fl, .6))' }}>
      <g transform="translate(560 250) scale(1.05)">
        <path d="M76 354Q70 196 160 196T246 354Z" fill="#FF2D6F" className="o" />
        <path d="M200 210Q240 250 240 350H196Q216 280 200 210Z" fill="#C4144D" />
        <path d="M96 214Q160 250 224 214Q216 182 160 182Q104 182 96 214Z" fill="#C4144D" className="o" />
        <path d="M112 240Q96 318 170 326" className="n" stroke="#0B0A12" strokeWidth="52" strokeLinecap="round" />
        <path d="M112 240Q96 318 170 326" className="n" stroke="#FF5C8F" strokeWidth="38" strokeLinecap="round" />
        <g style={{ '--px': '7px', '--py': '5px' }}>
          <use href="#head" x="160" y="104" />
        </g>
        <circle cx="182" cy="328" r="17" fill="#fff" className="o" />
        <path d="M196 348L236 236H352L318 348Z" fill="#D9DCEC" className="o" />
        <path d="M128 344H318V360H128Z" fill="#fff" className="o" />
        <circle cx="284" cy="292" r="10" fill="#0B0A12" />
      </g>
    </g>
    <g id="nb">
      <path
        d="M902 322Q902 262 1030 262T1158 322T1030 382Q990 382 960 374L900 402L922 358Q902 344 902 322Z"
        fill="#fff"
        className="o"
      />
      <text
        x="1030"
        y="316"
        textAnchor="middle"
        fontFamily="Sedgwick Ave Display,cursive"
        fontSize="32"
        fill="#0B0A12"
        id="nt1"
      >
        {line}
      </text>
      <text
        x="1030"
        y="354"
        textAnchor="middle"
        fontFamily="Sedgwick Ave Display,cursive"
        fontSize="30"
        fill="#FF2D6F"
        id="nt2"
      >
        {time}
      </text>
    </g>
    <g transform="translate(430 566)">
      <path d="M0 0H56L50 54H6Z" fill="var(--pop)" className="o" />
      <path d="M56 10Q80 10 76 26T52 40" className="n" stroke="#0B0A12" strokeWidth="7" />
      <path d="M18-14q-10-14 0-26M36-14q-10-14 0-26" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  </svg>
)
