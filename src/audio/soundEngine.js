/**
 * Procedural sound design (Web Audio API). No audio files and no autoplay:
 * the AudioContext is created only from a user gesture via `unlock()`.
 *
 * Sounds: wind, deep drone, temple bells, gallop, chariot rumble,
 * wooden-gate groan, cinematic boom, whooshes, UI ticks, ambient bed.
 * To swap in recorded audio later, replace the body of any method.
 */

class SoundEngine {
  ctx = null
  master = null
  muted = true
  ambient = null
  listeners = new Set()

  _bus = null

  get ready() {
    return !!this.ctx
  }

  /** Where voices connect: the intro bus while scheduling the intro, else master. */
  get out() {
    return this._bus || this.master
  }

  /** Must be called from a click/tap handler. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return false
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0
      const comp = this.ctx.createDynamicsCompressor()
      comp.threshold.value = -14
      comp.ratio.value = 4
      this.master.connect(comp).connect(this.ctx.destination)
      this._noise = this._makeNoise()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return true
  }

  setMuted(m) {
    this.muted = m
    if (m === false && !this.ctx) this.unlock()
    if (this.ctx) {
      const t = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(t)
      this.master.gain.setTargetAtTime(m ? 0 : 0.9, t, 0.15)
    }
    this.listeners.forEach((fn) => fn(m))
  }

  subscribe(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  _makeNoise() {
    const len = this.ctx.sampleRate * 2
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    return buf
  }

  _noiseSrc() {
    const s = this.ctx.createBufferSource()
    s.buffer = this._noise
    s.loop = true
    return s
  }

  _env(gainNode, t, a, peak, d) {
    const g = gainNode.gain
    g.setValueAtTime(0.0001, t)
    g.exponentialRampToValueAtTime(peak, t + a)
    g.exponentialRampToValueAtTime(0.0001, t + a + d)
  }

  /* ───────── individual voices ───────── */

