/**
 * Every sound is made here from an oscillator or a burst of noise, so there is nothing to download.
 * Off until the visitor presses the button. The audio context does not exist before that press.
 */
let ctx: AudioContext | null = null
let out: GainNode
let on = false

export function setSound(next: boolean) {
  on = next
  if (!on) return void ctx?.suspend()
  if (!ctx) {
    ctx = new AudioContext()
    out = ctx.createGain()
    out.gain.value = 0.5
    out.connect(ctx.destination)
  }
  void ctx.resume()
  play('pop')
}

/** A tone that slides from one pitch to another. */
function tone(type: OscillatorType, from: number, to: number, length: number, loud = 0.5, wait = 0) {
  const at = ctx!.currentTime + wait
  const osc = ctx!.createOscillator()
  const vol = ctx!.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  vol.gain.setValueAtTime(0.0001, at)
  vol.gain.exponentialRampToValueAtTime(loud, at + 0.006)
  vol.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(vol).connect(out)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

let hiss: AudioBuffer | undefined
/** Noise through a filter that slides: paper, tape and impacts. */
function noise(from: number, to: number, length: number, loud = 0.4, q = 1, wait = 0) {
  const at = ctx!.currentTime + wait
  if (!hiss) {
    hiss = ctx!.createBuffer(1, ctx!.sampleRate, ctx!.sampleRate)
    const data = hiss.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const src = ctx!.createBufferSource()
  const band = ctx!.createBiquadFilter()
  const vol = ctx!.createGain()
  src.buffer = hiss
  band.type = 'bandpass'
  band.Q.value = q
  band.frequency.setValueAtTime(from, at)
  band.frequency.exponentialRampToValueAtTime(to, at + length)
  vol.gain.setValueAtTime(loud, at)
  vol.gain.exponentialRampToValueAtTime(0.0001, at + length)
  src.connect(band).connect(vol).connect(out)
  src.start(at, Math.random() * 0.4, length + 0.02)
}

const SOUNDS = {
  pop: () => tone('sine', 320, 900, 0.07, 0.45),
  boing: () => tone('triangle', 150 + Math.random() * 60, 330, 0.16, 0.4),
  slam: () => {
    tone('sine', 150, 38, 0.24, 0.9)
    noise(900, 200, 0.12, 0.5)
  },
  // Tape coming off a roll: a row of tiny rips, getting higher.
  tape: () => {
    for (let i = 0; i < 9; i++) noise(1400 + i * 260, 2400 + i * 320, 0.05, 0.28, 2, i * 0.026)
  },
  flip: () => noise(500, 2600, 0.13, 0.4, 1.5),
  gulp: () => {
    noise(2400, 160, 1.3, 0.22, 2)
    tone('sine', 420, 70, 0.3, 0.6, 1.3)
  },
  burp: () => {
    tone('sawtooth', 92, 58, 0.42, 0.28)
    tone('square', 71, 49, 0.42, 0.14)
  },
  spit: () => {
    for (let i = 0; i < 7; i++) tone('sine', 260 + i * 60, 760 + i * 70, 0.07, 0.3, i * 0.05)
  },
}

export type Sound = keyof typeof SOUNDS
const last: Partial<Record<Sound, number>> = {}

export function play(name: Sound) {
  if (!on || !ctx) return
  // The same sound twice in 50ms is just a louder, uglier sound.
  if (ctx.currentTime - (last[name] ?? -1) < 0.05) return
  last[name] = ctx.currentTime
  SOUNDS[name]()
}
