/**
 * THE CODE OF THE REALM: the rules as a royal proclamation, written in
 * iron-gall ink and rubric red on an aged vellum scroll, its corners
 * ruled with ornament and the decree closed with a wax seal on a ribbon.
 * Each category unfolds like a section of the manuscript. Categories come
 * from competitionConfig.rules: confirmed rules are listed, the rest say
 * "To be announced" until the organizers publish them.
 */
import { Download } from '../shared/CraftIcons'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import RoyalButton from '../shared/RoyalButton'
import WaxSeal from '../shared/WaxSeal'
import { AccordionItem } from '../shared/Accordion'
import { competitionConfig } from '../../config/competitionConfig'
import { eventConfig } from '../../config/eventConfig'

/** Scroll roller: a turned wooden rod with brass finials. */
function Roller() {
  return (
    <div className="relative z-[2] mx-auto flex h-5 w-[calc(100%+2.5rem)] -translate-x-5 items-center" aria-hidden>
      <span className="h-7 w-5 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f1dca6,#a8864a_55%,#4d3a1c)] shadow-[0_3px_6px_rgba(0,0,0,.6)]" />
      <span className="h-5 flex-1 rounded-sm bg-linear-to-b from-[#6b4422] via-[#a87443] to-[#4a2c14] shadow-[0_6px_12px_-4px_rgba(0,0,0,.8)]">
        <span className="block h-full w-full bg-[repeating-linear-gradient(90deg,transparent_0_22px,rgba(0,0,0,.12)_22px_23px)]" />
      </span>
      <span className="h-7 w-5 shrink-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f1dca6,#a8864a_55%,#4d3a1c)] shadow-[0_3px_6px_rgba(0,0,0,.6)]" />
    </div>
  )
}

/** Rubricated corner ornament: a paisley (buta) in a ruled bracket. */
function Corner({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={`pointer-events-none absolute h-12 w-12 sm:h-16 sm:w-16 ${className}`} aria-hidden fill="none" stroke="#7a2620" strokeOpacity="0.6">
      <path d="M4 60 V10 Q4 4 10 4 H60" strokeWidth="1" />
      <path d="M10 60 V16 Q10 10 16 10 H60" strokeWidth="0.6" />
      <path d="M18 34 Q14 22 24 18 Q34 16 34 26 Q34 32 28 32 Q24 32 24 28" strokeWidth="1" />
      <path d="M18 34 Q20 42 28 44" strokeWidth="0.8" />
      <circle cx="28" cy="27" r="1.4" fill="#7a2620" fillOpacity="0.6" stroke="none" />
      <path d="M40 16 l3 3 l-3 3 l-3 -3 z M16 40 l3 3 l-3 3 l-3 -3 z" fill="#7a2620" fillOpacity="0.45" stroke="none" />
    </svg>
  )
}

export default function Rules() {
  return (
    <section id="rules" aria-labelledby="rules-title" className="env-parchment relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHeading id="rules-title" kicker="Competition rules" title="The Code of the Realm" />

        <Reveal>
          <div className="relative">
            <Roller />
            <div className="vellum relative -my-1 px-6 pt-14 pb-36 sm:px-16 sm:pt-16">
              <Corner className="top-5 left-5" />
              <Corner className="top-5 right-5 -scale-x-100" />
              <Corner className="bottom-5 left-5 -scale-y-100" />
              <Corner className="right-5 bottom-5 -scale-100" />

              <div className="relative z-[1]">
                <p lang="sa" className="ink-rubric text-center font-deva text-xl">॥ राजाज्ञा ॥</p>
                <p className="ink mx-auto mt-3 max-w-lg text-center font-serif text-[1.3rem] leading-snug italic">
                  By order of the organizing court, all who enter the arena shall abide by the following decree.
                </p>
                <svg viewBox="0 0 120 12" className="mx-auto mt-6 block w-28" aria-hidden fill="none" stroke="#7a2620" strokeOpacity="0.55">
                  <path d="M2 6 H48 M72 6 H118" strokeWidth="0.8" />
                  <path d="M60 1 L65 6 L60 11 L55 6 Z" strokeWidth="1" />
                </svg>

                <div className="mt-8 border-t border-[rgba(116,38,28,.22)]">
                  {competitionConfig.rules.map((r, i) => (
                    <AccordionItem key={r.id} title={r.title} index={i} variant="vellum">
                      {r.items.length ? (
                        <ol className="list-[lower-roman] space-y-1.5 pl-5 marker:text-[#7a2620]">
                          {r.items.map((it, k) => (
                            <li key={k}>{it}</li>
                          ))}
                        </ol>
                      ) : (
                        <p className="italic opacity-75">To be announced by the organizers.</p>
                      )}
                    </AccordionItem>
                  ))}
                </div>

                <div className="mt-12 flex flex-col items-center gap-4">
                  {eventConfig.rulebookPdf ? (
                    <RoyalButton href={eventConfig.rulebookPdf} download>
                      <Download size={14} aria-hidden /> Download official rulebook
                    </RoyalButton>
                  ) : (
                    <p className="type-note ink-soft">The official rulebook (PDF) will be published here.</p>
                  )}
                </div>
              </div>

              {/* the seal, pressed over a silk ribbon at the foot of the decree */}
              <div className="absolute bottom-5 left-1/2 z-[1] -translate-x-1/2" aria-hidden>
                <svg viewBox="0 0 80 70" className="absolute top-[52%] left-1/2 w-20 -translate-x-1/2">
                  <path d="M30 0 L18 66 L28 58 L34 68 L40 4 Z" fill="#6a1a2a" />
                  <path d="M50 0 L62 66 L52 58 L46 68 L40 4 Z" fill="#7d2234" />
                </svg>
                <WaxSeal size={92} className="relative drop-shadow-[0_8px_10px_rgba(0,0,0,.45)]" />
              </div>
            </div>
            <Roller />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
