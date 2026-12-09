import RoyalSeal from '../shared/RoyalSeal'
import { NAV } from '../../config/navigation'
import { eventConfig } from '../../config/eventConfig'
import { officialEmail, scrollToSection } from '../../utils/links'

export default function Footer() {
  const email = officialEmail()
  const links = NAV.filter((n) => n.inNav && n.id !== 'home' && n.id !== 'sponsors')
  return (
    <footer className="relative border-t border-gold/20 bg-ink pt-20 pb-28 sm:pb-12">
      <div className="absolute inset-x-0 top-0 h-px gold-hairline" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <RoyalSeal size={56} />
            <div>
              <p className="font-display text-2xl font-semibold tracking-[0.25em] text-gold-warm">{eventConfig.eventName}</p>
              <p lang="sa" className="font-deva text-sand/70">
                {eventConfig.eventNameDevanagari}
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-sm font-serif text-lg text-sand">
            Hosted by {eventConfig.hostInstitution}
            {eventConfig.hostCampus ? `, ${eventConfig.hostCampus}` : ''}.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-xs tracking-[0.35em] text-gold uppercase">The Kingdom</h2>
          <ul className="mt-5 grid grid-cols-2 gap-y-3">
            {links.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection(n.id)
                  }}
                  className="font-sans text-sm text-ivory/70 hover:text-gold-warm"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-xs tracking-[0.35em] text-gold uppercase">Reach the court</h2>
          <p className="mt-5 font-sans text-sm text-ivory/70">
            {email ? (
              <a href={`mailto:${email}`} className="hover:text-gold-warm">
                {email}
              </a>
            ) : (
              'Official email: to be announced'
            )}
          </p>
          {eventConfig.socialLinks.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4">
              {eventConfig.socialLinks.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-sans text-sm text-ivory/70 hover:text-gold-warm">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-gold/10 px-5 pt-8 font-sans text-xs text-sand/50 sm:flex-row sm:px-8">
        <p>
          © {new Date().getFullYear()} {eventConfig.eventName} · {eventConfig.hostInstitution}
        </p>
        <button
          onClick={() => {
            sessionStorage.removeItem('ashwamedha:intro-seen')
            window.location.reload()
          }}
          className="tracking-[0.2em] uppercase hover:text-gold-warm"
        >
          Replay the journey
        </button>
      </div>
    </footer>
  )
}
