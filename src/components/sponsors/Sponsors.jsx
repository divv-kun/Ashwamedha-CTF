/**
 * ALLIES OF THE KINGDOM: the royal assembly hall. Each sponsorship tier is
 * a seat in the hall: a carved cusped arch above a sandstone plinth with a
 * metal nameplate. The highest tier takes the wide arch of the dais between
 * two pillars; the others stand in a symmetrical row below. A confirmed
 * sponsor's official logo is shown inside its arch on a plain ivory panel,
 * object-contain, never filtered, recoloured or distorted. Until then each
 * arch holds an open seat. No placeholder or invented logos are ever drawn.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import WaxSeal from '../shared/WaxSeal'
import { RubricCorner } from '../shared/Ornament'
import { ArchFrame, ArchNiche, CarvedPillar, Colonnade } from '../shared/Architecture'
import { sponsorsConfig } from '../../config/sponsorsConfig'
import { mailto } from '../../utils/links'

/** Per-tier metal: the nameplate finish and the light that gathers in the arch. */
const INLAY = {
  diamond: { text: 'text-[#e3e6ea]', glow: 'rgba(222,228,236,.16)', plate: 'plate-platinum' },
  platinum: { text: 'text-[#c9cdd2]', glow: 'rgba(196,202,210,.13)', plate: 'plate-silver' },
  gold: { text: 'text-gold-warm', glow: 'rgba(214,170,96,.16)', plate: '' },
  silver: { text: 'text-[#b4b8bc]', glow: 'rgba(170,176,182,.11)', plate: 'plate-silver' },
  inkind: { text: 'text-sand', glow: 'rgba(176,120,72,.13)', plate: 'plate-bronze' },
}

/**
 * A sponsor's official logo on a plain ivory panel, so its own colours and
 * proportions read exactly as supplied.
 */
