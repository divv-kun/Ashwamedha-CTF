/**
 * The foundation stone of the palace: the seal and name carved at the
 * centre as a dedication, the kingdom's chambers inscribed to one side and
 * the court's contact to the other, over a faint carved jali screen. The
 * bottom rail holds the interface-sound switch and the journey replay.
 */
import RoyalSeal from '../shared/RoyalSeal'
import Threshold from '../shared/Threshold'
import { OrnamentDivider } from '../shared/Ornament'
import { NAV } from '../../config/navigation'
import { eventConfig, hostLine } from '../../config/eventConfig'
import { officialEmail, scrollToSection } from '../../utils/links'
import { uiSound, useUiSoundsPref } from '../../audio/uiSounds'

/** An inscribed link: a small brass diamond appears beside it on hover or focus. */
function Inscribed({ href, onClick, children, external = false, align = 'left' }) {
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group relative inline-block font-display text-[0.92rem] tracking-[0.14em] text-ivory/70 uppercase transition-colors duration-300 hover:text-gold-warm focus-visible:text-gold-warm"
    >
      {/* hangs in the margin, so it never shifts the text */}
      <span
        className={`absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border border-gold/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 ${
          align === 'right' ? '-right-4' : '-left-4'
        }`}
        aria-hidden
      />
      {children}
    </a>
  )
}

export default function Footer() {
  const email = officialEmail()
  const links = NAV.filter((n) => n.inNav && n.id !== 'home' && n.id !== 'sponsors')
  const [uiOn, setUiOn] = useUiSoundsPref()

  return (
    <footer className="relative z-2 overflow-hidden bg-ink pb-28 sm:pb-12">
      <Threshold kind="cornice" />
      {/* a carved jali screen, fading into the dark */}
      <div
        className="jali-bg pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ maskImage: 'radial-gradient(60% 70% at 50% 30%, black, transparent)', WebkitMaskImage: 'radial-gradient(60% 70% at 50% 30%, black, transparent)' }}
        aria-hidden
      />

      <div className="relative mx-auto mt-16 grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-10">
        {/* the dedication */}
        <div className="flex flex-col items-center text-center md:order-2 md:px-6">
          <RoyalSeal size={76} />
          <p className="mt-5 font-royal text-[clamp(1.5rem,1.3rem+0.8vw,1.9rem)] font-bold tracking-[0.18em] text-gold-warm">{eventConfig.eventName}</p>
          <p lang="sa" className="font-deva text-lg text-sand/75">
            {eventConfig.eventNameDevanagari}
          </p>
          <OrnamentDivider className="mt-4" width={180} />
          <p className="mt-4 max-w-xs font-serif text-[1.1rem] leading-snug text-sand italic">
            A national-level Capture The Flag organised by {hostLine()}.
          </p>
        </div>

        <nav aria-label="Footer" className="md:order-1">
          <h2 className="type-inscription text-gold">The Kingdom</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
            {links.map((n) => (
              <li key={n.id}>
                <Inscribed
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    uiSound('press')
                    scrollToSection(n.id)
                  }}
                >
                  {n.label}
                </Inscribed>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:order-3 md:text-right">
          <h2 className="type-inscription text-gold">Reach the court</h2>
          <p className="mt-5 font-serif text-lg text-ivory/80">
            {email ? (
              <a href={`mailto:${email}`} className="underline-offset-4 transition-colors hover:text-gold-warm hover:underline">
                {email}
              </a>
            ) : (
              <span className="text-sand/75 italic">Official email: to be announced</span>
            )}
          </p>
          {eventConfig.socialLinks.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
              {eventConfig.socialLinks.map((s) => (
                <li key={s.url}>
                  <Inscribed href={s.url} external align="right">
                    {s.label}
                  </Inscribed>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="groove-t relative mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-4 px-5 pt-8 font-sans text-xs text-sand/75 sm:flex-row sm:px-8">
        <p>
          © {new Date().getFullYear()} {eventConfig.eventName} · {eventConfig.hostInstitution}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 whitespace-nowrap">
          <button
            onClick={() => {
              setUiOn(!uiOn)
              if (!uiOn) uiSound('press')
            }}
            aria-pressed={uiOn}
            className="group flex items-center gap-2.5 tracking-[0.2em] uppercase transition-colors hover:text-gold-warm"
          >
            {/* a small brass switch: the bead sits right when on */}
            <span className={`relative h-3.5 w-7 rounded-full border transition-colors duration-300 ${uiOn ? 'border-gold/70 bg-maroon' : 'border-sand/40'}`} aria-hidden>
              <span className={`rivet absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 transition-[left] duration-300 ${uiOn ? 'left-[15px]' : 'left-[2px]'}`} />
            </span>
            Interface sounds
          </button>
          <button
            onClick={() => {
              // Chandransh : Private/sandboxed browsers mein sessionStorage throw kar sakta hai, isliye try/catch lagaya.
              try {
                sessionStorage.removeItem('ashwamedha:intro-seen')
              } catch {
                /* storage blocked: ignore */
              }
              window.location.reload()
            }}
            className="tracking-[0.2em] uppercase transition-colors hover:text-gold-warm"
          >
            Replay the journey
          </button>
        </div>
      </div>
    </footer>
  )
}
