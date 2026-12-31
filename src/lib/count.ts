import { inject, pageview } from '@vercel/analytics'

declare const __ON_VERCEL__: boolean
declare const __COUNTER__: string

type Moment = 'card-flipped' | 'message-sent' | 'email-copied'
const counted = new Set<Moment>()

/** Vercel Web Analytics: no cookies, and nothing anyone typed. */
export function startCounting() {
  if (__ON_VERCEL__) inject({ mode: 'production' }, __COUNTER__)
}

/**
 * Named events need Vercel's paid plan, so each moment is counted as a visit to a page of that name.
 * They show up in the Pages list. Once per visit, so flipping the card for fun doesn't make it look popular.
 */
export function count(moment: Moment) {
  if (!__ON_VERCEL__ || counted.has(moment)) return
  counted.add(moment)
  pageview({ path: `/${moment}` })
}
