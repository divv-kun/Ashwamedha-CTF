/**
 * THE GATE OF ENTRY: how to enter the quest. Fee, team size, eligibility
 * and dates from eventConfig, the registration call to action (live only
 * once an official link is configured) and the intended listing platforms.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalEmblem from '../shared/RoyalEmblem'
import { cuspedArchPath } from '../shared/Architecture'
import { ListingPlatforms, RegistrationAction, RegistrationTerms } from './RegistrationParts'
import { eventConfig } from '../../config/eventConfig'

/** Fixed-aspect arch head: parapet with merlons, a carved band, then the cusped opening. */
function GateHead() {
  const W = 1000
  const H = 330
  const n = 25
  const step = W / n
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="gate-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3828" />
          <stop offset="1" stopColor="#2e2219" />
        </linearGradient>
        <linearGradient id="gate-inner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0c12" />
          <stop offset="1" stopColor="#3a1119" />
        </linearGradient>
      </defs>
      {/* kangura parapet */}
      <g fill="#3d2e21">
        {Array.from({ length: n }, (_, i) => {
          const x = i * step + step * 0.16
          const w = step * 0.68
          return <path key={i} d={`M${x} 34 V16 Q${x + w / 2} -2 ${x + w} 16 V34 Z`} />
        })}
      </g>
      <rect y="34" width={W} height="16" fill="#2a1f16" />
      <rect y="34" width={W} height="1.5" fill="rgba(255,228,186,.2)" />
      {/* carved frieze with lotus bosses */}
      <rect y="50" width={W} height="30" fill="url(#gate-stone)" />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i} transform={`translate(${25 + i * 50} 65)`} fill="#9a7a42" opacity="0.6">
          <path d="M0 -9 Q4 -2 0 6 Q-4 -2 0 -9Z" />
          <path d="M0 6 Q-9 4 -11 -3 Q-4 -2 0 6Z M0 6 Q9 4 11 -3 Q4 -2 0 6Z" opacity="0.7" />
        </g>
      ))}
      <rect y="80" width={W} height="2" fill="rgba(0,0,0,.5)" />
      {/* spandrels around the opening */}
      <path d={`M0 82 H${W} V${H} H0 Z`} fill="url(#gate-stone)" />
      <path d={cuspedArchPath(W - 120, H - 92, 11)} transform="translate(60 92)" fill="url(#gate-inner)" />
      <path d={cuspedArchPath(W - 120, H - 92, 11)} transform="translate(60 92)" fill="none" stroke="#b08d4f" strokeWidth="2" opacity="0.75" />
      <path d={cuspedArchPath(W - 160, H - 112, 11)} transform="translate(80 112)" fill="none" stroke="#8f6f3a" strokeWidth="1" opacity="0.45" />
    </svg>
  )
}

/** A carved pilaster flanking the gateway. */
function GatePier({ side }) {
  return (
    <div
      className={`absolute top-0 bottom-0 hidden w-[6%] sm:block ${side === 'left' ? 'left-0' : 'right-0'}`}
      aria-hidden
    >
      <div className="h-full w-full bg-linear-to-r from-[#2b2017] via-[#45342a] to-[#22190f] shadow-[inset_1px_0_0_rgba(255,228,186,.12),inset_-1px_0_0_rgba(0,0,0,.5)]">
        <div className="mx-auto h-full w-[30%] border-x border-black/40 bg-[repeating-linear-gradient(180deg,transparent_0_40px,rgba(176,141,79,.35)_40px_42px)]" />
      </div>
    </div>
  )
}

export default function Registration() {
  return (
    <section id="registration" aria-labelledby="registration-title" className="relative overflow-hidden py-24 sm:py-32">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(55% 50% at 50% 55%, rgba(96,28,40,.28), transparent 75%)' }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="registration-title"
          kicker="Registration"
          title="The Gate of Entry"
          intro={`${eventConfig.eligibility}: assemble a band of ${eventConfig.teamSize} and claim your place at the gate.`}
        />

        <Reveal>
          <div className="group relative drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]">
            <GateHead />
            <div className="relative -mt-px">
              <GatePier side="left" />
              <GatePier side="right" />
              {/* the passage: warm light spills through when you approach */}
              <div className="relative mx-0 overflow-hidden bg-linear-to-b from-[#3a1119] via-[#26110f] to-[#170f0b] px-5 pt-4 pb-10 sm:mx-[6%] sm:px-10">
                <div className="absolute inset-0 jali-bg opacity-[0.05]" aria-hidden />
                <div
                  className="pointer-events-none absolute inset-x-0 -top-10 h-72 opacity-40 transition-opacity duration-1000 group-hover:opacity-100"
                  style={{ background: 'radial-gradient(50% 70% at 50% 0%, rgba(255,196,120,.18), transparent 75%)' }}
                  aria-hidden
                />
                <div className="relative">
                  <RoyalEmblem kind="gate" className="mx-auto -mt-2 h-16 w-16 text-gold-warm transition-transform duration-700 group-hover:-translate-y-1" />
                  <div className="mx-auto mt-8 max-w-4xl">
                    <RegistrationTerms />
                  </div>
                  <div className="mx-auto mt-10 flex max-w-4xl flex-col items-center justify-between gap-8 sm:flex-row sm:items-start">
                    <RegistrationAction />
                    <ListingPlatforms />
                  </div>
                  {!eventConfig.timesConfirmed && (
                    <p className="type-note mx-auto mt-8 max-w-4xl text-center text-sand/60 sm:text-left">
                      Start times and the registration window will be announced by the organizers.
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* threshold step */}
            <div className="h-3 bg-linear-to-b from-[#4a3828] to-[#2a1f16] shadow-[inset_0_1px_0_rgba(255,228,186,.18)]" aria-hidden />
            <div className="mx-[-12px] h-3 bg-linear-to-b from-[#3d2e21] to-[#1f160f]" aria-hidden />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
