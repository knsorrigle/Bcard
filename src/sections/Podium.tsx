import { useRef } from 'react'
import { NogClimber } from '../art/NogClimber'
import { canMove } from '../lib/env'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { play } from '../lib/sound'
import { useHeadingReveal } from '../lib/useHeadingReveal'
import { useScene } from '../lib/useScene'

export function Podium() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useHeadingReveal(heading)
  useScene(
    () => {
      if (!canMove()) return
      gsap
        .timeline({ scrollTrigger: { trigger: '.wn', start: 'top 80%' } })
        .from('.wn>div', { yPercent: 110, duration: 0.8, stagger: 0.14, ease: 'back.out(1.3)' })
        .from(
          '.wn b',
          { scale: 0, transformOrigin: '0% 100%', duration: 0.6, stagger: 0.12, ease: 'back.out(2.5)' },
          0.45,
        )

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
      ScrollTrigger.create({ trigger: '.wn>div:last-child', start: 'top 72%', once: true, onEnter: () => climb.play() })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="win">
      <h2 ref={heading}>Three podiums, zero sleep</h2>
      <div className="wn">
        <div style={{ '--ht': 'clamp(260px,29vw,430px)' }}>
          <b>1st</b>
          <strong>Krishimanthan</strong>
          36-hour agriculture hackathon, with Moulya
        </div>
        <div style={{ '--ht': 'clamp(300px,35vw,510px)' }}>
          <b>1st</b>
          <strong>NASA Space Apps 2026</strong>
          Local event, with Earth Jukebox
        </div>
        <div style={{ '--ht': 'clamp(230px,23vw,340px)' }}>
          <NogClimber />
          <b>2nd</b>
          <strong>SentinelAI</strong>
          24-hour hackathon at Rajeev Institute of Technology
        </div>
      </div>
    </section>
  )
}
