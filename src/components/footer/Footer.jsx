import RoyalSeal from '../shared/RoyalSeal'
import Threshold from '../shared/Threshold'
import { NAV } from '../../config/navigation'
import { eventConfig, hostLine } from '../../config/eventConfig'
import { officialEmail, scrollToSection } from '../../utils/links'

export default function Footer() {
  const email = officialEmail()
  const links = NAV.filter((n) => n.inNav && n.id !== 'home' && n.id !== 'sponsors')
  return (
    <footer className="relative z-2 bg-ink pb-28 sm:pb-12">
      <Threshold kind="cornice" />
      <div className="mx-auto mt-16 grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <RoyalSeal size={56} />
            <div>
              <p className="font-royal text-[clamp(1.35rem,1.2rem+0.6vw,1.6rem)] font-bold tracking-[0.16em] text-gold-warm">{eventConfig.eventName}</p>
              <p lang="sa" className="font-deva text-sand/70">
                {eventConfig.eventNameDevanagari}
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-sm font-sans text-[15px] leading-relaxed text-sand">
            A national-level Capture The Flag organised by {hostLine()}.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="type-inscription text-gold">The Kingdom</h2>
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
          <h2 className="type-inscription text-gold">Reach the court</h2>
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
      <div className="groove-t mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-3 px-5 pt-8 font-sans text-xs text-sand/75 sm:flex-row sm:px-8">
        <p>
          © {new Date().getFullYear()} {eventConfig.eventName} · {eventConfig.hostInstitution}
        </p>
        <button
          onClick={() => {
            // Chandransh : Private/sandboxed browsers mein sessionStorage throw kar sakta hai, isliye try/catch lagaya.
            try {
              localStorage.removeItem('ashwamedha:intro-seen')
              sessionStorage.setItem('ashwamedha:force-reload', '1')
            } catch {
              /* storage blocked: ignore */
            }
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
