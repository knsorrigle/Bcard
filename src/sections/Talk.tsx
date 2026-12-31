import { useRef, useState, type FormEvent } from 'react'
import { BalloonLetters } from '../art/BalloonLetters'
import { Sticker } from '../components/Sticker'
import { canMove, EMAIL } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'
import { useSite } from '../lib/site'

const JUST_ME = 'nowhere, just me'
const WHO = ['a business', 'a startup', 'a college or club', 'a non-profit', JUST_ME]
const NEEDS = [
  'a brand site',
  'a landing page',
  'a web or mobile app',
  'an event site and posters',
  '3D and motion',
  'help figuring it out',
]
const WHEN = ['as soon as possible', 'this month', 'in a few months', 'with no rush']

type PickProps = { id: string; label: string; options: string[]; value: string; onChange: (value: string) => void }

const Pick = ({ id, label, options, value, onChange }: PickProps) => (
  <>
    <label className="sr" htmlFor={id}>
      {label}
    </label>
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  </>
)

/** The form is one sentence. The visitor fills in the blanks. */
export function Talk() {
  const root = useRef<HTMLElement>(null)
  const { copy, need, setNeed, business } = useSite()
  const [name, setName] = useState('')
  // Until the visitor picks something, a name typed into the old computer answers this one.
  const [picked, setWho] = useState('')
  const company = business.trim()
  const options = company ? [company, ...WHO] : WHO
  const who = options.includes(picked) ? picked : options[0]
  const [when, setWhen] = useState(WHEN[0])

  const from = who === JUST_ME ? '' : ` from ${who}`
  const message = `Hi Rohith,\n\nI'm ${name.trim() || '[name]'}${from} and I need ${need} ${when}.\n\nHere's a bit more about it:\n`
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent('Project: ' + need)}&body=${encodeURIComponent(message)}`
  const copyMessage = () => copy(message, 'Message copied')
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    copyMessage()
  }

  useGSAP(
    (_, contextSafe) => {
      if (!canMove()) return
      const balloons = gsap.utils.toArray<SVGGElement>('.bl')
      gsap.from(balloons, {
        y: 420,
        rotation: () => gsap.utils.random(-50, 50),
        scale: 0.3,
        transformOrigin: '50% 50%',
        duration: 1.3,
        stagger: 0.09,
        ease: 'elastic.out(1,.5)',
        scrollTrigger: { trigger: '#say', start: 'top 78%' },
      })
      gsap.from('#wig path', {
        drawSVG: '50% 50%',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 80%', scrub: 0.5 },
      })

      const listening = new AbortController()
      balloons.forEach((balloon) => {
        const poke = contextSafe!(() => {
          gsap.fromTo(
            balloon,
            { scaleX: 1.22, scaleY: 0.72 },
            {
              scaleX: 1,
              scaleY: 1,
              transformOrigin: '50% 100%',
              duration: 1.3,
              ease: 'elastic.out(1.3,.25)',
              overwrite: 'auto',
            },
          )
        })
        balloon.addEventListener('pointerenter', poke, { signal: listening.signal })
        balloon.addEventListener('click', poke, { signal: listening.signal })
      })
      return () => listening.abort()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="talk">
      <svg id="wig" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M-20 120C120 60 170 200 90 300S-60 420 60 520 130 720-20 800M1220 60C1040 90 1160 230 1090 330S1010 500 1130 560 1180 760 1060 820 1100 900 1220 890"
          fill="none"
          stroke="#0B0A12"
          strokeWidth="4"
        />
      </svg>
      <h2 className="sr">Say hi</h2>
      <BalloonLetters />
      <form id="bf" onSubmit={onSubmit}>
        <div className="br">
          Hi Rohith, I'm{' '}
          <label className="sr" htmlFor="b-name">
            Your name
          </label>
          <input
            id="b-name"
            name="name"
            placeholder="your name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />{' '}
          from <Pick id="b-who" label="Who you are" options={options} value={who} onChange={setWho} /> and I need{' '}
          <Pick id="b-what" label="What you need" options={NEEDS} value={need} onChange={setNeed} />{' '}
          <Pick id="b-when" label="When" options={WHEN} value={when} onChange={setWhen} />.
        </div>
        <div className="bs">
          <a className="b pk" href={mailto}>
            Open in email
          </a>
          <button className="b yl" type="button" onClick={copyMessage}>
            Copy message
          </button>
        </div>
        <p className="or">
          Or write to me directly: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
      </form>
      <Sticker art="nog" tilt={10} size="clamp(110px,14vw,210px)" place={{ right: '9%', bottom: '9%' }} />
    </section>
  )
}
