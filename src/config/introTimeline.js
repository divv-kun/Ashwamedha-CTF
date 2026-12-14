// Chandransh : Intro scene1b (96 frames, 4s) ka master timeline — captions, sound speed aur golden flash sync.
export const INTRO_DURATION = 4.2

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => {
  const t = clamp01(x)
  return t * t * (3 - 2 * t)
}
export const range = (t, a, b) => smooth((t - a) / (b - a))

export function speedAt(t) {
  if (t < 1.2) return 14 + 6 * range(t, 0, 1.2)
  if (t < 2.8) return 20 - 6 * range(t, 1.2, 2.8)
  return 14 - 10 * range(t, 2.8, 4.1)
}

export const flashLevel = (t) => range(t, 3.4, 4.2)

export const CAPTIONS = [
  { from: 0.2, to: 1.5, text: 'The Journey Begins', sub: 'यात्रा आरम्भ' },
  { from: 1.6, to: 2.8, text: 'Three steeds. One quest.' },
  { from: 2.9, to: 3.9, text: 'The gates open' },
]
