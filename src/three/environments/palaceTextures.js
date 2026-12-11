/**
 * Canvas-made materials for the hero palace: weathered sandstone, carved
 * pillar shafts and friezes, jaali lattice, the inlaid courtyard floor,
 * its central runner, and the engraved brass seal. Generated once at
 * runtime, so the hero downloads no texture images.
 *
 * Every carved texture is drawn so its brightness doubles as relief: it is
 * used as both the colour map and the bump map (grooves dark = cut in).
 */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function grain(ctx, w, h, amount) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount
    d[i] += n
    d[i + 1] += n * 0.92
    d[i + 2] += n * 0.84
  }
  ctx.putImageData(img, 0, 0)
}

function blotches(ctx, w, h, n, rgb, alpha, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    const j = () => (Math.random() - 0.5) * 30
    ctx.fillStyle = `rgba(${rgb[0] + j()},${rgb[1] + j()},${rgb[2] + j()},${alpha})`
    ctx.beginPath()
    ctx.arc(Math.random() * w, Math.random() * h, rMin + Math.random() * (rMax - rMin), 0, Math.PI * 2)
    ctx.fill()
  }
}

function tex(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new CanvasTexture(c)
  if (srgb) t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(repeat[0], repeat[1])
  t.anisotropy = 8
  return t
}

/* ───────────── stone ───────────── */

/** Weathered sandstone ashlar: soft mottling, bedding strata and coursed joints. 1 texture = 4 m. */
export function sandstone(base = '#c08a55') {
  const S = 512
  const [c, x] = canvas(S, S)
  x.fillStyle = base
  x.fillRect(0, 0, S, S)
  const r = parseInt(base.slice(1, 3), 16)
  const g = parseInt(base.slice(3, 5), 16)
  const b = parseInt(base.slice(5, 7), 16)
  blotches(x, S, S, 220, [r - 20, g - 18, b - 14], 0.12, 8, 60)
  blotches(x, S, S, 120, [r + 20, g + 14, b + 8], 0.08, 6, 40)
  // bedding strata
  for (let y = 0; y < S; y += 3 + Math.random() * 9) {
    x.fillStyle = `rgba(${r - 30},${g - 26},${b - 20},${0.04 + Math.random() * 0.05})`
    x.fillRect(0, y, S, 1 + Math.random() * 2)
  }
  // ashlar courses: 4 courses of 1 m, blocks staggered
  x.fillStyle = 'rgba(40,22,12,0.55)'
  for (let k = 0; k < 4; k++) {
    const y = k * 128
    x.fillRect(0, y, S, 3)
    const off = k % 2 ? 96 : 0
    for (let j = -1; j < 3; j++) x.fillRect(off + j * 192, y, 3, 128)
  }
  grain(x, S, S, 22)
  return tex(c)
}

/**
 * A carved pillar shaft, wrapped once around the column (u) from base (v=0)
 * to capital (v=1): pot base, lotus band, fluting, a lozenge girdle, more
 * fluting, and a chain-and-bell band under the capital.
 */
export function carvedShaft(base = '#c08a55') {
  const W = 512
  const H = 1024
  const [c, x] = canvas(W, H)
  x.fillStyle = base
  x.fillRect(0, 0, W, H)
  blotches(x, W, H, 160, [150, 100, 60], 0.1, 6, 40)
  const groove = 'rgba(30,16,8,0.7)'
  const lip = 'rgba(255,224,180,0.25)'
  const hband = (y, h) => {
    x.fillStyle = groove
    x.fillRect(0, y, W, 3)
    x.fillRect(0, y + h, W, 3)
    x.fillStyle = lip
    x.fillRect(0, y + 3, W, 2)
    x.fillRect(0, y + h + 3, W, 2)
  }
  // fluting (y measured from the top of the canvas = capital end)
  const flutes = 24
  const flute = (y0, y1) => {
    for (let k = 0; k < flutes; k++) {
      const fx = (k + 0.5) * (W / flutes)
      const g = x.createLinearGradient(fx - 8, 0, fx + 8, 0)
      g.addColorStop(0, 'rgba(255,224,180,0.25)')
      g.addColorStop(0.45, 'rgba(30,16,8,0.6)')
      g.addColorStop(1, 'rgba(30,16,8,0)')
      x.fillStyle = g
      x.beginPath()
      x.roundRect(fx - 7, y0, 14, y1 - y0, 7)
      x.fill()
    }
  }
  // chain and bells
  hband(40, 60)
  for (let k = 0; k < 16; k++) {
    const bx = (k + 0.5) * (W / 16)
    x.strokeStyle = groove
    x.lineWidth = 2
    x.beginPath()
    x.moveTo(bx, 46)
    x.lineTo(bx, 70)
    x.stroke()
    x.fillStyle = groove
    x.beginPath()
    x.moveTo(bx - 9, 92)
    x.quadraticCurveTo(bx - 9, 70, bx, 70)
    x.quadraticCurveTo(bx + 9, 70, bx + 9, 92)
    x.fill()
  }
  flute(130, 430)
  // lozenge girdle
  hband(450, 90)
  for (let k = 0; k < 12; k++) {
    const cx = (k + 0.5) * (W / 12)
    x.strokeStyle = groove
    x.lineWidth = 4
    x.beginPath()
    x.moveTo(cx, 462)
    x.lineTo(cx + 18, 495)
    x.lineTo(cx, 528)
    x.lineTo(cx - 18, 495)
    x.closePath()
    x.stroke()
    x.fillStyle = groove
    x.beginPath()
    x.arc(cx, 495, 5, 0, Math.PI * 2)
    x.fill()
  }
  flute(570, 820)
  // lotus petal band
  hband(840, 70)
  for (let k = 0; k < 20; k++) {
    const px = (k + 0.5) * (W / 20)
    x.fillStyle = groove
    x.beginPath()
    x.moveTo(px, 850)
    x.quadraticCurveTo(px + 13, 880, px, 905)
    x.quadraticCurveTo(px - 13, 880, px, 850)
    x.fill()
    x.fillStyle = lip
    x.fillRect(px - 1, 860, 2, 30)
  }
  // purna-kalasha (pot) zone
  hband(930, 80)
  grain(x, W, H, 18)
  return tex(c)
}

