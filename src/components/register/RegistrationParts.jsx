/**
 * Pieces shared by the Registration section and the registration modal:
 * the confirmed terms of entry, the call to action (which only goes live
 * when an official link is configured) and the intended listing platforms.
 */
import { ExternalLink } from '../shared/CraftIcons'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import { eventConfig } from '../../config/eventConfig'
import { formatShortDate, registrationState } from '../../utils/links'

export function registrationTerms() {
  const e = eventConfig
  return [
    { k: 'Registration fee', v: `${e.registrationFee}`, note: e.registrationFeeUnit, accent: true },
    { k: 'Team size', v: e.teamSize },
    { k: 'Eligibility', v: e.eligibility },
    { k: 'Online Qualifier', v: formatShortDate(e.dates.qualifierRound) },
    { k: 'Onsite Grand Finals', v: formatShortDate(e.dates.finalRound), note: `${e.venue} · top ${e.finalists} teams` },
    { k: 'Registration closes', v: formatShortDate(e.dates.registrationDeadline) },
  ]
}

export function RegistrationTerms({ compact = false }) {
  return (
    <dl className={`grid gap-px bg-black/40 ${compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'}`}>
      {registrationTerms().map((t) => (
        <div key={t.k} className={`recess ${compact ? 'px-4 py-3' : 'px-5 py-5'}`}>
          <dt className="type-label text-gold">{t.k}</dt>
          <dd className={`mt-1.5 font-serif ${compact ? 'text-lg' : 'text-xl'} ${t.accent ? 'text-gold-warm' : 'text-ivory'}`}>
            <Pending value={t.v} />
            {t.note && <span className="type-note block text-sand/80">{t.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The main call to action: a live link when open, otherwise a clear status. */
export function RegistrationAction({ onContinue, size = 'lg', autoFocus = false }) {
  const reg = registrationState()
  if (reg.canRegister)
    return (
      <RoyalButton href={reg.link} size={size} onClick={onContinue} magnetic data-autofocus={autoFocus || undefined}>
        Register your team <ExternalLink size={14} aria-hidden />
      </RoyalButton>
    )
  return (
    <div className="flex flex-col items-center gap-3 sm:items-start">
      <RoyalButton size={size} disabled aria-disabled="true">
        {reg.status === 'closed' ? 'Registration closed' : 'Registration Opening Soon'}
      </RoyalButton>
      <p className="type-note text-sand/70" role="status">
        {reg.status === 'closed'
          ? 'Registration for this edition has closed.'
          : 'The official registration link will be published here. Please check back soon.'}
      </p>
    </div>
  )
}

/** Unstop, HackToSkills and Luma: shown as intended listings until a URL is configured. */
export function ListingPlatforms() {
  const platforms = eventConfig.listingPlatforms
  if (!platforms.length) return null
  return (
    <div>
      <p className="type-label text-gold">Also to be listed on</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {platforms.map((p) => (
          <li key={p.id}>
            {p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="stone-tile inline-flex items-center gap-2 px-4 py-2 font-display text-[13px] tracking-[0.18em] text-ivory uppercase hover:text-gold-warm"
              >
                {p.name} <ExternalLink size={12} aria-hidden />
              </a>
            ) : (
              <span className="recess inline-flex items-center gap-2 px-4 py-2 font-display text-[13px] tracking-[0.18em] text-sand uppercase">
                {p.name}
                <span className="font-serif text-[13px] tracking-normal normal-case text-sand/60 italic">coming soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
