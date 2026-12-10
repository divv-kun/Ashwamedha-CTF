/**
 * THE ART OF DIGITAL WARFARE: the 14 official challenge domains as
 * carved archways of the palace. Hovering re-inscribes the emblem (anime.js) and briefly
 * "decrypts" the chamber name; selecting opens the chamber's account.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { animate, stagger, svg } from 'animejs'
import { X } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import ChamberEmblem from './ChamberEmblems'
import { cuspedArchPath } from '../shared/Architecture'
import { challengeConfig } from '../../config/challengeConfig'
import { sound } from '../../audio/soundEngine'

const WORDS = { 10: 'Ten', 12: 'Twelve', 14: 'Fourteen', 16: 'Sixteen' }
const numberWord = (n) => WORDS[n] || String(n)

const GLYPHS = 'अआइउऋएओकखगघचछजझटठडढ01#$%&ॐ'

function useScramble(text) {
  const [out, setOut] = useState(text)
  const timer = useRef(null)
  const run = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    clearInterval(timer.current)
    let frame = 0
    const total = 14
    timer.current = setInterval(() => {
      frame++
      const solved = Math.floor((frame / total) * text.length)
      setOut(
        [...text]
          .map((ch, i) => (i < solved || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join(''),
      )
      if (frame >= total) {
        clearInterval(timer.current)
        setOut(text)
      }
    }, 35)
  }, [text])
  useEffect(() => () => clearInterval(timer.current), [])
  return [out, run]
}

/** Rajasthani kangura: the row of merlons crowning a parapet. */
function Kangura({ y = 0, w = 120, n = 9, fill }) {
  const step = w / n
  return (
    <g fill={fill}>
      {Array.from({ length: n }, (_, i) => {
        const x = i * step + step * 0.18
        const mw = step * 0.64
        return <path key={i} d={`M${x} ${y + 12} V${y + 5} Q${x + mw / 2} ${y - 3} ${x + mw} ${y + 5} V${y + 12} Z`} />
      })}
    </g>
  )
}

const ARCH = cuspedArchPath(92, 118, 7)

