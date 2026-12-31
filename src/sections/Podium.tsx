import { useRef, type ReactNode } from 'react'
import { Crate, DeadPixels, Field, Jukebox, Krishimanthan, Orbits, Sentinel, SpaceApps } from '../art/Banners'
import { NogClimber } from '../art/NogClimber'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { play } from '../lib/sound'
import { useHeadingReveal } from '../lib/useHeadingReveal'
import { useScene } from '../lib/useScene'

type BannerProps = {
  className?: string
  name: string
  place: string
  pattern: ReactNode
  title: ReactNode
  art?: ReactNode
  /** Something that lives on its top edge. */
  ledge?: ReactNode
  children: ReactNode
}

/** One result as a tournament banner: pattern, cut-out, packed title, facts, crop marks. */
const Banner = ({ className = '', name, place, pattern, title, art, ledge, children }: BannerProps) => (
  <li className={`bn ${className}`}>
    {ledge}
    <div className="fr">
      {pattern}
      <h3 className="sr">{name}</h3>
      {art}
      {title}
      <p className="inf">
        <b>{place}</b>
        {children}
      </p>
      <i className="crop" />
    </div>
  </li>
)

export function Podium() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useHeadingReveal(heading, 'right')
  useScene(
    () => {
      if (!canMove()) return
      // The banners carry on in the direction the page was already going, and stop with a thump.
      gsap.utils.toArray<HTMLElement>('.bn').forEach((banner) => {
        const parts = gsap.utils.selector(banner)
        gsap
          .timeline({
            defaults: { ease: 'power2.out', duration: 1 },
            scrollTrigger: { trigger: banner, start: 'top 108%', end: 'top 58%', scrub: 0.3 },
          })
          .from(parts('.fr'), { x: () => innerWidth * 1.05, skewX: -14 }, 0)
          .from(parts('.fr>svg:not(.pt)'), { x: () => innerWidth * 0.6, stagger: 0.1 }, 0.1)
          .from(parts('.inf'), { x: () => innerWidth * 0.6 }, 0.3)
        gsap.from(parts('.inf b'), {
          scale: 2.6,
          autoAlpha: 0,
          rotation: -18,
          duration: 0.26,
          ease: 'power3.in',
          onComplete: () => play('slam'),
          scrollTrigger: { trigger: banner, start: 'top 54%' },
        })
      })

      // Second place is still a climb. The body starts behind the ledge, the hands get there first.
      // Origins first: gsap keeps an offset if one changes halfway through a transform.
      gsap.set('.cl', { y: 440, transformOrigin: '50% 100%' })
      gsap.set('.cs path', { svgOrigin: '160 226', scale: 0 })
      gsap.set('.hh', { transformOrigin: '50% 80%' })
      const climb = gsap.timeline({ paused: true, delay: 0.7 })
      climb
        .set('.ch', { visibility: 'visible' })
        .fromTo(
          '.grip',
          { y: 70, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.16,
            stagger: { each: 0.3, onStart: () => play('pop') },
            ease: 'back.out(3)',
          },
        )
        .to('.cl', { y: 298, duration: 0.5, ease: 'back.out(1.6)' }, '+=.25')
        // First attempt.
        .to('.cl', { y: 180, duration: 0.35, ease: 'power2.out' }, '+=.55')
        .to('.cl', { y: 392, duration: 0.3, ease: 'power3.in' }, '+=.05')
        .to('.grip', { y: 16, duration: 0.25, stagger: 0.05, ease: 'power2.in' }, '<')
        // Second attempt. Nobody saw the first one.
        .to('.cl', { y: 300, duration: 0.45, ease: 'power2.out' }, '+=.45')
        .to('.grip', { y: 0, duration: 0.3 }, '<')
        .to('.cl', { y: -46, duration: 0.42, ease: 'power3.out' }, '+=.3')
        .to('.grip', { autoAlpha: 0, scale: 0.3, transformOrigin: '50% 0%', duration: 0.12 }, '<.12')
        .to('.cl', { y: 0, duration: 0.2, ease: 'power2.in' })
        .add(() => play('slam'))
        .fromTo(
          '.cs path',
          { scale: 0, rotation: -30 },
          { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.8)' },
        )
        .fromTo(
          '.cl',
          { scaleY: 0.78, scaleX: 1.14 },
          {
            scaleY: 1,
            scaleX: 1,
            duration: 0.9,
            ease: 'elastic.out(1.1,.35)',
            immediateRender: false,
          },
          '<',
        )
        // A look at first place. A look at you.
        .to('.nc', { '--px': '-11px', '--py': '-5px', duration: 0.18 }, '-=.35')
        .to('.hh', { rotation: -9, duration: 0.3, ease: 'back.out(2)' }, '<')
        .to('.nc', { '--px': '0px', '--py': '0px', duration: 0.16 }, '+=1.1')
        .to('.hh', { rotation: 0, duration: 0.3, ease: 'back.out(2)' }, '<')
        .add(() => {
          // From here his eyes follow the pointer, like everywhere else.
          root.current!.querySelector<HTMLElement>('.nc')!.removeAttribute('style')
        }, '+=1.4')
      gsap.set('.nc', { '--px': '0px', '--py': '-3px' })
      ScrollTrigger.create({ trigger: '.bn:last-child', start: 'top 66%', once: true, onEnter: () => climb.play() })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="win">
      <h2 ref={heading}>Three podiums, zero sleep</h2>
      <ul className="bns">
        <Banner name="Krishimanthan" place="1st" pattern={<Field />} title={<Krishimanthan />} art={<Crate />}>
          <span>36 hours</span>
          <span>Agriculture hackathon</span>
          <span>With Moulya</span>
        </Banner>
        <Banner
          className="night"
          name="NASA Space Apps 2026"
          place="1st"
          pattern={<Orbits />}
          title={<SpaceApps />}
          art={<Jukebox />}
        >
          <span>NASA Space Apps</span>
          <span>Local event</span>
          <span>With Earth Jukebox</span>
        </Banner>
        <Banner
          className="screen"
          name="SentinelAI"
          place="2nd"
          pattern={<DeadPixels />}
          title={<Sentinel />}
          ledge={<NogClimber />}
        >
          <span>24 hours</span>
          <span>Hackathon</span>
          <span>Rajeev Institute of Technology</span>
        </Banner>
      </ul>
    </section>
  )
}
