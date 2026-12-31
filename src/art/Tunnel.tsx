import type { ReactNode } from 'react'
import { NogFace } from './icons'

const Burst = () => (
  <svg viewBox="-50 -50 100 100">
    <path
      d="M0-48L10-16L40-30L22-3L48 10L16 14L18 46L-2 20L-26 42L-19 11L-48 6L-20-7L-38-34L-9-17Z"
      fill="currentColor"
    />
  </svg>
)

/** Words that run from the far end to the edge of the screen. Twice, so the loop has no seam. */
const Run = ({ children }: { children: ReactNode }) => (
  <div className="run">
    <div>{children}</div>
    <div>{children}</div>
  </div>
)

const Offer = () => (
  <Run>
    <b>Open</b>
    <b>for</b>
    <b>work</b>
  </Run>
)

/** Phones are tall and narrow, so their side walls get two more, smaller lanes. */
const Lanes = ({ names }: { names: string[] }) =>
  names.map((name) => (
    <div key={name} className="lane">
      <Run>
        <b>{name}</b>
        <Burst />
      </Run>
    </div>
  ))

/** Four walls of words in one-point perspective. Without motion Nog sits at the far end, with motion the next scene does. */
export const Tunnel = () => (
  <div className="tun" aria-hidden="true">
    <div className="wall up">
      <Offer />
    </div>
    <div className="wall dn">
      <Offer />
    </div>
    <div className="wall lf">
      <Lanes names={['Brands', 'Cafés', 'Clubs', 'Startups', 'You']} />
    </div>
    <div className="wall rt">
      <Lanes names={['Startups', 'Colleges', 'You', 'Brands', 'Cafés']} />
    </div>
    <NogFace className="deep" />
  </div>
)
