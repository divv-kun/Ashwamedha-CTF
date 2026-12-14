/**
 * The master timeline of the 10-second opening. Scene, camera, gates,
 * captions and sound all read from here, so they stay in sync.
 *
 *  0 – 2 s  The Beginning     lamps kindle as the team approaches
 *  2 – 5 s  The Horses        camera tracks alongside the team
 *  5 – 8 s  The Royal Journey travelling shot, acceleration through halls
 *  8 – 10 s The Palace Gates  slow-down, gates part, push into the light
 */
import { CatmullRomCurve3, Vector3 } from 'three'

export const INTRO_DURATION = 10

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => {
  const t = clamp01(x)
  return t * t * (3 - 2 * t)
}
export const range = (t, a, b) => smooth((t - a) / (b - a))

/** Chariot speed in world units per second. */
export function speedAt(t) {
  return 6 + 4 * range(t, 2, 7) - 8 * range(t, 8, 10)
}

// Pre-integrate distance so position is exact regardless of frame rate.
const STEPS = 2000
const distTable = new Float32Array(STEPS + 1)
{
  const dt = (INTRO_DURATION + 1) / STEPS
  for (let i = 1; i <= STEPS; i++) distTable[i] = distTable[i - 1] + speedAt((i - 0.5) * dt) * dt
}
export function distanceAt(t) {
  const x = clamp01(t / (INTRO_DURATION + 1)) * STEPS
  const i = Math.min(STEPS - 1, Math.floor(x))
  return distTable[i] + (distTable[i + 1] - distTable[i]) * (x - i)
}

/** Chariot travels toward −Z. */
export const chariotZ = (t) => -distanceAt(t)
export const GATE_Z = chariotZ(INTRO_DURATION) - 18
export const CORRIDOR_START = 45
export const CORRIDOR_END = GATE_Z + 4

/* Camera keys: position and look-target, both relative to the chariot. */
const KEYS = [
  { t: 0, p: [-2, 2.35, -15], l: [0, 2, -3] },
  { t: 2, p: [2, 1.7, -12.85], l: [0, 1.85, -4] },
  { t: 4, p: [7.35, 1.85, -6], l: [0, 2.05, -2.87] },
  { t: 5.8, p: [7.15, 2.25, 1], l: [0, 2.09, -2.75] },
  { t: 7.5, p: [4.2, 3.25, 7], l: [0, 2, -2] },
  { t: 8.7, p: [1, 4.8, 8], l: [0, 2.7, -5] },
  { t: 10, p: [0, 5.4, -7], l: [0, 4, -26] },
]
const posCurve = new CatmullRomCurve3(
  KEYS.map((k) => new Vector3(...k.p)),
  false,
  'centripetal',
)
const lookCurve = new CatmullRomCurve3(
  KEYS.map((k) => new Vector3(...k.l)),
  false,
  'centripetal',
)

function keyParam(t) {
  const n = KEYS.length - 1
  if (t <= KEYS[0].t) return 0
  if (t >= KEYS[n].t) return 1
  let i = 0
  while (t > KEYS[i + 1].t) i++
  const f = (t - KEYS[i].t) / (KEYS[i + 1].t - KEYS[i].t)
  return (i + f) / n
}

const _p = new Vector3()
const _l = new Vector3()
/** Writes world-space camera position and target for time t. */
export function cameraAt(t, outPos, outLook, portrait = false) {
  const u = keyParam(t)
  posCurve.getPoint(u, _p)
  lookCurve.getPoint(u, _l)
  const z = chariotZ(t)
  // Keep portrait tracking behind the canopy until the gate reveal.
  if (portrait) {
    const rise = range(t, 6, 8.7)
    outPos.set(
      (5.9 + 1.1 * Math.sin(t * 0.75)) * (1 - rise),
      2.8 + 2.6 * rise,
      z + 8.6 + 0.65 * Math.cos(t * 0.8) - 15 * range(t, 8.7, 10),
    )
    outLook.set(0, 2.1 + rise, z - 2.02 - rise * 10)
  } else {
    outPos.set(_p.x, _p.y, _p.z + z)
    outLook.set(_l.x, _l.y, _l.z + z)
  }
}

/* Scene-level envelopes */
export const lampLevel = (t) => 0.08 + 0.92 * range(t, 0.3, 2.2)
export const gateOpen = (t) => range(t, 7.9, 9.7) // 0 → 1
export const gateGlow = (t) => range(t, 7.6, 10)
export const flashLevel = (t) => range(t, 9.15, 10) // HTML golden flash
export const dustLevel = (t) => range(t, 1.8, 3) * (1 - range(t, 8.5, 9.8))

export const CAPTIONS = [
  { from: 0.35, to: 2.0, text: 'The Journey Begins', sub: 'यात्रा आरम्भ' },
  { from: 3.1, to: 4.8, text: 'Three steeds. One quest.' },
  { from: 5.6, to: 7.4, text: 'THROUGH THE HALLS OF THE ANCIENT' },
  { from: 8.1, to: 9.3, text: 'The gates open' },
]
