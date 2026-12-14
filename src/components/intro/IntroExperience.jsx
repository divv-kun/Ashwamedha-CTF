/**
 * The cinematic opening, as an overlay on top of the (already mounted) site.
 *
 *  gate     → a dark threshold: Begin (with sound) / Begin in silence / Skip
 *  playing  → 3D journey (or the 2D lite version), with captions,
 *             Skip and Mute controls, and a progress hairline
 *  leaving  → golden flash dissolves into the palace (the hero)
 *
 * The intro is an enhancement, never a barrier: Skip is always visible,
 * Escape skips, and any failure falls back to the lite version or straight
 * into the site.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Volume2, VolumeX, SkipForward } from '../shared/CraftIcons'
import { useSound } from '../../audio/SoundContext'
import { sound } from '../../audio/soundEngine'
import { getDeviceProfile } from '../../hooks/useDeviceTier'
import ErrorBoundary from '../shared/ErrorBoundary'
import FrameSequenceCanvas from '../shared/FrameSequenceCanvas'
import RoyalSeal from '../shared/RoyalSeal'
import IntroCaption from './IntroCaption'
import IntroLite from './IntroLite'
import { eventConfig } from '../../config/eventConfig'
import * as introTimeline from '../../config/introTimeline'

function HUD({ progress, timeline, onFinish }) {
  const [caption, setCaption] = useState(-1)
  const [showCue, setShowCue] = useState(true)
  const bar = useRef(null)
  const flash = useRef(null)
  const finished = useRef(false)

  // Chandransh : Scroll progress (0..1) ke hisaab se captions, progress bar aur golden flash chalate hain.
  useMotionValueEvent(progress, 'change', (p) => {
    const t = p * timeline.INTRO_DURATION
    const idx = timeline.CAPTIONS.findIndex((c) => t >= c.from && t < c.to)
    setCaption((prev) => (prev === idx ? prev : idx))
    setShowCue(p < 0.08)
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`
    if (flash.current) flash.current.style.opacity = String(timeline.flashLevel(t))
    if (p >= 0.97 && !finished.current) {
      finished.current = true
      onFinish()
    }
  })

  const c = timeline?.CAPTIONS[caption]
  return (
    <>
      {/* cinematic letterbox */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[7svh] bg-linear-to-b from-black/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[14svh] bg-linear-to-t from-black/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-[16%] px-6" aria-live="polite">
        <AnimatePresence mode="wait">
          {c && (
            <motion.div
              key={caption}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, filter: 'blur(6px)' }}
              transition={{ duration: 0.45 }}
            >
              <IntroCaption text={c.text} sub={c.sub} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.p
        animate={{ opacity: showCue ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="pointer-events-none absolute inset-x-0 bottom-7 text-center font-sans text-[11px] tracking-[0.28em] text-gold-warm/90 uppercase"
      >
        Scroll to ride through the gates ↓
      </motion.p>
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/10">
        <div ref={bar} className="h-full origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
      </div>
      <div
        ref={flash}
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 0,
          background: 'radial-gradient(70% 70% at 50% 50%, #fff6df 0%, #f2d79b 45%, #e4c783 100%)',
        }}
      />
    </>
  )
}

function GateScreen({ onBegin, onSkip }) {
  const first = useRef(null)
  useEffect(() => {
    first.current?.focus()
  }, [])

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0705] px-6 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      <div className="absolute inset-0 jali-bg opacity-[0.05]" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(40% 35% at 50% 45%, rgba(201,164,92,0.16), transparent 70%)' }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <RoyalSeal size={92} spin />
      </motion.div>
      <motion.h1
        className="relative mt-8 font-royal text-[clamp(2rem,7vw,4.2rem)] font-bold tracking-[0.14em] text-gold-sheen"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 1.2 }}
      >
        {eventConfig.eventName}
      </motion.h1>
      <motion.p
        className="relative mt-3 font-serif text-xl italic text-sand/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 1 }}
      >
        A royal journey of ten seconds awaits you.
      </motion.p>
      <motion.div
        className="relative mt-10 flex flex-col items-center gap-3 sm:flex-row"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.9 }}
      >
        <button
          ref={first}
          onClick={() => onBegin(true)}
          className="group relative overflow-hidden border border-gold bg-maroon/60 px-8 py-3.5 type-ui text-[13px] text-gold-warm transition-colors hover:bg-maroon"
        >
          <span className="relative z-10 flex items-center gap-3">
            <Volume2 size={16} aria-hidden /> Begin the journey
          </span>
        </button>
        <button
          onClick={() => onBegin(false)}
          className="border border-gold/30 px-6 py-3.5 type-ui text-xs text-sand transition-colors hover:border-gold/70 hover:text-ivory"
        >
          Begin in silence
        </button>
      </motion.div>
      <motion.button
        onClick={onSkip}
        className="relative mt-8 font-sans text-xs tracking-[0.25em] text-sand/60 uppercase underline-offset-4 hover:text-ivory hover:underline"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        Skip intro, enter the site
      </motion.button>
      <p className="absolute bottom-6 px-6 font-sans text-[11px] tracking-wider text-sand/40">
        Sound plays only if you choose to begin with sound.
      </p>
    </motion.div>
  )
}

