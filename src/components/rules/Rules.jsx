/**
 * THE CODE OF THE REALM: rules styled as a royal decree. Categories come
 * from competitionConfig.rules; empty ones say so plainly.
 */
import { Download } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import RoyalSeal from '../shared/RoyalSeal'
import { AccordionItem } from '../shared/Accordion'
import { competitionConfig } from '../../config/competitionConfig'
import { eventConfig } from '../../config/eventConfig'

export default function Rules() {
  return (
    <section id="rules" aria-labelledby="rules-title" className="env-parchment relative py-24 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHeading id="rules-title" kicker="Competition rules" title="The Code of the Realm" deva="राजाज्ञा" />

        <Reveal>
          <div className="relative">
            {/* decree scroll rollers */}
            <div className="mx-auto h-4 w-[calc(100%+2rem)] -translate-x-4 rounded-full bg-linear-to-b from-[#5e4522] via-[#a8864a] to-[#45301a] shadow-[0_6px_12px_-4px_rgba(0,0,0,.8)]" aria-hidden />
            <div className="parchment relative border-x border-black/50 px-6 py-10 sm:px-14 sm:py-14">
              <p className="text-center font-serif text-xl text-sand italic">
                By order of the organizing court, all who enter the arena shall abide by the following decree.
              </p>
              <div className="mt-10">
                {competitionConfig.rules.map((r, i) => (
                  <AccordionItem key={r.id} title={r.title} index={i}>
                    {r.items.length ? (
                      <ol className="list-[lower-roman] space-y-2 pl-5 marker:text-gold">
                        {r.items.map((it, k) => (
                          <li key={k}>{it}</li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sand/70 italic">To be published by the organizers.</p>
                    )}
                  </AccordionItem>
                ))}
              </div>
              <div className="mt-12 flex flex-col items-center gap-4">
                <RoyalSeal size={72} />
                {eventConfig.rulebookPdf ? (
                  <RoyalButton href={eventConfig.rulebookPdf} variant="ghost" download>
                    <Download size={14} aria-hidden /> Download official rulebook
                  </RoyalButton>
                ) : (
                  <p className="font-sans text-xs tracking-wider text-sand/60">The official rulebook (PDF) will be published here.</p>
                )}
              </div>
            </div>
            <div className="mx-auto h-4 w-[calc(100%+2rem)] -translate-x-4 rounded-full bg-linear-to-b from-[#5e4522] via-[#a8864a] to-[#45301a] shadow-[0_6px_12px_-4px_rgba(0,0,0,.8)]" aria-hidden />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
