import { useState } from 'react'
import { setRunning } from '../lib/loops'

export function PauseButton() {
  const [on, setOn] = useState(true)
  const toggle = () => {
    setRunning(!on)
    setOn(!on)
  }
  return (
    <button id="pz" className="tb" aria-label={on ? 'Pause looping motion' : 'Play looping motion'} onClick={toggle}>
      <b>
        <svg viewBox="0 0 12 12" fill="var(--pop)">
          <path d={on ? 'M1 0h4v12H1zM7 0h4v12H7z' : 'M2 0l10 6-10 6z'} />
        </svg>
      </b>
    </button>
  )
}