function Logo({ s }) {
  const inner = s.logo ? (
    <img src={s.logo} alt={s.name} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
  ) : (
    <span className="font-display text-base tracking-wider text-[#2a1a0e]">{s.name}</span>
  )
  const cls =
    'flex h-full w-full items-center justify-center bg-[#f4ede0] p-3 shadow-[inset_0_0_0_1px_rgba(60,36,18,.35),0_6px_14px_-6px_rgba(0,0,0,.8)] transition-shadow duration-500 hover:shadow-[inset_0_0_0_1px_rgba(60,36,18,.35),0_0_0_3px_rgba(194,160,101,.5),0_0_24px_rgba(255,206,140,.25)]'
  return s.url ? (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className={cls} aria-label={s.name}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

/** What an arch holds until a sponsor is confirmed: an empty cushioned seat. */
function OpenSeat() {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <svg viewBox="0 0 64 44" className="w-14 text-brass/80" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
        <path d="M14 30 V12 Q14 4 32 3 Q50 4 50 12 V30" />
        <path d="M8 30 H56 Q58 36 52 38 H12 Q6 36 8 30 Z" fill="rgba(106,26,42,.55)" />
        <path d="M14 38 V43 M50 38 V43" />
      </svg>
      <span className="font-serif text-sand/80 italic">A seat awaits</span>
    </div>
  )
}

/** One seat of the assembly: arch, plinth with nameplate, and the tier's benefits. */
function Seat({ t, index, dais = false }) {
  const m = INLAY[t.id] || INLAY.inkind
  return (
    <Reveal as="li" delay={index * 0.08} className="halo-host sheen-host h-full">
      <article className="lift mx-auto flex h-full max-w-[330px] flex-col items-center sm:max-w-none" aria-labelledby={`tier-${t.id}`}>
        <ArchNiche
          w={dais ? 340 : 200}
          h={dais ? 230 : 210}
          cusps={dais ? 13 : 9}
          rim={dais ? 14 : 11}
          lit={0.06}
          className="w-full"
          innerClassName="flex items-end justify-center px-[14%] pb-[11%]"
        >
          <span className="halo inset-x-[8%] top-0 bottom-0 rounded-t-full" style={{ background: `radial-gradient(60% 55% at 50% 40%, ${m.glow}, transparent 75%)` }} aria-hidden />
          <div className={`relative flex w-full items-center justify-center ${dais ? 'h-[52%]' : 'h-[46%]'}`}>
            {t.entries.length ? (
              <ul className="grid h-full w-full gap-2" aria-label={`${t.label} sponsors`}>
                {t.entries.map((s) => (
                  <li key={s.name} className="min-h-0">
                    <Logo s={s} />
                  </li>
                ))}
              </ul>
            ) : (
              <OpenSeat />
            )}
          </div>
        </ArchNiche>

        {/* the plinth beneath the arch, with its metal nameplate */}
        <div className="h-2.5 w-[104%] bg-linear-to-b from-[#5a4532] to-[#3a2b1e] shadow-[inset_0_1px_0_rgba(255,228,186,.22)]" aria-hidden />
        <div className="stone-tile flex w-full flex-1 flex-col items-center px-5 pt-5 pb-6 text-center">
          <div className={`brass-plate ${m.plate} relative px-7 py-2`}>
            <span className="rivet absolute top-1/2 left-1.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
            <span className="rivet absolute top-1/2 right-1.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
            <h3 id={`tier-${t.id}`} className={`brass-plate-text type-heading ${dais ? 'text-[1.3rem]' : 'text-[1.05rem]'} tracking-[0.26em] uppercase`}>
              {t.label}
            </h3>
            <span className="sheen" aria-hidden />
          </div>
          <p className={`mt-3 font-serif ${dais ? 'text-2xl' : 'text-xl'} ${m.text}`}>{t.range}</p>
          <p className="type-label mt-1 text-sand/60">Proposed tier</p>

          <div className="groove-t mt-4 w-full pt-4">
            <p className="type-label text-gold">Benefits</p>
            {t.benefits.length ? (
              <ul className="mt-2 space-y-1.5 text-left font-sans text-sm leading-relaxed text-ivory/80">
                {t.benefits.map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-gold/70" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 font-serif text-sand/70 italic">To be announced</p>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  )
}

/** The partnership call, written as a royal invitation sealed in wax. */
function Invitation({ href }) {
  return (
    <Reveal className="relative mx-auto mt-20 max-w-2xl">
      <div className="invitation halo-host relative">
        <div className="vellum px-8 pt-14 pb-16 text-center sm:px-16">
          <RubricCorner className="top-5 left-5" />
          <RubricCorner className="top-5 right-5 -scale-x-100" />
          <RubricCorner className="bottom-5 left-5 -scale-y-100" />
          <RubricCorner className="right-5 bottom-5 -scale-100" />
          <div className="relative z-[1]">
            <p lang="sa" className="ink-rubric font-deva text-lg">॥ निमन्त्रणम् ॥</p>
            <p className="type-inscription ink-rubric mt-2">By royal invitation</p>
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
        <span className="halo -inset-6 -z-1 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(255,206,140,.14),transparent_70%)]" aria-hidden />
        <WaxSeal size={84} className="invitation-seal absolute -bottom-9 left-1/2 -translate-x-1/2 drop-shadow-[0_6px_8px_rgba(0,0,0,.5)]" />
      </div>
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
        <div className="absolute inset-0" style={{ background: 'radial-gradient(45% 38% at 50% 34%, rgba(96,28,40,.32), transparent 75%)' }} />
        <ArchFrame className="absolute top-[4%] left-1/2 hidden h-[52%] w-[min(900px,70vw)] -translate-x-1/2 opacity-20 md:block" stroke="#8f6f3a" />
        <Colonnade count={9} height={260} className="absolute inset-x-0 bottom-0 h-[30%] w-full opacity-35" fill="#1a120c" stroke="rgba(176,141,79,.22)" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="sponsors-title"
          compact
          kicker="Sponsors & partners"
          title="Allies of the Kingdom"
          intro="The kingdom stands strong through its alliances. Five seats are set in the council hall for those who champion India’s cybersecurity talent."
        />

        <div className="grid gap-10" role="group" aria-label="Sponsorship tiers">
          {/* the dais: the highest tier alone at the centre, between two pillars */}
          <div className="relative mx-auto w-full max-w-md">
            <CarvedPillar className="pointer-events-none absolute -left-24 bottom-0 hidden h-[92%] opacity-70 lg:block" />
            <CarvedPillar className="pointer-events-none absolute -right-24 bottom-0 hidden h-[92%] opacity-70 lg:block" />
            <ul>
              <Seat t={first} index={0} dais />
            </ul>
          </div>
          {/* the flanking seats, a symmetrical row */}
          <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((t, i) => (
              <Seat key={t.id} t={t} index={i + 1} />
            ))}
          </ul>
        </div>
        {!confirmed && (
          <p className="type-note mt-8 text-center text-sand/60">
            Tiers are proposed. Sponsors will be announced here once confirmed.
          </p>
        )}

        <Invitation href={href} />
      </div>
    </section>
  )
}
