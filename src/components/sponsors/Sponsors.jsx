/**
 * ALLIES OF THE KINGDOM: the royal assembly hall. The proposed sponsorship
 * tiers are engraved plaques set symmetrically about the dais. Confirmed sponsors (sponsorsConfig entries)
 * appear inside their tier with their official logo, object-contain and
 * never distorted. Until then each tier shows an open seat. No placeholder
 * or invented logos are ever drawn.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import WaxSeal from '../shared/WaxSeal'
import { ArchFrame, Colonnade } from '../shared/Architecture'
import { sponsorsConfig } from '../../config/sponsorsConfig'
import { mailto } from '../../utils/links'

/** Per-tier accent: the inlay metal of each plaque. */
const INLAY = {
  diamond: { line: '#d9dde2', text: 'text-[#e3e6ea]', glow: 'rgba(217,221,226,.12)', plate: 'plate-platinum' },
  platinum: { line: '#b9bec4', text: 'text-[#c9cdd2]', glow: 'rgba(185,190,196,.09)', plate: 'plate-silver' },
  gold: { line: '#c2a065', text: 'text-gold-warm', glow: 'rgba(194,160,101,.12)', plate: '' },
  silver: { line: '#9ea3a8', text: 'text-[#b4b8bc]', glow: 'rgba(158,163,168,.08)', plate: 'plate-silver' },
  inkind: { line: '#8f6f3a', text: 'text-sand', glow: 'rgba(143,111,58,.09)', plate: 'plate-bronze' },
}

/**
 * A sponsor's official logo, mounted on a plain ivory panel so its own
 * colours and proportions read exactly as supplied: object-contain, no
 * filters, no recolouring.
 */
