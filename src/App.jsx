import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { newTrace, startSpan, trackEvent } from './utils/telemetry'
import { SoundProvider } from './audio/SoundContext'
import { sound } from './audio/soundEngine'
import { RegisterProvider } from './components/register/RegisterContext'
import { getDeviceProfile } from './hooks/useDeviceTier'
import IntroExperience from './components/intro/IntroExperience'
import Navigation from './components/navigation/Navigation'
import Hero from './components/hero/Hero'
import About from './components/about/About'
import Trials from './components/competition/Trials'
import Challenges from './components/challenges/Challenges'
import Prizes from './components/prizes/Prizes'
import ImportantDates from './components/countdown/ImportantDates'
import Registration from './components/register/Registration'
import Sponsors from './components/sponsors/Sponsors'
import Rules from './components/rules/Rules'
import FAQ from './components/faq/FAQ'
import Contact from './components/contact/Contact'
import FinalCall from './components/cta/FinalCall'
import Footer from './components/footer/Footer'
import DustField from './components/shared/DustField'
import PalaceEnvironment from './components/shared/PalaceEnvironment'
import Threshold from './components/shared/Threshold'

const SEEN_KEY = 'ashwamedha:intro-seen'

function shouldPlayIntro() {
  const sp = startSpan({ step: 'app:should_play_intro', file: 'src/App.jsx', fn: 'shouldPlayIntro', line: 30 })
  if (typeof window === 'undefined') {
    sp.end('fallback', { play: false, reason: 'ssr' })
    return false
  }
  const params = new URLSearchParams(window.location.search)
  if (params.has('intro')) {
    sp.end('ok', { play: true, reason: 'query_intro' })
    return true // Chandransh : ?intro testing ke liye intro force karta hai.
  }
  if (params.has('nointro')) {
    sp.end('ok', { play: false, reason: 'query_nointro' })
    return false
  }
  if (getDeviceProfile().reducedMotion) {
    sp.end('fallback', { play: false, reason: 'reduced_motion' })
    return false
  }
  try {
    sp.touch('sessionStorage', SEEN_KEY, 'read')
    const play = sessionStorage.getItem(SEEN_KEY) !== '1'
    sp.end('ok', { play, reason: play ? 'first_visit' : 'already_seen' })
    return play
  } catch {
    sp.end('fallback', { play: true, reason: 'storage_blocked' })
    return true
  }
}

export default function App() {
  const [intro, setIntro] = useState(shouldPlayIntro)
  const directEntry = useRef(!intro)

  const done = useCallback(() => {
    const traceId = newTrace('app:intro_done')
    const sp = startSpan({ step: 'app:intro_done', file: 'src/App.jsx', fn: 'done', line: 61, traceId })
    try {
      sp.touch('sessionStorage', SEEN_KEY, 'write')
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* Chandransh : Private mode mein storage error ignore karte hain */
    }
    setIntro(false)
    window.scrollTo(0, 0)
    sp.end('ok')
    trackEvent('intro_completed', {}, traceId)
  }, [])

  useEffect(() => {
    if (intro) return
    sound.stopIntro()

    // A direct visit has no intro gesture. Never override a silent intro or mute.
    const enable = (event) => {
      if (!event.isTrusted || event.defaultPrevented || event.repeat) return
      if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return
      if (event.target.closest?.('button[aria-pressed], input, textarea, select, [contenteditable]')) return
      sound.setMuted(false)
    }
    const removeGesture = () => {
      window.removeEventListener('click', enable)
      window.removeEventListener('keydown', enable)
    }
    const apply = (muted) => {
      removeGesture()
      if (muted) sound.stopAmbient()
      else sound.startAmbient()
    }
    const unsubscribe = sound.subscribe(apply)
    if (directEntry.current && sound.muted) {
      window.addEventListener('click', enable)
      window.addEventListener('keydown', enable)
    } else apply(sound.muted)
    return () => {
      removeGesture()
      unsubscribe()
      sound.stopAmbient()
    }
  }, [intro])

  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <RegisterProvider>
          <div inert={intro || undefined} aria-hidden={intro || undefined}>
            <Navigation />
            <PalaceEnvironment />
            <DustField />
            {/* Each section is entered through the architecture that suits it (see Threshold). */}
            <main id="main" className="relative z-2">
              <Hero ready={!intro} />
              <Threshold kind="cornice" />
              <About />
              <Threshold kind="lintel" />
              <Trials />
              <Threshold kind="arcade" />
              <Challenges />
              <Threshold kind="dais" />
              <Prizes />
              <Threshold kind="lintel" />
              <ImportantDates />
              <Threshold kind="arcade" />
              <Registration />
              <Threshold kind="cornice" />
              <Sponsors />
              <Threshold kind="jali" />
              <Rules />
              <Threshold kind="lintel" />
              <FAQ />
              <Threshold kind="arcade" />
              <Contact />
              <FinalCall />
            </main>
            <Footer />
          </div>
          {intro && <IntroExperience onDone={done} />}
        </RegisterProvider>
      </SoundProvider>
    </MotionConfig>
  )
}
