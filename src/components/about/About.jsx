import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import Pending from '../shared/Pending'
import RoyalButton from '../shared/RoyalButton'
import { FramedPanel } from '../shared/Ornament'
import { useRegister } from '../register/RegisterContext'
import { eventConfig } from '../../config/eventConfig'
import { competitionConfig } from '../../config/competitionConfig'
import { tracksConfig } from '../../config/tracksConfig'
import { challengeConfig } from '../../config/challengeConfig'

/** Counter that rolls up when scrolled into view (anime.js). */
function Stat({ value, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.textContent = '0'
    const obj = { n: 0 }
    let a
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      a = animate(obj, {
        n: value,
        duration: 1600,
        ease: 'outExpo',
        onUpdate: () => (el.textContent = String(Math.round(obj.n)).padStart(2, '0')),
      })
      obs.disconnect()
    })
    obs.observe(el)
    return () => {
      obs.disconnect()
      a?.pause()
    }
  }, [value])
  return (
    <div className="text-center">
      <p ref={ref} className="font-display text-5xl font-semibold text-gold-sheen sm:text-6xl">
        {String(value).padStart(2, '0')}
      </p>
      <p className="mt-2 font-sans text-[11px] tracking-[0.3em] text-sand uppercase">{label}</p>
    </div>
  )
}

export default function About() {
  const { openRegister } = useRegister()
  const qualifiers = competitionConfig.rounds.length

  const facts = [
    {
      k: 'What is a CTF?',
      v: 'A Capture The Flag is a security contest: solve challenges in cryptography, forensics, exploitation and more to uncover hidden "flags" and score points.',
    },
    { k: 'Organized by', v: `${eventConfig.hostInstitution}${eventConfig.hostCampus ? `, ${eventConfig.hostCampus}` : ''}` },
    { k: 'Who can participate', v: 'Students, professionals and law-enforcement personnel, each in their own track.' },
    { k: 'Competition format', v: competitionConfig.format },
    { k: 'Team size', v: competitionConfig.teamSize },
    { k: 'Rounds', v: 'A qualifier round, followed by a final round for the teams that advance.' },
    { k: 'Mode', v: competitionConfig.mode },
  ]

  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden py-28 sm:py-36">
      <div className="absolute inset-0 jali-bg opacity-[0.04]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="about-title"
          kicker="About Ashwamedha"
          title="The Call of the Kingdom"
          deva="ज्ञानं शक्तिः"
        />

        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <FramedPanel className="manuscript border border-gold/25 px-7 py-10 sm:px-12 sm:py-14">
              <p className="font-serif text-[1.45rem] leading-[1.6] text-ivory sm:text-[1.65rem]">
                <span className="float-left mt-1 mr-3 font-display text-7xl leading-[0.8] text-gold">I</span>n a realm
                where knowledge is power and intelligence determines victory, a new quest begins.
              </p>
              <p className="mt-6 font-serif text-xl leading-relaxed text-sand">
                Ashwamedha brings together curious minds, cybersecurity enthusiasts, professionals and digital
                investigators to test their skills against challenging problems in cybersecurity and digital forensics.
              </p>
              <p className="mt-8 font-display text-base tracking-[0.2em] text-gold-warm uppercase">
                Enter the arena. Decode the mysteries. Prove your mastery.
              </p>
              <div className="mt-10">
                <RoyalButton onClick={() => openRegister()}>Register now</RoyalButton>
              </div>
            </FramedPanel>
          </Reveal>

          <div>
            <Reveal className="grid grid-cols-3 gap-4 border-y border-gold/20 py-8">
              <Stat value={tracksConfig.length} label="Tracks" />
              <Stat value={qualifiers} label="Rounds" />
              <Stat value={challengeConfig.length} label="Chambers" />
            </Reveal>
            <dl className="mt-4">
              {facts.map((f, i) => (
                <Reveal key={f.k} delay={i * 0.05} className="grid gap-1 border-b border-gold/10 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
                  <dt className="font-display text-sm tracking-[0.14em] text-gold-warm uppercase">{f.k}</dt>
                  <dd className="font-sans text-[15px] leading-relaxed text-ivory/85">
                    <Pending value={f.v} />
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
