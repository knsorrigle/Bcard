import { useRef } from 'react'
import { NogFace } from '../art/icons'
import { Marquee } from '../components/Marquee'
import { canMove } from '../lib/env'
import { gsap } from '../lib/gsap'
import { useScene } from '../lib/useScene'

export function Tapes() {
  const root = useRef<HTMLElement>(null)
  useScene(
    () => {
      if (!canMove()) return
      const scrollTrigger = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true }
      gsap.fromTo('.a', { rotation: -2 }, { rotation: -9, ease: 'none', scrollTrigger })
      gsap.fromTo('.z', { rotation: 3 }, { rotation: 8, ease: 'none', scrollTrigger })
    },
    { scope: root },
  )
  return (
    <section ref={root} id="tapes" aria-label="Open for work">
      <Marquee className="z" speed={-120} repeat={2}>
        <span>Brands</span>✸<span>Startups</span>✸<span>Cafés</span>✸<span>Colleges</span>✸<span>Clubs</span>✸
      </Marquee>
      <Marquee className="a" speed={150} repeat={2}>
        <span>Open for work</span>
        <NogFace viewBox="-125 -90 250 180" />
      </Marquee>
    </section>
  )
}
