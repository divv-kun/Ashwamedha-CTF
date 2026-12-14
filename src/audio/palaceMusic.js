// Original Bhupali-inspired phrases in D. Each line spans 16 slow beats.
// Entries are [beat, semitones above Sa, held beats, optional approach note].
const phrases = [
  [[1, 0, 2.6], [4, 2, 0.8], [5, 4, 2.7, 2], [9, 7, 1.6], [11, 4, 1], [12, 2, 2.7, 4]],
  [[0, 4, 1.4], [1.5, 7, 2, 4], [4, 9, 1], [5, 7, 2.3], [9, 4, 1.5], [11, 2, 1], [12, 0, 3, 2]],
  [[2, -5, 1.3], [3.5, -3, 1], [5, 0, 3, -3], [9, 2, 1.2], [10.5, 4, 2.5], [13, 7, 1.5, 4]],
  [[0, 7, 2], [2.5, 9, 1.6], [4.5, 12, 2, 9], [7, 9, 1.2], [9, 7, 3, 9]],
  [[1, 4, 2.3, 7], [4, 2, 1], [5, 0, 2], [8, -3, 1.6], [10, 0, 3.5, -3]],
  [[2, 2, 1.4], [4, 4, 2.6], [7, 2, 1, 4], [8, 0, 1.7], [10, -5, 1.3], [12, 0, 3]],
]
const beat = 60 / 68
const pitch = (note) => 293.665 * 2 ** (note / 12)

export function palaceMusic(ctx, destination) {
  const mix = ctx.createGain()
  const room = ctx.createDelay()
  const reflection = ctx.createGain()
  room.delayTime.value = 0.31
  reflection.gain.value = 0.14
  mix.connect(destination)
  mix.connect(room).connect(reflection).connect(destination)
  const start = ctx.currentTime + 0.04
  mix.gain.setValueAtTime(0, start)
  mix.gain.linearRampToValueAtTime(0.72, start + 3.6)

  const timbre = (partials) => ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
  const flute = timbre([0, 1, 0.21, 0.10, 0.035, 0.012])
  const string = timbre([0, 1, 0.44, 0.24, 0.15, 0.065, 0.04])
  const sources = new Set()

  function voice(at, note, duration, level, wave, from) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const end = at + duration
    if (wave) osc.setPeriodicWave(wave)
    osc.frequency.setValueAtTime(pitch(from ?? note), at)
    osc.frequency.exponentialRampToValueAtTime(pitch(note), at + (wave === flute ? 0.19 : 0.055))
    const env = gain.gain
    env.setValueAtTime(0, at)
    if (wave === flute) {
      env.linearRampToValueAtTime(level, at + 0.18)
      env.linearRampToValueAtTime(level * 0.76, end - 0.26)
      // A small, delayed vibrato leaves the start of each glide clear.
      for (let t = at + 0.35, sign = 1; t < end; t += 0.105, sign *= -1) {
        osc.detune.linearRampToValueAtTime(sign * 7, t)
      }
    } else {
      env.linearRampToValueAtTime(level, at + 0.012)
      env.exponentialRampToValueAtTime(0.00005, end - 0.02)
    }
    env.linearRampToValueAtTime(0, end)
    osc.connect(gain).connect(mix)
    sources.add(osc)
    osc.onended = () => sources.delete(osc)
    osc.start(at)
    osc.stop(end)
  }

  // Schedule one phrase ahead on the audio clock. Never replay missed bars
  // in a burst when a background tab resumes.
  let line = 0
  function schedule() {
    const now = ctx.currentTime
    line = Math.max(line, Math.floor((now - start) / (16 * beat)))
    const base = start + line * 16 * beat
    if (base > now + 1.5) return
    const play = (offset, ...args) => {
      const at = base + offset * beat
      if (at >= now) voice(at, ...args)
    }
    const melody = phrases[line % phrases.length]
    for (const [offset, note, length, from] of melody) {
      play(offset, note, length * beat, 0.066, flute, from)
    }
    // Soft open strings and plucked answers, varying independently of the flute.
    const roots = [-12, -5, -12, -15, -12]
    for (let i = 0; i < 4; i++) {
      play(i * 4, roots[(line + i) % roots.length], 5.8, 0.038, string)
      play(i * 4 + 1.4, i % 2 ? -5 : 0, 3.9, 0.019, string)
    }
    const answer = melody[melody.length - 1][1]
    play(14.5, answer + 12, 2.5, 0.022, string)
    play(15.25, line % 2 ? 7 : 4, 2.7, 0.026, string)
    if (line % 4 !== 0) {
      for (const offset of [0, 6, 8, 11.5]) play(offset, -17, 0.48, 0.032, null, -12)
    }
    line++
  }
  schedule()
  const timer = setInterval(schedule, 500)
  return () => {
    clearInterval(timer)
    const now = ctx.currentTime
    const current = mix.gain.value
    mix.gain.cancelScheduledValues(now)
    mix.gain.setValueAtTime(current, now)
    mix.gain.linearRampToValueAtTime(0, now + 0.12)
    reflection.gain.setValueAtTime(reflection.gain.value, now)
    reflection.gain.linearRampToValueAtTime(0, now + 0.12)
    for (const osc of sources) osc.stop(now + 0.13)
    setTimeout(() => {
      mix.disconnect()
      room.disconnect()
      reflection.disconnect()
    }, 200)
  }
}
