/**
 * The strap and card physics, and the shapes they need.
 * Adapted from the React Bits Lanyard by David Haz. Its licence is in LICENSE.md next to this file.
 */
import * as THREE from 'three'

interface PathLike {
  moveTo(x: number, y: number): unknown
  lineTo(x: number, y: number): unknown
  bezierCurveTo(c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number): unknown
}

export interface CardLayout {
  width: number
  height: number
  radius: number
  slot: { width: number; height: number; y: number }
  ringY: number
  hangY: number
}

export interface Body {
  position: THREE.Vector3
  previous: THREE.Vector3
  velocity: THREE.Vector3
  quaternion: THREE.Quaternion
  previousQuaternion: THREE.Quaternion
  angular: THREE.Vector3
  mass: number
  inverseInertia: THREE.Vector3
  hang: THREE.Vector3
}

export interface Grab {
  local: THREE.Vector3
  rotation: THREE.Quaternion
  reach: number
  from: THREE.Vector3
  target: THREE.Vector3
}

export interface Simulation {
  nodes: THREE.Vector3[]
  previous: THREE.Vector3[]
  velocities: THREE.Vector3[]
  lengths: Float64Array
  impulses: Float64Array
  rest: number
  anchor: THREE.Vector3
  body: Body
  grab: Grab | null
  turn: number
  twist: number
  twistRaw: number
  calm: number
}

export interface Physics {
  gravity: number
  hold: number
  stiffness: number
  spring: number
  bandDamping: number
  linearDrag: number
  angularDrag: number
  air: number
  broadside: number
  spinAir: number
  nodeDrag: number
  nodeAir: number
  twist: number
  twistDamping: number
  grip: number
  gripDamping: number
  breeze: number
}

export const THICKNESS = 0.03
export const BEVEL = 0.012
export const JOINTS = 4
const NODE_WEIGHT = 1 / 0.05
const MAX_STEP = 1 / 960
const ITERATIONS = 2
export const RING_RADIUS = 0.1
export const EYELET_RADIUS = 0.04
export const CLAMP_BODY = 0.17
export const SAMPLES = 72
/** Where the strap's vertices sit across its width. */
export const BAND_COLUMNS = [0, 1]

/** The card is as wide as the CSS one: 1.7 to 1. */
export const CARD: CardLayout = {
  width: 2.72,
  height: 1.6,
  radius: 0.095,
  slot: { width: 0.34, height: 0.075, y: 0.8 - 0.125 },
  ringY: 0.8 - 0.05,
  hangY: 0.8 - 0.05 + RING_RADIUS,
}

const traceRoundedRect = (path: PathLike, x: number, y: number, width: number, height: number, radius: number) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  const k = r * 0.4477
  path.moveTo(x + r, y)
  path.lineTo(x + width - r, y)
  path.bezierCurveTo(x + width - k, y, x + width, y + k, x + width, y + r)
  path.lineTo(x + width, y + height - r)
  path.bezierCurveTo(x + width, y + height - k, x + width - k, y + height, x + width - r, y + height)
  path.lineTo(x + r, y + height)
  path.bezierCurveTo(x + k, y + height, x, y + height - k, x, y + height - r)
  path.lineTo(x, y + r)
  path.bezierCurveTo(x, y + k, x + k, y, x + r, y)
}

export const buildCardGeometry = (layout: CardLayout) => {
  const { width, height, radius, slot } = layout
  const outline = new THREE.Shape()
  traceRoundedRect(
    outline,
    -width / 2 + BEVEL,
    -height / 2 + BEVEL,
    width - BEVEL * 2,
    height - BEVEL * 2,
    Math.max(radius - BEVEL, 0.005),
  )
  const hole = new THREE.Path()
  traceRoundedRect(
    hole,
    -slot.width / 2 - BEVEL,
    slot.y - slot.height / 2 - BEVEL,
    slot.width + BEVEL * 2,
    slot.height + BEVEL * 2,
    slot.height / 2 + BEVEL,
  )
  outline.holes.push(hole)
  const body = new THREE.ExtrudeGeometry(outline, {
    depth: THICKNESS,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 24,
  })
  body.translate(0, 0, -THICKNESS / 2)
  const face = new THREE.ShapeGeometry(outline, 24)
  const position = face.getAttribute('position')
  const uv = face.getAttribute('uv')
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) + width / 2) / width, (position.getY(i) + height / 2) / height)
  }
  uv.needsUpdate = true
  return { body, face }
}

