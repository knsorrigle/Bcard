/** The form's message: its options, its rules and its wording. The page and the function in api/ both use this. */
export const JUST_ME = 'nowhere, just me'
export const WHO = ['a business', 'a startup', 'a college or club', 'a non-profit', JUST_ME]
export const NEEDS = [
  'a brand site',
  'a landing page',
  'a web or mobile app',
  'an event site and posters',
  '3D and motion',
  'help figuring it out',
]
export const WHEN = ['as soon as possible', 'this month', 'in a few months', 'with no rush']

export type Message = {
  name: string
  who: string
  need: string
  when: string
  /** An email address or a phone number, whichever they would rather give. */
  reach: string
  more: string
}
export type Field = keyof Message

export const MAX: Record<Field, number> = { name: 80, who: 80, need: 80, when: 80, reach: 120, more: 1500 }
/** People never see this field, so only a bot fills it in. */
export const TRAP = 'leave_this_empty'

export const isEmail = (text: string) => /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:".]{2,}$/.test(text)
export const isPhone = (text: string) => /^\+?[\d\s().-]+$/.test(text) && /^\d{8,15}$/.test(text.replace(/\D/g, ''))

/** What is wrong with a message, in words for the person who wrote it. Empty when it is fine. */
export function check({ name, who, need, when, reach, more }: Message) {
  const wrong: Partial<Record<Field, string>> = {}
  if (!name.trim()) wrong.name = "Who's asking? Any name will do."
  if (!reach.trim()) wrong.reach = 'I need somewhere to reply.'
  else if (!isEmail(reach.trim()) && !isPhone(reach.trim())) wrong.reach = "That's not an email or a phone number."
  if (!who.trim()) wrong.who = 'Pick one.'
  if (!NEEDS.includes(need)) wrong.need = 'Pick one.'
  if (!WHEN.includes(when)) wrong.when = 'Pick one.'
  const all = { name, who, need, when, reach, more }
  for (const key of Object.keys(MAX) as Field[]) {
    if (all[key].trim().length > MAX[key]) wrong[key] = `Shorter, please. ${MAX[key]} letters at most.`
  }
  return wrong
}

/** The sentence they filled in. Blanks show up as blanks. */
export const sentence = ({ name, who, need, when }: Message) =>
  `I'm ${name.trim() || '[name]'}${who === JUST_ME ? '' : ` from ${who.trim()}`} and I need ${need} ${when}.`

/** The whole letter, for the email, the copy button and "Open in email". */
export const letter = (m: Message) =>
  [
    'Hi Rohith,',
    sentence(m),
    m.reach.trim() && `Reach me at ${m.reach.trim()}.`,
    m.more.trim() && `P.S. ${m.more.trim()}`,
  ]
    .filter(Boolean)
    .join('\n\n')

export const subject = ({ name, who, need }: Message) =>
  `${name.trim()}${WHO.includes(who) ? '' : ` (${who.trim()})`} needs ${need}`
