import type { RefObject } from 'react'
import { canMove } from './env'
import { gsap, SplitText, useGSAP } from './gsap'
import { useSite } from './site'

/** Section headings flip up letter by letter when they arrive. */
export function useHeadingReveal(heading: RefObject<HTMLElement | null>) {
  const { fontsReady } = useSite()
  useGSAP(
    () => {
      if (!canMove() || !fontsReady) return
      const split = new SplitText(heading.current, { type: 'words,chars', charsClass: 'char', wordsClass: 'word' })
      gsap.from(split.chars, {
        yPercent: 110,
        rotation: 12,
        opacity: 0,
        duration: 0.7,
        stagger: 0.025,
        ease: 'back.out(1.8)',
        scrollTrigger: { trigger: heading.current, start: 'top 86%' },
      })
    },
    { dependencies: [fontsReady] },
  )
}
