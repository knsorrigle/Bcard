import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { BalloonLetters } from '../art/BalloonLetters'
import { Sticker } from '../components/Sticker'
import { inflate } from '../lib/balloons'
import { count } from '../lib/count'
import { canMove, EMAIL } from '../lib/env'
import { gsap } from '../lib/gsap'
import { check, letter, MAX, NEEDS, TRAP, WHEN, WHO, type Field, type Message } from '../lib/message'
import { useSite } from '../lib/site'
import { useScene } from '../lib/useScene'
import { Sent } from './Sent'

type PickProps = { name: Field; label: string; options: string[]; value: string; onChange: (value: string) => void }

const Pick = ({ name, label, options, value, onChange }: PickProps) => (
  <>
    <label className="sr" htmlFor={`b-${name}`}>
      {label}
    </label>
    <select id={`b-${name}`} name={name} value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  </>
)

/** A text field with its complaint underneath, so the sentence makes room for it. */
const Blank = ({
  name,
  label,
  wrong,
  children,
}: {
  name: Field
  label: string
  wrong?: string
  children: ReactNode
}) => (
  <>
    <label className="sr" htmlFor={`b-${name}`}>
      {label}
    </label>
    <span className="fd">
      {children}
      {wrong && (
        <span id={`e-${name}`} className="er">
          <b>{wrong}</b>
        </span>
      )}
    </span>
  </>
)

const TROUBLE = {
  busy: "That's a lot of messages in ten minutes. Your words are still here, so send them from your own email.",
  failed: "That didn't go through. Not your fault. Your words are still here, so send them from your own email.",
}

