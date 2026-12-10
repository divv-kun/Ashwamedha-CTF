/**
 * The palace courtyard: the first view after the gates open.
 * Layers (back → front): low sun and rays, the far palace (hazed by
 * distance), the seal disc set into the facade, the courtyard arcade on
 * the horizon, the carved floor, then banners and the foreground pillars
 * that frame the view. Each layer moves at its own rate with scroll.
 */
import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { animate, stagger } from 'animejs'
import { CalendarDays, Hourglass, MapPin, Radio } from '../shared/CraftIcons'
import { eventConfig } from '../../config/eventConfig'
import { formatDate, scrollToSection } from '../../utils/links'
import { useRegister } from '../register/RegisterContext'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import { Colonnade, PalaceSkyline } from '../shared/Architecture'
import { CarvedFloor, ForegroundPillar, SealDisc } from './CourtyardScenery'

const statusLabel = { upcoming: 'Opening soon', open: 'Open now', closed: 'Closed' }

function Banner({ className }) {
  return (
    <div
      className={`pointer-events-none absolute top-0 origin-top ${className}`}
      style={{ animation: 'banner-sway 7s ease-in-out infinite' }}
      aria-hidden
    >
      <svg viewBox="0 0 60 260" className="h-full w-full">
        <path d="M0 0 H60 V230 L30 260 L0 230 Z" fill="#5b1322" />
        <path d="M5 0 V226 L30 252 L55 226 V0" fill="none" stroke="#c9a45c" strokeWidth="2" />
        <circle cx="30" cy="80" r="15" fill="none" stroke="#e4c783" strokeWidth="1.5" />
        <circle cx="30" cy="80" r="5" fill="#e4c783" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M30 60 V65" stroke="#e4c783" strokeWidth="1.5" transform={`rotate(${i * 45} 30 80)`} />
        ))}
        <path d="M14 140 L30 152 L46 140 M14 156 L30 168 L46 156" fill="none" stroke="#c9a45c" strokeWidth="1.5" />
      </svg>
    </div>
  )
}

