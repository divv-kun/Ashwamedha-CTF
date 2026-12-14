/**
 * THE ROYAL COUNCIL: the court where visitors are received. The organizing
 * committee sits in the raised central niche, the faculty and student
 * coordinators to either hand, with carved pillars standing between them.
 * Each niche has a cusped stone hood and a brass nameplate at its foot.
 * The official channels are set as nameplates along the council ledge
 * below. The evening light warms toward the sunset of the closing scene.
 * Every detail comes from config; nothing is invented.
 */
import { Mail, MapPin, Phone } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import RoyalEmblem from '../shared/RoyalEmblem'
import { ArchNiche, CarvedPillar } from '../shared/Architecture'
import { contactConfig } from '../../config/contactConfig'
import { eventConfig } from '../../config/eventConfig'
import { mailto, officialEmail } from '../../utils/links'
import { safeExternalUrl } from '../../config/ctfdConfig'

/**
 * One council niche: a cusped hood holding the emblem, a recess that grows
 * with its members, and a brass nameplate at its foot.
 */
function Niche({ title, emblem, people, delay, central = false }) {
  return (
    <Reveal delay={delay} className={`halo-host sheen-host flex h-full flex-col ${central ? '' : 'md:mt-14'}`}>
      <div className="lift mx-auto flex h-full w-full max-w-[340px] flex-col md:max-w-none">
        <ArchNiche
          w={200}
          h={central ? 150 : 136}
          cusps={central ? 11 : 9}
          rim={11}
          lit={central ? 0.16 : 0.1}
          className="w-full"
          innerClassName="flex items-end justify-center pb-3"
        >
          <span className="halo inset-x-[10%] top-0 bottom-0 rounded-t-full bg-[radial-gradient(55%_70%_at_50%_70%,rgba(255,200,130,.18),transparent)]" aria-hidden />
          <RoyalEmblem kind={emblem} className={`relative text-gold-warm ${central ? 'h-[4.5rem] w-[4.5rem]' : 'h-16 w-16'}`} />
        </ArchNiche>
        {/* the recess continues down between the jambs */}
        <div className="council-jambs flex flex-1 flex-col">
          <div className="council-recess flex flex-1 flex-col items-center px-5 pt-6 pb-6 text-center sm:px-7">
            <div className={`relative flex-1 ${central ? 'min-h-[110px] md:min-h-[170px]' : 'min-h-[90px] md:min-h-[130px]'}`}>
              {people.length ? (
                <ul className="space-y-5">
                  {people.map((p) => (
                    <li key={p.name}>
                      <p className="font-serif text-xl text-ivory">{p.name}</p>
                      {p.role && <p className="font-sans text-sm text-sand">{p.role}</p>}
                      <div className="mt-1 flex flex-wrap justify-center gap-x-4 font-sans text-sm">
                        {p.email && (
                          <a className="text-gold-warm underline-offset-4 hover:underline" href={`mailto:${p.email}`}>
                            {p.email}
                          </a>
                        )}
                        {p.phone && (
                          <a className="text-gold-warm underline-offset-4 hover:underline" href={`tel:${p.phone.replace(/\s/g, '')}`}>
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
            <div className="relative mt-6 w-full max-w-[270px]">
              <div className="brass-plate px-6 py-2.5">
                <span className="rivet absolute top-1/2 left-2.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
                <span className="rivet absolute top-1/2 right-2.5 h-1.5 w-1.5 -translate-y-1/2" aria-hidden />
                <h3 className="brass-plate-text text-center font-display text-[clamp(0.72rem,0.68rem+0.15vw,0.82rem)] leading-snug tracking-[0.12em] text-balance uppercase">{title}</h3>
                <span className="sheen" aria-hidden />
              </div>
            </div>
          </div>
        </div>
        <div className="h-3 bg-linear-to-b from-[#4a3828] to-[#2a1f16] shadow-[inset_0_1px_0_rgba(255,228,186,.18),0_14px_22px_-10px_rgba(0,0,0,.9)]" aria-hidden />
      </div>
    </Reveal>
  )
}

/** One channel on the council ledge: a brass medallion and its engraved nameplate. */
function Line({ icon: Icon, label, children }) {
  return (
    <li className="council-plate halo-host flex gap-4 px-4 py-4">
      <span className="halo inset-0 bg-[radial-gradient(70%_90%_at_20%_50%,rgba(255,200,130,.1),transparent)]" aria-hidden />
      <span className="brass-plate relative grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#3a2410]" aria-hidden>
        <Icon size={17} />
      </span>
      <div className="relative min-w-0">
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
          title="The Royal Council"
          intro={`Questions for the council? ${eventConfig.organiser} will publish its official event contacts here.`}
        />

        {/* the council: the committee raised at the centre, coordinators to either hand */}
        <div className="grid gap-10 md:grid-cols-3 md:gap-5 lg:grid-cols-[1fr_auto_1.12fr_auto_1fr] lg:gap-3">
          <div className="md:order-1">
            <Niche title="Faculty coordinators" emblem="scroll" people={contactConfig.facultyCoordinators} delay={0.12} />
          </div>
          <CarvedPillar className="pointer-events-none order-2 hidden h-full max-h-[520px] self-end opacity-75 lg:block" />
          <div className="order-first md:order-3">
            <Niche title="Organizing committee" emblem="shield" people={contactConfig.organizingCommittee} delay={0} central />
          </div>
          <CarvedPillar className="pointer-events-none order-4 hidden h-full max-h-[520px] self-end opacity-75 lg:block" />
          <div className="md:order-5">
            <Niche title="Student coordinators" emblem="quill" people={contactConfig.studentCoordinators} delay={0.2} />
          </div>
        </div>

        {/* the council ledge: official channels */}
        <Reveal delay={0.1} className="mt-12">
          <div className="stone-frame">
            <div className="carved-panel grid gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <ul className="grid gap-3 sm:grid-cols-3">
                <Line icon={Mail} label="Official email">
                  {email ? (
                    <a href={href} className="font-serif text-xl break-words text-ivory underline-offset-4 hover:text-gold-warm hover:underline">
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
                          className="stone-tile inline-block px-4 py-2 type-ui text-xs text-sand transition-[color,box-shadow] duration-300 hover:text-ivory hover:shadow-[inset_0_0_0_1px_rgba(194,160,101,.5)]"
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