/** A carved frieze for string courses and cornices: lotus scroll between beaded lines. 1 texture = 2 m. */
export function frieze(base = '#b98250') {
  const W = 512
  const H = 128
  const [c, x] = canvas(W, H)
  x.fillStyle = base
  x.fillRect(0, 0, W, H)
  blotches(x, W, H, 50, [140, 90, 55], 0.12, 4, 24)
  const groove = 'rgba(30,16,8,0.7)'
  // beads
  for (const y of [14, H - 14]) {
    for (let k = 0; k < 32; k++) {
      x.fillStyle = groove
      x.beginPath()
      x.arc(k * 16 + 8, y, 4, 0, Math.PI * 2)
      x.fill()
    }
  }
  // scrolling vine
  x.strokeStyle = groove
  x.lineWidth = 5
  x.beginPath()
  for (let px = 0; px <= W; px += 4) {
    const py = H / 2 + Math.sin((px / W) * Math.PI * 4) * 22
    px ? x.lineTo(px, py) : x.moveTo(px, py)
  }
  x.stroke()
  for (let k = 0; k < 4; k++) {
    const cx = (k + 0.25) * (W / 4)
    const up = k % 2 === 0
    const cy = H / 2 + (up ? -22 : 22)
    x.fillStyle = groove
    for (let p = 0; p < 6; p++) {
      x.save()
      x.translate(cx, cy)
      x.rotate((p / 6) * Math.PI * 2)
      x.beginPath()
      x.ellipse(0, -11, 5, 11, 0, 0, Math.PI * 2)
      x.fill()
      x.restore()
    }
  }
  grain(x, W, H, 18)
  return tex(c)
}

/** Jaali: a pierced lattice of eight-pointed stars. White = stone, black = open. Use as an alpha map. */
export function jaali() {
  const S = 256
  const [c, x] = canvas(S, S)
  x.fillStyle = '#fff'
  x.fillRect(0, 0, S, S)
  x.fillStyle = '#000'
  const cell = 64
  for (let gy = 0; gy < S / cell; gy++) {
    for (let gx = 0; gx < S / cell; gx++) {
      const cx = gx * cell + cell / 2
      const cy = gy * cell + cell / 2
      // eight-pointed star opening
      x.beginPath()
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2
        const r = k % 2 ? 13 : 24
        x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      }
      x.closePath()
      x.fill()
      // small cross openings at the cell corners
      x.beginPath()
      x.arc(gx * cell, gy * cell, 6, 0, Math.PI * 2)
      x.fill()
    }
  }
  // the stone star at each centre
  x.fillStyle = '#fff'
  for (let gy = 0; gy < S / cell; gy++) {
    for (let gx = 0; gx < S / cell; gx++) {
      x.beginPath()
      x.arc(gx * cell + cell / 2, gy * cell + cell / 2, 6, 0, Math.PI * 2)
      x.fill()
    }
  }
  const t = tex(c, { srgb: false })
  t.anisotropy = 4
  return t
}

/* ───────────── floor ───────────── */

/**
 * Courtyard paving, one 4 m bay: ivory marble with an inlaid red sandstone
 * star-and-cross tessellation, dark joints, and a roughness map that keeps
 * the marble polished and the sandstone matte.
 */