export const buildClampGeometry = (width: number) => {
  const shape = new THREE.Shape()
  const w = width * 1.16
  traceRoundedRect(shape, -w / 2 + 0.014, -CLAMP_BODY / 2 + 0.014, w - 0.028, CLAMP_BODY - 0.028, 0.024)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10,
  })
  geometry.translate(0, 0, -0.01)
  return geometry
}

export const buildBandGeometry = (count: number) => {
  const columns = BAND_COLUMNS.length
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * columns * 3), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * columns * 2), 2))
  const index: number[] = []
  for (let i = 0; i < count - 1; i++) {
    for (let c = 0; c < columns - 1; c++) {
      const a = i * columns + c
      index.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1)
    }
  }
  geometry.setIndex(index)
  return geometry
}

export const createSimulation = (): Simulation => {
  const vectors = () => Array.from({ length: JOINTS + 1 }, () => new THREE.Vector3())
  return {
    nodes: vectors(),
    previous: vectors(),
    velocities: vectors(),
    lengths: new Float64Array(JOINTS),
    impulses: new Float64Array(JOINTS),
    rest: 1,
    anchor: new THREE.Vector3(),
    body: {
      position: new THREE.Vector3(),
      previous: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      previousQuaternion: new THREE.Quaternion(),
      angular: new THREE.Vector3(),
      mass: 1,
      inverseInertia: new THREE.Vector3(1, 1, 1),
      hang: new THREE.Vector3(),
    },
    grab: null,
    turn: 0,
    twist: 0,
    twistRaw: 0,
    calm: 0,
  }
}

export const scratch = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
  e: new THREE.Vector3(),
  f: new THREE.Vector3(),
  g: new THREE.Vector3(),
  pin: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  r: new THREE.Quaternion(),
}

const applyInverseInertia = (body: Body, vector: THREE.Vector3, out: THREE.Vector3) => {
  scratch.r.copy(body.quaternion).invert()
  out.copy(vector).applyQuaternion(scratch.r)
  out.set(out.x * body.inverseInertia.x, out.y * body.inverseInertia.y, out.z * body.inverseInertia.z)
  return out.applyQuaternion(body.quaternion)
}

const rotateBody = (q: THREE.Quaternion, w: THREE.Vector3) => {
  const { x: qx, y: qy, z: qz, w: qw } = q
  q.x += 0.5 * (w.x * qw + w.y * qz - w.z * qy)
  q.y += 0.5 * (w.y * qw + w.z * qx - w.x * qz)
  q.z += 0.5 * (w.z * qw + w.x * qy - w.y * qx)
  q.w += 0.5 * (-w.x * qx - w.y * qy - w.z * qz)
  q.normalize()
}

const bodyWeight = (body: Body, r: THREE.Vector3, normal: THREE.Vector3) => {
  const rn = scratch.c.crossVectors(r, normal)
  return 1 / body.mass + rn.dot(applyInverseInertia(body, rn, scratch.d))
}

const pushBody = (body: Body, r: THREE.Vector3, impulse: THREE.Vector3) => {
  body.position.addScaledVector(impulse, 1 / body.mass)
  rotateBody(body.quaternion, applyInverseInertia(body, scratch.e.crossVectors(r, impulse), scratch.f))
}

