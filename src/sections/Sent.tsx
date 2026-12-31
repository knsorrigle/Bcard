import { useEffect, useRef } from 'react'
import { NogStamp, SentMark } from '../art/NogStamp'
import { canMove, CONTACT } from '../lib/env'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { isPhone, letter, type Message } from '../lib/message'
import { scrollToTarget } from '../lib/scroll'
import { play } from '../lib/sound'

/** The form once it has gone: their letter, stamped by Nog. */
export function Sent({ message, onAgain }: { message: Message; onAgain: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  // The button they pressed is gone, so the keyboard and the screen reader need somewhere to be.
  useEffect(() => {
    heading.current!.focus({ preventScroll: true })
    ScrollTrigger.refresh()
    const box = root.current!.getBoundingClientRect()
    if (box.top < 0 || box.bottom > innerHeight) scrollToTarget(root.current!, { offset: -80, duration: 0.6 })
  }, [])

  useGSAP(
    () => {
      if (!canMove()) return
      const find = (name: string) => root.current!.querySelector<SVGElement>(name)!
      const [rider, mark] = [find('.rd'), find('.mk')]
      const from = rider.getBoundingClientRect()
      const to = mark.getBoundingClientRect()
      const x = to.left + to.width / 2 - (from.left + from.width / 2)
      const y = to.top + to.height * 0.8 - from.bottom
      // Bigger while he works, so the stamp fits the mark it leaves.
      const scale = (to.width * 0.62) / from.width
      gsap.set([rider, '.hop'], { transformOrigin: '50% 100%' })

      gsap
        .timeline()
        .from('.note', { scale: 0.92, rotation: -4, y: 40, duration: 0.4, ease: 'back.out(2)' })
        .set(mark, { autoAlpha: 0 }, 0)
        .from('.af', { autoAlpha: 0, duration: 0.3 }, 1.5)
        .set(rider, { x, y: y - innerHeight * 1.3, scale }, 0)
        .to(rider, { y, duration: 0.36, ease: 'power3.in' }, 0.4)
        .set('.hop', { scaleY: 1.12, scaleX: 0.94 }, 0.4)
        // Contact.
        .add(() => play('slam'), 0.76)
        .set(mark, { autoAlpha: 1 }, 0.76)
        .to('.hop', { scaleY: 0.72, scaleX: 1.14, duration: 0.06 }, 0.76)
        .to('.hop', { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1,.4)' }, 0.82)
        .fromTo(
          '.spl circle',
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.3, stagger: 0.02, ease: 'back.out(3)' },
          0.78,
        )
        .to('.note', { y: 14, rotation: 1.4, duration: 0.06 }, 0.76)
        .to('.note', { y: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1.2,.3)' }, 0.82)
        // Next customer.
        .to(rider, { x: 0, scale: 1, duration: 0.6, ease: 'none' }, 1.5)
        .to(rider, { y: Math.min(0, y) - 110, duration: 0.28, ease: 'power2.out' }, 1.5)
        .to(rider, { y: 0, duration: 0.32, ease: 'power2.in' }, 1.78)
        .add(() => play('boing'), 2.1)
        .to('.hop', { scaleY: 0.84, scaleX: 1.08, duration: 0.06 }, 2.1)
        .to('.hop', { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1,.4)' }, 2.16)
        .fromTo('.nx', { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, 2.3)
    },
    { scope: root },
  )

  return (
    <div ref={root} id="sent">
      <h3 ref={heading} className="sr" tabIndex={-1}>
        Sent
      </h3>
      <div className="note">
        {letter(message)
          .split('\n\n')
          .map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        <SentMark />
      </div>
      <div className="af">
        <p>That's in my inbox. I read every one myself, because there's nobody else here.</p>
        <p>Save me now, so you know who's {isPhone(message.reach.trim()) ? 'calling' : 'writing back'}.</p>
        <div className="bs">
          <a className="b pk" href={CONTACT}>
            Save contact
          </a>
          <button className="b yl" type="button" onClick={onAgain}>
            Write another
          </button>
        </div>
      </div>
      <div className="ng" aria-hidden="true">
        <span className="nx">next.</span>
        <NogStamp />
      </div>
    </div>
  )
}
