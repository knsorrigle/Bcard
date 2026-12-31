const SITE = 'https://singularity0.vip'

export type Project = {
  /** Id of a drawing in art/scenes. */
  art: string
  name: string
  /** One line under the panel. */
  text: string
  /** Sprayed over the title on the comic page. */
  tag: string
  colour: string
  problem: string
  built: string
  /** How it ended. Only things that happened. */
  end: string
  /** Nog, unimpressed. */
  nog: string
  /** What the form gets filled with when someone wants one of these. */
  need: string
  links: [label: string, href: string][]
}

export const PROJECTS: Project[] = [
  {
    art: 'cafe',
    name: 'Malnad Mist',
    text: 'Landing page for a café. Designed, built and put online for a real client.',
    tag: 'real client',
    colour: 'var(--c)',
    problem: "A café sells the smell, the hills and the rain on the roof. A pin on a map doesn't smell of anything.",
    built: 'One landing page that does the talking. I designed it, built it and put it online.',
    end: 'Live, for a client who runs an actual café.',
    nog: 'now I want coffee.',
    need: 'a landing page',
    links: [],
  },
  {
    art: 'hole',
    name: 'Event Horizon',
    text: 'My portfolio is a live 3D black hole, and the projects orbit it.',
    tag: 'my own site',
    colour: 'var(--lead)',
    problem: 'Every developer portfolio is the same grid of cards. You have closed forty of them.',
    built:
      'A black hole, running live in 3D in your browser. Each project is a body in orbit. You scroll, you fall in.',
    end: 'Online right now. Mind the edge.',
    nog: "that's my cousin.",
    need: '3D and motion',
    links: [['Fall in ↗', SITE]],
  },
  {
    art: 'juke',
    name: 'Earth Jukebox',
    text: "Turns NASA's Earth data into sound. Won our local NASA Space Apps event.",
    tag: 'winner',
    colour: 'var(--l)',
    problem: "NASA's Earth data comes as maps. You look, you nod, you forget.",
    built:
      "It works out the real numbers behind NASA's map colours, then plays them. Higher value, higher note. West is your left ear, east is your right.",
    end: 'Won our local NASA Space Apps 2026 event.',
    nog: 'the planet is off-key.',
    need: 'a web or mobile app',
    links: [['The long version ↗', `${SITE}/work/earth-jukebox`]],
  },
  {
    art: 'mandi',
    name: 'Moulya',
    text: 'Shows farmers live mandi prices and how much of the shop price they actually kept.',
    tag: 'winner',
    colour: 'var(--l)',
    problem:
      'A farmer in Hassan sells tomatoes at ₹12 a kilo. The same tomatoes cost ₹52 in Bangalore. Nobody tells the farmer where the rest went.',
    built:
      "Live prices from the government's mandi database, plus an honest estimate of how much the farmer kept. In Kannada, with a card to send on WhatsApp.",
    end: 'Took 1st at Krishimanthan, a 36-hour hackathon.',
    nog: '₹40 went for a walk.',
    need: 'a web or mobile app',
    links: [['The long version ↗', `${SITE}/work/moulya`]],
  },
  {
    art: 'date',
    name: 'Align',
    text: 'A dating app where effort counts for more than swiping. Being tested in Bangalore.',
    tag: 'in testing',
    colour: 'var(--p)',
    problem: 'Swiping costs nothing, so nobody means it.',
    built:
      'An app where saying hi costs you points, and the other person can see how many you spent. Voice notes included, typed out for people in meetings.',
    end: 'In closed testing in Bangalore.',
    nog: "I'm not on it. don't look.",
    need: 'a web or mobile app',
    links: [['The long version ↗', `${SITE}/work/align`]],
  },
  {
    art: 'shade',
    name: 'MetalShade',
    text: 'Open-source Mac app that regrades how games look while you play them.',
    tag: 'open source',
    colour: 'var(--b)',
    problem: 'On a PC you can restyle how a game looks while you play it. On a Mac you get what you are given.',
    built:
      'A Mac app that does it anyway. Colour and screen effects already run on Cyberpunk 2077. Fog is still in progress. Fog is hard.',
    end: 'Open source, so you can check my homework.',
    nog: 'looks the same to me.',
    need: 'a web or mobile app',
    links: [
      ['Get the code ↗', 'https://github.com/knsorrigle/shade-'],
      ['The long version ↗', `${SITE}/work/metalshade`],
    ],
  },
]
