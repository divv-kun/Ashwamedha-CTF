import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import ChamberEmblem from './ChamberEmblems'
import StoneCrown from '../shared/StoneCrown'
import { challengeConfig } from '../../config/challengeConfig'
import { uiSound } from '../../audio/uiSounds'
import './gallery.css'

// Related disciplines share a threshold. Each keeps its own account and seal.
const gateways = [
  ['pwn', 'boot2root'], ['reversing', 'malware'], ['crypto'], ['web', 'api'], ['osint'],
  ['mobile'], ['iot', 'hardware'], ['forensics'], ['web3'], ['ics'],
].map(ids => ids.map(id => challengeConfig.find(domain => domain.id === id)))

function Chamber({ domains, index, selected, onSelect }) {
  const main = domains[0]
  const title = domains.map(domain => domain.title).join(' · ')
  return (
    <li>
      <button
        data-chamber={main.id}
        aria-label={title}
        aria-expanded={selected}
        aria-controls="chamber-detail"
        className="royal-gate"
        onClick={() => {
          if (!selected) uiSound('brass')
          onSelect(main.id)
        }}
      >
        <StoneCrown className="block w-full" lobes={[7, 9, 11, 9, 7][index % 5]} />
        <span className="gate-recess">
          <span aria-hidden className="gate-doors" />
          <span className="gate-number font-serif">{String(index + 1).padStart(2, '0')}</span>
          <ChamberEmblem kind={main.emblem} className="gate-seal" />
          <span className="gate-name font-serif italic">{main.chamber}</span>
        </span>
        <span className="gate-plaque font-display">
          {domains.map(domain => <span key={domain.id}>{domain.title}</span>)}
        </span>
      </button>
    </li>
  )
}

function Account({ domains, onClose }) {
  const ref = useRef(null)
  const first = domains[0]?.id
  useEffect(() => {
    if (!first) return
    const el = ref.current
    el.focus({ preventScroll: true })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'start', behavior: reduce ? 'instant' : 'smooth' })
  }, [first])
  return (
    <div id="chamber-detail" aria-live="polite" className="scroll-mt-24 scroll-mb-24 focus:outline-none sm:scroll-mb-6"
      tabIndex={-1} ref={ref} onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}>
      {first && (
        <motion.div key={first} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }} className="stone-frame mt-5">
          <div className="vellum relative grid gap-7 px-7 pt-12 pb-9 sm:px-12 sm:py-12 md:grid-flow-col md:auto-cols-fr">
            {domains.map(domain => (
              <article key={domain.id} className="relative z-[1] min-w-0">
                <ChamberEmblem kind={domain.emblem} className="float-left mr-4 mb-2 size-14 text-[#7a2620]" />
                <p className="font-serif text-lg text-[#752b22] italic">{domain.chamber}</p>
                <h3 className="font-display text-xl tracking-wide [overflow-wrap:anywhere]">{domain.title}</h3>
                <p className="clear-both pt-4 font-serif text-xl italic">{domain.summary}</p>
                <p className="mt-3 max-w-3xl font-sans text-[15px] leading-relaxed">{domain.detail}</p>
              </article>
            ))}
            <button onClick={onClose} aria-label="Close chamber"
              className="absolute top-1 right-1 z-[2] grid size-11 place-items-center text-[#6b1b20]">
              <X size={20} />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default function Challenges() {
  const [sel, setSel] = useState(null)
  const wrap = useRef(null)
  const selected = gateways.find(domains => domains[0].id === sel)
  function close() {
    if (!sel) return
    setSel(null)
    wrap.current.querySelector(`[data-chamber="${sel}"]`)?.focus()
  }

  return (
    <section id="challenges" aria-labelledby="challenges-title" className="env-hall relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 circuit-bg opacity-[0.035]" aria-hidden />
      <div ref={wrap} className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="challenges-title"
          kicker={`${challengeConfig.length} challenge domains`}
          title="The Art of Digital Warfare"
          intro="Ten chambers, fourteen disciplines. Each holds trials that reward cunning, rigour and patience. Select a chamber to read its account."
        />

        <ul className="royal-gallery">
          {gateways.map((domains, i) => (
            <Chamber key={domains[0].id} domains={domains} index={i} selected={selected === domains}
              onSelect={(id) => setSel(sel === id ? null : id)} />
          ))}
        </ul>
        <Account domains={selected || []} onClose={close} />
      </div>
    </section>
  )
}
