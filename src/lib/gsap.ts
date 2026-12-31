import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { Draggable } from 'gsap/Draggable'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { Flip } from 'gsap/Flip'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

// Guarded because the prerender step runs this file in Node.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, Flip, Draggable, InertiaPlugin, CustomEase)
  CustomEase.create('slam', 'M0,0 C0.5,0 0.6,1.12 0.72,1.08 0.84,1.03 0.9,0.98 1,1')
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export { Draggable, Flip, gsap, ScrollTrigger, SplitText, useGSAP }
