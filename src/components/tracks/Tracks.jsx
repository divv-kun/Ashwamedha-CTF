/**
 * THREE PATHS. ONE ARENA. Each track is an arched doorway with its own
 * emblem and tint, subtle 3D tilt on hover, and a detail panel.
 */
import { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import Modal from '../shared/Modal'
import RoyalButton from '../shared/RoyalButton'
import { ArchFrame } from '../shared/Architecture'
import TrackEmblem from './TrackEmblem'
import { useRegister } from '../register/RegisterContext'
import { tracksConfig } from '../../config/tracksConfig'

const TINTS = {
  student: 'from-[#3a2716] via-[#2a1c12] to-[#1a120c]',
  professional: 'from-[#4a101b] via-[#2e1014] to-[#1a0c0d]',
  'law-enforcement': 'from-[#1f2430] via-[#1a1a20] to-[#120f10]',
}

function TrackDoor({ track, index, onExplore, onRegister }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 18 })
  const glowX = useTransform(mx, [-0.5, 0.5], ['20%', '80%'])

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
      aria-labelledby={`track-${track.id}`}
    >
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="group relative"
      >
        <div
          className={`relative overflow-hidden bg-linear-to-b ${TINTS[track.id] || TINTS.student} px-7 pt-24 pb-9 sm:px-9`}
          style={{ clipPath: 'polygon(0 18%, 12% 7%, 30% 1.5%, 50% 0, 70% 1.5%, 88% 7%, 100% 18%, 100% 100%, 0 100%)' }}
        >
          <motion.div
            className="pointer-events-none absolute -top-10 h-72 w-72 -translate-x-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
            style={{ left: glowX, background: 'radial-gradient(circle, rgba(228,199,131,.28), transparent 70%)' }}
          />
          <div className="absolute inset-0 jali-bg opacity-[0.05]" aria-hidden />
          <ArchFrame className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)] opacity-60" />

          <div style={{ transform: 'translateZ(40px)' }} className="relative text-center">
            <p className="font-display text-sm tracking-[0.4em] text-gold/80">TRACK {track.number}</p>
            <TrackEmblem
              kind={track.emblem}
              className="mx-auto mt-6 h-24 w-24 text-gold-warm drop-shadow-[0_0_18px_rgba(228,199,131,.35)] transition-transform duration-700 group-hover:scale-110 group-hover:rotate-[8deg]"
            />
            <h3 id={`track-${track.id}`} className="mt-7 font-display text-2xl font-semibold tracking-[0.12em] text-ivory uppercase">
              {track.name}
            </h3>
            <p className="mt-2 font-serif text-lg text-gold-warm/90 italic">{track.epithet}</p>
            <p className="mx-auto mt-5 max-w-xs font-sans text-[15px] leading-relaxed text-ivory/75">{track.audience}</p>

            <dl className="mx-auto mt-7 max-w-xs space-y-2 text-left">
              <div className="flex justify-between gap-4 border-t border-gold/15 pt-3">
                <dt className="font-sans text-[10px] tracking-[0.25em] text-sand uppercase">Team size</dt>
                <dd className="font-serif text-ivory">
                  <Pending value={track.teamSize} />
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-gold/15 pt-3">
                <dt className="font-sans text-[10px] tracking-[0.25em] text-sand uppercase">Eligibility</dt>
                <dd className="text-right font-serif text-ivory">
                  <Pending value={track.eligibility ? 'See details' : null} />
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col items-center gap-5">
              <RoyalButton size="sm" onClick={() => onRegister(track.id)}>
                Register
              </RoyalButton>
              <button
                onClick={() => onExplore(track)}
                className="inline-flex items-center gap-2 border-b border-gold/50 pb-1 font-display text-xs tracking-[0.3em] text-gold-warm uppercase transition-colors hover:border-gold-warm hover:text-ivory"
              >
                Explore track <ArrowUpRight size={14} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  )
}

export default function Tracks() {
  const [open, setOpen] = useState(null)
  const { openRegister } = useRegister()

  const rows = open
    ? [
        ['Who it is for', open.audience],
        ['Eligibility', open.eligibility],
        ['Participation criteria', open.participationCriteria],
        ['Team size', open.teamSize],
        ['Registration', open.registrationInfo],
      ]
    : []

  return (
    <section id="tracks" aria-labelledby="tracks-title" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="tracks-title"
          kicker="Participation tracks"
          title="Three Paths. One Arena."
          intro="Choose the path that is yours. Each track competes among its peers, under one royal banner."
        />
        <div className="grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
          {tracksConfig.map((t, i) => (
            <TrackDoor key={t.id} track={t} index={i} onExplore={setOpen} onRegister={openRegister} />
          ))}
        </div>
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} labelledBy="track-modal-title">
        {open && (
          <>
            <div className="flex items-center gap-5">
              <TrackEmblem kind={open.emblem} className="h-16 w-16 shrink-0 text-gold-warm" />
              <div>
                <p className="font-display text-xs tracking-[0.4em] text-gold">TRACK {open.number}</p>
                <h3 id="track-modal-title" className="mt-1 font-display text-2xl font-semibold tracking-wide">
                  {open.name}
                </h3>
                <p className="font-serif text-lg text-gold-warm/90 italic">{open.epithet}</p>
              </div>
            </div>
            <dl className="mt-8">
              {rows.map(([k, v]) => (
                <div key={k} className="border-b border-gold/10 py-4">
                  <dt className="font-sans text-[10px] tracking-[0.28em] text-sand uppercase">{k}</dt>
                  <dd className="mt-1.5 font-sans text-[15px] leading-relaxed text-ivory/90">
                    <Pending value={v} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <RoyalButton
                onClick={() => {
                  const id = open.id
                  setOpen(null)
                  setTimeout(() => openRegister(id), 250)
                }}
              >
                Register: {open.name}
              </RoyalButton>
            </div>
          </>
        )}
      </Modal>
    </section>
  )
}