export function courtyardFloor() {
  const S = 1024
  const [c, x] = canvas(S, S)
  const [r, rx] = canvas(S, S)
  x.fillStyle = '#d8c6a6'
  x.fillRect(0, 0, S, S)
  rx.fillStyle = '#555'
  rx.fillRect(0, 0, S, S)
  // marble veining
  for (let i = 0; i < 40; i++) {
    x.strokeStyle = `rgba(150,120,90,${0.05 + Math.random() * 0.08})`
    x.lineWidth = 1 + Math.random() * 2
    x.beginPath()
    let px = Math.random() * S
    let py = Math.random() * S
    x.moveTo(px, py)
    for (let k = 0; k < 8; k++) {
      px += (Math.random() - 0.3) * 90
      py += (Math.random() - 0.5) * 90
      x.lineTo(px, py)
    }
    x.stroke()
  }
  blotches(x, S, S, 120, [210, 190, 160], 0.1, 20, 90)

  const red = '#8a4632'
  const cell = S / 2 // 2 m tiles
  const star = (ctx, cx, cy, R, rr) => {
    ctx.beginPath()
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + Math.PI / 8
      const rad = k % 2 ? rr : R
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad)
    }
    ctx.closePath()
  }
  for (let gy = 0; gy < 2; gy++) {
    for (let gx = 0; gx < 2; gx++) {
      const cx = gx * cell + cell / 2
      const cy = gy * cell + cell / 2
      // eight-pointed star in red sandstone, with an ivory rosette inside
      for (const [ctx, fill] of [
        [x, red],
        [rx, '#c8c8c8'],
      ]) {
        star(ctx, cx, cy, 190, 140)
        ctx.fillStyle = fill
        ctx.fill()
      }
      x.strokeStyle = '#3a1d10'
      x.lineWidth = 3
      star(x, cx, cy, 190, 140)
      x.stroke()
      x.fillStyle = '#d9c5a2'
      for (let p = 0; p < 8; p++) {
        x.save()
        x.translate(cx, cy)
        x.rotate((p / 8) * Math.PI * 2)
        x.beginPath()
        x.moveTo(0, 0)
        x.quadraticCurveTo(26, -50, 0, -100)
        x.quadraticCurveTo(-26, -50, 0, 0)
        x.fill()
        x.restore()
      }
      x.fillStyle = '#b8902f'
      x.beginPath()
      x.arc(cx, cy, 16, 0, Math.PI * 2)
      x.fill()
    }
  }
  // cross-shaped inlay at every tile corner, including the far edges so the bay tiles seamlessly
  for (let gy = 0; gy <= 2; gy++) {
    for (let gx = 0; gx <= 2; gx++) {
      const ox = gx * cell
      const oy = gy * cell
      for (const [ctx, fill] of [
        [x, '#6a3424'],
        [rx, '#c8c8c8'],
      ]) {
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.moveTo(ox, oy - 70)
        ctx.lineTo(ox + 26, oy - 26)
        ctx.lineTo(ox + 70, oy)
        ctx.lineTo(ox + 26, oy + 26)
        ctx.lineTo(ox, oy + 70)
        ctx.lineTo(ox - 26, oy + 26)
        ctx.lineTo(ox - 70, oy)
        ctx.lineTo(ox - 26, oy - 26)
        ctx.closePath()
        ctx.fill()
      }
    }
  }
  // tile joints
  x.fillStyle = 'rgba(60,40,24,0.5)'
  rx.fillStyle = '#9a9a9a'
  for (let k = 0; k <= 4; k++) {
    x.fillRect(k * (S / 4) - 1, 0, 2, S)
    x.fillRect(0, k * (S / 4) - 1, S, 2)
    rx.fillRect(k * (S / 4) - 2, 0, 4, S)
    rx.fillRect(0, k * (S / 4) - 2, S, 4)
  }
  grain(x, S, S, 14)
  return { map: tex(c), rough: tex(r, { srgb: false }) }
}

