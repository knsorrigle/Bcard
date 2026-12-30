/** True when the visitor allows motion. The class is set in index.html before first paint. */
export const canMove = () => document.documentElement.classList.contains('mo')

/** A real mouse or trackpad, not a finger. */
export const finePointer = () => matchMedia('(hover:hover) and (pointer:fine)').matches

/** Phones held upright, where the wide drawings need to be recentred. */
export const isTall = () => innerWidth / innerHeight < 0.85

export const EMAIL = 'alph4nog@gmail.com'
