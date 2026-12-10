/**
 * Canvas-drawn textures for the Five Sacred Diyas pathway: the burgundy
 * niche wall, rangoli laid around selected lamps, and the carved stage
 * plaques. All generated at runtime so the section downloads no images.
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
    if (d[i + 3] === 0) continue
    const n = (Math.random() - 0.5) * amount
    d[i] += n
    d[i + 1] += n * 0.9
    d[i + 2] += n * 0.8
  }
  ctx.putImageData(img, 0, 0)
}

function finish(c, { srgb = true, repeat } = {}) {
  const t = new CanvasTexture(c)
  if (srgb) t.colorSpace = SRGBColorSpace
  if (repeat) {
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(repeat[0], repeat[1])
  }
  t.anisotropy = 4
  return t
}

/** One bay of the corridor wall: burgundy plaster, a sandstone-framed cusped niche, a carved dado. */
export function nicheWall(bays) {
  const W = 512
  const H = 1024
  const [c, x] = canvas(W, H)
  const g = x.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#3a0d16')
  g.addColorStop(0.55, '#5a1824')
  g.addColorStop(1, '#4a131d')
  x.fillStyle = g
  x.fillRect(0, 0, W, H)

  // mottled lime plaster
  for (let i = 0; i < 160; i++) {
    x.fillStyle = `rgba(${90 + Math.random() * 40},${20 + Math.random() * 20},${28 + Math.random() * 18},0.08)`
    x.beginPath()
    x.arc(Math.random() * W, Math.random() * H, 10 + Math.random() * 50, 0, Math.PI * 2)
    x.fill()
  }

  // cusped arch niche
  const L = 112
  const R = 400
  const spring = 430
  const foot = 860
  const niche = () => {
    x.beginPath()
    x.moveTo(L, foot)
    x.lineTo(L, spring)
    // three cusps up each side, meeting at a pointed crown
    const cusps = 3
    const pts = []
    for (let k = 0; k <= cusps * 2; k++) {
      const a = Math.PI - (k / (cusps * 2)) * Math.PI
      pts.push([W / 2 + Math.cos(a) * ((R - L) / 2), spring - Math.sin(a) * 230])
    }
    for (let k = 1; k < pts.length; k++) {
      const [px, py] = pts[k - 1]
      const [qx, qy] = pts[k]
      const mx = (px + qx) / 2
      const my = (py + qy) / 2
      // bulge each lobe inward toward the niche centre
      const cx = mx + (W / 2 - mx) * 0.12
      const cy = my + (spring - my) * 0.12
      x.quadraticCurveTo(cx, cy, qx, qy)
    }
    x.lineTo(R, foot)
    x.closePath()
  }
  niche()
  const ng = x.createLinearGradient(0, spring - 230, 0, foot)
  ng.addColorStop(0, '#2a0b12')
  ng.addColorStop(0.6, '#3a121a')
  ng.addColorStop(1, '#2e0e14')
  x.fillStyle = ng
  x.fill()
  x.lineWidth = 22
  x.strokeStyle = '#6f5135'
  x.stroke()
  x.lineWidth = 2
  x.strokeStyle = 'rgba(214,170,104,0.55)'
  x.stroke()

  // faint jali in the niche's upper half
  x.save()
  niche()
  x.clip()
  x.strokeStyle = 'rgba(160,110,70,0.12)'
  x.lineWidth = 2
  for (let i = -20; i < 20; i++) {
    x.beginPath()
    x.moveTo(i * 28, 180)
    x.lineTo(i * 28 + 380, 560)
    x.moveTo(i * 28 + 380, 180)
    x.lineTo(i * 28, 560)
    x.stroke()
  }
  x.restore()

  // spandrel rosettes
  for (const sx of [56, W - 56]) {
    x.save()
    x.translate(sx, 260)
    x.strokeStyle = 'rgba(194,160,101,0.45)'
    x.lineWidth = 2
    for (let k = 0; k < 8; k++) {
      x.rotate(Math.PI / 4)
      x.beginPath()
      x.ellipse(0, -14, 6, 14, 0, 0, Math.PI * 2)
      x.stroke()
    }
    x.restore()
  }

  // carved sandstone dado
  x.fillStyle = '#5e432b'
  x.fillRect(0, foot, W, H - foot)
  x.fillStyle = 'rgba(0,0,0,0.35)'
  x.fillRect(0, foot, W, 6)
  x.fillStyle = 'rgba(255,220,170,0.12)'
  x.fillRect(0, foot + 6, W, 2)
  for (let k = 0; k < 8; k++) {
    x.strokeStyle = 'rgba(0,0,0,0.3)'
    x.strokeRect(k * 64 + 8, foot + 40, 48, 80)
  }
  // string course under the cornice
  x.fillStyle = '#5e432b'
  x.fillRect(0, 70, W, 18)

  grain(x, W, H, 18)
  return finish(c, { repeat: [bays, 1] })
}

/** Large flagstones for the processional path. */
export function pathStone(repeatX) {
  const [c, x] = canvas(512, 256)
  x.fillStyle = '#8c6c48'
  x.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 200; i++) {
    x.fillStyle = `rgba(${110 + Math.random() * 60},${80 + Math.random() * 40},${50 + Math.random() * 30},0.14)`
    x.beginPath()
    x.arc(Math.random() * 512, Math.random() * 256, 6 + Math.random() * 40, 0, Math.PI * 2)
    x.fill()
  }
  x.strokeStyle = 'rgba(35,22,12,0.7)'
  x.lineWidth = 3
  x.strokeRect(0, 0, 512, 256)
  x.beginPath()
  x.moveTo(256, 0)
  x.lineTo(256, 256)
  x.stroke()
  grain(x, 512, 256, 28)
  return finish(c, { repeat: [repeatX, 1] })
}

