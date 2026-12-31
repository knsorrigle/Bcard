import { useEffect, useImperativeHandle, useRef, useState, type Ref, type SyntheticEvent } from 'react'
import { flushSync } from 'react-dom'
import { ArrowIcon, CrossIcon, NogFace } from '../art/icons'
import { canMove } from '../lib/env'
import { Flip, gsap, useGSAP } from '../lib/gsap'
import { lockScroll, scrollToTarget, unlockScroll } from '../lib/scroll'
import { useSite } from '../lib/site'
import { play } from '../lib/sound'
import { PROJECTS, type Project } from './projects'

export type ComicHandle = { open: (project: Project, from: HTMLElement) => void }

/** Clip that leaves only the given panel visible, so the page can grow out of it. */
const cutTo = (panel: Element) => {
  const b = panel.getBoundingClientRect()
  const sides = [b.top, innerWidth - b.right, innerHeight - b.bottom, b.left]
  return `inset(${sides.map((s) => Math.max(0, s) + 'px').join(' ')} round 18px)`
}

/** One project as a full-screen comic page. The panel in the strip becomes its first frame. */
export function ComicPage({ ref }: { ref: Ref<ComicHandle> }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const art = useRef<HTMLDivElement>(null)
  /** The panel it came from: it shrinks back into this, and focus goes back there. */
  const origin = useRef<HTMLElement>(null)
  const moving = useRef<gsap.core.Timeline>(null)
  const [project, setProject] = useState(PROJECTS[0])
  const { setNeed } = useSite()
  const { contextSafe } = useGSAP({ scope: dialog })

  // METALSHADE is one word and will not wrap, so a long name shrinks until it fits its panel.
  useEffect(() => {
    const title = dialog.current!.querySelector('h2')!
    const fit = new ResizeObserver(() => {
      title.style.fontSize = ''
      const spare = title.clientWidth / title.scrollWidth
      if (spare < 1) title.style.fontSize = parseFloat(getComputedStyle(title).fontSize) * spare * 0.99 + 'px'
    })
    fit.observe(title.parentElement!)
    return () => fit.disconnect()
  }, [project])

  const open = contextSafe((next: Project, from: HTMLElement) => {
    const page = dialog.current!
    const frame = from.querySelector('.im')!
    origin.current = from
    const before = canMove() ? Flip.getState(frame) : null
    flushSync(() => setProject(next))
    page.showModal()
    page.scrollTop = 0
    lockScroll()
    if (!before) return
    play('slam')
    moving.current = gsap
      .timeline()
      .fromTo(
        page,
        { clipPath: cutTo(frame) },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.55, ease: 'power3.inOut', clearProps: 'clipPath' },
      )
      .add(Flip.from(before, { targets: art.current, scale: true, duration: 0.55, ease: 'power3.inOut' }), 0)
      .from(
        '.cp:not(.ca)',
        {
          scale: 0.4,
          rotation: () => gsap.utils.random(-16, 16),
          autoAlpha: 0,
          duration: 0.5,
          stagger: 0.09,
          ease: 'back.out(1.8)',
        },
        0.3,
      )
      .from('.ct .spray,.cz .say2', { scale: 0, duration: 0.4, stagger: 0.12, ease: 'back.out(3)' }, 0.75)
      .from('#cx', { scale: 0, duration: 0.3, ease: 'back.out(2)' }, 0.5)
  })
  useImperativeHandle(ref, () => ({ open }))

  const finish = () => {
    moving.current?.kill()
    gsap.set([dialog.current, art.current, ...dialog.current!.querySelectorAll('.cp,.spray,.say2,#cx')], {
      clearProps: 'all',
    })
    dialog.current!.close()
  }

  const close = contextSafe(() => {
    if (!canMove()) return finish()
    if (moving.current?.data === 'closing') return
    moving.current?.progress(1)
    const frame = origin.current!.querySelector('.im')!
    dialog.current!.scrollTop = 0
    play('flip')
    moving.current = gsap
      .timeline({ data: 'closing', onComplete: finish })
      .to('.cp:not(.ca),#cx', { scale: 0.6, autoAlpha: 0, duration: 0.16, stagger: 0.02, ease: 'power2.in' })
      .add(Flip.fit(art.current, frame, { scale: true, duration: 0.42, ease: 'power3.inOut' }) as gsap.core.Tween, 0.1)
      .to(dialog.current, { clipPath: cutTo(frame), duration: 0.42, ease: 'power3.inOut' }, 0.1)
  })

  // Esc, and the back gesture on Android.
  const onCancel = (e: SyntheticEvent) => {
    e.preventDefault()
    close()
  }
  const onClose = () => {
    moving.current = null
    unlockScroll()
    // Safari does not focus a button when it is clicked, so the browser may not know where to go back to.
    origin.current?.querySelector('button')?.focus({ preventScroll: true })
  }
  const wantOne = () => {
    setNeed(project.need)
    finish()
    scrollToTarget(document.getElementById('talk')!)
    document.getElementById('b-name')!.focus({ preventScroll: true })
  }

  return (
    <dialog
      ref={dialog}
      id="cm"
      aria-labelledby="cm-t"
      data-lenis-prevent
      onCancel={onCancel}
      onClose={onClose}
      style={{ '--h': project.colour }}
    >
      <button className="b" id="cx" aria-label="Close and go back to the projects" onClick={close}>
        <CrossIcon />
      </button>
      <div className="pg">
        <div ref={art} className="cp ca" aria-hidden="true" data-flip-id={project.art}>
          <svg viewBox="0 0 400 400">
            <use href={`#${project.art}`} />
          </svg>
        </div>
        <div className="cp ct">
          <h2 id="cm-t">{project.name}</h2>
          <span className="spray">{project.tag}</span>
        </div>
        <div className="cp c1">
          <h3>The problem</h3>
          <p>{project.problem}</p>
        </div>
        <div className="cp c2">
          <h3>What I built</h3>
          <p>{project.built}</p>
        </div>
        <div className="cp cz">
          <p>{project.end}</p>
          <div className="bs">
            {project.links.map(([label, href]) => (
              <a key={href} className="b" href={href} target="_blank" rel="noopener">
                {label}
                <ArrowIcon />
              </a>
            ))}
            <button className="b pk" onClick={wantOne}>
              I want one
            </button>
          </div>
          <div className="nn">
            <span className="say2">{project.nog}</span>
            <NogFace />
          </div>
        </div>
      </div>
    </dialog>
  )
}
