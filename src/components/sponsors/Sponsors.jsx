/**
 * ALLIES OF THE KINGDOM: sponsor tiers from sponsorsConfig. Logos are
 * shown with object-contain (never distorted). Empty tiers are hidden;
 * with no sponsors yet, open "seats at the council" are shown.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import { sponsorsConfig } from '../../config/sponsorsConfig'
import { mailto } from '../../utils/links'

const SIZE = {
  xl: 'h-36 sm:h-44 basis-full sm:basis-[46%]',
  lg: 'h-28 sm:h-32 basis-[46%] sm:basis-[30%]',
  md: 'h-24 basis-[46%] sm:basis-[22%]',
  sm: 'h-20 basis-[30%] sm:basis-[15%]',
}

function Logo({ s, size }) {
  const inner = s.logo ? (
    <img src={s.logo} alt={s.name} loading="lazy" decoding="async" className="max-h-[70%] max-w-[80%] object-contain" />
  ) : (
    <span className="font-display text-lg tracking-wider text-ivory">{s.name}</span>
  )
  const cls = `flex items-center justify-center border border-gold/15 bg-[#1b130e] p-4 transition-colors hover:border-gold/50 ${SIZE[size]}`
  return s.url ? (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className={cls} aria-label={s.name}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

export default function Sponsors() {
  const tiers = sponsorsConfig.tiers.filter((t) => t.entries.length)
  const href = mailto(sponsorsConfig.sponsorInquiryEmail, sponsorsConfig.sponsorInquirySubject)

  return (
    <section id="sponsors" aria-labelledby="sponsors-title" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="sponsors-title"
          kicker="Sponsors & partners"
          title="Allies of the Kingdom"
          intro="The kingdom stands strong through its alliances."
        />

        {tiers.length ? (
          <div className="space-y-14">
            {tiers.map((t) => (
              <Reveal key={t.id}>
                <h3 className="mb-6 text-center font-display text-sm tracking-[0.35em] text-gold uppercase">{t.label}</h3>
                <div className="flex flex-wrap justify-center gap-4">
                  {t.entries.map((s) => (
                    <Logo key={s.name} s={s} size={t.size} />
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <ul className="mx-auto grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Open sponsorship tiers">
              {sponsorsConfig.tiers.slice(0, 4).map((t) => (
                <li
                  key={t.id}
                  className="grid h-32 place-items-center border border-dashed border-gold/25 bg-[#1b130e]/60 p-4 text-center"
                >
                  <span>
                    <span className="block font-display text-sm tracking-[0.2em] text-gold-warm uppercase">{t.label}</span>
                    <span className="mt-2 block font-serif text-sand/70 italic">A seat awaits</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center font-sans text-sm text-sand/60">Partners will be announced soon.</p>
          </Reveal>
        )}

        <Reveal className="mt-16 text-center">
          {href ? (
            <RoyalButton href={href} size="lg" magnetic>
              Become a partner
            </RoyalButton>
          ) : (
            <>
              <RoyalButton size="lg" disabled aria-disabled="true">
                Become a partner
              </RoyalButton>
              <p className="mt-3 font-sans text-xs text-sand/60">The sponsorship contact will be published soon.</p>
            </>
          )}
        </Reveal>
      </div>
    </section>
  )
}
