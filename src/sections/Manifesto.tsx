import { useRef } from 'react'
import { Sticker } from '../components/Sticker'
import { canMove, finePointer } from '../lib/env'
import { gsap, SplitText } from '../lib/gsap'
import { useSite } from '../lib/site'
import { useScene } from '../lib/useScene'

/** Letters stretch towards the pointer. Returns the cleanup. */
function stretchLetters(heading: HTMLElement, chars: Element[]) {
  const stretch = chars.map((c) => gsap.quickTo(c, 'scaleY', { duration: 0.45, ease: 'power3' }))
  const listening = new AbortController()
  const on = { signal: listening.signal }
  let centres: [number, number][] = []
  heading.addEventListener(
    'pointerenter',
    () => {
      centres = chars.map((c) => {
        const b = c.getBoundingClientRect()
        return [b.left + b.width / 2, b.top + b.height / 2 + scrollY]
      })
    },
    on,
  )
  heading.addEventListener(
    'pointermove',
    (e) =>
      centres.forEach(([x, y], i) => {
        const d = Math.hypot(e.clientX - x, (e.clientY + scrollY - y) * 1.4)
        stretch[i](1 + 0.55 * Math.exp(-((d / 125) ** 2)))
      }),
    on,
  )
  heading.addEventListener('pointerleave', () => stretch.forEach((s) => s(1)), on)
  return () => listening.abort()
}

export function Manifesto() {
  const root = useRef<HTMLElement>(null)
  const { fontsReady } = useSite()

  useScene(
    () => {
      if (!canMove() || !fontsReady) return
      const heading = root.current!.querySelector('h2')!
      const body = root.current!.querySelector('p')!

      const split = new SplitText(heading, {
        type: 'words,chars',
        charsClass: 'char',
        wordsClass: 'word',
        ignore: '#lasso,#loud',
      })
      const chars = split.chars.filter((c) => !c.closest('#loud'))
      gsap.from(chars, {
        yPercent: 130,
        scaleY: 2.6,
        rotation: () => gsap.utils.random(-30, 30),
        opacity: 0,
        duration: 0.9,
        stagger: 0.022,
        ease: 'back.out(1.5)',
        scrollTrigger: { trigger: heading, start: 'top 78%' },
      })
      gsap
        .timeline({ scrollTrigger: { trigger: '.bk', start: 'top 72%' } })
        .from('#lasso path', { drawSVG: 0, duration: 1.1, ease: 'power2.inOut' }, 0.5)
        .from('#loud', { scale: 0, rotation: 40, duration: 0.6, ease: 'back.out(3)' }, 1.3)

      // Dimmed words still pass for body text, so nobody has to wait for the scroll to read them.
      const words = new SplitText(body, { type: 'words', aria: 'none' }).words
      const reading = { trigger: body, start: 'top 85%', end: 'bottom 55%', scrub: true }
      gsap.fromTo(words, { opacity: 0.7 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: reading })
      gsap.fromTo(
        'mark',
        { '--ink': 0 },
        {
          '--ink': 1,
          duration: 0.5,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: 'mark', start: 'top 62%' },
        },
      )

      if (finePointer()) return stretchLetters(heading, chars)
    },
    { scope: root, dependencies: [fontsReady] },
  )

  return (
    <section ref={root} id="hi">
      <h2>
        Your website is talking behind your{' '}
        <span className="bk">
          <svg id="lasso" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M352 60C290 6 92 2 36 72S62 190 214 188 402 134 372 70 220 6 118 24"
              fill="none"
              stroke="#FF2D6F"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
          <span className="wd2">back</span>
          <span className="spray" id="loud" aria-hidden="true">
            loudly!
          </span>
        </span>
      </h2>
      <p>
        I'm Rohith, a third-year computer science student in Bangalore. I design it, build it and put it online. From
        your first message to launch day you talk to one person, <mark>and it's me.</mark>
      </p>
      <Sticker art="cur" tilt={-8} size="clamp(80px,9vw,140px)" place={{ left: '8%', bottom: '9%' }} />
      <Sticker art="hey" tilt={9} size="clamp(96px,11vw,170px)" phoneSize="84px" place={{ right: '7%', top: '12%' }} />
    </section>
  )
}
