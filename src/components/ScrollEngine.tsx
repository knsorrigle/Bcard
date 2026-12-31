import { useEffect } from 'react'
import { canMove } from '../lib/env'
import { ScrollTrigger, useGSAP } from '../lib/gsap'
import { measureTapes, startTapes } from '../lib/loops'
import { scrollToTarget, startLenis } from '../lib/scroll'
import { useSite } from '../lib/site'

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
      scrollToTarget(link.hash === '#top' ? 0 : target)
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
      if (fontsReady) refresh()
      if (document.readyState === 'complete') return
      addEventListener('load', refresh)
      return () => removeEventListener('load', refresh)
    },
    { dependencies: [fontsReady] },
  )
  return null
}
