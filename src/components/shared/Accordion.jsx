import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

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
  const btn = { id: `${id}-btn`, 'aria-expanded': open, 'aria-controls': `${id}-panel`, onClick: () => setOpen((o) => !o) }
  const region = { id: `${id}-panel`, role: 'region', 'aria-labelledby': `${id}-btn` }
  const ease = [0.22, 1, 0.36, 1]

  if (variant === 'vellum')
    return (
      <div className="border-b border-[rgba(116,38,28,.22)]">
        <h3>
          <button {...btn} className="group flex w-full items-center gap-4 py-4 text-left sm:gap-5">
            {index !== undefined && (
              <span className="ink-rubric w-8 shrink-0 font-serif text-lg italic [font-variant-numeric:lining-nums]">
                {String(index + 1).padStart(2, '0')}
              </span>
            )}
            <span className="ink type-heading flex-1 text-[clamp(1.05rem,1rem+0.25vw,1.18rem)] transition-colors group-hover:text-[#7a2620]">
              {title}
            </span>
            <motion.svg
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-[#7a2620]"
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.5, ease }}
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <path d="M12 3 L16 12 L12 21 L8 12 Z" fill={open ? 'currentColor' : 'none'} />
              <path d="M4 12 H8 M16 12 H20" />
            </motion.svg>
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              {...region}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease }}
              className="overflow-hidden"
              style={{ perspective: 900 }}
            >
              {/* the section unfolds downward from its crease */}
              <motion.div
                initial={{ rotateX: -65, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                exit={{ rotateX: -40, opacity: 0 }}
                transition={{ duration: 0.6, ease }}
                style={{ transformOrigin: 'top center' }}
                className={`ink-soft pb-5 ${index !== undefined ? 'pl-12 sm:pl-13' : ''} font-serif text-[1.12rem] leading-relaxed`}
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
