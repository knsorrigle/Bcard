/**
 * Emails the form to Rohith through Resend. Runs on Vercel, and inside `npm run dev`.
 * Needs RESEND_API_KEY. MAIL_TO and MAIL_FROM are optional. See the README.
 */
import { createHash } from 'node:crypto'
import { EMAIL } from '../src/lib/env.js'
import { check, isEmail, letter, subject, TRAP, type Field, type Message } from '../src/lib/message.js'

const TEN_MINUTES = 10 * 60_000
const PER_PERSON = 3
const PER_SITE = 20
const BIGGEST = 12_000

// Kept in memory, so each running copy of the function counts for itself. It stops one person hammering the
// button. The firewall rule in the README is what stops a crowd.
const sent = new Map<string, number[]>()
function isTooMany(key: string, most: number, now: number) {
  const recent = (sent.get(key) ?? []).filter((at) => now - at < TEN_MINUTES)
  if (recent.length >= most) return true
  sent.set(key, [...recent, now])
  if (sent.size > 500) for (const [k, times] of sent) if (now - times.at(-1)! > TEN_MINUTES) sent.delete(k)
  return false
}

/** One line of text: no line breaks or control characters, so nothing can sneak into the subject. */
const line = (value: unknown) =>
  typeof value === 'string' ? value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim() : ''

function read(raw: string, type: string): Record<string, unknown> | null {
  if (!type.includes('json')) return Object.fromEntries(new URLSearchParams(raw))
  try {
    const data: unknown = JSON.parse(raw)
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export async function POST(request: Request): Promise<Response> {
  const type = request.headers.get('content-type') ?? ''
  /** The page asks with JSON. Without JavaScript the browser posts the form itself, and gets a plain page back. */
  const reply = (status: number, error?: string, wrong?: Partial<Record<Field, string>>) => {
    if (type.includes('json')) return Response.json(error ? { error, wrong } : { ok: true }, { status })
    const text = error
      ? ["That didn't send.", ...Object.values(wrong ?? {}), `Go back and try again, or write to ${EMAIL}.`].join(' ')
      : 'Sent. Go back to the page whenever you like.'
    return new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }

  // Browsers always say which site a form came from. Scripts posting from elsewhere don't get in.
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  const origin = request.headers.get('origin')
  if (!host || !origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply(403, 'origin')

  const raw = await request.text()
  if (raw.length > BIGGEST) return reply(413, 'big')
  const data = read(raw, type)
  if (!data) return reply(400, 'unreadable')
  // An error, not a fake "sent": if a real person ever trips this, they get told to email instead.
  if (data[TRAP]) return reply(400, 'trap')

  const message: Message = {
    name: line(data.name),
    who: line(data.who),
    need: line(data.need),
    when: line(data.when),
    reach: line(data.reach),
    more: typeof data.more === 'string' ? data.more.replace(/\r\n?/g, '\n').trim() : '',
  }
  const wrong = check(message)
  if (Object.keys(wrong).length) return reply(422, 'fields', wrong)

  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error('RESEND_API_KEY is not set, so the form cannot send. See the README.')
    return reply(503, 'setup')
  }

  const now = Date.now()
  const person = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  if (isTooMany(person, PER_PERSON, now) || isTooMany('everyone', PER_SITE, now)) return reply(429, 'busy')

  const byEmail = isEmail(message.reach)
  const footnote = byEmail ? 'Hit reply and it goes to them.' : 'They left a phone number, so reply there, not here.'
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        'content-type': 'application/json',
        // Pressing send again after a bad connection must not deliver the same message twice.
        'idempotency-key': createHash('sha256').update(JSON.stringify(message)).digest('hex'),
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'Bcard <onboarding@resend.dev>',
        to: process.env.MAIL_TO || EMAIL,
        subject: subject(message),
        text: `${letter(message)}\n\n--\nFrom the form on ${host}. ${footnote}`,
        ...(byEmail && { reply_to: message.reach }),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (response.ok) return reply(200)
    // The reason only. Never the message, because logs are not the place for people's contact details.
    const { name } = (await response.json().catch(() => ({}))) as { name?: string }
    console.error(`Resend said no: ${response.status} ${name ?? ''}`)
  } catch (error) {
    console.error(`Could not reach Resend: ${error instanceof Error ? error.name : 'unknown'}`)
  }
  return reply(502, 'failed')
}