const RANGOLI_COLOURS = {
  marigold: '#e0861c',
  vermilion: '#b5301c',
  turmeric: '#e2b23a',
  rice: '#efe4cf',
  peacock: '#2b6e69',
  rose: '#a8324e',
}

/**
 * A rangoli, drawn as layered powder: a lotus of `petals` petals inside
 * rings of dots and a scalloped border. Alpha outside the design.
 */
export function rangoli(petals = 8, variant = 0) {
  const S = 512
  const [c, x] = canvas(S, S)
  const C = RANGOLI_COLOURS
  const palette = [
    [C.vermilion, C.marigold, C.rice, C.turmeric],
    [C.peacock, C.turmeric, C.rice, C.marigold],
    [C.rose, C.marigold, C.rice, C.peacock],
  ][variant % 3]
  x.translate(S / 2, S / 2)

  const ring = (r, n, size, colour) => {
    x.fillStyle = colour
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      x.beginPath()
      x.arc(Math.cos(a) * r, Math.sin(a) * r, size, 0, Math.PI * 2)
      x.fill()
    }
  }
  const petal = (len, wide, colour, n, offset = 0) => {
    x.fillStyle = colour
    for (let k = 0; k < n; k++) {
      x.save()
      x.rotate((k / n) * Math.PI * 2 + offset)
      x.beginPath()
      x.moveTo(0, 0)
      x.quadraticCurveTo(wide, -len * 0.5, 0, -len)
      x.quadraticCurveTo(-wide, -len * 0.5, 0, 0)
      x.fill()
      x.restore()
    }
  }

  // scalloped outer border
  x.fillStyle = palette[0]
  x.beginPath()
  const scallops = petals * 3
  for (let k = 0; k <= scallops; k++) {
    const a = (k / scallops) * Math.PI * 2
    x.arc(Math.cos(a) * 214, Math.sin(a) * 214, 30, a - Math.PI / 2, a + Math.PI / 2)
  }
  x.fill()
  x.globalCompositeOperation = 'destination-out'
  x.beginPath()
  x.arc(0, 0, 196, 0, Math.PI * 2)
  x.fill()
  x.globalCompositeOperation = 'source-over'

  ring(184, scallops * 2, 4, palette[2])
  x.fillStyle = palette[3]
  x.beginPath()
  x.arc(0, 0, 168, 0, Math.PI * 2)
  x.fill()
  x.fillStyle = palette[0]
  x.beginPath()
  x.arc(0, 0, 150, 0, Math.PI * 2)
  x.fill()
  petal(150, 46, palette[1], petals)
  petal(118, 30, palette[2], petals, Math.PI / petals)
  petal(96, 22, palette[3], petals)
  ring(70, petals * 2, 5, palette[2])
  // the lamp stands on a plain centre
  x.fillStyle = '#7a5a3a'
  x.beginPath()
  x.arc(0, 0, 54, 0, Math.PI * 2)
  x.fill()
  x.strokeStyle = palette[2]
  x.lineWidth = 3
  x.stroke()

  x.setTransform(1, 0, 0, 1, 0, 0)
  grain(x, S, S, 40)
  return finish(c)
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V']

/**
 * A carved sandstone plaque bearing the stage numeral. Returns the colour
 * map and an emissive mask (the numeral only), so the inlay can catch the
 * lamplight. `onReady` fires once the display font has been drawn.
 */
export function stagePlaque(index, onReady) {
  const W = 256
  const H = 360
  const [c, x] = canvas(W, H)
  const [m, mx] = canvas(W, H)
  const colour = finish(c)
  const mask = finish(m)

  const draw = () => {
    x.fillStyle = '#7b5c3c'
    x.fillRect(0, 0, W, H)
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(${100 + Math.random() * 50},${70 + Math.random() * 30},${40 + Math.random() * 20},0.18)`
      x.beginPath()
      x.arc(Math.random() * W, Math.random() * H, 4 + Math.random() * 26, 0, Math.PI * 2)
      x.fill()
    }
    // recessed panel
    x.fillStyle = 'rgba(0,0,0,0.28)'
    x.fillRect(30, 70, W - 60, H - 110)
    x.strokeStyle = 'rgba(200,160,95,0.7)'
    x.lineWidth = 3
    x.strokeRect(30, 70, W - 60, H - 110)

    const font = `${index >= 3 ? 104 : 128}px "Marcellus SC", "Times New Roman", serif`
    for (const [ctx, fill] of [
      [x, '#c9a062'],
      [mx, '#ffffff'],
    ]) {
      if (ctx === mx) {
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, W, H)
      }
      ctx.font = font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      if (ctx === x) {
        // carved shadow, then the brass inlay
        ctx.fillStyle = 'rgba(0,0,0,0.55)'
        ctx.fillText(ROMAN[index], W / 2 + 3, 205 + 4)
      }
      ctx.fillStyle = fill
      ctx.fillText(ROMAN[index], W / 2, 205)
      // small lotus mark above
      ctx.beginPath()
      ctx.moveTo(W / 2, 92)
      ctx.quadraticCurveTo(W / 2 + 12, 108, W / 2, 124)
      ctx.quadraticCurveTo(W / 2 - 12, 108, W / 2, 92)
      ctx.fill()
    }
    grain(x, W, H, 22)
    colour.needsUpdate = true
    mask.needsUpdate = true
    onReady?.()
  }

  if (document.fonts?.load) {
    document.fonts.load('128px "Marcellus SC"').then(draw, draw)
  } else draw()
  return { colour, mask }
}
