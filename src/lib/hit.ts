import { canMove } from './env'
import { gsap } from './gsap'
import { play } from './sound'

/** One flash a second at most, however fast somebody scrolls back and forth. */
let last = -1

/** The beat drops: a slam and a single frame of ink and white over everything, the way an anime cut lands a punch. */
export function hit() {
  play('slam')
  const now = performance.now()
  if (!canMove() || now - last < 1000) return
  last = now
  const flash = document.createElement('i')
  flash.className = 'hit'
  document.body.append(flash)
  gsap.delayedCall(0.07, () => flash.remove())
}
