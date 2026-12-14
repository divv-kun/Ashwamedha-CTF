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
const FORCE_KEY = 'ashwamedha:force-reload'

// Chandransh : Force refresh (Ctrl+Shift+R / Cmd+Shift+R / Ctrl+F5 / Shift+F5) detect karne ke liye keydown flag set karte hain.
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    const key = e.key?.toLowerCase()
    const isHardReload =
      ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'r') ||
      ((e.ctrlKey || e.shiftKey) && e.key === 'F5')
    if (isHardReload) {
      try {
        sessionStorage.setItem(FORCE_KEY, '1')
      } catch {
        /* private mode: ignore */
      }
    }
  })
}

function isForceRefresh() {
  try {
    if (sessionStorage.getItem(FORCE_KEY) === '1') {
      sessionStorage.removeItem(FORCE_KEY)
      return true
    }
  } catch {
    /* ignore */
  }
  const nav = performance.getEntriesByType?.('navigation')?.[0]
  if (nav?.type === 'reload' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // Chandransh : Production mein force refresh HTTP cache bypass karta hai (transferSize > 0 aur deliveryType empty).
    return nav.transferSize > 0 && nav.deliveryType !== 'cache'
  }
  return false
}

function shouldPlayIntro() {
  const sp = startSpan({ step: 'app:should_play_intro', file: 'src/App.jsx', fn: 'shouldPlayIntro', line: 62 })
  if (typeof window === 'undefined') {
    sp.end('fallback', { play: false, reason: 'ssr' })
    return false
  }
  const params = new URLSearchParams(window.location.search)
  if (params.has('intro')) {
    sp.end('ok', { play: true, reason: 'query_intro' })
    return true
  }
  if (params.has('nointro')) {
    sp.end('ok', { play: false, reason: 'query_nointro' })
    return false
  }
  if (getDeviceProfile().reducedMotion) {
    sp.end('fallback', { play: false, reason: 'reduced_motion' })
    return false
  }
  if (isForceRefresh()) {
    sp.end('ok', { play: true, reason: 'force_refresh' })
    return true
  }
  try {
    sp.touch('localStorage', SEEN_KEY, 'read')
    const seen = localStorage.getItem(SEEN_KEY) === '1'
    sp.end('ok', { play: !seen, reason: seen ? 'cached_seen' : 'first_visit' })
    return !seen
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
    const sp = startSpan({ step: 'app:intro_done', file: 'src/App.jsx', fn: 'done', line: 98, traceId })
    try {
      sp.touch('localStorage', SEEN_KEY, 'write')
      localStorage.setItem(SEEN_KEY, '1')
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
