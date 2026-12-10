import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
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
import CustomCursor from './components/shared/CustomCursor'
import DustField from './components/shared/DustField'
import PalaceEnvironment from './components/shared/PalaceEnvironment'
import Threshold from './components/shared/Threshold'

const SEEN_KEY = 'ashwamedha:intro-seen'

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  if (params.has('intro')) return true // ?intro forces the intro (testing)
  if (params.has('nointro')) return false
  if (getDeviceProfile().reducedMotion) return false
  try {
    return sessionStorage.getItem(SEEN_KEY) !== '1'
  } catch {
    return true
  }
}

export default function App() {
  const [intro, setIntro] = useState(shouldPlayIntro)

  const done = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: fine */
    }
    setIntro(false)
    window.scrollTo(0, 0)
  }, [])

  // Palace ambience follows the mute toggle once the intro is over.
  useEffect(() => {
    if (intro) return
    const apply = (muted) => (muted ? sound.stopAmbient() : sound.startAmbient())
    apply(sound.muted)
    return sound.subscribe(apply)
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
          <CustomCursor />
        </RegisterProvider>
      </SoundProvider>
    </MotionConfig>
  )
}
