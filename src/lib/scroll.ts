import Lenis, { type ScrollToOptions } from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

let lenis: Lenis | null = null

/** The page's only Lenis instance, driven by the GSAP ticker. Returns its cleanup. */
export function startLenis() {
  const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 1 })
  const raf = (time: number) => instance.raf(time * 1000)
  instance.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  lenis = instance
  return () => {
    gsap.ticker.remove(raf)
    instance.destroy()
    lenis = null
  }
}

export const scrollVelocity = () => lenis?.velocity ?? 0
export const lockScroll = () => lenis?.stop()
export const unlockScroll = () => lenis?.start()

export const jumpToTop = () => lenis?.scrollTo(0, { immediate: true, force: true })

/** Smooth when motion is allowed, plain browser scrolling when it is not. */
export function scrollToTarget(target: HTMLElement | number, options: ScrollToOptions = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.4, ...options })
  else if (typeof target === 'number') scrollTo({ top: target })
  else target.scrollIntoView()
}