  wind(t, dur, level = 0.35) {
    const c = this.ctx
    const src = this._noiseSrc()
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 500
    bp.Q.value = 0.8
    const lfo = c.createOscillator()
    const lfoGain = c.createGain()
    lfo.frequency.value = 0.18
    lfoGain.gain.value = 320
    lfo.connect(lfoGain).connect(bp.frequency)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 1.5)
    g.gain.setValueAtTime(level, t + dur - 1.5)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(bp).connect(g).connect(this.out)
    src.start(t)
    lfo.start(t)
    src.stop(t + dur)
    lfo.stop(t + dur)
  }

  drone(t, dur, level = 0.18) {
    const c = this.ctx
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(180, t)
    lp.frequency.linearRampToValueAtTime(900, t + dur * 0.85)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 2)
    g.gain.setValueAtTime(level, t + dur - 1)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    lp.connect(g).connect(this.out)
    // Root + fifth + octave, like a tanpura-style drone.
    ;[55, 82.41, 110, 110.6].forEach((f, i) => {
      const o = c.createOscillator()
      o.type = i < 2 ? 'sawtooth' : 'triangle'
      o.frequency.value = f
      o.connect(lp)
      o.start(t)
      o.stop(t + dur)
    })
  }

  bell(t, freq = 660, level = 0.22) {
    const c = this.ctx
    // Inharmonic partials give a bronze temple-bell timbre.
    ;[1, 2.76, 5.4, 8.93].forEach((ratio, i) => {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'sine'
      o.frequency.value = freq * ratio
      this._env(g, t, 0.005, level / (i + 1.2), 3.5 / (i + 1))
      o.connect(g).connect(this.out)
      o.start(t)
      o.stop(t + 4)
    })
  }

  hoof(t, level = 0.5) {
    const c = this.ctx
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(140, t)
    o.frequency.exponentialRampToValueAtTime(48, t + 0.12)
    this._env(g, t, 0.004, level, 0.16)
    o.connect(g).connect(this.out)
    o.start(t)
    o.stop(t + 0.2)
    const n = this._noiseSrc()
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900
    const ng = c.createGain()
    this._env(ng, t, 0.002, level * 0.35, 0.07)
    n.connect(lp).connect(ng).connect(this.out)
    n.start(t, Math.random())
    n.stop(t + 0.1)
  }

  /** Gallop pattern between t0 and t1, with stride rate following `rateAt(sec)`. */
  gallop(t0, t1, rateAt, level = 0.4) {
    let t = t0
    while (t < t1) {
      const local = t - t0
      const stride = 1 / rateAt(local)
      // Three horses, slightly offset; four-beat gallop each.
      for (let h = 0; h < 3; h++) {
        const off = h * 0.037
        const lv = level * (0.6 + 0.4 * Math.random()) * (h === 1 ? 1 : 0.7)
        ;[0, 0.11, 0.24, 0.33].forEach((b) => this.hoof(t + off + b * stride, lv))
      }
      t += stride
    }
  }

  rumble(t, dur, level = 0.25) {
    const c = this.ctx
    const n = this._noiseSrc()
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 160
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.8)
    g.gain.setValueAtTime(level, t + dur - 0.8)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    n.connect(lp).connect(g).connect(this.out)
    n.start(t)
    n.stop(t + dur)
  }

  gateGroan(t, dur = 2) {
    const c = this.ctx
    const o = c.createOscillator()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(48, t)
    o.frequency.linearRampToValueAtTime(38, t + dur)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 220
    bp.Q.value = 3
    const trem = c.createOscillator()
    const tg = c.createGain()
    trem.frequency.value = 11
    tg.gain.value = 0.08
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.4)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    trem.connect(tg).connect(g.gain)
    o.connect(bp).connect(g).connect(this.out)
    o.start(t)
    trem.start(t)
    o.stop(t + dur)
    trem.stop(t + dur)
    this.rumble(t, dur, 0.3)
  }

  boom(t, level = 0.7) {
    const c = this.ctx
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(90, t)
    o.frequency.exponentialRampToValueAtTime(28, t + 2.2)
    this._env(g, t, 0.01, level, 2.6)
    o.connect(g).connect(this.out)
    o.start(t)
    o.stop(t + 3)
  }

  whoosh(t, dur = 1.2, level = 0.25) {
    const c = this.ctx
    const n = this._noiseSrc()
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, t)
    bp.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.6)
    bp.frequency.exponentialRampToValueAtTime(600, t + dur)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + dur * 0.55)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    n.connect(bp).connect(g).connect(this.out)
    n.start(t)
    n.stop(t + dur)
  }

  /* ───────── public cues ───────── */

  /** The full 10-second intro score, synchronised to the 3D timeline. */
  playIntro(speedAt) {
    if (!this.ctx) return
    const bus = this.ctx.createGain()
    bus.connect(this.master)
    this.introBus = bus
    this._bus = bus
    try {
      this._scheduleIntro(speedAt)
    } finally {
      this._bus = null
    }
  }

  /** Fade out whatever is left of the intro score (used by Skip). */
  stopIntro() {
    if (!this.ctx || !this.introBus) return
    const g = this.introBus.gain
    g.cancelScheduledValues(this.ctx.currentTime)
    g.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12)
    const bus = this.introBus
    this.introBus = null
    setTimeout(() => bus.disconnect(), 1200)
  }

  /** Shorter score for the 2D (lite) intro. */
  playLiteIntro() {
    if (!this.ctx) return
    const bus = this.ctx.createGain()
    bus.connect(this.master)
    this.introBus = bus
    this._bus = bus
    try {
      const t = this.ctx.currentTime + 0.05
      this.wind(t, 5.5, 0.25)
      this.drone(t, 5.5, 0.12)
      this.bell(t + 0.4, 587, 0.15)
      this.gateGroan(t + 1.9, 1.8)
      this.boom(t + 3.6, 0.5)
    } finally {
      this._bus = null
    }
  }

  _scheduleIntro(speedAt) {
    const t = this.ctx.currentTime + 0.05
    this.wind(t, 10.5, 0.3)
    this.drone(t, 11, 0.14)
    this.bell(t + 0.6, 587, 0.16)
    this.gallop(t + 1.6, t + 9.4, (s) => 1.6 + speedAt(s + 1.6) / 10, 0.32)
    this.rumble(t + 2, 7, 0.18)
    this.whoosh(t + 1.9, 1.4, 0.18)
    this.bell(t + 4.2, 784, 0.12)
    this.whoosh(t + 5.0, 1.6, 0.22)
    this.gateGroan(t + 7.8, 2.2)
    this.bell(t + 9.0, 523, 0.2)
    this.boom(t + 9.5, 0.6)
  }

  /** Soft looping ambience for the palace (wind + low drone). */
  startAmbient() {
    if (!this.ctx || this.ambient) return
    const c = this.ctx
    const g = c.createGain()
    g.gain.value = 0.0001
    g.gain.setTargetAtTime(0.5, c.currentTime, 2)
    g.connect(this.out)
    const n = this._noiseSrc()
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 420
    bp.Q.value = 0.6
    const ng = c.createGain()
    ng.gain.value = 0.08
    n.connect(bp).connect(ng).connect(g)
    n.start()
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 220
    const og = c.createGain()
    og.gain.value = 0.05
    lp.connect(og).connect(g)
    const oscs = [55, 82.41].map((f) => {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = f
      o.connect(lp)
      o.start()
      return o
    })
    this.ambient = { g, stop: () => [n, ...oscs].forEach((s) => s.stop()) }
  }

  stopAmbient() {
    if (!this.ambient) return
    const { g, stop } = this.ambient
    g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.4)
    setTimeout(stop, 1500)
    this.ambient = null
  }

  tick() {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(1800, t)
    o.frequency.exponentialRampToValueAtTime(900, t + 0.05)
    this._env(g, t, 0.002, 0.05, 0.06)
    o.connect(g).connect(this.out)
    o.start(t)
    o.stop(t + 0.1)
  }

  chime() {
    if (!this.ctx || this.muted) return
    this.bell(this.ctx.currentTime, 880, 0.08)
  }
}

export const sound = new SoundEngine()
