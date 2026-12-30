import 'react'

// Lets style={{ '--r': '12deg' }} type-check.
declare module 'react' {
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}
