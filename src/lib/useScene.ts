import type { RefObject } from 'react'
import { useGSAP } from './gsap'

type Setup = (context: gsap.Context, contextSafe: <T extends Function>(f: T) => T) => (() => void) | void

const jobs: (() => void)[] = []
let busy = false
function work() {
  const start = performance.now()
  while (jobs.length && performance.now() - start < 8) jobs.shift()!()
  busy = jobs.length > 0
  if (busy) setTimeout(work)
}

/** Runs in turn, a few milliseconds at a time, so a phone can draw frames and answer taps in between. */
export function later(job: () => void) {
  jobs.push(job)
  if (!busy) {
    busy = true
    setTimeout(work)
  }
  return () => {
    const i = jobs.indexOf(job)
    if (i >= 0) jobs.splice(i, 1)
  }
}

/** useGSAP for everything below the first screen: same rules, but the setup waits its turn. */
export function useScene(setup: Setup, options: { scope?: RefObject<Element | null>; dependencies?: unknown[] } = {}) {
  useGSAP((context, contextSafe) => {
    const safe = contextSafe as <T extends Function>(f: T) => T
    let stop: (() => void) | void
    const cancel = later(safe(() => void (stop = setup(context, safe))))
    return () => {
      cancel()
      stop?.()
    }
  }, options)
}