/** The carved stone surround of a chamber, its deep recess, and the light that fills it. */
function ChamberArch({ uid, selected }) {
  return (
    <svg viewBox="0 0 120 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#47362a" />
          <stop offset="0.5" stopColor="#35281d" />
          <stop offset="1" stopColor="#241a12" />
        </linearGradient>
        <linearGradient id={`${uid}-deep`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#080504" />
          <stop offset="0.7" stopColor="#140d09" />
          <stop offset="1" stopColor="#21160e" />
        </linearGradient>
        <radialGradient id={`${uid}-lamp`} cx="50%" cy="62%" r="60%">
          <stop offset="0" stopColor={selected ? '#ffcf8a' : '#f0c27e'} stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#b5652c" stopOpacity="0.2" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={ARCH} transform="translate(14 30)" />
        </clipPath>
      </defs>

      {/* parapet crown */}
      <Kangura y={0} fill="#3a2c20" />
      <rect x="0" y="12" width="120" height="6" fill="#2a1f16" />
      <rect x="0" y="12" width="120" height="0.8" fill="rgba(255,228,186,.16)" />
      {/* surround */}
      <rect x="0" y="18" width="120" height="182" fill={`url(#${uid}-stone)`} />
      <rect x="0.5" y="18" width="119" height="181.5" fill="none" stroke="rgba(0,0,0,.45)" />
      <path d="M1 199 V19 H119" fill="none" stroke="rgba(255,228,186,.1)" />
      {/* spandrel rosettes */}
      {[16, 104].map((x) => (
        <g key={x} transform={`translate(${x} 32)`} fill="rgba(176,141,79,.5)">
          <circle r="2.2" />
          {[0, 90, 180, 270].map((r) => (
            <path key={r} d="M0 -6 Q1.6 -3 0 -2 Q-1.6 -3 0 -6Z" transform={`rotate(${r})`} />
          ))}
        </g>
      ))}

      {/* the recess */}
      <path d={ARCH} transform="translate(14 30)" fill={`url(#${uid}-deep)`} />
      <g clipPath={`url(#${uid}-clip)`}>
        {/* shadow cast by the arch head onto the back wall */}
        <rect x="14" y="30" width="92" height="40" fill="rgba(0,0,0,.45)" />
        {/* lamplight within */}
        <rect
          x="0"
          y="20"
          width="120"
          height="140"
          fill={`url(#${uid}-lamp)`}
          className={`transition-opacity duration-700 ${selected ? 'opacity-100' : 'opacity-25 group-hover:opacity-90 group-focus-visible:opacity-90'}`}
        />
        {/* side reveals: the depth of the wall */}
        <path d="M14 148 V70 L24 76 V148 Z" fill="rgba(0,0,0,.4)" />
        <path d="M106 148 V70 L96 76 V148 Z" fill="rgba(255,228,186,.04)" />
      </g>
      {/* cut edge and brass inlay of the opening */}
      <path d={ARCH} transform="translate(14 30)" fill="none" stroke="rgba(255,228,186,.18)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      <path
        d={ARCH}
        transform="translate(14 30)"
        fill="none"
        stroke={selected ? '#e2c486' : '#9a7a42'}
        strokeWidth={selected ? 1.6 : 0.9}
        vectorEffect="non-scaling-stroke"
        className="transition-[stroke] duration-500"
        opacity={selected ? 1 : 0.65}
      />

      {/* sill and base panel */}
      <rect x="6" y="148" width="108" height="4" fill="#4d3a2a" />
      <rect x="6" y="148" width="108" height="0.8" fill="rgba(255,228,186,.25)" />
      <rect x="10" y="156" width="100" height="38" fill="rgba(0,0,0,.22)" stroke="rgba(176,141,79,.22)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Chamber({ c, index, selected, onSelect }) {
  const svgRef = useRef(null)
  const anim = useRef(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [title, scramble] = useScramble(c.title)

  const inscribe = () => {
    scramble()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const paths = svgRef.current?.querySelectorAll('[data-draw]')
    if (!paths?.length) return
    anim.current?.revert()
    anim.current = animate(svg.createDrawable(paths), {
      draw: ['0 0', '0 1'],
      duration: 900,
      delay: stagger(70),
      ease: 'inOutQuad',
    })
  }

  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: (index % 7) * 0.06, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        data-chamber={c.id}
        onClick={() => {
          sound.chime()
          onSelect(c.id)
        }}
        onPointerEnter={inscribe}
        onFocus={inscribe}
        aria-expanded={selected}
        aria-controls="chamber-detail"
        className="group relative block aspect-[120/200] w-full text-center drop-shadow-[0_18px_22px_rgba(0,0,0,.55)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 focus-visible:outline-offset-4"
      >
        <ChamberArch uid={uid} selected={selected} />
        <span className="absolute inset-x-0 top-[9.6%] font-serif text-[11.5px] leading-none text-brass-light/80 italic [font-variant-numeric:lining-nums]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span
          ref={svgRef}
          className={`absolute top-[31%] left-1/2 block w-[42%] -translate-x-1/2 transition-[color,filter,transform] duration-500 group-hover:-translate-y-[3%] ${
            selected ? 'text-[#f1d9a0] drop-shadow-[0_0_10px_rgba(240,190,110,.55)]' : 'text-gold-warm/85 group-hover:text-[#ead09a]'
          }`}
        >
          <ChamberEmblem kind={c.emblem} className="h-auto w-full" />
        </span>
        <span className="absolute inset-x-[16%] top-[60%] font-serif text-[12.5px] leading-tight text-sand/90 italic sm:text-[13px]">
          {c.chamber}
        </span>
        <span
          className="absolute inset-x-[10%] top-[78%] bottom-[3%] grid place-items-center font-display text-[12.5px] leading-[1.15] tracking-[0.06em] text-ivory uppercase sm:text-[13px]"
          aria-label={c.title}
        >
          <span aria-hidden>{title}</span>
        </span>
      </button>
    </motion.li>
  )
}

export default function Challenges() {
  const [sel, setSel] = useState(null)
  const [notch, setNotch] = useState(null)
  const wrap = useRef(null)
  const panel = useRef(null)
  const c = challengeConfig.find((x) => x.id === sel)

  // Point the panel's brass notch at the chamber it describes.
  useLayoutEffect(() => {
    if (!sel) return
    const place = () => {
      const btn = wrap.current?.querySelector(`[data-chamber="${sel}"]`)
      if (!btn) return
      const a = btn.getBoundingClientRect()
      const b = panel.current.getBoundingClientRect()
      setNotch(a.left + a.width / 2 - b.left)
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [sel])

  // Bring the account into view if the chamber was chosen far above it.
  useEffect(() => {
    if (!sel) return
    const t = setTimeout(() => {
      const el = panel.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom > innerHeight || r.top < 0) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' })
      }
    }, 450)
    return () => clearTimeout(t)
  }, [sel])

  return (
    <section id="challenges" aria-labelledby="challenges-title" className="env-hall relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 circuit-bg opacity-[0.035]" aria-hidden />
      <div ref={wrap} className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="challenges-title"
          kicker={`${challengeConfig.length} challenge domains`}
          title="The Art of Digital Warfare"
          intro={`${numberWord(challengeConfig.length)} chambers, ${numberWord(challengeConfig.length).toLowerCase()} disciplines. Each holds trials that reward cunning, rigour and patience. Select a chamber to read its account.`}
        />

        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[480px]:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-7 lg:gap-x-3">
          {challengeConfig.map((x, i) => (
            <Chamber key={x.id} c={x} index={i} selected={sel === x.id} onSelect={(id) => setSel(sel === id ? null : id)} />
          ))}
        </ul>
        {/* the floor the chambers stand on */}
        <div className="mt-1 h-2 bg-linear-to-b from-[#3a2c20] to-[#1f160f] shadow-[0_14px_24px_-12px_rgba(0,0,0,.9)]" aria-hidden />

        <div id="chamber-detail" aria-live="polite" ref={panel}>
          <AnimatePresence mode="wait">
            {c && (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="relative pt-5">
                  {/* brass notch pointing up at the chosen chamber */}
                  {notch !== null && (
                    <span
                      className="absolute top-0 h-5 w-px -translate-x-1/2 bg-linear-to-b from-transparent to-brass-light transition-[left] duration-500"
                      style={{ left: notch }}
                      aria-hidden
                    >
                      <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border border-brass-light bg-[#2a1f16]" />
                    </span>
                  )}
                  <div className="stone-frame">
                    <div className="manuscript relative grid gap-6 p-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 sm:p-10">
                      <div className="alcove mx-auto w-28 sm:w-36">
                        <div className="alcove-recess grid aspect-[3/4] place-items-center pt-6">
                          <ChamberEmblem kind={c.emblem} className="h-16 w-16 text-gold-warm drop-shadow-[0_0_12px_rgba(240,190,110,.35)] sm:h-20 sm:w-20" />
                        </div>
                      </div>
                      <div>
                        <p className="font-serif text-xl text-gold-warm italic">{c.chamber}</p>
                        <h3 className="type-heading mt-1 text-[clamp(1.4rem,1.25rem+0.7vw,1.75rem)] tracking-[0.14em] uppercase">{c.title}</h3>
                        <p className="mt-3 font-serif text-lg text-sand italic">{c.summary}</p>
                        <p className="mt-3 max-w-3xl font-sans text-[15px] leading-[1.7] text-ivory/85">{c.detail}</p>
                      </div>
                      <button
                        onClick={() => setSel(null)}
                        aria-label="Close chamber"
                        className="stone-tile absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full text-sand hover:text-ivory"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
