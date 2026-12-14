import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { uiSound } from '../../audio/uiSounds'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV']

/** The decree's marker: a lotus bud in rubric ink that opens with its section. */
function LotusBud({ open }) {
  const side = (dir) => ({
    transformOrigin: '12px 20px',
    transform: `rotate(${dir * (open ? 34 : 6)}deg)`,
    transition: 'transform .55s cubic-bezier(.22,1,.36,1)',
  })
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-[#7a2620]" aria-hidden fill="currentColor" stroke="currentColor" strokeWidth="0.9">
      <path d="M12 20 Q6.5 15.5 8.4 8.6 Q11.6 13 12 20Z" fillOpacity="0.4" style={side(-1)} />
      <path d="M12 20 Q17.5 15.5 15.6 8.6 Q12.4 13 12 20Z" fillOpacity="0.4" style={side(1)} />
      <path d="M12 20 Q8.6 12.5 12 4 Q15.4 12.5 12 20Z" fillOpacity={open ? 0.85 : 0.12} style={{ transition: 'fill-opacity .45s' }} />
      <path d="M12 20 V23" fill="none" />
    </svg>
  )
}

/**
 * One accordion row, in the material of the room it sits in:
 *   stone    carved groove with a brass diamond marker (default)
 *   vellum   ink on parchment: a ruled manuscript section that unfolds
 *   library  a palm-leaf manuscript bundle between wooden covers, its
 *            answer opening on a parchment leaf beneath
 */
export function AccordionItem({ title, children, index, defaultOpen = false, variant = 'stone' }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  const btn = { id: `${id}-btn`, 'aria-expanded': open, 'aria-controls': `${id}-panel`, onClick: () => {
      // Manuscripts rustle as they unfold; plain stone rows stay silent.
      if (variant !== 'stone') uiSound(open ? 'fold' : 'leaf')
      setOpen(!open)
    },
  }
  const region = { id: `${id}-panel`, role: 'region', 'aria-labelledby': `${id}-btn` }
  const ease = [0.22, 1, 0.36, 1]

  if (variant === 'vellum')
    return (
      <div className={`decree-entry border-b border-[rgba(116,38,28,.22)] ${open ? 'is-open' : ''}`}>
        <h3>
          <button {...btn} className="group flex w-full items-center gap-4 py-4 text-left sm:gap-5">
            {index !== undefined && (
              <span className="decree-numeral ink-rubric font-display" aria-hidden>
                {ROMAN[index] ?? index + 1}
              </span>
            )}
            <span className="relative flex-1">
              <span className="ink type-heading block text-[clamp(1.05rem,1rem+0.25vw,1.2rem)] transition-colors duration-300 group-hover:text-[#7a2620]">
                {title}
              </span>
              {/* a rubric rule inked under the open section */}
              <motion.span
                aria-hidden
                className="absolute -bottom-1.5 left-0 h-px w-full origin-left bg-[#7a2620]/45"
                initial={false}
                animate={{ scaleX: open ? 1 : 0, opacity: open ? 1 : 0 }}
                transition={{ duration: 0.6, ease }}
              />
            </span>
            <LotusBud open={open} />
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              {...region}
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.5, ease }}
              className="overflow-hidden"
            >
              {/* the section unrolls from its crease, the ink settling as it does */}
              <motion.div
                initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0, y: -6 }}
                animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1, y: 0 }}
                exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0, y: -4 }}
                transition={{ duration: 0.55, ease }}
                className={`ink-soft pt-1 pb-6 ${index !== undefined ? 'pl-12 sm:pl-[3.75rem]' : ''} font-serif text-[1.15rem] leading-relaxed`}
              >
                {children}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )

  if (variant === 'library')
    return (
      <div className="mb-3">
        <h3>
          <button
            {...btn}
            className={`group relative flex w-full items-stretch text-left transition-[filter] duration-500 hover:brightness-115 ${
              open ? 'brightness-110' : ''
            }`}
          >
            {/* wooden cover with a brass boss */}
            <span className="wood relative grid w-11 shrink-0 place-items-center rounded-l-[10px] shadow-[inset_-2px_0_0_rgba(0,0,0,.45),inset_1px_1px_0_rgba(255,220,170,.12)]" aria-hidden>
              <span className="rivet h-2.5 w-2.5" />
            </span>
            {/* the palm-leaf stack, its edges showing */}
            <span
              className="relative flex flex-1 items-center gap-3 py-3.5 pr-3 pl-4"
              style={{
                background:
                  'repeating-linear-gradient(180deg, rgba(0,0,0,.0) 0 3px, rgba(0,0,0,.18) 3px 4px), linear-gradient(180deg, #6b4f30, #57401f 50%, #4a361c)',
                boxShadow: 'inset 0 1px 0 rgba(255,230,180,.18), inset 0 -1px 0 rgba(0,0,0,.4)',
              }}
            >
              {/* the label slip tied to the bundle */}
              <span className="relative flex-1 bg-[#d8c69e] px-3.5 py-1.5 shadow-[0_2px_4px_rgba(0,0,0,.45),inset_0_0_10px_rgba(120,80,40,.25)]">
                <span className="ink type-heading block text-[clamp(0.98rem,0.95rem+0.2vw,1.08rem)] leading-snug tracking-[0.04em] group-hover:text-[#7a2620]">
                  {title}
                </span>
              </span>
              {/* cord and tassel */}
              <motion.span
                className="relative grid w-6 shrink-0 place-items-center text-[#c2a065]"
                animate={{ rotate: open ? 90 : 0 }}
                transition={{ duration: 0.45, ease }}
                aria-hidden
              >
                <svg viewBox="0 0 16 24" className="h-6 w-4" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <circle cx="8" cy="5" r="3" />
                  <path d="M8 8 V13 M5 13 H11 L10 22 H6 Z" fill="currentColor" fillOpacity="0.35" />
                </svg>
              </motion.span>
            </span>
            {/* the far cover */}
            <span className="wood w-3 shrink-0 rounded-r-[10px] shadow-[inset_1px_0_0_rgba(0,0,0,.45)]" aria-hidden />
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              {...region}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease }}
              className="overflow-hidden"
            >
              <div className="vellum mx-3 px-6 pt-6 pb-6 sm:px-8" style={{ boxShadow: 'inset 0 10px 14px -8px rgba(60,36,18,.55)' }}>
                <div className="ink-soft relative z-[1] font-serif text-[1.1rem] leading-relaxed">{children}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )

  return (
    <div className="groove-b">
      <h3>
        <button {...btn} className="group flex w-full items-center gap-5 py-5 text-left">
          {index !== undefined && (
            <span className="w-8 shrink-0 font-serif text-base text-gold/70 italic [font-variant-numeric:lining-nums]">{String(index + 1).padStart(2, '0')}</span>
          )}
          <span className="type-heading flex-1 text-[clamp(1.05rem,1rem+0.25vw,1.15rem)] text-ivory transition-colors group-hover:text-gold-warm">
            {title}
          </span>
          <span className="relative grid h-7 w-7 shrink-0 place-items-center" aria-hidden>
            <span className={`absolute h-3.5 w-3.5 rotate-45 border transition-colors ${open ? 'border-brass-light bg-brass-light' : 'border-brass/80'}`} />
            <motion.span animate={{ rotate: open ? 45 : 0 }} className={`relative text-sm leading-none ${open ? 'text-charcoal' : 'text-gold'}`}>
              +
            </motion.span>
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            {...region}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
            className="overflow-hidden"
          >
            <div className={`pb-6 ${index !== undefined ? 'pl-13' : ''} font-sans text-[15px] leading-relaxed text-ivory/80`}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
