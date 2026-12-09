/**
 * THE TRIALS OF THE REALM: the competition journey timeline and the
 * two rounds. The golden line fills as you scroll through the section.
 */
import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import Pending from '../shared/Pending'
import { FramedPanel } from '../shared/Ornament'
import { competitionConfig } from '../../config/competitionConfig'

export default function Trials() {
  const line = useRef(null)
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 85%', 'end 55%'] })
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const [round, setRound] = useState(competitionConfig.rounds[0].id)
  const r = competitionConfig.rounds.find((x) => x.id === round)
  const steps = competitionConfig.journey

  return (
    <section id="trials" aria-labelledby="trials-title" className="sandstone relative overflow-hidden py-28 sm:py-36">
      <div className="absolute inset-0 circuit-bg opacity-[0.06]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="trials-title"
          kicker="Competition format"
          title="The Trials of the Realm"
          intro="From the first trial to the coronation, here is the whole journey at a glance."
        />

        {/* journey */}
        <div ref={line} className="relative">
          {/* desktop horizontal track */}
          <div className="absolute top-[22px] right-[10%] left-[10%] hidden h-px bg-gold/20 md:block" aria-hidden>
            <motion.div style={{ width: fill }} className="h-full bg-linear-to-r from-gold to-gold-warm shadow-[0_0_12px_rgba(228,199,131,.7)]" />
          </div>
          {/* mobile vertical track */}
          <div className="absolute top-2 bottom-2 left-[21px] w-px bg-gold/20 md:hidden" aria-hidden>
            <motion.div style={{ height: fill }} className="w-full bg-linear-to-b from-gold to-gold-warm" />
          </div>
          <ol className="relative grid gap-8 md:grid-cols-5 md:gap-4">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.id} delay={i * 0.08} className="flex gap-5 md:flex-col md:items-center md:text-center">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center">
                  <span className="absolute inset-0 rotate-45 border border-gold bg-charcoal" />
                  <span className="relative font-display text-sm text-gold-warm">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <span>
                  <span className="block font-display text-lg tracking-wider text-ivory md:mt-5">{s.label}</span>
                  <span className="mt-1 block font-sans text-sm text-sand/80">{s.note}</span>
                </span>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* rounds */}
        <div className="mt-24">
          <div role="tablist" aria-label="Competition rounds" className="mx-auto flex max-w-md border border-gold/30">
            {competitionConfig.rounds.map((x) => (
              <button
                key={x.id}
                role="tab"
                id={`tab-${x.id}`}
                aria-selected={round === x.id}
                aria-controls={`panel-${x.id}`}
                onClick={() => setRound(x.id)}
                className={`relative flex-1 px-4 py-3.5 font-display text-xs tracking-[0.25em] uppercase transition-colors ${
                  round === x.id ? 'text-charcoal' : 'text-sand hover:text-ivory'
                }`}
              >
                {round === x.id && (
                  <motion.span layoutId="round-pill" className="absolute inset-0 bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />
                )}
                <span className="relative">{x.name}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={r.id}
              id={`panel-${r.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${r.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="mt-10"
            >
              <FramedPanel className="manuscript mx-auto max-w-4xl border border-gold/25 px-6 py-10 sm:px-12">
                <p className="text-center font-serif text-2xl text-gold-warm italic">{r.title}</p>
                <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
                  {r.details.map((d) => (
                    <div key={d.label} className="flex items-baseline justify-between gap-6 border-b border-gold/10 py-4">
                      <dt className="font-sans text-[11px] tracking-[0.25em] text-sand uppercase">{d.label}</dt>
                      <dd className="text-right font-serif text-lg text-ivory">
                        <Pending value={d.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </FramedPanel>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
