import { startSpan } from '../utils/telemetry'

/**
 * Decide how much of the cinematic experience a device should get.
 *   'high' : full 3D intro (shadows, higher DPR, more particles)
 *   'low'  : 3D intro with reduced quality
 *   'lite' : 2D illustrated intro (no WebGL, very low-end, or save-data)
 * Reduced-motion is reported separately so callers can skip motion entirely.
 */

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

let cached = null

export function getDeviceProfile() {
  if (cached) return cached
  const sp = startSpan({ step: 'device:detect_profile', file: 'src/hooks/useDeviceTier.js', fn: 'getDeviceProfile', line: 22 })
  if (typeof window === 'undefined') {
    sp.end('fallback', { tier: 'lite', reason: 'ssr' })
    return { tier: 'lite', reducedMotion: false, mobile: false }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const mobile = window.matchMedia('(max-width: 767px)').matches || /Mobi|Android/i.test(navigator.userAgent)
  const cores = navigator.hardwareConcurrency || 4
  // Chandransh : Safari aur Firefox mein navigator.deviceMemory undefined hota hai, isliye null rakh ke false 'low' tier se bachte hain.
  const memory = navigator.deviceMemory ?? null
  const saveData = navigator.connection?.saveData === true
  const webgl = hasWebGL()

  let tier = 'high'
  if (!webgl || saveData || cores <= 2 || (memory !== null && memory <= 1)) tier = 'lite'
  else if (mobile || cores <= 4 || (memory !== null && memory <= 4)) tier = 'low'

  // Manual override for testing: ?tier=high|low|lite
  const forced = new URLSearchParams(window.location.search).get('tier')
  if (['high', 'low', 'lite'].includes(forced)) tier = forced

  cached = { tier, reducedMotion, mobile, webgl }
  // Chandransh : Device capability aur selected tier ko trace span mein log karte hain.
  sp.end('ok', cached)
  return cached
}
