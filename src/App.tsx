import { useEffect, useRef } from 'react'
import { Sprite } from './art/Sprite'
import { Buddy } from './components/Buddy'
import { ClickSpark } from './components/ClickSpark'
import { Menu } from './components/Menu'
import { ScrollEngine, ScrollRefresh } from './components/ScrollEngine'
import { startCounting } from './lib/count'
import { SiteProvider } from './lib/site'
import { Card } from './sections/Card'
import { Computer } from './sections/Computer'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Intro } from './sections/Intro'
import { Manifesto } from './sections/Manifesto'
import { Night } from './sections/Night'
import { Podium } from './sections/Podium'
import { Services } from './sections/Services'
import { Talk } from './sections/Talk'
import { Tapes } from './sections/Tapes'
import { Work } from './sections/Work'

export function App() {
  // The hero builds its entrance paused. The intro plays it as it leaves.
  const entrance = useRef<gsap.core.Timeline>(null)
  useEffect(startCounting, [])
  return (
    <SiteProvider>
      <ScrollEngine />
      <Sprite />
      <Intro onLeave={() => entrance.current?.play()} />
      <div id="grain" aria-hidden="true" />
      <main>
        <Hero entrance={entrance} />
        <Tapes />
        <Night />
        <Manifesto />
        <Computer />
        <Card />
        <Work />
        <Services />
        <Podium />
        <Talk />
      </main>
      <Footer />
      <Buddy />
      <Menu />
      <ClickSpark />
      <ScrollRefresh />
    </SiteProvider>
  )
}
