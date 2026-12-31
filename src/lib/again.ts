import { canMove } from './env'
import { gsap } from './gsap'
import { play } from './sound'
import { jumpToTop, scrollToTarget } from './scroll'

/** The end of the page is the start of the page: ink closes in from the button and drains into the O of the name. */
export function again(button: HTMLElement, restart: () => void) {
  const home = document.querySelector<HTMLElement>('.me')!
  if (!canMove()) {
    home.focus({ preventScroll: true })
    return scrollToTarget(0)
  }
  const from = button.getBoundingClientRect()
  const ink = document.createElement('div')
  ink.className = 'drain'
  document.body.append(ink)
  const hole = { r: 0, x: from.left + from.width / 2, y: from.top + from.height / 2 }
  const draw = () => void (ink.style.clipPath = `circle(${hole.r}vmax at ${hole.x}px ${hole.y}px)`)
  draw()
  play('gulp')
  gsap
    .timeline({ onComplete: () => ink.remove() })
    .to(hole, { r: 160, duration: 0.55, ease: 'power3.in', onUpdate: draw })
    .add(jumpToTop)
    // The scenes above need a moment to run back to their first frame.
    .add(() => {
      home.focus({ preventScroll: true })
      const o = [...document.querySelectorAll('#top .oh')].find((e) => e.getClientRects().length)!
      const b = o.getBoundingClientRect()
      hole.x = b.left + b.width / 2
      hole.y = b.top + b.height / 2
    }, '+=.55')
    .to(hole, { r: 0, duration: 0.6, ease: 'power3.in', onUpdate: draw })
    .add(restart, '-=.43')
}
