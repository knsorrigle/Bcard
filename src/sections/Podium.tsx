import { useRef } from 'react'
import { NogFace } from '../art/icons'
import { canMove } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'
import { useHeadingReveal } from '../lib/useHeadingReveal'

export function Podium() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useHeadingReveal(heading)
  useGSAP(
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
        .from('.wn>div>svg', { yPercent: 90, duration: 0.6, ease: 'back.out(2.5)' }, 1)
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
          <NogFace />
          <b>2nd</b>
          <strong>SentinelAI</strong>
          24-hour hackathon at Rajeev Institute of Technology
        </div>
      </div>
    </section>
  )
}
