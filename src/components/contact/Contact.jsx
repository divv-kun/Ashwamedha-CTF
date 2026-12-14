/**
 * THE ROYAL COURT: an open council court. Organizers and coordinators sit
 * in three carved niches with brass nameplates; the official channels run
 * along a carved ledge below. The evening light warms toward the sunset
 * of the closing scene. Every detail comes from config; nothing is invented.
 */
import { Mail, MapPin, Phone } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import RoyalEmblem from '../shared/RoyalEmblem'
import { contactConfig } from '../../config/contactConfig'
import { eventConfig } from '../../config/eventConfig'
import { mailto, officialEmail } from '../../utils/links'
import { safeExternalUrl } from '../../config/ctfdConfig'

/** One council niche: emblem in the recess, the members below it, a brass nameplate at its foot. */
function Niche({ title, emblem, people, delay }) {
  return (
    <Reveal delay={delay} className="alcove flex h-full flex-col" style={{ borderRadius: '50% 50% 4px 4px / 150px 150px 4px 4px' }}>
      <div
        className="alcove-recess flex min-h-[300px] flex-1 md:min-h-[400px] flex-col items-center px-5 pt-20 pb-6 text-center sm:px-7"
        style={{ borderRadius: '50% 50% 3px 3px / 144px 144px 3px 3px' }}
      >
        {/* lamp glow falling from the niche head */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-full bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,200,130,.12),transparent)]" aria-hidden />
        <RoyalEmblem kind={emblem} className="relative h-16 w-16 text-gold-warm" />
        <div className="relative mt-6 flex-1">
          {people.length ? (
            <ul className="space-y-5">
              {people.map((p) => (
                <li key={p.name}>
                  <p className="font-serif text-xl text-ivory">{p.name}</p>
                  {p.role && <p className="font-sans text-sm text-sand">{p.role}</p>}
                  <div className="mt-1 flex flex-wrap justify-center gap-x-4 font-sans text-sm">
                    {p.email && (
                      <a className="text-gold-warm hover:underline" href={`mailto:${p.email}`}>
                        {p.email}
                      </a>
                    )}
                    {p.phone && (
                      <a className="text-gold-warm hover:underline" href={`tel:${p.phone.replace(/\s/g, '')}`}>
                        {p.phone}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pt-2">
              <Pending value={null} />
            </p>
          )}
        </div>
        {/* engraved brass nameplate */}
        <div className="brass-plate relative mt-8 w-full max-w-[270px] px-7 py-2.5">
          <span className="rivet absolute top-1/2 left-2.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
          <span className="rivet absolute top-1/2 right-2.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
          <h3 className="brass-plate-text font-display text-[0.82rem] tracking-[0.14em] whitespace-nowrap uppercase">{title}</h3>
        </div>
      </div>
    </Reveal>
  )
}

/** One line of the official contact ledge. */
function Line({ icon: Icon, label, children }) {
  return (
    <li className="flex gap-4">
      <span className="stone-tile grid h-10 w-10 shrink-0 place-items-center rounded-full text-gold" aria-hidden>
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="type-label text-sand">{label}</p>
        {children}
      </div>
    </li>
  )
}

export default function Contact() {
  const email = officialEmail()
  const href = mailto(email, contactConfig.contactSubject)

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-36">
      {/* an open court: evening light already warming the far end, leading into the sunset beyond */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(180deg,transparent,rgba(74,26,18,.28)_60%,rgba(23,20,17,1))]" />
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-[radial-gradient(50%_60%_at_50%_100%,rgba(233,164,86,.14),transparent_70%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="contact-title"
          kicker="Contact the organizers"
          title="The Royal Court"
          intro={`Questions for the court? ${eventConfig.organiser} will publish its official event contacts here.`}
        />

        <div className="grid gap-6 md:grid-cols-3">
          <Niche title="Organizing committee" emblem="shield" people={contactConfig.organizingCommittee} delay={0} />
          <Niche title="Faculty coordinators" emblem="scroll" people={contactConfig.facultyCoordinators} delay={0.1} />
          <Niche title="Student coordinators" emblem="quill" people={contactConfig.studentCoordinators} delay={0.2} />
        </div>

        {/* the council ledge: official channels */}
        <Reveal delay={0.1} className="mt-10">
          <div className="stone-frame">
            <div className="carved-panel grid gap-8 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center">
              <ul className="grid gap-6 sm:grid-cols-3">
                <Line icon={Mail} label="Official email">
                  {email ? (
                    <a href={href} className="font-serif text-xl break-words text-ivory hover:text-gold-warm">
                      {email}
                    </a>
                  ) : (
                    <Pending value={null} />
                  )}
                </Line>
                <Line icon={Phone} label="Phone">
                  {contactConfig.phones.length ? (
                    contactConfig.phones.map((p) => (
                      <a key={p} href={`tel:${p.replace(/\s/g, '')}`} className="block font-serif text-xl text-ivory hover:text-gold-warm">
                        {p}
                      </a>
                    ))
                  ) : (
                    <Pending value={null} />
                  )}
                </Line>
                <Line icon={MapPin} label="Address">
                  <address className="font-serif text-lg leading-snug text-ivory not-italic">
                    <Pending value={contactConfig.address} />
                  </address>
                </Line>
              </ul>
              <div className="flex flex-col items-start gap-4 lg:items-end">
                {href ? (
                  <RoyalButton href={href}>Contact us</RoyalButton>
                ) : (
                  <RoyalButton disabled aria-disabled="true">
                    Contact us
                  </RoyalButton>
                )}
                {eventConfig.socialLinks.length > 0 && (
                  <ul className="flex flex-wrap gap-3">
                    {eventConfig.socialLinks.map((s) => (
                      <li key={s.url}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="stone-tile inline-block px-4 py-2 type-ui text-xs text-sand hover:text-ivory"
                        >
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        {safeExternalUrl(eventConfig.mapEmbedUrl) && (
          <Reveal delay={0.15} className="mt-8">
            {/* Chandransh : Map iframe par sandbox aur safeExternalUrl lagaya hai. */}
            <iframe
              title="Venue map"
              src={safeExternalUrl(eventConfig.mapEmbedUrl)}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-72 w-full border-[8px] border-stone-light grayscale-[.4] sepia-[.3]"
            />
          </Reveal>
        )}
      </div>
    </section>
  )
}
