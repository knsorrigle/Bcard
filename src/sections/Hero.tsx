import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { HeroNog } from '../art/HeroNog'
import { GitHubIcon, LinkedInIcon, MailIcon, NogFace } from '../art/icons'
import { Marquee } from '../components/Marquee'
import { PauseButton } from '../components/PauseButton'
import { SoundButton } from '../components/SoundButton'
import { Sticker } from '../components/Sticker'
import { canMove, EMAIL } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'
import { addLoop } from '../lib/loops'
import { play } from '../lib/sound'
import { swallow } from './swallow'
import { skipsIntro } from './Intro'

/** How far each letter floats and turns as the hero scrolls away. */
const DRIFT = [
  [150, -9],
  [60, 14],
  [210, -6],
  [90, 12],
  [250, -10],
  [120, 16],
]

function Letter({ id, x, onClick }: { id: string; x: number; onClick?: () => void }) {
  const squash = (e: PointerEvent<SVGGElement>) => {
    if (!canMove()) return
    gsap.fromTo(
      e.currentTarget.querySelector('use'),
      { scaleY: 0.8, transformOrigin: '50% 100%' },
      { scaleY: 1, duration: 1, ease: 'elastic.out(1.2,.3)' },
    )
  }
  return (
    <g className="lt" onPointerEnter={squash} onClick={onClick}>
      <g transform={`translate(${x} 0)`}>
        <use href={`#l${id}`} />
        {id === 'O' && (
          <>
            <use href="#ringO" />
            <ellipse className="oh" cx="115" cy="170" rx="60" ry="88" fill="none" />
          </>
        )}
      </g>
    </g>
  )
}

/** Nog's pupils chase the pointer everywhere he appears on the page. */
function useWatchfulEyes(nog: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement
    const look = (e: globalThis.PointerEvent) => {
      const b = nog.current!.querySelector('#hn')!.getBoundingClientRect()
      const x = e.clientX - (b.left + b.width * 0.49)
      const y = e.clientY - (b.top + b.height * 0.2)
      const d = Math.hypot(x, y) || 1
      const pull = Math.min(1, d / 160)
      root.style.setProperty('--px', (x / d) * 11 * pull + 'px')
      root.style.setProperty('--py', Math.max(-3, (y / d) * 9 * pull) + 'px')
    }
    addEventListener('pointermove', look, { passive: true })
    return () => removeEventListener('pointermove', look)
  }, [nog])
}

