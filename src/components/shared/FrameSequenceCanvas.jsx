// Chandransh : Sliding-window WebP frame engine — saare frames fetch hote hain aur GPU mein sirf aas-paas ke frames decode rehte hain.
import { useEffect, useRef, useState } from 'react'
import { reportError, startSpan, trackEvent } from '../../utils/telemetry'

function buildFrameUrl(basePath, index) {
  return `${basePath}/f_${String(index + 1).padStart(3, '0')}.webp`
}

// Chandransh : Canvas par CSS object-fit: cover ki tarah image scale aur center karte hain.
function drawCover(ctx, img, cw, ch) {
  const iw = img.width || img.naturalWidth
  const ih = img.height || img.naturalHeight
  if (!iw || !ih || !cw || !ch) return
  const scale = Math.max(cw / iw, ch / ih)
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh)
}

async function decodeBlob(blob) {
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
      reject(new Error('Image decode failed'))
    }
    img.src = objUrl
  })
}

const KEYFRAME_STRIDE = 16
const WINDOW_RADIUS = 14
const EVICT_RADIUS = 30

export default function FrameSequenceCanvas({
  name = 'sequence',
  basePath,
  frameCount,
  poster,
  mode = 'scroll', // 'scroll' | 'time' | 'pingpong'
  progress, // Framer MotionValue (0..1)
  duration = 4.0,
  clock, // { start: number | null }
  idleAmplitude = 8, // Chandransh : User ruk jaaye toh to-and-fro kitne frames breathe karein.
  idlePeriod = 3.2, // seconds per full to-and-fro cycle
  onStart,
  onReady,
  onError,
  className = '',
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const blobsRef = useRef(new Array(frameCount).fill(null))
  const bitmapsRef = useRef(new Array(frameCount).fill(null))
  const decodingRef = useRef(new Set())
  const [posterFailed, setPosterFailed] = useState(false)
  const [firstReady, setFirstReady] = useState(false)

  // Chandransh : Frame 0 + keyframes pehle fetch karte hain, phir baaki frames background mein laate hain.
  useEffect(() => {
    let cancelled = false
    const blobs = new Array(frameCount).fill(null)
    const bitmaps = new Array(frameCount).fill(null)
    blobsRef.current = blobs
    bitmapsRef.current = bitmaps
    decodingRef.current.clear()

    const sp = startSpan({
      step: `frames:load:${name}`,
      file: 'src/components/shared/FrameSequenceCanvas.jsx',
      fn: 'loadFrames',
      line: 72,
      inputs: { basePath, frameCount, mode },
    })
    sp.touch('http', basePath, 'read', { frameCount })

    async function fetchOne(idx) {
      if (cancelled || blobs[idx]) return blobs[idx]
      const res = await fetch(buildFrameUrl(basePath, idx))
      if (!res.ok) throw new Error(`Frame ${res.status}: ${idx}`)
      const blob = await res.blob()
      if (!cancelled) blobs[idx] = blob
      return blob
    }

    async function run() {
      try {
        const b0 = await fetchOne(0)
        if (cancelled || !b0) return
        bitmaps[0] = await decodeBlob(b0)
        if (cancelled) {
          bitmaps[0]?.close?.()
          return
        }
        setFirstReady(true)
        onReady?.()

        // Chandransh : Pehle har 16th keyframe decode karke rakhte hain taaki fast scroll mein blank na aaye.
        const order = []
        for (let i = KEYFRAME_STRIDE; i < frameCount; i += KEYFRAME_STRIDE) order.push(i)
        for (let i = 1; i < frameCount; i++) {
          if (i % KEYFRAME_STRIDE !== 0) order.push(i)
        }

        const batchSize = 8
        for (let i = 0; i < order.length; i += batchSize) {
          if (cancelled) break
          const chunk = order.slice(i, i + batchSize)
          await Promise.all(
            chunk.map(async (idx) => {
              try {
                const blob = await fetchOne(idx)
                if (!cancelled && blob && idx % KEYFRAME_STRIDE === 0 && !bitmaps[idx]) {
                  bitmaps[idx] = await decodeBlob(blob)
                }
              } catch {
                // Chandransh : Ek frame miss ho toh baaki sequence chalta rahega.
              }
            }),
          )
        }

        if (!cancelled) {
          const loaded = blobs.filter(Boolean).length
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

  // Chandransh : Bidirectional scroll-scrubbing aur sliding-window bitmap decode loop.
  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let cancelled = false
    let cw = 0
    let ch = 0
    let inView = true

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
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
      { rootMargin: '200px 0px' },
    )
    io.observe(wrap)

    const ensureDecoded = (idx) => {
      if (idx < 0 || idx >= frameCount) return
      const bitmaps = bitmapsRef.current
      const blob = blobsRef.current[idx]
      if (!blob || bitmaps[idx] || decodingRef.current.has(idx)) return
      decodingRef.current.add(idx)
      decodeBlob(blob)
        .then((bmp) => {
          decodingRef.current.delete(idx)
          if (cancelled) {
            bmp?.close?.()
          } else {
            bitmaps[idx] = bmp
          }
        })
        .catch(() => {
          decodingRef.current.delete(idx)
        })
    }

    const maintainWindow = (centerIdx) => {
      const bitmaps = bitmapsRef.current
      // Chandransh : Current frame ke aas-paas ke frames decode karo aur door ke bitmaps close karke RAM bachao.
      for (let d = 0; d <= WINDOW_RADIUS; d++) {
        ensureDecoded(centerIdx + d)
        if (d > 0) ensureDecoded(centerIdx - d)
      }
      for (let i = 0; i < frameCount; i++) {
        if (i % KEYFRAME_STRIDE === 0) continue
        if (Math.abs(i - centerIdx) > EVICT_RADIUS && bitmaps[i]) {
          bitmaps[i]?.close?.()
          bitmaps[i] = null
        }
      }
    }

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
    let lastDrawnIdx = -1
    let lastWindowCenter = -999
    let lastRatio = progress?.get?.() ?? 0
    let lastScrollTime = performance.now()
    let idleBlend = 0
    let started = false
    let raf = 0
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false

    const loop = () => {
      if (inView && !document.hidden) {
        const now = performance.now()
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
        } else if (mode === 'pingpong') {
          // Chandransh : Hero courtyard jaise ambient scenes lagatar aage-peeche (0 -> N-1 -> 0) smoothly chalte hain.
          const cycle = (now / 1000) / Math.max(1, duration)
          const ping = 0.5 - 0.5 * Math.cos(cycle * Math.PI)
          currentPos = reduceMotion ? 0 : ping * (frameCount - 1)
        } else {
          const ratio = Math.min(1, Math.max(0, progress?.get?.() ?? 0))
          if (Math.abs(ratio - lastRatio) > 0.0004) {
            lastRatio = ratio
            lastScrollTime = now
          }

          const baseIdx = ratio * (frameCount - 1)
          const idleMs = now - lastScrollTime
          const canIdle = !reduceMotion && idleAmplitude > 0 && idleMs > 450
          idleBlend += ((canIdle ? 1 : 0) - idleBlend) * 0.06

          let offset = 0
          if (idleBlend > 0.01) {
            const phase = ((idleMs - 450) / 1000) * ((Math.PI * 2) / idlePeriod)
            // Chandransh : Edges par bhi smooth to-and-fro dikhe isliye 0..1 wave use karte hain jab boundary paas ho.
            if (baseIdx < idleAmplitude) {
              offset = (0.5 - 0.5 * Math.cos(phase)) * idleAmplitude * idleBlend
            } else if (baseIdx > frameCount - 1 - idleAmplitude) {
              offset = -(0.5 - 0.5 * Math.cos(phase)) * idleAmplitude * idleBlend
            } else {
              offset = Math.sin(phase) * idleAmplitude * idleBlend
            }
          }

          const targetIdx = Math.min(frameCount - 1, Math.max(0, baseIdx + offset))
          currentPos += (targetIdx - currentPos) * 0.25
          if (Math.abs(targetIdx - currentPos) < 0.04) currentPos = targetIdx
        }

        const desiredIdx = Math.min(frameCount - 1, Math.max(0, Math.round(currentPos)))
        if (Math.abs(desiredIdx - lastWindowCenter) >= 4) {
          lastWindowCenter = desiredIdx
          maintainWindow(desiredIdx)
        }
        const found = findNearest(desiredIdx)
        if (found && (found.idx !== lastDrawnIdx || lastDrawnIdx === -1)) {
          drawCover(ctx, found.img, cw, ch)
          lastDrawnIdx = found.idx
        }
      }
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelled = true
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