function ScrollIntroStage({ onReady, onError, onFinish }) {
  const scrollBox = useRef(null)
  const { scrollYProgress } = useScroll({ container: scrollBox })

  useEffect(() => {
    scrollBox.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div
      ref={scrollBox}
      tabIndex={-1}
      className="h-svh w-full overflow-y-auto overscroll-none outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {/* Chandransh : 360svh track ke andar scroll karne se 96 intro frames up/down scrub hote hain. */}
      <div className="relative h-[360svh]">
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          <FrameSequenceCanvas
            name="intro"
            basePath="/frames/scene1b"
            frameCount={96}
            poster="/frames/scene1b/f_001.webp"
            mode="scroll"
            progress={scrollYProgress}
            idleAmplitude={4}
            idlePeriod={2.6}
            onReady={onReady}
            onError={onError}
            className="absolute inset-0 h-full w-full"
          />
          <HUD progress={scrollYProgress} timeline={introTimeline} onFinish={onFinish} />
        </div>
      </div>
    </div>
  )
}

export default function IntroExperience({ onDone }) {
  const profile = getDeviceProfile()
  const [phase, setPhase] = useState('gate') // gate | playing | leaving
  const [mode, setMode] = useState(profile.tier === 'lite' ? 'lite' : 'frames')
  const { muted, toggle } = useSound()

  useEffect(() => {
    document.body.classList.add('intro-lock')
    return () => document.body.classList.remove('intro-lock')
  }, [])

  const finish = useCallback(() => {
    setPhase((p) => (p === 'leaving' ? p : 'leaving'))
  }, [])

  const skip = useCallback(() => {
    sound.stopIntro()
    finish()
  }, [finish])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  const begin = async (withSound) => {
    if (withSound) {
      sound.unlock()
      sound.setMuted(false)
    }
    setPhase('playing')
  }

  const onSceneStart = useCallback(() => {
    sound.playIntro(introTimeline.speedAt)
  }, [])

  const fallBackToLite = useCallback(() => {
    sound.stopIntro()
    setMode('lite')
  }, [])

  useEffect(() => {
    if (phase === 'playing' && mode === 'lite') sound.playLiteIntro()
  }, [phase, mode])

  return (
    <AnimatePresence onExitComplete={onDone}>
      {phase !== 'leaving' && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-100 bg-[#0b0705]"
          role="dialog"
          aria-modal="true"
          aria-label="Ashwamedha cinematic introduction"
          exit={{ opacity: 0, transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] } }}
        >
          <AnimatePresence>
            {phase === 'gate' && <GateScreen key="gate" onBegin={begin} onSkip={skip} />}
          </AnimatePresence>

          {phase === 'playing' && (
            <>
              {mode === 'frames' ? (
                <ErrorBoundary name="IntroFrames" onError={fallBackToLite} fallback={null}>
                  <ScrollIntroStage
                    onReady={onSceneStart}
                    onError={fallBackToLite}
                    onFinish={finish}
                  />
                </ErrorBoundary>
              ) : (
                <IntroLite onEnd={finish} />
              )}

              <div className="absolute top-4 right-4 z-10 flex items-center gap-2 sm:top-6 sm:right-6">
                <button
                  onClick={toggle}
                  aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                  aria-pressed={!muted}
                  className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-black/40 text-gold-warm backdrop-blur-sm transition-colors hover:border-gold"
                >
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <button
                  onClick={skip}
                  className="flex h-11 items-center gap-2 rounded-full border border-gold/40 bg-black/40 px-5 type-ui text-xs text-gold-warm backdrop-blur-sm transition-colors hover:border-gold hover:bg-black/60"
                >
                  Skip intro <SkipForward size={14} aria-hidden />
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
