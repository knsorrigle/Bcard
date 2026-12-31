import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { count } from './count'
import { EMAIL } from './env'

type Site = {
  toast: (text: string) => void
  copy: (text: string, done: string) => void
  /** What the visitor needs. Picked in the services list or in the form. */
  need: string
  setNeed: (need: string) => void
  /** Typed into the old computer. Shows up on both websites there, and in the form. */
  business: string
  setBusiness: (name: string) => void
  /** Text can only be split into letters once the real fonts are in. */
  fontsReady: boolean
}

const SiteContext = createContext<Site | null>(null)

export function useSite() {
  const site = use(SiteContext)
  if (!site) throw new Error('useSite needs a SiteProvider above it')
  return site
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState({ text: '', on: false })
  const [need, setNeed] = useState('a brand site')
  const [business, setBusiness] = useState('')
  const [fontsReady, setFontsReady] = useState(false)
  const timer = useRef(0)

  useEffect(() => {
    let alive = true
    document.fonts.ready.then(() => alive && setFontsReady(true))
    return () => {
      alive = false
      clearTimeout(timer.current)
    }
  }, [])

  const toast = useCallback((text: string) => {
    setMessage({ text, on: true })
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage({ text, on: false }), 2200)
  }, [])

  const copy = useCallback(
    async (text: string, done: string) => {
      try {
        await navigator.clipboard.writeText(text)
        toast(done)
        if (text === EMAIL) count('email-copied')
      } catch {
        toast(`Copy blocked here. It's ${EMAIL}`)
      }
    },
    [toast],
  )

  const site = useMemo(
    () => ({ toast, copy, need, setNeed, business, setBusiness, fontsReady }),
    [toast, copy, need, business, fontsReady],
  )

  return (
    <SiteContext value={site}>
      {children}
      <div id="ts" role="status" className={message.on ? 'on' : undefined}>
        {message.text}
      </div>
    </SiteContext>
  )
}
