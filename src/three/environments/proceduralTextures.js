/**
 * Canvas-generated textures: sandstone, carved jali walls, royal banners
 * and gate wood. They keep the intro download-free. Swap for PBR texture
 * sets (Poly Haven etc.) when production assets are ready.
 */
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function grain(ctx, w, h, amount, alpha = 1) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount
    d[i] += n
    d[i + 1] += n * 0.92
    d[i + 2] += n * 0.8
    d[i + 3] = 255 * alpha
  }
  ctx.putImageData(img, 0, 0)
}

function finish(c, repeatX = 1, repeatY = 1) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(repeatX, repeatY)
  t.anisotropy = 4
  return t
}

/** Floor: large sandstone flagstones. */
export function sandstoneFloor() {
  const [c, x] = canvas(512, 512)
  x.fillStyle = '#c7a38a'
  x.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 260; i++) {
    x.fillStyle = `rgba(${120 + Math.random() * 60},${90 + Math.random() * 40},${55 + Math.random() * 30},0.12)`
    const r = 10 + Math.random() * 60
    x.beginPath()
    x.arc(Math.random() * 512, Math.random() * 512, r, 0, Math.PI * 2)
    x.fill()
  }
  x.strokeStyle = 'rgba(40,25,12,0.55)'
  x.lineWidth = 1.4
  for (let r = 0; r < 4; r++) {
    const y = r * 128
    x.beginPath()
    x.moveTo(0, y)
    x.lineTo(512, y)
    x.stroke()
    const off = r % 2 ? 128 : 0
    for (let k = 0; k < 3; k++) {
      x.beginPath()
      x.moveTo(off + k * 256, y)
      x.lineTo(off + k * 256, y + 128)
      x.stroke()
    }
  }
  x.strokeStyle = '#81523c'
  for (let i = 0; i < 8; i++) {
    x.save()
    x.translate(256, 256)
    x.rotate((i * Math.PI) / 4)
    x.beginPath()
    x.ellipse(0, 30, 9, 26, 0, 0, Math.PI * 2)
    x.stroke()
    x.restore()
  }
  grain(x, 512, 512, 21)
  return finish(c, 6, 60)
}

/** Walls: carved sandstone with a jali (lattice) band and rosettes. */
export function carvedWall() {
  const [c, x] = canvas(512, 512)
  const g = x.createLinearGradient(0, 0, 0, 512)
  g.addColorStop(0, '#8a6844')
  g.addColorStop(1, '#6e5034')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 512)
  // Jali lattice band
  x.save()
  x.beginPath()
  x.rect(48, 120, 416, 270)
  x.clip()
  x.fillStyle = '#2a1a0e'
  x.fillRect(48, 120, 416, 270)
  x.strokeStyle = '#a5845a'
  x.lineWidth = 7
  for (let i = -6; i < 12; i++) {
    x.beginPath()
    x.moveTo(48 + i * 52, 120)
    x.lineTo(48 + i * 52 + 270, 390)
    x.stroke()
    x.beginPath()
    x.moveTo(48 + i * 52 + 270, 120)
    x.lineTo(48 + i * 52, 390)
    x.stroke()
  }
  x.restore()
  // Cusped arch frame around the jali
  x.strokeStyle = '#b8966a'
  x.lineWidth = 10
  x.strokeRect(48, 120, 416, 270)
  // Rosette row
  for (let i = 0; i < 4; i++) {
    const cx = 96 + i * 107
    x.beginPath()
    for (let p = 0; p < 16; p++) {
      const a = (p / 16) * Math.PI * 2
      const r = p % 2 ? 12 : 26
      x.lineTo(cx + Math.cos(a) * r, 64 + Math.sin(a) * r)
    }
    x.closePath()
    x.fillStyle = '#5a3f26'
    x.fill()
  }
  // Base moulding
  x.fillStyle = '#5a4029'
  x.fillRect(0, 440, 512, 72)
  x.fillStyle = '#a5845a'
  x.fillRect(0, 430, 512, 10)
  grain(x, 512, 512, 30)
  return finish(c, 1, 1)
}

/** Royal banner: maroon cloth, gold border, sun-wheel emblem. */
export function royalBanner() {
  const [c, x] = canvas(128, 512)
  x.fillStyle = '#5b1322'
  x.fillRect(0, 0, 128, 512)
  x.fillStyle = '#c9a45c'
  x.fillRect(0, 0, 128, 18)
  x.fillRect(8, 0, 6, 470)
  x.fillRect(114, 0, 6, 470)
  // Swallow-tail cut at the bottom
  x.fillStyle = '#000'
  x.globalCompositeOperation = 'destination-out'
  x.beginPath()
  x.moveTo(0, 512)
  x.lineTo(64, 440)
  x.lineTo(128, 512)
  x.fill()
  x.globalCompositeOperation = 'source-over'
  // Sun wheel
  x.strokeStyle = '#e4c783'
  x.lineWidth = 4
  x.beginPath()
  x.arc(64, 180, 36, 0, Math.PI * 2)
  x.stroke()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    x.beginPath()
    x.moveTo(64 + Math.cos(a) * 14, 180 + Math.sin(a) * 14)
    x.lineTo(64 + Math.cos(a) * 50, 180 + Math.sin(a) * 50)
    x.stroke()
  }
  x.fillStyle = '#e4c783'
  x.beginPath()
  x.arc(64, 180, 10, 0, Math.PI * 2)
  x.fill()
  // Chevron band
  x.lineWidth = 3
  for (let i = 0; i < 3; i++) {
    x.beginPath()
    x.moveTo(20, 300 + i * 24)
    x.lineTo(64, 320 + i * 24)
    x.lineTo(108, 300 + i * 24)
    x.stroke()
  }
  return finish(c)
}

/** Gate door: dark teak planks, gold frame, brass studs drawn in. */
export function gateWood() {
  const [c, x] = canvas(256, 512)
  x.fillStyle = '#3b2414'
  x.fillRect(0, 0, 256, 512)
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? 'rgba(0,0,0,0.15)' : 'rgba(255,220,170,0.05)'
    x.fillRect(i * 32, 0, 32, 512)
    x.fillStyle = 'rgba(0,0,0,0.5)'
    x.fillRect(i * 32, 0, 2, 512)
  }
  x.strokeStyle = '#c9a45c'
  x.lineWidth = 8
  x.strokeRect(12, 12, 232, 488)
  x.lineWidth = 4
  for (const y of [170, 340]) {
    x.beginPath()
    x.moveTo(12, y)
    x.lineTo(244, y)
    x.stroke()
  }
  // Brass studs
  x.fillStyle = '#e4c783'
  for (let r = 0; r < 12; r++)
    for (let k = 0; k < 5; k++) {
      x.beginPath()
      x.arc(40 + k * 44, 40 + r * 40, 5, 0, Math.PI * 2)
      x.fill()
    }
  // Lotus medallion
  x.strokeStyle = '#e4c783'
  x.lineWidth = 3
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2
    x.beginPath()
    x.ellipse(128 + Math.cos(a) * 20, 255 + Math.sin(a) * 20, 18, 8, a, 0, Math.PI * 2)
    x.stroke()
  }
  grain(x, 256, 512, 18)
  return finish(c)
}
