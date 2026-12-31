import type { RefObject } from 'react'
import { canMove } from './env'
import { gsap, SplitText } from './gsap'
import { useSite } from './site'
import { useScene } from './useScene'

/** Section headings flip up letter by letter when they arrive. */
export function useHeadingReveal(heading: RefObject<HTMLElement | null>) {
  const { fontsReady } = useSite()
  useScene(
    () => {
      if (!canMove() || !fontsReady) return
      const text = heading.current!
      // Screen readers get the whole line, not the letters. Only a real heading may carry the label.
      const split = new SplitText(text, { type: 'words,chars', charsClass: 'char', wordsClass: 'word', aria: 'hidden' })
      const title = text.closest('h2')!
      title.setAttribute('aria-label', (title.textContent ?? '').replace(/\s+/g, ' ').trim())
      gsap.from(split.chars, {
        yPercent: 110,
        rotation: 12,
        opacity: 0,
        duration: 0.7,
        stagger: 0.025,
        ease: 'back.out(1.8)',
        scrollTrigger: { trigger: text, start: 'top 86%' },
      })
    },
    { dependencies: [fontsReady] },
  )
}
