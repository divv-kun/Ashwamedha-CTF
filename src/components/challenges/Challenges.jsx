/**
 * THE ART OF DIGITAL WARFARE: challenge categories as chambers of the
 * palace. Hovering re-inscribes the emblem (anime.js) and briefly
 * "decrypts" the chamber name; selecting opens the chamber's account.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { animate, stagger, svg } from 'animejs'
import { X } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import ChamberEmblem from './ChamberEmblems'
import { challengeConfig } from '../../config/challengeConfig'
import { sound } from '../../audio/soundEngine'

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

function Chamber({ c, index, selected, onSelect }) {
  const svgRef = useRef(null)
  const anim = useRef(null)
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
      transition={{ duration: 0.7, delay: (index % 5) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        onClick={() => {
          sound.chime()
          onSelect(c.id)
        }}
        onPointerEnter={inscribe}
        onFocus={inscribe}
        aria-expanded={selected}
        aria-controls="chamber-detail"
        className="stone-tile group relative flex h-full w-full flex-col items-center overflow-hidden px-4 pt-10 pb-7 text-center"
        style={{ clipPath: 'polygon(0 10%, 20% 3%, 50% 0, 80% 3%, 100% 10%, 100% 100%, 0 100%)' }}
      >
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: 'radial-gradient(60% 100% at 50% 0%, rgba(214,180,120,.12), transparent)' }}
          aria-hidden
        />
        {/* selected: a maroon recess with a brass inlay line */}
        <span
          className={`pointer-events-none absolute inset-[7px] border border-brass-light/70 bg-maroon/35 transition-opacity duration-500 ${
            selected ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ clipPath: 'polygon(0 9%, 20% 2.5%, 50% 0, 80% 2.5%, 100% 9%, 100% 100%, 0 100%)' }}
          aria-hidden
        />
        <span className="absolute top-4 right-4 font-display text-[10px] tracking-[0.2em] text-brass-light/60">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span ref={svgRef} className="relative block">
          <ChamberEmblem kind={c.emblem} className="h-14 w-14 text-gold-warm sm:h-16 sm:w-16" />
        </span>
        <span className="relative mt-5 block font-serif text-[15px] text-sand/80 italic">{c.chamber}</span>
        <span className="relative mt-1 block min-h-[2.6em] font-display text-[15px] leading-tight font-semibold tracking-[0.08em] text-ivory uppercase sm:text-base" aria-label={c.title}>
          <span aria-hidden>{title}</span>
        </span>
        <span className="relative mt-3 hidden font-sans text-[13px] leading-relaxed text-ivory/60 sm:block">{c.summary}</span>
      </button>
    </motion.li>
  )
}

export default function Challenges() {
  const [sel, setSel] = useState(null)
  const c = challengeConfig.find((x) => x.id === sel)

  return (
    <section id="challenges" aria-labelledby="challenges-title" className="env-hall relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 circuit-bg opacity-[0.035]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="challenges-title"
          kicker="Challenge categories"
          title="The Art of Digital Warfare"
          intro="Ten chambers, ten disciplines. Each holds trials that reward cunning, rigour and patience."
        />

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {challengeConfig.map((x, i) => (
            <Chamber key={x.id} c={x} index={i} selected={sel === x.id} onSelect={(id) => setSel(sel === id ? null : id)} />
          ))}
        </ul>

        <div id="chamber-detail" aria-live="polite">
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
                <div className="stone-frame mt-6">
                <div className="manuscript relative grid gap-6 p-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 sm:p-10">
                  <ChamberEmblem kind={c.emblem} className="h-20 w-20 text-gold-warm sm:h-28 sm:w-28" />
                  <div>
                    <p className="font-serif text-xl text-gold-warm italic">{c.chamber}</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold tracking-wider uppercase">{c.title}</h3>
                    <p className="mt-4 max-w-3xl font-sans text-[15px] leading-relaxed text-ivory/85">{c.detail}</p>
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="mt-8 text-center font-sans text-xs tracking-wider text-sand/50">
          Categories are indicative. The final set will be announced by the organizers.
        </p>
      </div>
    </section>
  )
}
