/**
 * The Herald's Tower: a carved proclamation with a live countdown to the
 * next dated milestone (it moves on to the following one by itself when
 * a milestone passes). The milestones themselves stand as carved markers
 * in the Trials corridor.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import { FramedPanel } from '../shared/Ornament'
import { eventConfig } from '../../config/eventConfig'
import { competitionConfig } from '../../config/competitionConfig'
import { useNextMilestone } from '../../hooks/useCountdown'
import { formatEventDate } from '../../utils/links'

const MILESTONES = competitionConfig.milestones.map((m) => ({ ...m, iso: eventConfig.dates[m.key] }))

function Unit({ v, label }) {
  return (
    <div className="flex flex-col items-center">
      <span className="recess relative grid h-20 w-16 place-items-center font-display text-[clamp(2.2rem,1.4rem+3.2vw,3.75rem)] text-gold-warm tabular-nums sm:h-28 sm:w-24">
        {String(v).padStart(2, '0')}
        <span className="absolute inset-x-0 top-1/2 h-px bg-black/50" aria-hidden />
      </span>
      <span className="type-label mt-3 text-sand">{label}</span>
    </div>
  )
}

export default function ImportantDates() {
  const cd = useNextMilestone(MILESTONES)
  const next = cd?.milestone

  return (
    <section id="dates" aria-labelledby="dates-title" className="env-sandstone relative overflow-hidden py-20 sm:py-24">
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="dates-title" compact kicker="Important dates" title="The Royal Proclamation" deva="घोषणा" />

        <Reveal>
          <FramedPanel outer="mx-auto max-w-4xl" className="px-6 py-12 text-center sm:px-12">
            {cd ? (
              <>
                <p className="font-serif text-xl text-sand italic sm:text-2xl">
                  Until the <span className="text-gold-warm not-italic">{next.label}</span>
                </p>
                <div className="mt-8 flex justify-center gap-3 sm:gap-6" role="timer" aria-live="off" aria-label={`Countdown to the ${next.label}`}>
                  <Unit v={cd.days} label="Days" />
                  <Unit v={cd.hours} label="Hours" />
                  <Unit v={cd.minutes} label="Minutes" />
                  <Unit v={cd.seconds} label="Seconds" />
                </div>
                <p className="type-note mt-6 text-sand/70">
                  {formatEventDate(next.iso, { withTime: true })}
                  {next.place ? ` · ${next.place}` : ''}
                  {!eventConfig.timesConfirmed && ' · Start time to be announced'}
                </p>
              </>
            ) : (
              <>
                <p className="type-inscription tracking-[0.5em] text-gold">Hear ye</p>
                <p className="mt-5 font-serif text-[clamp(1.5rem,3.6vw,2.4rem)] leading-snug text-ivory italic">
                  {eventConfig.dateAnnouncement}
                </p>
              </>
            )}
          </FramedPanel>
        </Reveal>

      </div>
    </section>
  )
}
