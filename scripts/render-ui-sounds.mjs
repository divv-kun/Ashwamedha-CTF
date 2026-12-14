/**
 * Renders the interface sound cues in public/sfx as small mono WAV files.
 *
 *   node scripts/render-ui-sounds.mjs
 *
 * These are original recordings-in-code, made for this site and free to
 * reuse. Each one models a physical source rather than a raw oscillator:
 *   press   a soft fingertip tap on a carved wooden inlay
 *   brass   a small brass bowl touched with a felt mallet
 *   leaf    a sheet of parchment unfolding
 *   fold    the same sheet laid back down
 * To use recorded samples instead, replace the files and keep the names.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RATE = 32000
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sfx')

// Seeded noise, so a re-render gives identical files.
let seed = 0x2f6e2b1
const rand = () => {
  seed ^= seed << 13
  seed ^= seed >>> 17
  seed ^= seed << 5
  return ((seed >>> 0) / 0xffffffff) * 2 - 1
}

/** One-pole low-pass, in place. */
function lowpass(x, hz) {
  const a = Math.exp((-2 * Math.PI * hz) / RATE)
  let y = 0
  for (let i = 0; i < x.length; i++) x[i] = y = (1 - a) * x[i] + a * y
  return x
}
/** One-pole high-pass, in place. */
function highpass(x, hz) {
  const a = Math.exp((-2 * Math.PI * hz) / RATE)
  let prevX = 0
  let y = 0
  for (let i = 0; i < x.length; i++) {
    y = a * (y + x[i] - prevX)
    prevX = x[i]
    x[i] = y
  }
  return x
}
/** Two-pole resonator (band-pass) at hz with quality q. */
function resonate(x, hz, q) {
  const w = (2 * Math.PI * hz) / RATE
  const r = Math.exp(-w / (2 * q))
  const b1 = 2 * r * Math.cos(w)
  const b2 = -r * r
  const y = new Float32Array(x.length)
  for (let i = 0; i < x.length; i++) y[i] = (1 - r) * x[i] + b1 * (y[i - 1] || 0) + b2 * (y[i - 2] || 0)
  return y
}

const r01 = () => (rand() + 1) / 2

const buffer = (sec) => new Float32Array(Math.round(sec * RATE))

/** Raised-cosine fades at both ends so nothing clicks. */
function fade(x, inMs, outMs) {
  const a = Math.round((inMs / 1000) * RATE)
  const b = Math.round((outMs / 1000) * RATE)
  for (let i = 0; i < a; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / a)
  for (let i = 0; i < b; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / b)
  return x
}

function normalise(x, peakDb) {
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  const g = 10 ** (peakDb / 20) / (peak || 1)
  for (let i = 0; i < x.length; i++) x[i] *= g
  return x
}

/** A soft tap on carved wood: a felt-damped knock with a short hollow body. */
function press() {
  const x = buffer(0.09)
  const exc = buffer(0.09)
  // A rounded 2.5 ms impulse: a fingertip, not a hard click.
  const n = Math.round(0.0025 * RATE)
  for (let i = 0; i < n; i++) exc[i] = Math.sin((Math.PI * i) / n) ** 2
  for (let i = 0; i < n * 3; i++) exc[i] += rand() * 0.08 * Math.exp(-i / n)
  // Wood modes: low, damped and slightly inharmonic.
  for (const [hz, q, level] of [[310, 9, 1], [742, 12, 0.5], [1490, 14, 0.22], [2630, 10, 0.08]]) {
    const m = resonate(exc, hz, q)
    for (let i = 0; i < x.length; i++) x[i] += m[i] * level
  }
  lowpass(x, 3600)
  highpass(x, 120)
  return normalise(fade(x, 0.4, 30), -3)
}

/** A small brass bowl touched with a felt mallet: warm, slow, a gentle beat. */
function brass() {
  const len = 1.15
  const x = buffer(len)
  const f0 = 523.25 // C5, a soft register
  // Measured-style bowl partials: ratio, level, decay (s). Each mode is a
  // pair a fraction of a hertz apart, which gives metal its slow shimmer.
  const modes = [
    [1, 1, 1.25],
    [2.74, 0.34, 0.55],
    [5.12, 0.1, 0.26],
    [8.18, 0.03, 0.13],
  ]
  const attack = 0.006 // felt: a rounded onset with no strike transient
  for (const [ratio, level, decay] of modes) {
    const hz = f0 * ratio
    for (const detune of [-0.7, 0.7]) {
      const w = (2 * Math.PI * (hz + detune * ratio)) / RATE
      const phase = rand() * Math.PI
      for (let i = 0; i < x.length; i++) {
        const t = i / RATE
        const env = Math.min(1, t / attack) * Math.exp(-t / decay)
        x[i] += Math.sin(w * i + phase) * env * level * 0.5
      }
    }
  }
  lowpass(x, 5200)
  return normalise(fade(x, 0, 220), -6)
}

/**
 * Parchment: thousands of tiny fibre crackles whose density swells and
 * falls, filtered to the dry mid band of paper.
 */
function rustle(len, swellAt, grains, level) {
  const x = buffer(len)
  for (let g = 0; g < grains; g++) {
    // Density follows a skewed bell centred on swellAt.
    let t
    do t = r01() * len
    while (r01() > Math.exp(-(((t - swellAt) / (len * 0.28)) ** 2)))
    const start = Math.round(t * RATE)
    const dur = Math.round((0.0015 + r01() * 0.006) * RATE)
    const amp = (0.25 + r01() * 0.75) * (r01() < 0.08 ? 2.2 : 1)
    for (let i = 0; i < dur && start + i < x.length; i++) x[start + i] += rand() * amp * Math.exp((-4 * i) / dur)
  }
  // A soft air bed under the crackle: the sheet moving.
  const air = buffer(len)
  for (let i = 0; i < air.length; i++) {
    const t = i / RATE
    air[i] = rand() * 0.18 * Math.exp(-(((t - swellAt) / (len * 0.35)) ** 2))
  }
  lowpass(air, 1400)
  for (let i = 0; i < x.length; i++) x[i] += air[i]
  highpass(x, 700)
  highpass(x, 700)
  // Paper is dry but not hissy: roll off steeply above the fibre band.
  for (let k = 0; k < 4; k++) lowpass(x, 3800)
  return normalise(fade(x, 8, 60), level)
}

/** Mono 16-bit PCM WAV. */
function wav(samples) {
  const data = Buffer.alloc(samples.length * 2)
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2))
  const h = Buffer.alloc(44)
  h.write('RIFF', 0)
  h.writeUInt32LE(36 + data.length, 4)
  h.write('WAVEfmt ', 8)
  h.writeUInt32LE(16, 16)
  h.writeUInt16LE(1, 20)
  h.writeUInt16LE(1, 22)
  h.writeUInt32LE(RATE, 24)
  h.writeUInt32LE(RATE * 2, 28)
  h.writeUInt16LE(2, 32)
  h.writeUInt16LE(16, 34)
  h.write('data', 36)
  h.writeUInt32LE(data.length, 40)
  return Buffer.concat([h, data])
}

mkdirSync(out, { recursive: true })
const files = {
  press: press(),
  brass: brass(),
  leaf: rustle(0.42, 0.16, 520, -4),
  fold: rustle(0.26, 0.08, 260, -6),
}
for (const [name, x] of Object.entries(files)) {
  writeFileSync(join(out, `${name}.wav`), wav(x))
  console.log(`${name}.wav  ${(x.length / RATE).toFixed(2)} s`)
}
