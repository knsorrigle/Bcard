import type { CSSProperties, ReactNode } from 'react'

type Place = [left: number, top: number]
type Popup = { title: string; body: ReactNode; wide: Place; tall?: Place; tilt: number; front?: boolean }

/** Everything that jumps at people on a bad website, piling up around the old computer. */
const POPUPS: Popup[] = [
  {
    title: 'Your privacy',
    body: (
      <>
        We care about your privacy, so here are 214 cookies.
        <span>
          <b>Accept</b>
          <b>Also accept</b>
        </span>
      </>
    ),
    wide: [3, 21],
    tall: [3, 76],
    tilt: -4,
  },
  {
    title: 'Before you read anything',
    body: (
      <>
        Join our newsletter. There are no letters. There is no news.
        <span>
          <b>No, I hate fun</b>
        </span>
      </>
    ),
    wide: [77, 24],
    tall: [36, 85],
    tilt: 3,
  },
  { title: 'Menu.pdf', body: 'Our menu is a PDF. The PDF is sideways.', wide: [8, 50], tilt: 5, front: true },
  {
    title: 'Under construction',
    body: (
      <>
        Back soon! Posted in 2014.
        <i className="tape2" />
      </>
    ),
    wide: [73, 53],
    tall: [46, 29],
    tilt: -5,
    front: true,
  },
  { title: 'Live chat', body: 'Hi! Nobody is here. How can nobody help you?', wide: [2, 74], tilt: -2 },
  { title: 'Slide 1 of 9', body: 'Nobody has ever seen slide\u00a02.', wide: [76, 77], tilt: 4 },
]

export const Junk = () => (
  <div id="junk" aria-hidden="true">
    {POPUPS.map(({ title, body, wide, tall, tilt, front }) => (
      <div
        key={title}
        className={['jk', front && 'over', !tall && 'dk'].filter(Boolean).join(' ')}
        style={
          {
            '--x': wide[0] + '%',
            '--y': wide[1] + '%',
            '--tx': tall?.[0] + '%',
            '--ty': tall?.[1] + '%',
            rotate: tilt + 'deg',
          } as CSSProperties
        }
      >
        <strong>
          {title}
          <em>×</em>
        </strong>
        <p>{body}</p>
      </div>
    ))}
  </div>
)
