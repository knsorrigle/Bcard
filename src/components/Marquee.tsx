import { Fragment, useRef, type ReactNode } from 'react'
import { canMove } from '../lib/env'
import { useGSAP } from '../lib/gsap'
import { addTape } from '../lib/loops'

type Props = {
  /** Pixels per second. Negative runs the other way. */
  speed: number
  /** Copies needed to fill the widest screen. It is doubled so the loop has no seam. */
  repeat: number
  className?: string
  children: ReactNode
}

export function Marquee({ speed, repeat, className, children }: Props) {
  const track = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    if (canMove()) return addTape(track.current!, speed)
  })
  return (
    <div className={className ? `${className} mq` : 'mq'} aria-hidden="true">
      <div ref={track} data-tape>
        {Array.from({ length: repeat * 2 }, (_, i) => (
          <Fragment key={i}>{children}</Fragment>
        ))}
      </div>
    </div>
  )
}
