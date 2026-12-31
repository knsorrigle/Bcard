import { gsap, ScrollTrigger } from './gsap'

/**
 * Sections that are nowhere near the screen rest: the browser neither draws them nor runs their loops, see .far in the
 * styles. They keep their height, and the keyboard and find-in-page still reach them.
 */
export function restFarSections() {
  const far = new Set<HTMLElement>()
  const rest = (section: HTMLElement) => {
    section.style.setProperty('--tall', getComputedStyle(section).height)
    section.classList.add('far')
  }
  const wake = (section: HTMLElement) => section.classList.remove('far')

  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const section = target as HTMLElement
        if (isIntersecting) {
          far.delete(section)
          wake(section)
        } else if (!far.has(section)) {
          far.add(section)
          rest(section)
        }
      }
    },
    { rootMargin: '50% 0px' },
  )
  // Measuring needs the real thing.
  const wakeAll = () => far.forEach(wake)
  const restAll = () => far.forEach(rest)
  ScrollTrigger.addEventListener('refreshInit', wakeAll)
  ScrollTrigger.addEventListener('refresh', restAll)
  gsap.utils.toArray<HTMLElement>('main section, footer').forEach((section) => watch.observe(section))
  return () => {
    watch.disconnect()
    ScrollTrigger.removeEventListener('refreshInit', wakeAll)
    ScrollTrigger.removeEventListener('refresh', restAll)
    wakeAll()
  }
}