export default function Hero({ ready }) {
  const ref = useRef(null)
  const title = useRef(null)
  const { openRegister } = useRegister()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const ySky = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const yPalace = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const yDisc = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const yCols = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const yFront = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  // Title inscription (anime.js owns the letters)
  useEffect(() => {
    if (!ready || !title.current) return
    const letters = title.current.querySelectorAll('[data-l]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      letters.forEach((l) => (l.style.opacity = '1'))
      return
    }
    const a = animate(letters, {
      opacity: [0, 1],
      translateY: ['0.35em', '0em'],
      filter: ['blur(12px)', 'blur(0px)'],
      delay: stagger(70, { from: 'center', start: 200 }),
      duration: 1400,
      ease: 'outExpo',
    })
    return () => a.revert()
  }, [ready])

  const d = eventConfig.dates
  const facts = [
    { icon: CalendarDays, label: 'Event date', value: formatDate(d.finalRound || d.qualifierRound) },
    { icon: Hourglass, label: 'Registration deadline', value: formatDate(d.registrationDeadline) },
    { icon: MapPin, label: 'Location', value: eventConfig.venue },
    { icon: Radio, label: 'Registration', value: statusLabel[eventConfig.registrationStatus] },
  ]

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24 pb-28"
    >
      {/* 1. sky: low sun behind the palace */}
      <motion.div style={{ y: ySky }} className="absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 46% at 50% 40%, #f3d39a 0%, #c98a48 20%, #7a3420 42%, #33130d 64%, #110a07 100%)',
          }}
        />
        <div
          className="absolute -inset-x-1/4 -top-1/4 h-[120%] opacity-40 mix-blend-screen"
          style={{
            background:
              'repeating-conic-gradient(from 180deg at 50% 38%, rgba(255,226,170,.2) 0deg 3deg, transparent 3deg 14deg)',
            maskImage: 'radial-gradient(60% 60% at 50% 40%, black, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(60% 60% at 50% 40%, black, transparent 75%)',
            animation: 'drift-rays 12s ease-in-out infinite',
          }}
        />
      </motion.div>

      {/* 2. far palace: softened and lightened by distance */}
      <motion.div style={{ y: yPalace }} className="absolute inset-x-0 bottom-[38%] h-[40%]" aria-hidden>
        <PalaceSkyline className="h-full w-full opacity-80 blur-[1.2px]" fill="#4a2318" />
      </motion.div>
      {/* haze between the palace and the courtyard wall */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[30%] h-[34%] mix-blend-screen"
        style={{ background: 'linear-gradient(0deg, rgba(232,168,104,.26) 0%, rgba(214,140,84,.10) 45%, transparent 100%)' }}
        aria-hidden
      />

      {/* 3. the Royal Seal, engraved into a gilded glass disc on the facade */}
      <motion.div
        style={{ y: yDisc }}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={ready ? { opacity: 0.62, scale: 1 } : {}}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute top-[45%] left-1/2 -mt-[min(43vw,350px)] -ml-[min(43vw,350px)] w-[min(86vw,700px)]"
        aria-hidden
      >
        <SealDisc />
      </motion.div>

      {/* 4. courtyard wall: an arcade standing on the horizon */}
      <motion.div style={{ y: yCols }} className="absolute inset-x-0 bottom-[29%] h-[24%]" aria-hidden>
        <Colonnade count={11} height={200} className="h-full w-full" fill="#22130c" stroke="rgba(214,160,96,.32)" />
      </motion.div>
      {/* ground mist where the floor meets the wall */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[22%] h-[14%] mix-blend-screen"
        style={{ background: 'radial-gradient(60% 50% at 50% 50%, rgba(240,186,124,.16), transparent 75%)' }}
        aria-hidden
      />

      {/* 5. carved stone floor, from the horizon to the viewer */}
      <CarvedFloor className="absolute inset-x-0 bottom-0 h-[29.5%]" />

      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-charcoal to-transparent" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_35%,transparent_42%,rgba(14,11,9,.82))]" aria-hidden />

      {/* 6. foreground: banners hang from the lintel, behind the pillars that frame the view */}
      <Banner className="left-[clamp(64px,15vw,250px)] hidden h-[38vh] w-[clamp(36px,3.6vw,60px)] sm:block" />
      <Banner className="right-[clamp(64px,15vw,250px)] hidden h-[38vh] w-[clamp(36px,3.6vw,60px)] sm:block" />
      <motion.div style={{ y: yFront }} className="absolute -top-[2%] -bottom-[10%] left-0 z-[5] w-[clamp(52px,19vw,300px)]">
        <ForegroundPillar className="h-full w-full" />
      </motion.div>
      <motion.div style={{ y: yFront }} className="absolute -top-[2%] -bottom-[10%] right-0 z-[5] w-[clamp(52px,19vw,300px)]">
        <ForegroundPillar className="h-full w-full" flip />
      </motion.div>
      {/* foreground shadow falling across the edges of the frame */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{ background: 'linear-gradient(90deg, rgba(6,4,3,.55), transparent 22%, transparent 78%, rgba(6,4,3,.55))' }}
        aria-hidden
      />

      {/* content */}
      <motion.div style={{ opacity: fade }} className="relative z-10 mx-auto max-w-6xl px-5 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 1 }}
          className="font-sans text-[11px] font-semibold tracking-[0.5em] text-ivory/80 uppercase sm:text-xs"
        >
          {eventConfig.hostInstitution} presents
        </motion.p>

        <h1
          id="hero-title"
          ref={title}
          aria-label={eventConfig.eventName}
          className="mt-6 font-display text-[clamp(2.2rem,8.4vw,7.2rem)] leading-none font-bold tracking-[0.08em] whitespace-nowrap"
          style={{ filter: 'drop-shadow(0 1px 0 rgba(0,0,0,.7)) drop-shadow(0 10px 34px rgba(0,0,0,.6))' }}
        >
          {[...eventConfig.eventName].map((ch, i) => (
            <span key={i} data-l aria-hidden className="inline-block text-metal opacity-0">
              {ch}
            </span>
          ))}
        </h1>

        <motion.p
          lang="sa"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 1.2, duration: 1.2 }}
          className="mt-3 font-deva text-[clamp(1.1rem,2.4vw,1.6rem)] tracking-widest text-gold-warm/90"
        >
          {eventConfig.eventNameDevanagari}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.4, duration: 1 }}
        >
          <p className="mt-6 font-display text-[clamp(0.85rem,2vw,1.35rem)] tracking-[0.32em] text-ivory uppercase">
            {eventConfig.eventSubtitle}
          </p>
          <p className="mt-3 font-serif text-lg text-ivory/75 italic sm:text-xl">
            Hosted by {eventConfig.hostInstitution}
            {eventConfig.hostCampus ? `, ${eventConfig.hostCampus}` : ''}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <RoyalButton size="lg" magnetic onClick={() => openRegister()}>
              Register for the quest
            </RoyalButton>
            <RoyalButton variant="ghost" size="lg" onClick={() => scrollToSection('about')}>
              Explore the kingdom
            </RoyalButton>
          </div>

          <dl className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-px overflow-hidden bg-black/50 shadow-[0_0_0_1px_rgba(176,141,79,.4),0_0_0_7px_rgba(44,33,24,.85),0_0_0_8px_rgba(176,141,79,.25)] md:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="recess px-4 py-4 text-left">
                <dt className="flex items-center gap-2 font-sans text-[10px] tracking-[0.25em] text-gold uppercase">
                  <Icon size={13} aria-hidden /> {label}
                </dt>
                <dd className="mt-1.5 font-serif text-lg text-ivory">
                  <Pending value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </motion.div>

      {/* ornamental scroll indicator */}
      <button
        onClick={() => scrollToSection('about')}
        aria-label="Scroll to About"
        className="absolute bottom-24 left-1/2 z-10 -translate-x-1/2 text-gold-warm sm:bottom-8"
        style={{ animation: 'bob 2.6s ease-in-out infinite' }}
      >
        <svg width="28" height="54" viewBox="0 0 28 54" fill="none" stroke="currentColor" aria-hidden>
          <path d="M14 2 V40" strokeWidth="1" />
          <path d="M14 8 L18 14 L14 20 L10 14 Z" strokeWidth="1" />
          <path d="M4 34 L14 50 L24 34" strokeWidth="1.4" />
          <path d="M8 32 L14 42 L20 32" strokeWidth="0.8" opacity="0.6" />
        </svg>
      </button>
    </section>
  )
}
