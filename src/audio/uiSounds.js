/**
 * Interface sound cues: short, quiet samples for a few deliberate actions.
 *
 *   press   important buttons (register, partner, contact)
 *   brass   opening a royal panel (a challenge chamber, the Royal Map)
 *   leaf    unfolding a decree or manuscript entry (Rules, FAQ)
 *   fold    folding it away again
 *
 * They play through the shared master gain, so the site's sound toggle
 * silences them with everything else, and only once that toggle (a user
 * gesture) has created the audio context: nothing ever autoplays. Visitors
 * can also switch interface sounds off on their own (useUiSoundsPref).
 * One cue sounds at a time; a new cue fades the previous one out, and the
 * same cue cannot retrigger faster than its own minimum gap.
 */
import { useSyncExternalStore } from 'react'
import { sound } from './soundEngine'

const CUES = {
  press: { gain: 0.16, gap: 120 },
  brass: { gain: 0.11, gap: 600 },
  leaf: { gain: 0.2, gap: 220 },
  fold: { gain: 0.15, gap: 220 },
}
const PREF_KEY = 'ashwamedha:ui-sounds'

let enabled = readPref()
const prefListeners = new Set()
let buffers = null
let loading = null
let voice = null
const lastPlayed = {}

function readPref() {
  try {
    return localStorage.getItem(PREF_KEY) !== 'off'
  } catch {
    return true
  }
}

function load(ctx) {
  if (buffers || loading) return loading
  loading = Promise.all(
    Object.keys(CUES).map(async (name) => {
      const res = await fetch(`/sfx/${name}.wav`)
      if (!res.ok) throw new Error(`sfx ${name}: ${res.status}`)
      return [name, await ctx.decodeAudioData(await res.arrayBuffer())]
    }),
  )
    .then((entries) => {
      buffers = Object.fromEntries(entries)
    })
    .catch(() => {
      // Missing or undecodable files: stay silent rather than retry on every click.
      buffers = {}
    })
  return loading
}

/** Fetch the cues once the visitor has turned sound on, so the first click is not late. */
sound.subscribe((muted) => {
  if (!muted && enabled && sound.ctx) load(sound.ctx)
})

/** Play one interface cue, if sound is on. Call from a user gesture handler. */
export function uiSound(name) {
  const cue = CUES[name]
  const ctx = sound.ctx
  if (!cue || !enabled || sound.muted || !ctx || ctx.state !== 'running') return
  if (!buffers) {
    load(ctx)
    return
  }
  const buffer = buffers[name]
  if (!buffer) return
  const now = performance.now()
  if (now - (lastPlayed[name] || 0) < cue.gap) return
  lastPlayed[name] = now

  const t = ctx.currentTime
  if (voice) {
    // Never stack cues: the previous one gives way over a few milliseconds.
    const { src, gain } = voice
    gain.gain.cancelScheduledValues(t)
    gain.gain.setValueAtTime(gain.gain.value, t)
    gain.gain.linearRampToValueAtTime(0, t + 0.03)
    src.stop(t + 0.035)
  }
  const src = ctx.createBufferSource()
  const gain = ctx.createGain()
  src.buffer = buffer
  // A touch of variation so repeated presses do not sound mechanical.
  src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.04
  gain.gain.value = cue.gain
  src.connect(gain).connect(sound.master)
  src.start(t)
  const current = { src, gain }
  voice = current
  src.onended = () => {
    gain.disconnect()
    if (voice === current) voice = null
  }
}

export function setUiSoundsEnabled(on) {
  enabled = on
  try {
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off')
  } catch {
    /* storage blocked: keep the choice for this visit only */
  }
  if (on && !sound.muted && sound.ctx) load(sound.ctx)
  prefListeners.forEach((fn) => fn())
}

function subscribePref(fn) {
  prefListeners.add(fn)
  return () => prefListeners.delete(fn)
}

/** [enabled, setEnabled] for the interface-sound preference. */
export function useUiSoundsPref() {
  const on = useSyncExternalStore(subscribePref, () => enabled, () => true)
  return [on, setUiSoundsEnabled]
}