const solveSegment = (sim: Simulation, i: number, h: number, physics: Physics) => {
  const { nodes, body } = sim
  const a = nodes[i]
  const wa = i === 0 ? 0 : NODE_WEIGHT
  const last = i === JOINTS - 1
  const r = scratch.g
  let b = nodes[i + 1]
  if (last) {
    r.copy(body.hang).applyQuaternion(body.quaternion)
    b = scratch.b.copy(body.position).add(r)
  }
  const delta = scratch.a.subVectors(b, a)
  const length = delta.length()
  const stretch = length - sim.rest
  if (stretch <= 0 || length < 1e-9) return
  const normal = delta.divideScalar(length)
  const wb = last ? bodyWeight(body, r, normal) : NODE_WEIGHT
  const rate = (length - sim.lengths[i]) / h
  const tension =
    physics.hold * Math.tanh((physics.stiffness * stretch) / physics.hold) +
    physics.spring * stretch +
    physics.bandDamping * Math.max(0, rate)
  const room = tension * h * h - sim.impulses[i]
  if (room <= 0) return
  const lambda = Math.min(stretch / (wa + wb), room)
  sim.impulses[i] += lambda
  if (wa) a.addScaledVector(normal, lambda * wa)
  if (last) pushBody(body, r, normal.multiplyScalar(-lambda))
  else b.addScaledVector(normal, -lambda * wb)
}

const solvePin = (body: Body, grab: Grab, target: THREE.Vector3) => {
  const r = scratch.g.copy(grab.local).applyQuaternion(body.quaternion)
  const delta = scratch.a.copy(target).sub(body.position).sub(r)
  const distance = delta.length()
  if (distance < 1e-9) return
  const normal = delta.divideScalar(distance)
  const lambda = distance / bodyWeight(body, r, normal)
  pushBody(body, r, normal.multiplyScalar(lambda))
}

export const placeHanging = (sim: Simulation, layout: CardLayout, intro: boolean) => {
  const { nodes, previous, velocities, body, anchor } = sim
  // Held up to one side, then let go.
  const tilt = intro ? 0.75 : 0
  nodes[0].copy(anchor)
  for (let i = 1; i <= JOINTS; i++) {
    nodes[i].copy(nodes[i - 1])
    nodes[i].x += Math.sin(tilt) * sim.rest
    nodes[i].y -= Math.cos(tilt) * sim.rest
  }
  body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt)
  body.hang.set(0, layout.hangY, 0)
  const offset = scratch.a.copy(body.hang).applyQuaternion(body.quaternion)
  body.position.copy(nodes[JOINTS]).sub(offset)
  body.previous.copy(body.position)
  body.previousQuaternion.copy(body.quaternion)
  body.velocity.set(0, 0, 0)
  body.angular.set(0, intro ? 16 : 0, 0)
  for (let i = 0; i <= JOINTS; i++) {
    previous[i].copy(nodes[i])
    velocities[i].set(0, 0, 0)
  }
  sim.lengths.fill(sim.rest)
  sim.turn = 0
  sim.twist = 0
  sim.twistRaw = 0
  sim.calm = 0
}

export const configureSimulation = (sim: Simulation, layout: CardLayout, length: number) => {
  sim.rest = length / JOINTS
  const { width, height } = layout
  const body = sim.body
  const t = THICKNESS + BEVEL * 2
  body.mass = 1
  body.inverseInertia.set(
    12 / (height * height + t * t),
    12 / (width * width + t * t),
    12 / (width * width + height * height),
  )
  body.hang.set(0, layout.hangY, 0)
}

