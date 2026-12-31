import { Shards } from '../components/Shards'
import { heroBurst } from './generated'

/** Nog on a pile of dead websites, with a comic burst behind him. */
export const HeroNog = () => (
  <svg
    className="hero-n"
    id="hn"
    viewBox="0 0 900 640"
    role="img"
    aria-label="Nog, a mascot with a black hole for a head, holding up a business card on top of a pile of dead websites"
  >
    <g id="hb">
      <g transform="translate(450 520)">
        <Shards shards={heroBurst} />
      </g>
    </g>
    <g id="pile">
      <g transform="translate(96 520) rotate(-8)" fill="#C9CBE0">
        <use href="#dead" />
      </g>
      <g transform="translate(520 470) rotate(11)" fill="#fff">
        <use href="#dead" />
      </g>
      <g transform="translate(300 446) rotate(-2) scale(1.02)" fill="#A9E9FA">
        <use href="#dead" />
      </g>
      <g transform="translate(70 500) rotate(-24)">
        <path d="M0 0L16 60 30 44 52 78 66 68 46 36 68 30Z" fill="#fff" className="o" />
      </g>
      <g transform="translate(800 560) rotate(14)">
        <rect width="96" height="34" rx="9" fill="#FF2D6F" className="o" />
        <text x="48" y="24" textAnchor="middle" fontFamily="Dela Gothic One" fontSize="17">
          404
        </text>
      </g>
    </g>
    <g id="hnog">
      <use href="#nog" transform="translate(282 24)" />
    </g>
  </svg>
)
