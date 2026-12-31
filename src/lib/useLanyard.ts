import { useEffect, useState, type ComponentType, type RefObject } from 'react'
import type Lanyard from '../components/lanyard/Lanyard'
import { canMove } from './env'
import { scrollVelocity } from './scroll'

type Props = Parameters<typeof Lanyard>[0]

/**
 * Building the card stops everything for a moment, so that only happens while the page stands still. Somebody who never
 * stops scrolling gets the CSS card.
 */
const calm = () =>
  new Promise<void>((go) => {
    let still = 0
    const look = () => {
      still = Math.abs(scrollVelocity()) < 0.5 ? still + 1 : 0
      if (still > 4) go()
      else setTimeout(look, 100)
    }
    look()
  })

/**
 * The 3D card on a strap. Only for a mouse on a wide screen, and only downloaded when the section is near.
 * Anywhere else, or if anything about it fails, the CSS card stays.
 */
export function useLanyard(section: RefObject<HTMLElement | null>) {
  const [Card, setCard] = useState<ComponentType<Props> | null>(null)
  const [ready, setReady] = useState(false)
  const [hung, setHung] = useState(false)

  useEffect(() => {
    if (!canMove()) return
    const wide = matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)')
    let alive = true
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('../components/lanyard/Lanyard')
          .then(async (m) => {
            await calm()
            if (alive) setCard(() => m.default)
          })
          .catch(() => {})
      },
      { rootMargin: '600% 0px' },
    )
    const fit = () => {
      near.disconnect()
      if (wide.matches) near.observe(section.current!)
      else {
        setCard(null)
        setReady(false)
        setHung(false)
      }
    }
    fit()
    wide.addEventListener('change', fit)
    return () => {
      alive = false
      near.disconnect()
      wide.removeEventListener('change', fit)
    }
  }, [section])

  // Never swap one card for the other in front of someone.
  useEffect(() => {
    if (!ready) return
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return
      setHung(true)
      watch.disconnect()
    })
    watch.observe(section.current!)
    return () => watch.disconnect()
  }, [ready, section])

  return {
    Lanyard: Card,
    hung,
    onReady: () => setReady(true),
    onFail: () => {
      setCard(null)
      setReady(false)
      setHung(false)
    },
  }
}
