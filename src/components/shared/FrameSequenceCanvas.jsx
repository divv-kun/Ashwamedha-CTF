// Chandransh : Zero-lag WebP frame scrubber — saare frames pre-decode hote hain aur 60fps sub-frame blending se makkhan smooth chalta hai.
import { useEffect, useRef, useState } from 'react'
import { reportError, startSpan, trackEvent } from '../../utils/telemetry'

function buildFrameUrl(basePath, index) {
  return `${basePath}/f_${String(index + 1).padStart(3, '0')}.webp`
}

// Chandransh : Canvas par CSS object-fit: cover ki tarah image scale aur center karte hain.
function drawCover(ctx, img, cw, ch, alpha = 1) {
  const iw = img.width || img.naturalWidth
  const ih = img.height || img.naturalHeight
  if (!iw || !ih || !cw || !ch) return
  const scale = Math.max(cw / iw, ch / ih)
  const dw = iw * scale
  const dh = ih * scale
  ctx.globalAlpha = alpha
  ctx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh)
}

async function fetchAndDecode(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Frame ${res.status}: ${url}`)
  const blob = await res.blob()
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blob)
  }
  return await new Promise((resolve, reject) => {
    const img = new Image()
    const objUrl = URL.createObjectURL(blob)
    img.onload = () => {
      URL.revokeObjectURL(objUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objUrl)
      reject(new Error(`Decode failed: ${url}`))
    }
    img.src = objUrl
  })
}

export default function FrameSequenceCanvas({
  name = 'sequence',
  basePath,
  frameCount,
  poster,
  mode = 'scroll', // 'scroll' | 'time'
  progress, // Framer MotionValue (0..1)
  duration = 4.0,
  clock, // { start: number | null }
  idleAmplitude = 6,
  idlePeriod = 3.2,
  onStart,
  onReady,
  onError,
  className = '',
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const bitmapsRef = useRef(new Array(frameCount).fill(null))
  const [posterFailed, setPosterFailed] = useState(false)
  const [firstReady, setFirstReady] = useState(false)

  // Chandransh : Frame 0 turant, phir keyframe stride, phir saare baaki frames memory mein pre-decode karte hain (zero eviction).
  useEffect(() => {
    let cancelled = false
    const bitmaps = new Array(frameCount).fill(null)
    bitmapsRef.current = bitmaps

    const sp = startSpan({
      step: `frames:load:${name}`,
      file: 'src/components/shared/FrameSequenceCanvas.jsx',
      fn: 'loadAllFrames',
      line: 72,
      inputs: { basePath, frameCount, mode },
    })
    sp.touch('http', basePath, 'read', { frameCount })

    async function loadIdx(idx) {
      if (cancelled || bitmaps[idx]) return
      const bmp = await fetchAndDecode(buildFrameUrl(basePath, idx))
      if (cancelled) {
        bmp?.close?.()
      } else {
        bitmaps[idx] = bmp
      }
    }

    async function run() {
      try {
        await loadIdx(0)
        if (cancelled) return
        setFirstReady(true)
        onReady?.()

        // Chandransh : Pehle har 8th frame laate hain taaki scroll karte hi har jagah smooth preview mile, phir baaki sab.
        const order = []
        for (let i = 8; i < frameCount; i += 8) order.push(i)
        for (let i = 1; i < frameCount; i++) {
          if (i % 8 !== 0) order.push(i)
        }

        const batchSize = 6
        for (let i = 0; i < order.length; i += batchSize) {
          if (cancelled) break
          const chunk = order.slice(i, i + batchSize)
          await Promise.all(chunk.map((idx) => loadIdx(idx).catch(() => null)))
        }

        if (!cancelled) {
          const loaded = bitmaps.filter(Boolean).length
          sp.end('ok', { loaded, frameCount })
          trackEvent('frames_sequence_loaded', { name, loaded, frameCount }, sp.traceId)
        }
      } catch (err) {
        if (!cancelled) {
          sp.end('error', { error: err?.message })
          reportError(err, { component: 'FrameSequenceCanvas', name })
          onError?.(err)
        }
      }
    }

    run()
    return () => {
      cancelled = true
      for (const bmp of bitmaps) {
        if (bmp && typeof bmp.close === 'function') bmp.close()
      }
    }
  }, [basePath, frameCount, mode, name, onError, onReady])

  // Chandransh : 60fps sub-frame crossfade aur dt-normalized scroll smoothing loop.
  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let cw = 0
    let ch = 0
    let inView = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      cw = Math.max(1, Math.round(rect.width * dpr))
      ch = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
      },
      { rootMargin: '250px 0px' },
    )
    io.observe(wrap)

    const findNearest = (targetIdx) => {
      const bitmaps = bitmapsRef.current
      if (bitmaps[targetIdx]) return { idx: targetIdx, img: bitmaps[targetIdx] }
      for (let offset = 1; offset < frameCount; offset++) {
        if (targetIdx - offset >= 0 && bitmaps[targetIdx - offset]) {
          return { idx: targetIdx - offset, img: bitmaps[targetIdx - offset] }
        }
        if (targetIdx + offset < frameCount && bitmaps[targetIdx + offset]) {
          return { idx: targetIdx + offset, img: bitmaps[targetIdx + offset] }
        }
      }
      return null
    }

    let currentPos = 0
    let lastDrawnPos = -1
    let lastTime = performance.now()
    let lastRatio = progress?.get?.() ?? 0
    let lastScrollTime = lastTime
    let idleBlend = 0
    let started = false
    let raf = 0
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      if (inView && !document.hidden) {
        if (mode === 'time') {
          if (clock && clock.start == null && firstReady) {
            clock.start = now
            if (!started) {
              started = true
              onStart?.()
            }
          }
          const elapsed = clock?.start != null ? (now - clock.start) / 1000 : 0
          const ratio = Math.min(1, Math.max(0, elapsed / duration))
          currentPos = ratio * (frameCount - 1)
        } else {
          const ratio = Math.min(1, Math.max(0, progress?.get?.() ?? 0))
          if (Math.abs(ratio - lastRatio) > 0.0003) {
            lastRatio = ratio
            lastScrollTime = now
          }

          const baseIdx = ratio * (frameCount - 1)
          const idleMs = now - lastScrollTime
          const canIdle = !reduceMotion && idleAmplitude > 0 && idleMs > 500
          const blendAlpha = 1 - Math.exp(-4 * dt)
          idleBlend += ((canIdle ? 1 : 0) - idleBlend) * blendAlpha

          let offset = 0
          if (idleBlend > 0.005) {
            const phase = ((idleMs - 500) / 1000) * ((Math.PI * 2) / idlePeriod)
            if (baseIdx < idleAmplitude) {
              offset = (0.5 - 0.5 * Math.cos(phase)) * idleAmplitude * idleBlend
            } else if (baseIdx > frameCount - 1 - idleAmplitude) {
              offset = -(0.5 - 0.5 * Math.cos(phase)) * idleAmplitude * idleBlend
            } else {
              offset = Math.sin(phase) * idleAmplitude * idleBlend
            }
          }

          const targetIdx = Math.min(frameCount - 1, Math.max(0, baseIdx + offset))
          // Chandransh : Frame-rate independent smooth damping taaki 60Hz/120Hz har screen par natural lage.
          const smooth = 1 - Math.exp(-12 * dt)
          currentPos += (targetIdx - currentPos) * smooth
          if (Math.abs(targetIdx - currentPos) < 0.01) currentPos = targetIdx
        }

        if (Math.abs(currentPos - lastDrawnPos) > 0.015 || lastDrawnPos === -1) {
          const i0 = Math.min(frameCount - 1, Math.max(0, Math.floor(currentPos)))
          const i1 = Math.min(frameCount - 1, i0 + 1)
          const frac = currentPos - i0
          const f0 = findNearest(i0)
          const f1 = i1 !== i0 ? findNearest(i1) : null

          if (f0) {
            drawCover(ctx, f0.img, cw, ch, 1)
            if (f1 && f1.idx !== f0.idx && frac > 0.02 && frac < 0.98) {
              drawCover(ctx, f1.img, cw, ch, frac)
            }
            ctx.globalAlpha = 1
            lastDrawnPos = currentPos
          }
        }
      }
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [clock, duration, firstReady, frameCount, idleAmplitude, idlePeriod, mode, onStart, progress])

  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-[#120b08] ${className}`} aria-hidden="true">
      {poster && !posterFailed && !firstReady && (
        <img
          src={poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
          onError={() => setPosterFailed(true)}
        />
      )}
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