export function Hero({ entrance }: { entrance: RefObject<gsap.core.Timeline | null> }) {
  const root = useRef<HTMLElement>(null)
  useWatchfulEyes(root)

  useGSAP(
    () => {
      if (!canMove()) return
      const hero = root.current!
      // The name is drawn twice, one line for wide screens and two for phones. Only animate the one on screen.
      const letters = gsap.utils.toArray<SVGGElement>('.lt').filter((l) => l.getClientRects().length)

      const slam = gsap.timeline({ paused: true })
      slam
        .from(letters, {
          y: -620,
          rotation: () => gsap.utils.random(-22, 22),
          transformOrigin: '50% 100%',
          duration: 0.62,
          stagger: 0.055,
          ease: 'slam',
        })
        .from('.bar,.tape', { yPercent: -140, duration: 0.5, ease: 'power3.out' }, 0.25)
        .from('#hnog', { y: -900, rotation: -24, transformOrigin: '50% 100%', duration: 0.55, ease: 'power3.in' }, 0.35)
        .addLabel('hit', 0.9)
        .fromTo(
          '#hnog',
          { scaleY: 0.72, scaleX: 1.18 },
          { scaleY: 1, scaleX: 1, transformOrigin: '50% 100%', duration: 0.9, ease: 'elastic.out(1.1,.35)' },
          'hit',
        )
        .from(
          '#hb .sh',
          {
            scale: 0,
            svgOrigin: '0 0',
            duration: 0.5,
            stagger: { each: 0.012, from: 'random' },
            ease: 'back.out(1.7)',
          },
          'hit',
        )
        .from(
          '#pile>g',
          { scale: 0.3, transformOrigin: '50% 50%', duration: 0.7, stagger: 0.05, ease: 'elastic.out(1,.45)' },
          'hit-=.02',
        )
        .fromTo(
          letters,
          { scaleY: 1 },
          { keyframes: { scaleY: [1, 0.9, 1.05, 1] }, transformOrigin: '50% 100%', duration: 0.5, stagger: 0.015 },
          'hit',
        )
        .from(
          '.say p,.say small,.ic a',
          { y: 40, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: 'back.out(2)' },
          'hit+=.1',
        )
        .from('.st', { scale: 0, rotation: '-=120', duration: 0.7, stagger: 0.1, ease: 'back.out(2)' }, 'hit+=.2')
      slam.progress(1e-4).pause()
      if (skipsIntro()) slam.progress(1)
      entrance.current = slam

      const leaving = { trigger: hero, start: 'top top', end: 'bottom top' }
      letters.forEach((letter, i) =>
        gsap.to(letter.firstElementChild, {
          y: '-=' + DRIFT[i][0],
          rotation: DRIFT[i][1],
          transformOrigin: '50% 50%',
          ease: 'none',
          scrollTrigger: { ...leaving, scrub: 0.6 },
        }),
      )
      gsap.to('#hn', {
        y: () => innerHeight * 0.12,
        scale: 1.1,
        transformOrigin: '50% 100%',
        ease: 'none',
        scrollTrigger: { ...leaving, scrub: 0.4 },
      })

      return addLoop(gsap.to('#rays', { rotation: 360, duration: 160, repeat: -1, ease: 'none' }), hero)
    },
    { scope: root },
  )

  // Nobody is told about this one.
  const { contextSafe } = useGSAP({ scope: root })
  const busy = useRef(false)
  const onHole = contextSafe(() => {
    if (busy.current || !canMove() || entrance.current?.isActive()) return
    busy.current = true
    play('gulp')
    swallow(root.current!, () => (busy.current = false))
  })

  return (
    <section ref={root} id="top">
      <div id="rays" aria-hidden="true" />
      <header className="bar">
        <a className="me" href="#top">
          <NogFace viewBox="-125 -86 250 172" />
          Creative technologist
        </a>
        <a className="b" href="#talk">
          Hire me
        </a>
      </header>
      <div className="tape">
        <Marquee speed={60} repeat={4}>
          <span>Bangalore</span>●<span>Websites that bite back</span>●
          <span>Designed, built and shipped by one guy</span>●
        </Marquee>
        <div className="tbs">
          <SoundButton />
          <PauseButton />
        </div>
      </div>
      <h1 className="sr">Rohith A, creative technologist in Bangalore</h1>
      <div className="hs">
        <svg className="w" viewBox="0 0 1200 340" aria-hidden="true">
          <Letter id="R" x={0} />
          <Letter id="O" x={218} onClick={onHole} />
          <Letter id="H" x={461} />
          <Letter id="I" x={679} />
          <Letter id="T" x={782} />
          <Letter id="H" x={995} />
        </svg>
        <svg className="m" viewBox="0 0 666 800" aria-hidden="true">
          <Letter id="R" x={0} />
          <Letter id="O" x={218} onClick={onHole} />
          <Letter id="H" x={461} />
          <g transform="translate(0 354) scale(1.31)">
            <Letter id="I" x={0} />
            <Letter id="T" x={101} />
            <Letter id="H" x={304} />
          </g>
        </svg>
        <HeroNog />
        <span className="spray burp" aria-hidden="true">
          burp.
        </span>
        <div className="say">
          <div>
            <p>
              Boring <br />
              websites
            </p>
            <small>
              <i />
              Open for freelance work
            </small>
          </div>
          <div>
            <p>
              Had a <br />
              good run
            </p>
            <div className="ic">
              <a href="https://github.com/knsorrigle" target="_blank" rel="noopener" aria-label="GitHub">
                <GitHubIcon />
              </a>
              <a
                href="https://www.linkedin.com/in/rohith-a-alpharnog"
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn"
              >
                <LinkedInIcon />
              </a>
              <a href={`mailto:${EMAIL}`} aria-label={`Email ${EMAIL}`}>
                <MailIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
      <Sticker
        art="star"
        tilt={12}
        size="clamp(96px,11vw,170px)"
        place={{ right: '7%', bottom: '5%' }}
        enters={false}
      />
      <Sticker
        art="chai"
        tilt={-10}
        size="clamp(90px,9.5vw,150px)"
        place={{ left: '6%', bottom: '3%' }}
        enters={false}
      />
    </section>
  )
}
