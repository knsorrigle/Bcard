import { useRef, useState, type PointerEvent } from 'react'
import { Blobs } from '../art/Blobs'
import { NogFace } from '../art/icons'
import { QrCode } from '../art/QrCode'
import { Sticker } from '../components/Sticker'
import { count } from '../lib/count'
import { canMove, CONTACT, EMAIL, finePointer } from '../lib/env'
import { gsap } from '../lib/gsap'
import { useSite } from '../lib/site'
import { play } from '../lib/sound'
import { useHeadingReveal } from '../lib/useHeadingReveal'
import { useLanyard } from '../lib/useLanyard'
import { useScene } from '../lib/useScene'

export function Card() {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const card = useRef<HTMLSpanElement>(null)
  const [turns, setTurns] = useState(0)
  const { copy } = useSite()
  const qrUp = turns % 2 === 1
  const { Lanyard, hung, onReady, onFail } = useLanyard(root)

  useHeadingReveal(heading)
  useScene(
    () => {
      if (!canMove()) return
      const trigger = root.current
      const passing = { trigger, start: 'top bottom', end: 'bottom top', scrub: true }
      gsap.fromTo(
        '#fw',
        { rotationY: -400, rotationZ: -24, y: 240, scale: 0.5 },
        {
          rotationY: 0,
          rotationZ: 0,
          y: 0,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger, start: 'top 88%', end: 'top 5%', scrub: 0.6 },
        },
      )
      // It bleeds in from the corner once the corner is on screen, so its flat side never shows.
      gsap.fromTo(
        '.b1',
        { scale: 0, rotation: -12 },
        {
          scale: 1,
          rotation: 0,
          transformOrigin: '20% 20%',
          ease: 'power1.out',
          scrollTrigger: { trigger, start: 'top 12%', end: 'top -30%', scrub: 0.4 },
        },
      )
      // The flood is a flat colour, so the contents run ahead of their section to fill it, then wait for it to catch up.
      gsap
        .timeline({
          scrollTrigger: { trigger, start: 'top bottom', end: 'top top', scrub: 0.35, invalidateOnRefresh: true },
        })
        .fromTo(trigger, { '--rise': '0svh' }, { '--rise': '-40svh', duration: 0.42, ease: 'sine.out' })
        .to(trigger, { '--rise': '0svh', duration: 0.58, ease: 'sine.inOut' })
      gsap.fromTo('.b2', { y: 160 }, { y: -90, ease: 'none', scrollTrigger: passing })
      // It leaves sideways, picking up speed, and the projects come in the same way.
      // A variable, because the card on its strap is not in the page yet.
      gsap.fromTo(
        trigger,
        { '--away': '0px' },
        {
          '--away': () => -innerWidth * 1.1 + 'px',
          ease: 'power2.in',
          scrollTrigger: { trigger, start: 'bottom 72%', end: 'bottom top', scrub: 0.35, invalidateOnRefresh: true },
        },
      )
    },
    { scope: root },
  )

  const flip = () => {
    button.current!.classList.remove('mv')
    setTurns(turns + 1)
    play('flip')
    count('card-flipped')
  }
  // The card leans towards the mouse. Straight to the DOM, because this fires on every move.
  const lean = (e: PointerEvent) => {
    if (qrUp || !canMove() || !finePointer()) return
    const b = button.current!.getBoundingClientRect()
    button.current!.classList.add('mv')
    card.current!.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 34 + 'deg')
    card.current!.style.setProperty('--rx', (0.5 - (e.clientY - b.top) / b.height) * 24 + 'deg')
  }
  const settle = () => {
    if (qrUp) return
    button.current!.classList.remove('mv')
    card.current!.style.removeProperty('--rx')
    card.current!.style.removeProperty('--ry')
  }

  return (
    <section ref={root} id="card" className={hung ? 'hung' : undefined}>
      <Blobs />
      {Lanyard && <Lanyard slot={button} qrUp={qrUp} onFlip={flip} onReady={onReady} onFail={onFail} />}
      <div className="t">
        <h2 ref={heading} className="stk">
          Take my card
        </h2>
        <p className="desk">
          {hung ? 'Swing it around, get it out of your system. ' : ''}
          Flip it, then point your phone camera at the code. It saves my name, email and portfolio straight to your
          contacts.
        </p>
        <p className="hand">
          One tap saves my name, email and portfolio straight to your contacts. The code on the back is for someone
          else's phone, so show them.
        </p>
        <div className="bs">
          <a className="b pk" href={CONTACT}>
            Save contact
          </a>
          <button className="b" id="fb" onClick={flip}>
            {qrUp ? 'Flip back' : 'Flip it'}
          </button>
          <button className="b yl" onClick={() => copy(EMAIL, 'Email copied')}>
            Copy email
          </button>
        </div>
      </div>
      <div className="c">
        <button
          ref={button}
          id="flip"
          aria-label="Business card. Rohith A, creative technologist, Bangalore. Press to flip."
          onClick={flip}
          onPointerMove={lean}
          onPointerLeave={settle}
        >
          <span id="fw">
            {/* QR side sits dead flat so a camera can read it. */}
            <span
              ref={card}
              id="fi"
              style={{ '--f': `${turns * 180}deg`, ...(qrUp && { '--rx': '0deg', '--ry': '0deg' }) }}
            >
              <span className="fc f1" aria-hidden={qrUp}>
                <b>
                  Rohith A<br />
                  Bangalore, India
                </b>
                <NogFace className="hd" />
                <svg className="w1" viewBox="0 0 1200 340" aria-hidden="true">
                  <use href="#word" />
                  <use href="#ringO" x="218" />
                </svg>
              </span>
              <span className="fc f2">
                <span className="q">
                  <QrCode />
                </span>
                <dl>
                  <dt>Name</dt>
                  <dd>Rohith A</dd>
                  <dt>Does</dt>
                  <dd>Design, code, launch</dd>
                  <dt>Email</dt>
                  <dd>{EMAIL}</dd>
                  <dt>Portfolio</dt>
                  <dd>singularity0.vip</dd>
                </dl>
              </span>
            </span>
          </span>
        </button>
      </div>
      <Sticker art="px" tilt={-12} size="clamp(70px,7vw,110px)" place={{ left: '43%', top: '9%' }} />
    </section>
  )
}
