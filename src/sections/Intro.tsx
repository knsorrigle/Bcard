import { useRef, useState } from 'react'
import { canMove } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'

/** Pairs of project scenes that flick past inside the letters. */
const WIDE = [
  [
    ['juke', -130],
    ['date', -140],
  ],
  [
    ['hole', -150],
    ['cafe', -140],
  ],
  [
    ['mandi', -170],
    ['shade', -140],
  ],
  [
    ['date', -130],
    ['juke', -140],
  ],
  [
    ['cafe', -150],
    ['hole', -140],
  ],
  [
    ['shade', -170],
    ['mandi', -140],
  ],
] as const
const PHONE = ['juke', 'hole', 'mandi', 'date', 'cafe', 'shade']

/** Skip the show for anyone who lands further down the page. */
export const skipsIntro = () => scrollY > innerHeight * 0.5 || (!!location.hash && location.hash !== '#top')

/** Projects flash inside the name, then everything drains into the O. */
export function Intro({ onLeave }: { onLeave: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)

  useGSAP(
    () => {
      if (!canMove()) return
      const box = [...root.current!.children].find((svg) => svg.getClientRects().length)!
      const intro = gsap.timeline({ onComplete: () => setDone(true) })
      box.querySelectorAll('.f').forEach((frame, i) => intro.set(frame, { visibility: 'visible' }, 0.18 + i * 0.2))
      intro
        .fromTo(
          box.querySelector('.zz'),
          { scale: 1.5, transformOrigin: '50% 50%' },
          { scale: 1, duration: 1.55, ease: 'power3.out' },
          0,
        )
        .from(box, { scale: 0.86, duration: 1.5, ease: 'power2.out' }, 0)

      const hole = { r: 160 }
      let centre = ''
      const find = () => {
        const o = [...document.querySelectorAll('#top .oh')].find((e) => e.getClientRects().length)
        const b = o?.getBoundingClientRect()
        centre = b ? `${b.left + b.width / 2}px ${b.top + b.height / 2}px` : '33% 33%'
      }
      const drain = () => void (root.current!.style.clipPath = `circle(${hole.r}vmax at ${centre})`)
      intro
        .to(hole, { r: 0, duration: 0.6, ease: 'power3.in', onStart: find, onUpdate: drain }, 1.55)
        .add(onLeave, 1.72)
      if (skipsIntro()) intro.progress(1)
    },
    { scope: root },
  )

  return (
    <div ref={root} id="in" className={done ? 'off' : undefined} aria-hidden="true">
      <svg className="w" viewBox="0 0 1200 340">
        <mask id="mw">
          <use href="#word" style={{ color: '#fff' }} />
        </mask>
        <g mask="url(#mw)">
          <g className="zz">
            <rect width="1200" height="340" fill="var(--lead)" />
            {WIDE.map(([a, b], i) => (
              <g key={i} className="f">
                <use href={`#${a[0]}`} x="-20" y={a[1]} width="620" height="620" />
                <use href={`#${b[0]}`} x="600" y={b[1]} width="620" height="620" />
              </g>
            ))}
          </g>
        </g>
      </svg>
      <svg className="m" viewBox="0 0 666 800">
        <mask id="mm">
          <g style={{ color: '#fff' }}>
            <use href="#lR" />
            <use href="#lO" x="218" />
            <use href="#lH" x="461" />
            <g transform="translate(0 354) scale(1.31)">
              <use href="#lI" />
              <use href="#lT" x="101" />
              <use href="#lH" x="304" />
            </g>
          </g>
        </mask>
        <g mask="url(#mm)">
          <g className="zz">
            <rect width="666" height="810" fill="var(--lead)" />
            {PHONE.map((id) => (
              <g key={id} className="f">
                <use href={`#${id}`} x="-70" y="-30" width="860" height="860" />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  )
}
