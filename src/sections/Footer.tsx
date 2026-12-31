import { useRef } from 'react'
import { SignaturePaths } from '../art/Signature'
import { Marquee } from '../components/Marquee'
import { again } from '../lib/again'
import { canMove, EMAIL, finePointer } from '../lib/env'
import { gsap } from '../lib/gsap'
import { signTrail } from '../lib/signTrail'
import { useSite } from '../lib/site'
import { useScene } from '../lib/useScene'

const LETTERS = [
  ['R', 0],
  ['O', 218],
  ['H', 461],
  ['I', 679],
  ['T', 782],
  ['H', 995],
] as const

export function Footer({ onAgain }: { onAgain: () => void }) {
  const root = useRef<HTMLElement>(null)
  const { copy } = useSite()

  useScene(
    () => {
      if (!canMove()) return
      const glow = root.current!.querySelector<HTMLElement>('#glow')!
      gsap.from('.gt', {
        y: 300,
        scaleY: 0.2,
        transformOrigin: '50% 100%',
        stagger: 0.05,
        ease: 'power2.out',
        scrollTrigger: { trigger: glow, start: 'top 85%', end: 'top 25%', scrub: true },
      })
      gsap
        .timeline({ scrollTrigger: { trigger: glow, start: 'top 45%' } })
        .set('#sig', { fillOpacity: 0 })
        .from('#sig path', { drawSVG: 0, duration: 0.75, stagger: 0.16, ease: 'power1.inOut' })
        .to('#sig', { fillOpacity: 1, duration: 0.4 }, '-=.35')
      gsap.fromTo(
        '#wave path',
        { attr: { d: 'M0 121V20C200 110 360 120 600 60S1020 0 1200 100V121Z' } },
        {
          attr: { d: 'M0 121V70C200 10 360 10 600 60S1020 120 1200 40V121Z' },
          ease: 'none',
          scrollTrigger: { trigger: glow, start: 'center bottom', end: 'bottom 40%', scrub: true },
        },
      )
      gsap.from('.nw svg', {
        yPercent: 100,
        duration: 0.9,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: '.end', start: 'top 70%' },
      })

      const stopSigning = signTrail(glow, glow.querySelector('#sig')!, glow.querySelector('#trail')!)
      if (!finePointer()) return stopSigning
      // The red light inside the name follows the mouse.
      const light = root.current!.querySelector('#gl')!
      const at = { x: 600, y: 190 }
      const shine = () => {
        light.setAttribute('cx', String(at.x))
        light.setAttribute('cy', String(at.y))
      }
      const x = gsap.quickTo(at, 'x', { duration: 0.7, ease: 'power3', onUpdate: shine })
      const y = gsap.quickTo(at, 'y', { duration: 0.7, ease: 'power3' })
      const onMove = (e: PointerEvent) => {
        const b = glow.querySelector('.wd')!.getBoundingClientRect()
        x(((e.clientX - b.left) / b.width) * 1200)
        y(((e.clientY - b.top) / b.height) * 340)
      }
      glow.addEventListener('pointermove', onMove)
      return () => {
        stopSigning()
        glow.removeEventListener('pointermove', onMove)
      }
    },
    { scope: root },
  )

  return (
    <footer ref={root}>
      <div id="glow">
        <svg className="wd" viewBox="0 0 1200 340" aria-hidden="true">
          <radialGradient id="gl" gradientUnits="userSpaceOnUse" cx="600" cy="190" r="640">
            <stop stopColor="#FF2D6F" />
            <stop offset=".38" stopColor="#C4144D" />
            <stop offset=".75" stopColor="#3D0A20" />
            <stop offset="1" stopColor="#14060D" />
          </radialGradient>
          <mask id="mg" maskUnits="userSpaceOnUse" x="-20" y="-20" width="1240" height="700">
            <g style={{ color: '#fff' }}>
              {LETTERS.map(([id, x], i) => (
                <g key={i} className="gt">
                  <g transform={`translate(${x} 0)`}>
                    <use href={`#l${id}`} />
                  </g>
                </g>
              ))}
            </g>
          </mask>
          <rect x="-20" y="-20" width="1240" height="380" fill="url(#gl)" mask="url(#mg)" />
        </svg>
        <svg
          id="sig"
          viewBox="-130 -740 3440 1200"
          role="img"
          aria-label="Alpharnog"
          fill="#fff"
          stroke="#fff"
          strokeWidth="16"
          strokeLinejoin="round"
        >
          <SignaturePaths />
        </svg>
        <svg id="trail" aria-hidden="true" fill="#fff" stroke="#fff" strokeWidth="16" strokeLinejoin="round" />
        <span className="spray sgn" aria-hidden="true">
          hold and drag. sign it.
        </span>
      </div>
      <div className="end">
        <svg id="wave" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 121V70C200 10 360 10 600 60S1020 120 1200 40V121Z" fill="var(--lead)" />
        </svg>
        <p>Bring me a business. I'll make it hard to ignore.</p>
        <div className="bs">
          <a className="b" href="#talk">
            Start a project
          </a>
          <button className="b pk" onClick={() => copy(EMAIL, 'Email copied')}>
            Copy email
          </button>
        </div>
        <div className="nw">
          <svg viewBox="0 0 350 448" aria-hidden="true">
            <use href="#nog" y="12" />
          </svg>
        </div>
      </div>
      <Marquee className="tape" speed={60} repeat={4}>
        <span>Open for work</span>●<span>Bangalore, anywhere online</span>●
        <span>No templates were harmed. Okay, some were</span>●
      </Marquee>
      <nav className="gl" aria-label="Links">
        <a href="https://singularity0.vip" target="_blank" rel="noopener">
          Portfolio
        </a>
        <a href="https://github.com/knsorrigle" target="_blank" rel="noopener">
          GitHub
        </a>
        <a href="https://www.linkedin.com/in/rohith-a-alpharnog" target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <button onClick={(e) => again(e.currentTarget, onAgain)}>Run it back</button>
      </nav>
    </footer>
  )
}