export const stepSimulation = (sim: Simulation, dt: number, physics: Physics, time: number) => {
  const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-6))
  const h = dt / steps
  const { nodes, previous, velocities, body } = sim
  const windX = physics.breeze * (Math.sin(time * 0.53) * 0.7 + Math.sin(time * 1.31 + 1.7) * 0.3) * 3
  const windZ = physics.breeze * Math.sin(time * 0.37 + 0.6) * 2
  const grab = sim.grab
  const pin = scratch.pin
  const nodeDrag = Math.exp(-physics.nodeDrag * h)
  const linearDrag = Math.exp(-physics.linearDrag * h)
  const angularDrag = Math.exp(-physics.angularDrag * h)

  for (let s = 0; s < steps; s++) {
    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i]
      v.y -= physics.gravity * h
      v.x += windX * h
      v.z += windZ * h
      previous[i].copy(nodes[i])
      nodes[i].addScaledVector(v, h)
    }

    body.previous.copy(body.position)
    body.previousQuaternion.copy(body.quaternion)
    const q = body.quaternion
    if (grab) {
      const turn = scratch.q.copy(grab.rotation).multiply(scratch.r.copy(q).invert())
      if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w)
      const torque = scratch.a.set(turn.x, turn.y, turn.z).multiplyScalar(2 * physics.grip)
      torque.addScaledVector(body.angular, -physics.gripDamping)
      body.angular.addScaledVector(applyInverseInertia(body, torque, scratch.b), h)
    }
    const up = scratch.a.set(0, 1, 0).applyQuaternion(q)
    const front = scratch.b.set(-up.x * up.z, -up.y * up.z, 1 - up.z * up.z)
    if (front.lengthSq() > 1e-3) {
      const facing = scratch.d.set(0, 0, 1).applyQuaternion(q)
      const raw = Math.atan2(scratch.e.crossVectors(front, facing).dot(up), front.dot(facing))
      let turned = raw - sim.twistRaw
      if (turned > Math.PI) turned -= Math.PI * 2
      else if (turned < -Math.PI) turned += Math.PI * 2
      sim.twist += turned
      sim.twistRaw = raw
    }
    if (!grab) {
      const spin = body.angular.dot(up)
      body.angular.addScaledVector(up, (physics.twist * (sim.turn - sim.twist) - physics.twistDamping * spin) * h)
    }
    body.velocity.y -= physics.gravity * h
    body.velocity.x += windX * 0.35 * h
    body.velocity.z += windZ * 0.35 * h
    body.position.addScaledVector(body.velocity, h)
    rotateBody(body.quaternion, scratch.f.copy(body.angular).multiplyScalar(h))

    sim.impulses.fill(0)
    if (grab) pin.lerpVectors(grab.from, grab.target, (s + 1) / steps)
    for (let iteration = 0; iteration < ITERATIONS; iteration++) {
      for (let i = 0; i < JOINTS; i++) solveSegment(sim, i, h, physics)
      if (grab) solvePin(body, grab, pin)
    }

    for (let i = 1; i < JOINTS; i++) {
      const v = velocities[i].subVectors(nodes[i], previous[i]).divideScalar(h).multiplyScalar(nodeDrag)
      v.multiplyScalar(1 / (1 + physics.nodeAir * v.length() * h))
    }
    body.velocity.subVectors(body.position, body.previous).divideScalar(h)
    const dq = scratch.q.copy(body.previousQuaternion).invert().premultiply(body.quaternion)
    body.angular.set(dq.x, dq.y, dq.z).multiplyScalar((2 / h) * (dq.w < 0 ? -1 : 1))

    const normal = scratch.a.set(0, 0, 1).applyQuaternion(body.quaternion)
    const across = body.velocity.dot(normal)
    const along = scratch.b.copy(body.velocity).addScaledVector(normal, -across)
    along.multiplyScalar(1 / (1 + physics.air * along.length() * h))
    body.velocity
      .copy(along)
      .addScaledVector(normal, across / (1 + physics.broadside * Math.abs(across) * h))
      .multiplyScalar(linearDrag)
    body.angular.multiplyScalar(angularDrag / (1 + physics.spinAir * body.angular.length() * h))
    if (body.velocity.lengthSq() > 3600) body.velocity.setLength(60)
    if (body.angular.lengthSq() > 1600) body.angular.setLength(40)

    nodes[JOINTS].copy(body.hang).applyQuaternion(body.quaternion).add(body.position)
    for (let i = 0; i < JOINTS; i++) sim.lengths[i] = nodes[i].distanceTo(nodes[i + 1])
  }

  if (grab) grab.from.copy(grab.target)

  let energy = body.velocity.lengthSq() + body.angular.lengthSq() * 0.3
  for (let i = 1; i < JOINTS; i++) energy += velocities[i].lengthSq() * 0.05
  sim.calm = energy < 2e-4 ? sim.calm + dt : 0
}

export interface Press {
  x: number
  y: number
  time: number
  point: THREE.Vector3
}
