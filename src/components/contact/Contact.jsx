/**
 * THE ROYAL COURT: organizers, coordinators, official contact,
 * address and map. Every detail comes from config; nothing is invented.
 */
import { Mail, MapPin, Phone } from 'lucide-react'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import { FramedPanel } from '../shared/Ornament'
import { contactConfig } from '../../config/contactConfig'
import { eventConfig } from '../../config/eventConfig'
import { mailto, officialEmail } from '../../utils/links'

function People({ title, people }) {
  return (
    <div>
      <h3 className="font-display text-sm tracking-[0.3em] text-gold uppercase">{title}</h3>
      {people.length ? (
        <ul className="mt-4 space-y-4">
          {people.map((p) => (
            <li key={p.name} className="border-l border-gold/30 pl-4">
              <p className="font-serif text-xl text-ivory">{p.name}</p>
              {p.role && <p className="font-sans text-sm text-sand">{p.role}</p>}
              <div className="mt-1 flex flex-wrap gap-x-4 font-sans text-sm">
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
        <p className="mt-4">
          <Pending value={null} />
        </p>
      )}
    </div>
  )
}

export default function Contact() {
  const email = officialEmail()
  const href = mailto(email, contactConfig.contactSubject)

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="contact-title"
          kicker="Contact the organizers"
          title="The Royal Court"
          intro="Questions for the court? The chamberlains are at your service."
        />

        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <FramedPanel className="manuscript grid gap-10 border border-gold/25 px-7 py-10 sm:grid-cols-2 sm:px-10">
              <People title="Organizing committee" people={contactConfig.organizingCommittee} />
              <People title="Faculty coordinators" people={contactConfig.facultyCoordinators} />
              <div className="sm:col-span-2">
                <People title="Student coordinators" people={contactConfig.studentCoordinators} />
              </div>
            </FramedPanel>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col gap-6">
            <ul className="space-y-5">
              <li className="flex gap-4">
                <Mail className="mt-1 shrink-0 text-gold" size={18} aria-hidden />
                <div>
                  <p className="font-sans text-[10px] tracking-[0.3em] text-sand uppercase">Official email</p>
                  {email ? (
                    <a href={href} className="font-serif text-xl text-ivory hover:text-gold-warm">
                      {email}
                    </a>
                  ) : (
                    <Pending value={null} />
                  )}
                </div>
              </li>
              <li className="flex gap-4">
                <Phone className="mt-1 shrink-0 text-gold" size={18} aria-hidden />
                <div>
                  <p className="font-sans text-[10px] tracking-[0.3em] text-sand uppercase">Phone</p>
                  {contactConfig.phones.length ? (
                    contactConfig.phones.map((p) => (
                      <a key={p} href={`tel:${p.replace(/\s/g, '')}`} className="block font-serif text-xl text-ivory hover:text-gold-warm">
                        {p}
                      </a>
                    ))
                  ) : (
                    <Pending value={null} />
                  )}
                </div>
              </li>
              <li className="flex gap-4">
                <MapPin className="mt-1 shrink-0 text-gold" size={18} aria-hidden />
                <div>
                  <p className="font-sans text-[10px] tracking-[0.3em] text-sand uppercase">Address</p>
                  <address className="font-serif text-xl text-ivory not-italic">
                    <Pending value={contactConfig.address} />
                  </address>
                </div>
              </li>
            </ul>

            {eventConfig.socialLinks.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {eventConfig.socialLinks.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block border border-gold/30 px-4 py-2 font-sans text-xs tracking-[0.2em] text-sand uppercase hover:border-gold hover:text-ivory"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <div>
              {href ? (
                <RoyalButton href={href}>Contact us</RoyalButton>
              ) : (
                <RoyalButton disabled aria-disabled="true">
                  Contact us
                </RoyalButton>
              )}
            </div>

            {eventConfig.mapEmbedUrl && (
              <iframe
                title="Venue map"
                src={eventConfig.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border border-gold/25 grayscale-[.4] sepia-[.3]"
              />
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
