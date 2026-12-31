import { useEffect } from 'react'
import { canMove } from '../lib/env'
import { ScrollTrigger, useGSAP } from '../lib/gsap'
import { measureTapes, startTapes } from '../lib/loops'
import { restFarSections } from '../lib/rest'
import { scrollToTarget, startLenis } from '../lib/scroll'
import { useSite } from '../lib/site'
import { later } from '../lib/useScene'

/** Smooth scroll, tapes and in-page links. First in the tree, so it runs before any section's triggers. */
export function ScrollEngine() {
  useGSAP(() => {
    if (!canMove()) return
    const stops = [startLenis(), startTapes()]
    return () => stops.forEach((stop) => stop())
  })

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      const target = link && document.getElementById(link.hash.slice(1))
      if (!target) return
      e.preventDefault()
      // The headline section is held in place inside .turn, so its own position says nothing.
      scrollToTarget(link.hash === '#top' ? 0 : (target.closest<HTMLElement>('.turn') ?? target))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return null
}

/** Last in the tree: measures again once fonts have changed the layout and once everything has loaded. */
export function ScrollRefresh() {
  const { fontsReady } = useSite()
  useGSAP(
    () => {
      if (!canMove()) return
      const refresh = () => {
        measureTapes()
        ScrollTrigger.refresh()
      }
      // Behind every scene that is still waiting its turn.
      let stopResting: (() => void) | undefined
      const cancel = later(() => {
        refresh()
        stopResting = restFarSections()
      })
      const onLoad = () => void later(refresh)
      addEventListener('load', onLoad)
      return () => {
        cancel()
        stopResting?.()
        removeEventListener('load', onLoad)
      }
    },
    { dependencies: [fontsReady] },
  )
  return null
}
