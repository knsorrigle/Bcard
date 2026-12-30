import { useRef, type CSSProperties } from 'react'
import { canMove } from '../lib/env'
import { Draggable, gsap, useGSAP } from '../lib/gsap'

type Props = {
  /** Id of a drawing in art/stickers. */
  art: string
  tilt: number
  size: string
  /** Phones hide a sticker unless it has a phone size. */
  phoneSize?: string
  place: Pick<CSSProperties, 'left' | 'right' | 'top' | 'bottom'>
  /** The hero throws its own stickers in, so they skip the scroll entrance. */
  enters?: boolean
}

/** A sticker you can grab and throw. */
export function Sticker({ art, tilt, size, phoneSize, place, enters = true }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP((_, contextSafe) => {
    if (!canMove()) return
    const sticker = ref.current!
    const inner = sticker.firstElementChild
    if (enters)
      gsap.from(sticker, {
        scale: 0,
        rotation: -140,
        duration: 0.8,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: sticker, start: 'top 92%' },
      })
    const [drag] = Draggable.create(sticker, {
      type: 'x,y',
      inertia: true,
      zIndexBoost: false,
      onPress: contextSafe!(() => {
        gsap.to(inner, { scale: 1.16, rotation: gsap.utils.random(-9, 9), duration: 0.2, ease: 'back.out(3)' })
      }),
      onRelease: contextSafe!(() => {
        gsap.to(inner, { scale: 1, rotation: 0, duration: 0.8, ease: 'elastic.out(1.2,.35)' })
      }),
    })
    return () => drag.kill()
  })
  return (
    <div
      ref={ref}
      className={phoneSize ? 'st' : 'st dk'}
      style={{ '--r': `${tilt}deg`, '--sz': size, '--szm': phoneSize, ...place }}
      aria-hidden="true"
    >
      <svg viewBox="-110 -110 220 220">
        <use href={`#s-${art}`} />
      </svg>
    </div>
  )
}
