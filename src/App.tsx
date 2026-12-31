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
import { Rush } from './sections/Rush'
import { Services } from './sections/Services'
import { Talk } from './sections/Talk'
import { Work } from './sections/Work'

export function App() {
  // The hero builds its entrance paused. The intro plays it as it leaves, and the end of the page plays it again.
  const entrance = useRef<gsap.core.Timeline>(null)
  useEffect(startCounting, [])
  return (
    <SiteProvider>
      <ScrollEngine />
      <Sprite />
      <Intro onLeave={() => entrance.current?.play()} />
      <div id="grain" aria-hidden="true" />
      <main>
        <div className="take">
          <Hero entrance={entrance} />
          <Rush />
        </div>
        <Night />
        <div className="turn">
          <Manifesto />
          <Computer />
        </div>
        <Card />
        <Work />
        <Services />
        <Podium />
        <Talk />
      </main>
      <Footer onAgain={() => entrance.current?.restart()} />
      <Buddy />
      <Menu />
      <ClickSpark />
      <ScrollRefresh />
    </SiteProvider>
  )
}