/** The processional runner to the gateway: red sandstone, ivory lotus medallions, borders. 1 texture = 3 m × 6 m. */
export function runner() {
  const W = 256
  const H = 512
  const [c, x] = canvas(W, H)
  x.fillStyle = '#7e3826'
  x.fillRect(0, 0, W, H)
  blotches(x, W, H, 80, [110, 48, 30], 0.15, 4, 30)
  // ivory borders
  x.fillStyle = '#e3d1b2'
  x.fillRect(0, 0, 18, H)
  x.fillRect(W - 18, 0, 18, H)
  x.fillStyle = '#3a1a0e'
  x.fillRect(18, 0, 3, H)
  x.fillRect(W - 21, 0, 3, H)
  // chevrons in the border
  x.fillStyle = '#9a3d26'
  for (let y = 0; y < H; y += 24) {
    for (const bx of [9, W - 9]) {
      x.beginPath()
      x.moveTo(bx - 6, y)
      x.lineTo(bx, y + 10)
      x.lineTo(bx + 6, y)
      x.lineTo(bx + 6, y + 6)
      x.lineTo(bx, y + 16)
      x.lineTo(bx - 6, y + 6)
      x.fill()
    }
  }
  // two lotus medallions per repeat
  for (const cy of [H * 0.25, H * 0.75]) {
    x.fillStyle = '#e3d1b2'
    x.beginPath()
    x.arc(W / 2, cy, 86, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#8e3a24'
    x.beginPath()
    x.arc(W / 2, cy, 76, 0, Math.PI * 2)
    x.fill()
    for (let p = 0; p < 12; p++) {
      x.save()
      x.translate(W / 2, cy)
      x.rotate((p / 12) * Math.PI * 2)
      x.fillStyle = '#e3d1b2'
      x.beginPath()
      x.moveTo(0, -14)
      x.quadraticCurveTo(17, -42, 0, -70)
      x.quadraticCurveTo(-17, -42, 0, -14)
      x.fill()
      x.restore()
    }
    x.fillStyle = '#c29a3c'
    x.beginPath()
    x.arc(W / 2, cy, 13, 0, Math.PI * 2)
    x.fill()
  }
  grain(x, W, H, 16)
  return tex(c)
}

/* ───────────── the seal ───────────── */

/**
 * The Ashwamedha seal, engraved into a brass disc: a ring of lotus petals,
 * a dentil band, an eight-pointed star, and the horse's sun-wheel at the
 * centre. Returns the colour map (patina left in the grooves) and a bump
 * map (grooves cut in).
 */
export function sealFace() {
  const S = 1024
  const [c, x] = canvas(S, S)
  const [b, bx] = canvas(S, S)
  const C = S / 2
  // colour: polished brass with darker patina settling into the cuts
  const g = x.createRadialGradient(C * 0.8, C * 0.7, 40, C, C, C)
  g.addColorStop(0, '#f2d48c')
  g.addColorStop(0.6, '#c9973f')
  g.addColorStop(1, '#8a5f24')
  x.fillStyle = g
  x.fillRect(0, 0, S, S)
  bx.fillStyle = '#fff'
  bx.fillRect(0, 0, S, S)

  const both = (fn) => {
    x.save()
    bx.save()
    fn(x, 'rgba(60,34,10,0.85)')
    fn(bx, '#000')
    x.restore()
    bx.restore()
  }
  const ring = (r, w) =>
    both((ctx, col) => {
      ctx.strokeStyle = col
      ctx.lineWidth = w
      ctx.beginPath()
      ctx.arc(C, C, r, 0, Math.PI * 2)
      ctx.stroke()
    })

  ring(490, 10)
  ring(462, 4)
  // dentils
  both((ctx, col) => {
    ctx.fillStyle = col
    for (let k = 0; k < 96; k++) {
      ctx.save()
      ctx.translate(C, C)
      ctx.rotate((k / 96) * Math.PI * 2)
      ctx.fillRect(-5, -455, 10, 22)
      ctx.restore()
    }
  })
  ring(424, 4)
  // lotus petals
  both((ctx, col) => {
    ctx.strokeStyle = col
    ctx.lineWidth = 6
    for (let k = 0; k < 24; k++) {
      ctx.save()
      ctx.translate(C, C)
      ctx.rotate((k / 24) * Math.PI * 2)
      ctx.beginPath()
      ctx.moveTo(0, -300)
      ctx.quadraticCurveTo(48, -360, 0, -418)
      ctx.quadraticCurveTo(-48, -360, 0, -300)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, -320)
      ctx.lineTo(0, -395)
      ctx.stroke()
      ctx.restore()
    }
  })
  ring(292, 8)
  ring(270, 3)
  // eight-pointed star
  both((ctx, col) => {
    ctx.strokeStyle = col
    ctx.lineWidth = 7
    for (const rot of [0, Math.PI / 4]) {
      ctx.save()
      ctx.translate(C, C)
      ctx.rotate(rot)
      ctx.strokeRect(-178, -178, 356, 356)
      ctx.restore()
    }
  })
  // sun-wheel of the sacrificial horse: hub, spokes, rim
  ring(118, 10)
  ring(40, 10)
  both((ctx, col) => {
    ctx.strokeStyle = col
    ctx.lineWidth = 7
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(C + Math.cos(a) * 44, C + Math.sin(a) * 44)
      ctx.lineTo(C + Math.cos(a) * 112, C + Math.sin(a) * 112)
      ctx.stroke()
    }
    ctx.fillStyle = col
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8
      ctx.beginPath()
      ctx.arc(C + Math.cos(a) * 205, C + Math.sin(a) * 205, 12, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  grain(x, S, S, 10)
  const bump = tex(b, { srgb: false })
  return { map: tex(c), bump }
}
