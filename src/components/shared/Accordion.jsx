import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/** One accordion row with an ornamental diamond marker. */
export function AccordionItem({ title, children, index, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className="groove-b">
      <h3>
        <button
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((o) => !o)}
          className="group flex w-full items-center gap-5 py-5 text-left"
        >
          {index !== undefined && (
            <span className="w-8 shrink-0 font-display text-sm text-gold/60">{String(index + 1).padStart(2, '0')}</span>
          )}
          <span className="flex-1 font-display text-[17px] tracking-wide text-ivory transition-colors group-hover:text-gold-warm sm:text-lg">
            {title}
          </span>
          <span className="relative grid h-7 w-7 shrink-0 place-items-center" aria-hidden>
            <span className={`absolute h-3.5 w-3.5 rotate-45 border transition-colors ${open ? 'border-brass-light bg-brass-light' : 'border-brass/80'}`} />
            <motion.span
              animate={{ rotate: open ? 45 : 0 }}
              className={`relative text-sm leading-none ${open ? 'text-charcoal' : 'text-gold'}`}
            >
              +
            </motion.span>
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className={`pb-6 ${index !== undefined ? 'pl-13' : ''} font-sans text-[15px] leading-relaxed text-ivory/80`}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
