import { EMAIL } from '../../lib/env'
import { CARD } from './physics'

/** The card, the strap and the clip as flat drawings. They reuse the page's own art, so the two cards never differ. */

const INK = '#0b0a12'
/** One hundredth of the card's width, the same unit the CSS card is drawn in. */
const U = 13.6
const WIDTH = U * 100
const HEIGHT = Math.round((WIDTH * CARD.height) / CARD.width)
const UNITS = CARD.width / WIDTH

/** Where Nog's head sits on the front, in card units. Lanyard.tsx puts moving pupils there. */
const HEAD = { x: 79.5 * U, y: 2.4 * U + 92 * 0.14 * U, scale: 0.14 * U }
/** The O of ROHITH, which has the spinning ring. */
const WORD = { x: 5 * U, y: HEIGHT - 5 * U - 25.5 * U, scale: 0.075 * U }

const toCard = (x: number, y: number) => ({ x: (x - WIDTH / 2) * UNITS, y: (HEIGHT / 2 - y) * UNITS })
export const PUPILS = [-28, 28].map((x) => ({
  ...toCard(HEAD.x + x * HEAD.scale, HEAD.y),
  r: 8 * HEAD.scale * UNITS,
}))
export const PUPIL_REACH = 11 * HEAD.scale * UNITS
export const RING_O = {
  ...toCard(WORD.x + (218 + 115) * WORD.scale, WORD.y + 170 * WORD.scale),
  scale: WORD.scale * UNITS,
}

const sheet = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, ctx: canvas.getContext('2d')! }
}

const drawSvg = (ctx: CanvasRenderingContext2D, body: string) =>
  new Promise<void>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      ctx.drawImage(image, 0, 0, WIDTH, HEIGHT)
      resolve()
    }
    image.onerror = reject
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${body}</svg>`
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  })

const { slot } = CARD
const rimSlot = (ctx: CanvasRenderingContext2D, colour: string) => {
  const w = slot.width / UNITS
  const h = slot.height / UNITS
  const rim = 0.8 * U
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.roundRect(WIDTH / 2 - w / 2 - rim, HEIGHT / 2 - slot.y / UNITS - h / 2 - rim, w + rim * 2, h + rim * 2, h)
  ctx.fill()
}

async function front() {
  const { canvas, ctx } = sheet(WIDTH, HEIGHT)
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--lead')
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  const art = ['lR', 'lH', 'lI', 'lT', 'lO', 'word', 'head'].map((id) => document.getElementById(id)!.outerHTML)
  await drawSvg(
    ctx,
    `<style>.L{fill:currentColor;stroke:currentColor;stroke-width:15;stroke-linejoin:round;fill-rule:evenodd}.pup{display:none}</style>
    <defs>${art.join('')}</defs>
    <g color="${INK}">
      <use href="#word" transform="translate(${WORD.x} ${WORD.y}) scale(${WORD.scale})"/>
      <use href="#head" transform="translate(${HEAD.x} ${HEAD.y}) scale(${HEAD.scale})"/>
    </g>`,
  )
  ctx.fillStyle = INK
  ctx.font = `400 ${4.6 * U}px "Dela Gothic One"`
  ctx.fillText('ROHITH A', 5 * U, 9.8 * U)
  ctx.fillText('BANGALORE, INDIA', 5 * U, 15.1 * U)
  rimSlot(ctx, INK)
  ctx.lineWidth = 1.6 * U
  ctx.strokeStyle = INK
  ctx.beginPath()
  ctx.roundRect(0, 0, WIDTH, HEIGHT, CARD.radius / UNITS)
  ctx.stroke()
  return canvas
}

function back() {
  const { canvas, ctx } = sheet(WIDTH, HEIGHT)
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  // Whole pixels per module, so the code stays crisp enough to scan.
  const module = 12
  const quiet = 48
  const size = 45 * module + quiet * 2
  const left = 4 * U
  const top = HEIGHT - size - 4 * U
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.roundRect(left, top, size, size, 2 * U)
  ctx.fill()
  ctx.save()
  ctx.translate(left + quiet, top + quiet)
  ctx.scale(module, module)
  ctx.fillStyle = INK
  ctx.fill(new Path2D(document.querySelector('.f2 .q path')!.getAttribute('d')!))
  ctx.restore()

  const pop = getComputedStyle(document.documentElement).getPropertyValue('--pop')
  const x = left + size + 3.6 * U
  let y = top + 5.4 * U
  for (const [name, value] of [
    ['Name', 'Rohith A'],
    ['Does', 'Design, code, launch'],
    ['Email', EMAIL],
    ['Portfolio', 'singularity0.vip'],
  ]) {
    ctx.fillStyle = pop
    ctx.font = `700 ${2.9 * U}px Onest`
    ctx.fillText(name, x, y)
    ctx.fillStyle = '#fff'
    ctx.font = `700 ${3.5 * U}px Onest`
    ctx.fillText(value, x, y + 4.4 * U)
    y += 11.4 * U
  }
  rimSlot(ctx, '#fff')
  return canvas
}

const STRAP_LENGTH = 400
/** The printed part of the strap, reading downwards. Its plain ends stretch over the rest. */
function strap(fill: string, text?: string) {
  const { canvas, ctx } = sheet(160, STRAP_LENGTH)
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, 160, STRAP_LENGTH)
  ctx.fillStyle = fill
  ctx.fillRect(16, 0, 128, STRAP_LENGTH)
  if (text) {
    ctx.translate(80, STRAP_LENGTH / 2)
    ctx.rotate(Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '400 62px "Dela Gothic One"'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 17
    ctx.strokeStyle = INK
    ctx.strokeText(text, 0, 4)
    ctx.fillStyle = '#fff'
    ctx.fillText(text, 0, 4)
  }
  return canvas
}
export const STRAP_RATIO = STRAP_LENGTH / 160

export async function drawFaces() {
  await Promise.all([document.fonts.load('40px "Dela Gothic One"'), document.fonts.load('700 40px Onest')])
  return { front: await front(), back: back(), strap: strap('#ff2d6f', 'HIRE ME'), strapBack: strap('#c4144d') }
}