/** The form is one sentence. The visitor fills in the blanks. */
export function Talk() {
  const root = useRef<HTMLElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const { copy, need, setNeed, business } = useSite()
  const [text, setText] = useState({ name: '', reach: '', more: '' })
  // Until the visitor picks something, a name typed into the old computer answers this one.
  const [picked, setWho] = useState('')
  const [when, setWhen] = useState(WHEN[0])
  const [wrong, setWrong] = useState<Partial<Record<Field, string>>>({})
  // Read out when a complaint shows up as they leave a field. On submit the focus moves there instead.
  const [spoken, setSpoken] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | keyof typeof TROUBLE>('idle')
  const [sent, setSent] = useState<Message | null>(null)

  // Our own complaints are better than the browser's. Without JavaScript the browser's still work.
  useEffect(() => {
    if (form.current) form.current.noValidate = true
  }, [sent])

  const company = business.trim().slice(0, MAX.who)
  const options = company ? [company, ...WHO] : WHO
  const who = options.includes(picked) ? picked : options[0]
  const message: Message = { ...text, who, need, when }
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent('Project: ' + need)}&body=${encodeURIComponent(letter(message))}`

  /** Everything a text field needs. Complaints wait until they leave the field, and go as soon as they fix it. */
  const blank = (name: keyof typeof text) => ({
    id: `b-${name}`,
    name,
    value: text[name],
    maxLength: MAX[name],
    'aria-invalid': !!wrong[name],
    'aria-describedby': wrong[name] ? `e-${name}` : undefined,
    onChange: (e: { target: { value: string } }) => {
      const next = { ...text, [name]: e.target.value }
      setText(next)
      if (wrong[name]) setWrong({ ...wrong, [name]: check({ ...message, ...next })[name] })
    },
    onBlur: () => {
      if (!text[name]) return
      const problem = check(message)[name]
      setWrong({ ...wrong, [name]: problem })
      setSpoken(problem ?? '')
    },
  })

  const complain = (problems: Partial<Record<Field, string>>) => {
    setWrong(problems)
    const first = (['name', 'who', 'need', 'when', 'reach', 'more'] as const).find((field) => problems[field])
    form.current!.querySelector<HTMLElement>(`#b-${first}`)?.focus()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (state === 'sending') return
    const problems = check(message)
    if (Object.values(problems).some(Boolean)) return complain(problems)
    setState('sending')
    try {
      const response = await fetch('/api/message', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...message, [TRAP]: new FormData(form.current!).get(TRAP) }),
        signal: AbortSignal.timeout(15000),
      })
      if (response.ok) {
        setState('idle')
        setSent(message)
        return count('message-sent')
      }
      if (response.status === 422) {
        setState('idle')
        return complain((await response.json()).wrong)
      }
      setState(response.status === 429 ? 'busy' : 'failed')
    } catch {
      setState('failed')
    }
  }
  const again = () => {
    setSent(null)
    setText({ ...text, more: '' })
    requestAnimationFrame(() => document.getElementById('b-name')?.focus())
  }

  useScene(
    () => {
      if (!canMove()) return
      gsap.from('.bl', {
        y: 160,
        rotation: () => gsap.utils.random(-40, 40),
        scale: 0.5,
        transformOrigin: '50% 50%',
        duration: 1,
        stagger: 0.05,
        ease: 'elastic.out(1,.5)',
        scrollTrigger: { trigger: '#say', start: 'top 102%' },
      })
      gsap.from('#wig path', {
        drawSVG: '50% 50%',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 80%', scrub: true },
      })

      return inflate(root.current!.querySelector('#say')!)
    },
    { scope: root },
  )

  return (
    <section ref={root} id="talk">
      <svg id="wig" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M-20 120C70 60 110 190 50 300S-60 420 15 520 80 720-20 800M1220 60C1040 90 1160 230 1090 330S1010 500 1130 560 1180 760 1060 820 1100 900 1220 890"
          fill="none"
          stroke="#0B0A12"
          strokeWidth="4"
        />
      </svg>
      <h2 className="sr">Say hi</h2>
      <BalloonLetters />
      {sent ? (
        <Sent message={sent} onAgain={again} />
      ) : (
        <form ref={form} id="bf" action="/api/message" method="post" aria-label="Say hi" onSubmit={onSubmit}>
          <div className="br">
            Hi Rohith, I'm{' '}
            <Blank name="name" label="Your name" wrong={wrong.name}>
              <input {...blank('name')} placeholder="your name" autoComplete="name" enterKeyHint="next" required />
            </Blank>{' '}
            from <Pick name="who" label="Who you are" options={options} value={who} onChange={setWho} /> and I need{' '}
            <Pick name="need" label="What you need" options={NEEDS} value={need} onChange={setNeed} />{' '}
            <Pick name="when" label="When" options={WHEN} value={when} onChange={setWhen} />. Reach me at{' '}
            <Blank name="reach" label="Your email or phone number" wrong={wrong.reach}>
              <input
                {...blank('reach')}
                placeholder="email or phone"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                required
              />
            </Blank>
          </div>
          <div className="ps">
            <label htmlFor="b-more">P.S.</label>
            <textarea {...blank('more')} rows={2} placeholder="Anything else. Or nothing. Both are fine." />
          </div>
          <p className="sr" aria-live="polite">
            {spoken}
          </p>
          {/* A trap for bots. People and screen readers never meet it. */}
          <div className="trap" aria-hidden="true">
            <label htmlFor="b-trap">Leave this empty</label>
            <input id="b-trap" name={TRAP} tabIndex={-1} autoComplete="off" />
          </div>
          <div className="bs">
            <button className="b pk" type="submit" aria-disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending' : 'Send it'}
            </button>
          </div>
          {(state === 'busy' || state === 'failed') && (
            <p className="oops" role="alert">
              {TROUBLE[state]}
            </p>
          )}
          <div className="alt">
            <span>Rather use your own email?</span>
            <a className="b yl" href={mailto}>
              Open in email
            </a>
            <button className="b yl" type="button" onClick={() => copy(letter(message), 'Message copied')}>
              Copy message
            </button>
          </div>
          <p className="or">
            Or write to me directly: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </form>
      )}
      {!sent && <Sticker art="nog" tilt={10} size="clamp(110px,14vw,210px)" place={{ right: '9%', bottom: '9%' }} />}
    </section>
  )
}
