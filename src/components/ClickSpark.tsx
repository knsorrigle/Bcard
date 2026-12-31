import { useEffect } from 'react'
import { canMove } from '../lib/env'
import { gsap } from '../lib/gsap'

const NS = 'http://www.w3.org/2000/svg'
const COLOURS = ['#FF2D6F', '#35D6FF', '#fff']

function spark(x: number, y: number) {
  const box = document.createElement('div')
  box.className = 'spark'
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', '-60 -60 120 120')
  const rays = Array.from({ length: 9 }, (_, i) => {
    const g = document.createElementNS(NS, 'g')
    const path = document.createElementNS(NS, 'path')
    g.setAttribute('transform', `rotate(${i * 40 + gsap.utils.random(-8, 8)})`)
    gsap.set(path, {
      attr: {
        d: 'M-5 0L0-24 5 0Z',
        fill: COLOURS[i % 3],
        stroke: '#0B0A12',
        'stroke-width': 3,
        'stroke-linejoin': 'round',
      },
    })
    g.append(path)
    svg.append(g)
    return path
  })
  box.append(svg)
  document.body.append(box)
  gsap.set(box, { x, y })
  gsap.fromTo(rays, { y: -6, scale: 0.4 }, { y: -30, scale: 1, duration: 0.22, ease: 'power3.out' })
  gsap.to(rays, { y: -44, scale: 0, delay: 0.2, duration: 0.22, onComplete: () => box.remove() })
}

/** A small comic pop wherever the visitor presses. */
export function ClickSpark() {
  useEffect(() => {
    if (!canMove()) return
    const onDown = (e: PointerEvent) => {
      if (!e.button && !(e.target as Element).closest('input,select,dialog')) spark(e.clientX, e.clientY)
    }
    addEventListener('pointerdown', onDown)
    return () => removeEventListener('pointerdown', onDown)
  }, [])
  return null
}
