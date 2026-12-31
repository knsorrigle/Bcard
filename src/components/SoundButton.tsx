import { useState } from 'react'
import { setSound } from '../lib/sound'

/** Off until pressed. Nothing on this page makes a noise before that. */
export function SoundButton() {
  const [on, setOn] = useState(false)
  const toggle = () => {
    setSound(!on)
    setOn(!on)
  }
  return (
    <button id="sd" className="tb" aria-label={on ? 'Turn sound off' : 'Turn sound on'} onClick={toggle}>
      <b>
        <svg viewBox="0 0 16 16" fill="none" stroke="var(--pop)" strokeWidth="2.2" strokeLinecap="round">
          <path
            d="M1 5.500H3.500L7.500 2V14L3.500 10.500H1Z"
            fill="var(--pop)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d={
              on
                ? 'M10.300 5.500Q12 8 10.300 10.500M12.800 3.300Q16 8 12.800 12.700'
                : 'M10.500 6L14.500 10M14.500 6L10.500 10'
            }
          />
        </svg>
      </b>
    </button>
  )
}
