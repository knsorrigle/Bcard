import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { isRunning } from '../../lib/loops'
import { play } from '../../lib/sound'
import { drawFaces, PUPIL_REACH, PUPILS, RING_O, STRAP_RATIO } from './faces'
import {
  BAND_COLUMNS,
  buildBandGeometry,
  buildCardGeometry,
  buildClampGeometry,
  BEVEL,
  CARD,
  CLAMP_BODY,
  configureSimulation,
  createSimulation,
  EYELET_RADIUS,
  JOINTS,
  placeHanging,
  RING_RADIUS,
  SAMPLES,
  stepSimulation,
  THICKNESS,
  type Physics,
  type Press,
} from './physics'

const FOV = 24
const STRAP_WIDTH = 0.33
/** How much strap sticks out above the nail. */
const STUB = 0.2
const FLIP_SPIN = 9
const INK = '#0b0a12'

type Props = {
  /** The CSS card. This one hangs in the same place at the same size. */
  slot: RefObject<HTMLElement | null>
  /** Which side faces the visitor. */
  qrUp: boolean
  onFlip: () => void
  onReady: () => void
  onFail: () => void
}

const physics = (breeze: number): Physics => {
  const gravity = 40
  return {
    gravity,
    hold: gravity * 3.6,
    stiffness: gravity * 10 * JOINTS,
    spring: gravity * 0.24 * JOINTS,
    bandDamping: gravity * 0.19 * JOINTS,
    linearDrag: 0.9,
    angularDrag: 1.6,
    air: 0.15,
    broadside: 0.5,
    spinAir: 0.03,
    nodeDrag: 2,
    nodeAir: 0.2,
    twist: 30,
    twistDamping: 3,
    grip: 40,
    gripDamping: 6,
    breeze,
  }
}

/** Flat colour, no lights: the card has to look printed, like everything else on the page. */
const flat = (color: string, side: THREE.Side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color, side })

function build(renderer: THREE.WebGLRenderer, faces: Awaited<ReturnType<typeof drawFaces>>) {
  const print = (canvas: HTMLCanvasElement, side: THREE.Side = THREE.FrontSide) => {
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    return new THREE.MeshBasicMaterial({ map, side })
  }
  const scene = new THREE.Scene()
  const { body, face } = buildCardGeometry(CARD)
  const lift = THICKNESS / 2 + BEVEL + 0.001

  const card = new THREE.Group()
  const edge = new THREE.Mesh(body, flat(INK))
  const front = new THREE.Mesh(face, print(faces.front))
  front.position.z = lift
  const back = new THREE.Mesh(face, print(faces.back))
  back.rotation.y = Math.PI
  back.position.z = -lift
  card.add(edge, front, back)

  // The O is a hole with things circling it.
  const rings = [
    { r: 104, w: 12, colour: '#b8ff1f', arcs: [250, 26, 90, 22, 240, 26], seconds: 9 },
    { r: 86, w: 9, colour: '#ff2d6f', arcs: [120, 18, 200, 20, 160, 23], seconds: 6 },
    { r: 71, w: 6, colour: '#fff', arcs: [60, 14, 160, 16, 170, 26], seconds: 4 },
  ].map(({ r, w, colour, arcs, seconds }) => {
    const squash = new THREE.Group()
    squash.position.set(RING_O.x, RING_O.y, lift + 0.002)
    squash.scale.set(0.72 * RING_O.scale, RING_O.scale, 1)
    const spin = new THREE.Group()
    const material = flat(colour)
    let at = 0
    for (let i = 0; i < arcs.length; i += 2) {
      spin.add(new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 48, 1, at / r, arcs[i] / r), material))
      at += arcs[i] + arcs[i + 1]
    }
    squash.add(spin)
    card.add(squash)
    return { spin, speed: (Math.PI * 2) / seconds }
  })

  const eyes = new THREE.Group()
  PUPILS.forEach(({ x, y, r }) => {
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(r, 24), flat(INK))
    pupil.position.set(x, y, lift + 0.002)
    eyes.add(pupil)
  })
  card.add(eyes)

  // Outlines are the same shape again, bigger and inside out.
  const ring = new THREE.Group()
  ring.add(
    new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, 0.034, 12, 48), flat(INK, THREE.BackSide)),
    new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, 0.017, 12, 48), flat('#fff')),
  )
  ring.position.y = CARD.ringY
  ring.rotation.y = Math.PI / 2 - 0.9
  card.add(ring)

  const clamp = new THREE.Group()
  const jaw = buildClampGeometry(STRAP_WIDTH)
  const jawLine = new THREE.Mesh(jaw, flat(INK, THREE.BackSide))
  jawLine.scale.set(1.13, 1.32, 2.4)
  const jawFill = new THREE.Mesh(jaw, flat('#35d6ff'))
  jawLine.position.y = jawFill.position.y = EYELET_RADIUS + CLAMP_BODY / 2
  clamp.add(jawLine, jawFill)

  const bandGeometry = buildBandGeometry(SAMPLES)
  const band = new THREE.Group()
  band.add(
    new THREE.Mesh(bandGeometry, print(faces.strap)),
    new THREE.Mesh(bandGeometry, print(faces.strapBack, THREE.BackSide)),
  )
  band.children.forEach((mesh) => (mesh.frustumCulled = false))

  // The cut end, above the nail.
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(STRAP_WIDTH, 0.034), flat(INK, THREE.DoubleSide))

  // One hard shadow, thrown the same way as every button's. Drawn first, so nothing can sink into it.
  const shade = new THREE.Mesh(body, new THREE.MeshBasicMaterial({ color: INK, depthTest: false, depthWrite: false }))
  shade.renderOrder = -1

  scene.add(shade, band, cap, clamp, card)
  const dispose = () =>
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return
      node.geometry.dispose()
      node.material.map?.dispose()
      node.material.dispose()
    })
  return { scene, card, solid: [edge, front, back], rings, eyes, clamp, bandGeometry, cap, shade, dispose }
}

