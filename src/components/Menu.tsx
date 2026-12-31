import { useRef } from 'react'
import { CrossIcon, NogFace } from '../art/icons'
import { canMove } from '../lib/env'
import { gsap, useGSAP } from '../lib/gsap'
import { lockScroll, unlockScroll } from '../lib/scroll'

const LINKS = [
  ['#hi', "Who's this"],
  ['#card', 'My card'],
  ['#work', 'Work'],
  ['#make', 'What I make'],
  ['#talk', 'Say hi'],
]

export function Menu() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { contextSafe } = useGSAP({ scope: dialog })

  const open = contextSafe(() => {
    dialog.current!.showModal()
    lockScroll()
    if (!canMove()) return
    gsap.fromTo(dialog.current, { yPercent: -100 }, { yPercent: 0, duration: 0.55, ease: 'power4.out' })
    gsap.fromTo(
      'nav a',
      { xPercent: -30, autoAlpha: 0 },
      {
        xPercent: 0,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.06,
        delay: 0.15,
        ease: 'back.out(1.6)',
        clearProps: 'transform',
      },
    )
    gsap.fromTo('.hd', { y: 120 }, { y: 0, delay: 0.35, duration: 0.6, ease: 'back.out(2)' })
  })
  const close = () => {
    dialog.current!.close()
    unlockScroll()
  }

  return (
    <>
      <button className="b" id="mb" aria-label="Open menu" aria-haspopup="dialog" onClick={open}>
        <i />
      </button>
      <dialog ref={dialog} id="mn" aria-label="Menu" data-lenis-prevent onClose={unlockScroll}>
        <div className="tp">
          <svg className="w" viewBox="0 0 2460 340" aria-hidden="true">
            <use href="#word" />
            <use href="#word" x="1230" />
          </svg>
          <NogFace className="hd" />
          <button className="b" id="mx" aria-label="Close menu" onClick={close}>
            <CrossIcon />
          </button>
        </div>
        <nav>
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={close}>
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </>
  )
}
