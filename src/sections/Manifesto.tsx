import { useRef } from 'react'
import { Look, PixelTitle } from '../art/PixelTitle'
import { Sticker } from '../components/Sticker'
import { canMove, finePointer } from '../lib/env'
import { gsap, SplitText } from '../lib/gsap'
import { useSite } from '../lib/site'
import { play } from '../lib/sound'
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
        stretch[i](1 + 0.45 * Math.exp(-((d / 125) ** 2)))
      }),
    on,
  )
  heading.addEventListener('pointerleave', () => stretch.forEach((s) => s(1)), on)
  return () => listening.abort()
}

/** The planet's lilac comes up from below, and the headline comes up with it. Then the website starts talking. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null)
  const { fontsReady } = useSite()

  useScene(
    () => {
      if (!canMove()) return
      const heading = root.current!.querySelector<HTMLElement>('h2')!
      const block = [...heading.querySelectorAll('.lock>svg')].find((s) => s.getClientRects().length)!
      const letters = [...block.querySelectorAll<SVGPathElement>('.px')]
      letters.forEach((l) => gsap.set(l, { svgOrigin: l.dataset.o }))
      const middle = { transformOrigin: '50% 50%' }

      // Up faster than the page at first, so the flood is never just a colour, then slower while it is being read.
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top top', scrub: 0.4 } })
        .fromTo(heading, { y: 0 }, { y: () => innerHeight * -0.3, duration: 0.4, ease: 'sine.out' })
        .to(heading, { y: 0, duration: 0.6, ease: 'sine.inOut' })
      // The letters are thrown up by the flood, still stretched, and land while it is still moving.
      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 18%', scrub: 0.4 },
        })
        .from(letters, { y: (i) => 420 + (i % 3) * 160, scaleY: 2.4, duration: 1, stagger: 0.035 }, 0)
        .from(block.querySelector('.halo'), { scale: 0.5, y: 700, ...middle, duration: 1.4 }, 0.3)
        .from(block.querySelector('.glow'), { scale: 0.3, y: 700, ...middle, duration: 1.4 }, 0.5)

      // One bubble per beat.
      const gossip = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 10%' } })
      gossip
        .from('.gos', {
          scale: 0,
          rotation: (i) => (i % 2 ? 30 : -30),
          duration: 0.4,
          stagger: { each: 0.42, onStart: () => play('pop') },
          ease: 'back.out(2.6)',
        })
        .from('#loud', { scale: 3, rotation: 30, autoAlpha: 0, duration: 0.24, ease: 'power3.in' }, 1.7)
        .add(() => play('slam'))
        .fromTo(block, { scale: 0.965 }, { scale: 1, ...middle, duration: 0.7, ease: 'elastic.out(1.2,.35)' })

      if (finePointer()) return stretchLetters(heading, letters)
    },
    { scope: root },
  )

  useScene(
    () => {
      if (!canMove() || !fontsReady) return
      // Dimmed words still pass for body text, so nobody has to wait for the scroll to read them.
      const body = root.current!.querySelector('p')!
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
    },
    { scope: root, dependencies: [fontsReady] },
  )

  return (
    <section ref={root} id="hi">
      <h2>
        <span className="sr">Your website is talking behind your back</span>
        <PixelTitle />
        <span className="spray" id="loud" aria-hidden="true">
          loudly!
        </span>
      </h2>
      <div className="bio">
        <p>
          I'm Rohith, a third-year computer science student in Bangalore. I design it, build it and put it online. From
          your first message to launch day you talk to one person, <mark>and it's me.</mark>
        </p>
        <Sticker
          art="hey"
          tilt={9}
          size="clamp(96px,11vw,150px)"
          phoneSize="84px"
          place={{ right: '0%', top: '34%' }}
        />
      </div>
      <Look />
    </section>
  )
}
