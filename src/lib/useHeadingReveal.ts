import type { RefObject } from 'react'
import { canMove } from './env'
import { gsap, SplitText } from './gsap'
import { useSite } from './site'
import { useScene } from './useScene'

/** Section headings whip in from the right, letter by letter, in the part of the page where everything moves left. */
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
      // Tied to the scroll, so the space for a heading is never on screen without the heading.
      gsap.from(split.chars, {
        x: () => innerWidth * 0.7,
        skewX: -36,
        ease: 'power2.out',
        stagger: 0.03,
        scrollTrigger: { trigger: text, start: 'top 106%', end: 'top 74%', scrub: true, invalidateOnRefresh: true },
      })
    },
    { dependencies: [fontsReady] },
  )
}
