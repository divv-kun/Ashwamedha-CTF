/**
 * Floating royal navigation: transparent over the hero, deepening as you
 * scroll; active-section indicator; sound toggle; REGISTER NOW; and the
 * Royal Map (the mobile menu and an optional explorer on desktop).
 */
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { Map as MapIcon, Volume2, VolumeX, X } from '../shared/CraftIcons'
import { NAV } from '../../config/navigation'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useSound } from '../../audio/SoundContext'
import { scrollToSection } from '../../utils/links'
import { useRegister } from '../register/RegisterContext'
import RoyalSeal from '../shared/RoyalSeal'
import RoyalButton from '../shared/RoyalButton'
import RoyalMap from './RoyalMap'
import { eventConfig } from '../../config/eventConfig'

export default function Navigation() {
  const ids = useMemo(() => NAV.map((n) => n.id), [])
  const active = useActiveSection(ids)
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(0)
  const [mapOpen, setMapOpen] = useState(false)
  const { muted, toggle } = useSound()
  const { openRegister } = useRegister()

  useMotionValueEvent(scrollY, 'change', (v) => setSolid(Math.min(1, v / 400)))

  useEffect(() => {
    if (!mapOpen) return
    const onKey = (e) => e.key === 'Escape' && setMapOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mapOpen])

  const go = (id) => {
    setMapOpen(false)
    // Wait for the map to close before scrolling.
    setTimeout(() => scrollToSection(id), mapOpen ? 350 : 0)
  }

  return (
    <>
      <a
        href="#main"
        className="fixed top-2 left-2 z-120 -translate-y-20 bg-gold px-4 py-2 font-sans text-sm text-charcoal focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className="fixed inset-x-0 top-0 z-80 transition-[padding] duration-500"
        style={{ paddingTop: solid > 0.5 ? 0 : 8 }}
      >
        <div
          className="pointer-events-none absolute inset-0 border-b transition-colors duration-500"
          style={{
            background: `linear-gradient(180deg, rgba(14,11,9,${0.35 + solid * 0.55}), rgba(23,20,17,${solid * 0.85}))`,
            backdropFilter: solid > 0.1 ? 'blur(10px)' : 'none',
            borderColor: `rgba(201,164,92,${solid * 0.25})`,
          }}
        />
        <nav aria-label="Primary" className="relative mx-auto flex h-18 max-w-[1400px] items-center gap-4 px-4 sm:px-8">
          <button
            onClick={() => go('home')}
            className="flex items-center gap-3"
            aria-label={`${eventConfig.eventName}: back to top`}
          >
            <RoyalSeal size={38} />
            <span className="hidden font-display text-[15px] font-semibold tracking-[0.3em] text-gold-warm sm:inline">
              {eventConfig.eventName}
            </span>
          </button>

          <ul className="ml-auto hidden items-center gap-1 xl:flex">
            {NAV.filter((n) => n.inNav).map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    go(n.id)
                  }}
                  aria-current={active === n.id ? 'location' : undefined}
                  className={`relative px-3 py-2 font-sans text-[12px] font-medium tracking-[0.18em] uppercase transition-colors ${
                    active === n.id ? 'text-gold-warm' : 'text-ivory/70 hover:text-ivory'
                  }`}
                >
                  {n.label}
                  {active === n.id && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-0.5 h-px bg-gold"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    >
                      <span className="absolute -top-[3px] left-1/2 h-[7px] w-[7px] -translate-x-1/2 rotate-45 border border-gold bg-charcoal" />
                    </motion.span>
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-2 xl:ml-4">
            <button
              onClick={toggle}
              aria-label={muted ? 'Unmute ambient sound' : 'Mute ambient sound'}
              aria-pressed={!muted}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/30 text-gold-warm transition-colors hover:border-gold"
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              onClick={() => setMapOpen(true)}
              aria-label="Open the Royal Map"
              aria-expanded={mapOpen}
              className="flex h-10 items-center gap-2 rounded-full border border-gold/30 px-3 text-gold-warm transition-colors hover:border-gold sm:px-4"
            >
              <MapIcon size={16} />
              <span className="hidden font-sans text-[11px] tracking-[0.2em] uppercase sm:inline">Map</span>
            </button>
            <RoyalButton size="sm" onClick={() => openRegister()} className="hidden! sm:inline-flex!">
              Register now
            </RoyalButton>
          </div>
        </nav>
      </header>

      {/* Mobile: always-reachable registration */}
      <div className="fixed inset-x-0 bottom-0 z-70 p-3 sm:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
        <RoyalButton onClick={() => openRegister()} className="w-full">
          Register now
        </RoyalButton>
      </div>

      <AnimatePresence>
        {mapOpen && (
          <motion.div
            className="fixed inset-0 z-110 overflow-y-auto bg-[#0e0b09]/97"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            role="dialog"
            aria-modal="true"
            aria-label="Royal Map: site navigation"
          >
            <button
              onClick={() => setMapOpen(false)}
              aria-label="Close the map"
              autoFocus
              className="fixed top-5 right-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-gold/40 text-gold-warm hover:border-gold"
            >
              <X size={18} />
            </button>
            <RoyalMap active={active} onGo={go} onRegister={() => { setMapOpen(false); openRegister() }} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
