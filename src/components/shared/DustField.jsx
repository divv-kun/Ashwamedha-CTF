/**
 * Ambient floating dust motes over the whole palace (a single 2D canvas).
 * Sparse on purpose. Pauses when the tab is hidden; off with reduced motion.
 */
import { useEffect, useRef } from 'react'

export default function DustField({ density = 0.00004 }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current
    const ctx = c.getContext('2d')
    let w, h, parts, raf
    const dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      w = c.width = innerWidth * dpr
      h = c.height = innerHeight * dpr
      c.style.width = innerWidth + 'px'
      c.style.height = innerHeight + 'px'
      const n = Math.min(70, Math.round(innerWidth * innerHeight * density))
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (0.4 + Math.random() * 1.4) * dpr,
        vx: (Math.random() - 0.5) * 0.12 * dpr,
        vy: (-0.05 - Math.random() * 0.15) * dpr,
        a: 0.15 + Math.random() * 0.45,
        p: Math.random() * Math.PI * 2,
      }))
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.x += p.vx + Math.sin(t * 0.0003 + p.p) * 0.08
        p.y += p.vy
        if (p.y < -10) p.y = h + 10
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        const tw = 0.6 + 0.4 * Math.sin(t * 0.001 + p.p)
        ctx.beginPath()
        ctx.fillStyle = `rgba(228,199,131,${p.a * tw})`
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }

    const vis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(draw)
    }

    resize()
    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [density])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-1 opacity-70" />
}