function Logo({ s, large }) {
  const inner = s.logo ? (
    <img src={s.logo} alt={s.name} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
  ) : (
    <span className="font-display text-base tracking-wider text-[#2a1a0e]">{s.name}</span>
  )
  const cls = `flex ${large ? 'h-28' : 'h-20'} w-full items-center justify-center bg-[#f2eadb] p-4 shadow-[inset_0_0_0_1px_rgba(60,36,18,.35),inset_0_0_18px_rgba(120,90,50,.18)] transition-shadow duration-500 hover:shadow-[inset_0_0_0_1px_rgba(60,36,18,.35),0_0_0_3px_rgba(194,160,101,.45)]`
  return s.url ? (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className={cls} aria-label={s.name}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

/** An empty seat in the hall: what a tier shows until a sponsor is confirmed. */
function OpenSeat({ large }) {
  return (
    <div className={`recess grid ${large ? 'h-28' : 'h-20'} place-items-center px-3 text-center`}>
      <span className="flex items-center gap-3 font-serif text-sand/75 italic">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-brass" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
          <path d="M5 21 V11 Q5 4 12 3 Q19 4 19 11 V21" />
          <path d="M3 21 H21" />
        </svg>
        A seat awaits
      </span>
    </div>
  )
}

/** Engraved stone plaque for a tier, with a riveted brass nameplate at its head. */
function Tier({ t, index, large = false }) {
  const m = INLAY[t.id] || INLAY.inkind
  return (
    <Reveal as="li" delay={index * 0.07} className="h-full">
      <article
        className="stone-frame relative flex h-full flex-col"
        aria-labelledby={`tier-${t.id}`}
        style={{ clipPath: 'polygon(0 18px, 18px 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
      >
        <div
          className="carved-panel flex h-full flex-col px-6 pt-8 pb-6 sm:px-8"
          style={{ boxShadow: `inset 0 0 0 1px ${m.line}55, inset 0 70px 70px -50px ${m.glow}` }}
        >
          <div className="flex flex-col items-center text-center">
            {/* brass nameplate */}
            <div className={`brass-plate ${m.plate} px-7 py-2`}>
              <span className="rivet absolute top-1/2 left-1.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
              <span className="rivet absolute top-1/2 right-1.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
              <h3 id={`tier-${t.id}`} className={`brass-plate-text type-heading ${large ? 'text-[1.35rem]' : 'text-[1.1rem]'} tracking-[0.26em] uppercase`}>
                {t.label}
              </h3>
            </div>
            <p className={`mt-4 font-serif ${large ? 'text-2xl' : 'text-xl'} ${m.text}`}>{t.range}</p>
            <p className="type-label mt-1 text-sand/60">Proposed tier</p>
          </div>

          <div className={`mt-5 ${large ? 'grid gap-6 sm:grid-cols-[1fr_1.3fr] sm:items-center' : ''}`}>
            <div>
              <p className="type-label text-gold">Benefits</p>
              {t.benefits.length ? (
                <ul className="mt-2 space-y-1.5 font-sans text-sm leading-relaxed text-ivory/80">
                  {t.benefits.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-gold/70" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 font-serif text-sand/70 italic">To be announced</p>
              )}
            </div>

            <div className={large ? '' : 'mt-auto pt-6'}>
              {t.entries.length ? (
                <ul className="grid gap-3" aria-label={`${t.label} sponsors`}>
                  {t.entries.map((s) => (
                    <li key={s.name}>
                      <Logo s={s} large={large} />
                    </li>
                  ))}
                </ul>
              ) : (
                <OpenSeat large={large} />
              )}
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

/** The partnership call, written as a royal invitation sealed in wax. */
function Invitation({ href }) {
  return (
    <Reveal className="relative mx-auto mt-16 max-w-2xl">
      <div className="vellum px-8 pt-12 pb-16 text-center sm:px-14">
        <div className="relative z-[1]">
          <p className="type-inscription ink-rubric">By royal invitation</p>
          <p className="ink mt-4 font-serif text-[clamp(1.35rem,1.2rem+0.7vw,1.7rem)] leading-snug italic">
            The council hall keeps its seats for those who would champion India’s cybersecurity talent.
          </p>
          <svg viewBox="0 0 120 12" className="mx-auto mt-6 block w-24" aria-hidden fill="none" stroke="#7a2620" strokeOpacity="0.55">
            <path d="M2 6 H48 M72 6 H118" strokeWidth="0.8" />
            <path d="M60 1 L65 6 L60 11 L55 6 Z" strokeWidth="1" />
          </svg>
          <div className="mt-6">
            {href ? (
              <RoyalButton href={href} size="lg" magnetic>
                Become a partner
              </RoyalButton>
            ) : (
              <>
                <RoyalButton size="lg" disabled aria-disabled="true">
                  Become a partner
                </RoyalButton>
                <p className="type-note ink-soft mt-3">The sponsorship contact will be published soon.</p>
              </>
            )}
          </div>
        </div>
      </div>
      <WaxSeal size={84} className="absolute -bottom-9 left-1/2 -translate-x-1/2 drop-shadow-[0_6px_8px_rgba(0,0,0,.5)]" />
    </Reveal>
  )
}

export default function Sponsors() {
  const href = mailto(sponsorsConfig.sponsorInquiryEmail, sponsorsConfig.sponsorInquirySubject)
  const confirmed = sponsorsConfig.tiers.some((t) => t.entries.length)
  const [first, ...rest] = sponsorsConfig.tiers

  return (
    <section id="sponsors" aria-labelledby="sponsors-title" className="relative overflow-hidden py-24 sm:py-32">
      {/* the assembly hall: a great arch over the dais, colonnades receding at the sides */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(45% 40% at 50% 38%, rgba(96,28,40,.30), transparent 75%)' }} />
        <ArchFrame className="absolute top-[6%] left-1/2 hidden h-[62%] w-[min(760px,62vw)] -translate-x-1/2 opacity-25 md:block" stroke="#8f6f3a" />
        <Colonnade count={9} height={260} className="absolute inset-x-0 bottom-0 h-[34%] w-full opacity-40" fill="#1a120c" stroke="rgba(176,141,79,.22)" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="sponsors-title"
          compact
          kicker="Sponsors & partners"
          title="Allies of the Kingdom"
          intro="The kingdom stands strong through its alliances. Five seats are set in the council hall for those who champion India’s cybersecurity talent."
        />

        <div className="grid gap-5" role="group" aria-label="Sponsorship tiers">
          {/* the dais: the highest tier alone at the centre */}
          <ul className="mx-auto w-full max-w-3xl">
            <Tier t={first} index={0} large />
          </ul>
          {/* the flanking seats, in symmetrical pairs */}
          <ul className="grid gap-5 sm:grid-cols-2">
            {rest.map((t, i) => (
              <Tier key={t.id} t={t} index={i + 1} />
            ))}
          </ul>
        </div>
        {!confirmed && (
          <p className="type-note mt-6 text-center text-sand/60">
            Tiers are proposed. Sponsors will be announced here once confirmed.
          </p>
        )}

        <Invitation href={href} />
      </div>
    </section>
  )
}