export default function Lanyard({ slot, qrUp, onFlip, onReady, onFail }: Props) {
  const home = useRef<HTMLDivElement>(null)
  const turnTo = useRef<(qr: boolean) => void>(null)
  const props = useRef({ qrUp, onFlip, onReady, onFail })
  props.current = { qrUp, onFlip, onReady, onFail }

  useEffect(() => turnTo.current?.(qrUp), [qrUp])

  useEffect(() => {
    const box = home.current!
    let alive = true
    let stop: (() => void) | undefined
    const giveUp = () => alive && props.current.onFail()

    drawFaces()
      .then((faces) => {
        if (alive) stop = hang(faces)
      })
      .catch(giveUp)

    function hang(faces: Awaited<ReturnType<typeof drawFaces>>) {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      const canvas = renderer.domElement
      canvas.setAttribute('aria-hidden', 'true')
      box.prepend(canvas)
      const { scene, card, solid, rings, eyes, clamp, bandGeometry, cap, shade, dispose } = build(renderer, faces)
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200)
      const sim = createSimulation()
      const { body } = sim

      let raf = 0
      let last = 0
      let time = 0
      let visible = false
      let dropped = false
      let press: Press | null = null
      const pointer = new THREE.Vector2()
      const look = new THREE.Vector2()

      const controls: THREE.Vector3[] = []
      const curve = new THREE.CatmullRomCurve3(controls, false, 'centripetal')
      const points = Array.from({ length: SAMPLES }, () => new THREE.Vector3())
      const sides = Array.from({ length: SAMPLES }, () => new THREE.Vector3())
      const vec = () => new THREE.Vector3()
      const stub = vec()
      const mouth = vec()
      const tuck = vec()
      const axis = vec()
      const tangent = vec()
      const toCamera = vec()
      const across = vec()
      const facing = vec()
      const spare = vec()
      const basis = new THREE.Matrix4()

      /** The strap is a ribbon that always turns its broad side to the camera, plus however far the card has spun. */
      const drawBand = () => {
        const end = sim.nodes[JOINTS]
        const reach = EYELET_RADIUS + CLAMP_BODY + 0.05
        let guide = JOINTS - 1
        while (guide > 0 && sim.nodes[guide].distanceTo(end) < reach * 1.1) guide--
        axis.subVectors(sim.nodes[guide], end)
        if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(body.quaternion)
        axis.normalize()
        mouth.copy(end).addScaledVector(axis, reach)
        tuck.copy(end).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35)
        controls.length = 0
        controls.push(stub.copy(sim.anchor).setY(sim.anchor.y + STUB))
        for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i])
        controls.push(mouth, tuck)
        curve.updateArcLengths()
        for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i])
        const length = curve.getLength()
        const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001)
        const rest = sim.rest * JOINTS
        const width = STRAP_WIDTH / Math.pow(Math.max(1, length / rest), 0.35)
        // The words sit in the middle of what shows between the nail and the clip.
        const whole = rest + STUB
        const middle = (STUB + 0.2 + whole - EYELET_RADIUS - CLAMP_BODY) / 2
        const position = bandGeometry.getAttribute('position')
        const uv = bandGeometry.getAttribute('uv')
        for (let i = 0; i < SAMPLES; i++) {
          tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)])
          if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0)
          tangent.normalize()
          toCamera.subVectors(camera.position, points[i]).normalize()
          const side = sides[i].crossVectors(toCamera, tangent)
          if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : spare.set(1, 0, 0))
          side.normalize()
          if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate()
          const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3)
          facing.crossVectors(tangent, side)
          across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle))
          const p = points[i]
          const v = 0.5 + (middle - (i / (SAMPLES - 1)) * whole) / (STRAP_WIDTH * STRAP_RATIO)
          for (let c = 0; c < BAND_COLUMNS.length; c++) {
            const k = i * BAND_COLUMNS.length + c
            const offset = (BAND_COLUMNS[c] - 0.5) * width
            position.setXYZ(k, p.x + across.x * offset, p.y + across.y * offset, p.z + across.z * offset)
            uv.setXY(k, BAND_COLUMNS[c], v)
          }
        }
        position.needsUpdate = true
        uv.needsUpdate = true
        cap.position.copy(points[0])
        cap.rotation.z = Math.atan2(sides[0].y, sides[0].x)

        across.addScaledVector(axis, -across.dot(axis)).normalize()
        facing.crossVectors(across, axis).normalize()
        clamp.quaternion.setFromRotationMatrix(basis.makeBasis(across, axis, facing))
        clamp.position.copy(end)
      }

      const render = () => {
        card.position.copy(body.position)
        card.quaternion.copy(body.quaternion)
        shade.position.copy(body.position).add(spare.set(0.06, -0.08, 0))
        shade.quaternion.copy(body.quaternion)
        drawBand()
        renderer.render(scene, camera)
      }

      const tick = (now: number) => {
        raf = 0
        const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000))
        last = now
        time += dt
        const looping = isRunning()
        // Dead still while the code is showing, so a phone can read it.
        stepSimulation(sim, dt, physics(looping && !props.current.qrUp ? 0.35 : 0), time)
        if (!Number.isFinite(body.position.x + body.position.y + body.position.z + body.quaternion.w)) {
          sim.grab = null
          placeHanging(sim, CARD, false)
        }
        if (looping) for (const { spin, speed } of rings) spin.rotation.z -= speed * dt
        eyes.position.x += (look.x - eyes.position.x) * 0.2
        eyes.position.y += (look.y - eyes.position.y) * 0.2
        render()
        const still = sim.calm > 1.2 && !sim.grab && (!looping || props.current.qrUp)
        if (visible && !still) raf = requestAnimationFrame(tick)
      }
      const wake = () => {
        if (raf || !visible || !dropped) return
        sim.calm = 0
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }

      /** Hang exactly where the CSS card is, from the nail above it. */
      const frame = () => {
        const { width, height, left, top } = box.getBoundingClientRect()
        const spot = slot.current!.getBoundingClientRect()
        const nail = (box.querySelector('.nail') as SVGElement).getBoundingClientRect()
        if (!width || !spot.height) return
        const unit = spot.height / CARD.height
        const tall = height / unit
        // Smooth edges take four times the memory, so not every pixel of the sharpest screens.
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5))
        // The section may still be small, on its way out of the computer. The picture is made for its full size.
        renderer.setSize(box.offsetWidth, box.offsetHeight, false)
        camera.aspect = width / height
        camera.fov = FOV
        camera.position.set(0, 0, tall / 2 / Math.tan((FOV * Math.PI) / 360))
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
        const x = (spot.left + spot.width / 2 - left - width / 2) / unit
        const y = (height / 2 - (spot.top + spot.height / 2 - top)) / unit
        sim.anchor.set(x, (height / 2 - (nail.top + nail.height * 0.45 - top)) / unit, 0)
        configureSimulation(sim, CARD, sim.anchor.y - y - CARD.hangY)
        placeHanging(sim, CARD, !dropped)
        turnTo.current!(props.current.qrUp)
        if (dropped) render()
        wake()
      }

      const raycaster = new THREE.Raycaster()
      const aim = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
        raycaster.setFromCamera(pointer, camera)
      }
      const pick = () => {
        card.updateMatrixWorld()
        return raycaster.intersectObjects(solid, false)[0]
      }

      let from: THREE.Vector3 | undefined
      turnTo.current = (qr) => {
        if (qr === (sim.turn !== 0)) return
        const up = vec().set(0, 1, 0).applyQuaternion(body.quaternion)
        let direction = sim.turn > 0 ? -1 : 1
        if (qr && from) {
          const away = vec().subVectors(from, camera.position).normalize()
          direction = vec().subVectors(from, body.position).cross(away).dot(up) < 0 ? -1 : 1
        }
        from = undefined
        sim.turn = qr ? Math.PI * direction : 0
        body.angular.addScaledVector(up, FLIP_SPIN * direction)
        wake()
      }

      const onDown = (e: PointerEvent) => {
        if (e.button > 0) return
        aim(e)
        const hit = pick()
        if (!hit) return
        sim.grab = {
          local: hit.point.clone().sub(body.position).applyQuaternion(body.quaternion.clone().invert()),
          rotation: body.quaternion.clone(),
          reach: hit.distance,
          from: hit.point.clone(),
          target: hit.point.clone(),
        }
        press = { x: e.clientX, y: e.clientY, time: performance.now(), point: hit.point.clone() }
        canvas.setPointerCapture(e.pointerId)
        canvas.style.cursor = 'grabbing'
        e.preventDefault()
        wake()
      }
      const onMove = (e: PointerEvent) => {
        aim(e)
        if (!sim.grab) {
          canvas.style.cursor = pick() ? 'grab' : ''
          return
        }
        if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press = null
        raycaster.ray.at(sim.grab.reach, sim.grab.target)
        wake()
      }
      const onUp = (e: PointerEvent) => {
        if (!sim.grab) return
        sim.grab = null
        canvas.style.cursor = 'grab'
        if (press && e.type === 'pointerup' && performance.now() - press.time < 450) {
          from = press.point
          props.current.onFlip()
        } else play('boing')
        press = null
        wake()
      }
      /** His eyes follow the pointer, on this card too. */
      const onLook = (e: PointerEvent) => {
        const r = slot.current!.getBoundingClientRect()
        look.set(e.clientX - (r.left + r.width * 0.795), r.top + r.height * 0.26 - e.clientY)
        const far = look.length() || 1
        look.multiplyScalar((PUPIL_REACH * Math.min(1, far / 160)) / far)
      }

      canvas.addEventListener('pointerdown', onDown)
      canvas.addEventListener('pointermove', onMove)
      canvas.addEventListener('pointerup', onUp)
      canvas.addEventListener('pointercancel', onUp)
      canvas.addEventListener('lostpointercapture', onUp)
      canvas.addEventListener('webglcontextlost', giveUp)
      addEventListener('pointermove', onLook, { passive: true })
      const resize = new ResizeObserver(frame)
      resize.observe(box)
      const watch = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting
          // It drops in once enough of the section is there to see it.
          if (entry.intersectionRatio > 0.4) dropped = true
          wake()
        },
        { threshold: [0, 0.4] },
      )
      watch.observe(box)
      // A picture this size is a lot of graphics memory, and the rest of the page needs it more.
      const near = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? frame() : renderer.setSize(1, 1, false)),
        { rootMargin: '60% 0px' },
      )
      near.observe(box)
      // The first picture is the slow one: shaders to build, textures to send. Get it over with while nobody looks.
      renderer.render(scene, camera)
      renderer.clear()
      props.current.onReady()

      return () => {
        cancelAnimationFrame(raf)
        turnTo.current = null
        resize.disconnect()
        watch.disconnect()
        near.disconnect()
        removeEventListener('pointermove', onLook)
        dispose()
        renderer.dispose()
        canvas.remove()
      }
    }

    return () => {
      alive = false
      stop?.()
    }
  }, [slot])

  return (
    <div ref={home} className="hang" aria-hidden="true">
      <svg className="nail" viewBox="-40 -40 80 80">
        <circle cx="5" cy="7" r="25" fill="#0B0A12" />
        <circle r="25" fill="#B9A0FF" className="o4" strokeWidth="6" />
        <path d="M-13 -5A15 15 0 0 1 -3 -15" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>
  )
}
