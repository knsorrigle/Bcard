import type { RefObject } from 'react'
import { canMove } from './env'
import { gsap, SplitText } from './gsap'
import { useSite } from './site'
import { useScene } from './useScene'

/**
 * Section headings arrive letter by letter. They come from below, or from the right in the part of the page where
 * everything is already moving left.
 */
export function useHeadingReveal(heading: RefObject<HTMLElement | null>, from: 'below' | 'right' = 'below') {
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
        ...(from === 'right' ? { x: () => innerWidth * 0.5, skewX: -40 } : { yPercent: 110, rotation: 12 }),
        opacity: 0,
        duration: 0.7,
        stagger: 0.025,
        ease: from === 'right' ? 'back.out(1.1)' : 'back.out(1.8)',
        scrollTrigger: { trigger: text, start: 'top 86%' },
      })
    },
    { dependencies: [fontsReady] },
  )
}
