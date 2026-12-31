import { gsap } from '../lib/gsap'
import { play } from '../lib/sound'

/** Everything in the hero the hole can eat. The bar and the tape stay, so the way to contact him never disappears. */
const FOOD = '.lt,#hb,#pile>g,#hnog,.say p,.say small,.ic a,.st'

/**
 * The O in the name is a black hole, so clicking it does what black holes do.
 * Every piece moves relative to where it is, so dragged stickers and scrolled letters come home to the right place.
 */
export function swallow(hero: HTMLElement, done: () => void) {
  const mouth = [...hero.querySelectorAll('.oh')].find((o) => o.getClientRects().length)!
  const hole = mouth.closest<SVGGElement>('.lt')!
  const at = mouth.getBoundingClientRect()
  const x = at.left + at.width / 2
  const y = at.top + at.height / 2

  const food = gsap.utils
    .toArray<HTMLElement | SVGGElement>(FOOD, hero)
    .filter((el) => el !== hole && el.getClientRects().length)
    .map((el) => {
      const box = el.getBoundingClientRect()
      const dx = x - (box.left + box.width / 2)
      const dy = y - (box.top + box.height / 2)
      // Inside an svg, x and y are in drawing units, not pixels.
      const unit = el instanceof SVGElement ? (el.parentNode as SVGGElement).getScreenCTM()!.a : 1
      const tilt = gsap.getProperty(el, 'rotation') as number
      return { el, dx: dx / unit, dy: dy / unit, far: Math.hypot(dx, dy), tilt, nog: el.id === 'hnog' }
    })
    .sort((a, b) => a.far - b.far)
  const furthest = food.at(-1)!.far

  hero.classList.add('gone')
  const show = gsap.timeline({
    onComplete: () => {
      hero.classList.remove('gone')
      done()
    },
  })

  show.to(hole, { scale: 1.12, transformOrigin: '50% 50%', duration: 0.25, ease: 'back.out(3)' }, 0)
  for (const { el, dx, dy, far, nog } of food) {
    if (!nog) gsap.set(el, { transformOrigin: '50% 50%' })
    // Nog holds on longest. It does not help.
    const start = nog ? 0.95 : 0.12 + (far / furthest) * 0.55
    const spin = (dx > 0 ? 1 : -1) * gsap.utils.random(140, 320)
    const pull = nog ? 0.55 : 0.6
    if (nog)
      show.to(el, { rotation: -14, scaleY: 1.12, transformOrigin: '50% 100%', duration: 0.6, ease: 'power2.in' }, 0.3)
    show
      .to(el, { x: `+=${dx}`, duration: pull, ease: 'power3.in' }, start)
      .to(el, { y: `+=${dy}`, duration: pull, ease: 'power2.in' }, start)
      .to(el, { rotation: `+=${spin}`, scale: 0, duration: pull, ease: 'power2.in' }, start)
  }

  const full = 1.55
  show
    .to(hole, { scale: 1.45, duration: 0.18, ease: 'back.out(4)' }, full)
    .to(hole, { scaleX: 1.2, scaleY: 1.32, duration: 0.5, ease: 'elastic.out(1.4,.3)' }, full + 0.18)
    // A pause, because timing is the whole joke.
    .add(() => play('burp'), full + 0.85)
    .to(hole, { scaleX: 1.42, scaleY: 1.12, duration: 0.12, ease: 'power2.out' }, full + 0.85)
    .fromTo(
      '.burp',
      {
        autoAlpha: 1,
        scale: 0.2,
        rotation: -20,
        x: x - at.width * 0.1,
        y: at.top - hero.getBoundingClientRect().top - 10,
      },
      { scale: 1, rotation: -8, x: x + at.width * 0.8, duration: 0.5, ease: 'back.out(2.5)', immediateRender: false },
      full + 0.85,
    )
    .to('.burp', { autoAlpha: 0, y: '-=30', duration: 0.25 }, full + 1.55)

  const out = full + 1.5
  show
    .add(() => play('spit'), out)
    .to(hole, { scaleX: 0.86, scaleY: 0.9, duration: 0.12, ease: 'power3.in' }, out - 0.1)
    .to(hole, { scale: 1, duration: 1, ease: 'elastic.out(1.3,.3)' }, out + 0.02)
  food.forEach(({ el, dx, dy, tilt, nog }, i) => {
    const start = out + (nog ? 0.5 : i * 0.022)
    show
      .to(el, { x: `-=${dx}`, duration: 0.7, ease: 'power3.out' }, start)
      .to(el, { y: `-=${dy}`, duration: 0.7, ease: nog ? 'bounce.out' : 'back.out(1.6)' }, start)
      .to(el, { rotation: tilt, scaleX: 1, scaleY: 1, duration: 0.9, ease: 'back.out(1.7)' }, start)
  })
}
