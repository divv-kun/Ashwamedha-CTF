/**
 * The Herald's Tower: a carved proclamation with a live countdown to the
 * next configured milestone, and the list of important dates. With no
 * dates configured, it shows the configured announcement instead.
 */
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import Reveal from '../shared/Reveal'
import { FramedPanel } from '../shared/Ornament'
import { eventConfig } from '../../config/eventConfig'
import { useCountdown } from '../../hooks/useCountdown'
import { formatDate } from '../../utils/links'

const MILESTONES = [
  { key: 'registrationOpens', label: 'Registration opens' },
  { key: 'registrationDeadline', label: 'Registration deadline' },
  { key: 'qualifierRound', label: 'Qualifier round' },
  { key: 'finalRound', label: 'Final round' },
  { key: 'eventConclusion', label: 'Event conclusion' },
]

function nextMilestone() {
  const now = Date.now()
  return MILESTONES.map((m) => ({ ...m, iso: eventConfig.dates[m.key] }))
    .filter((m) => m.iso && new Date(m.iso).getTime() > now)
    .sort((a, b) => new Date(a.iso) - new Date(b.iso))[0]
}

function Unit({ v, label }) {
  return (
    <div className="flex flex-col items-center">
      <span className="relative grid h-20 w-16 place-items-center border border-gold/30 bg-[#140d09] font-display text-4xl font-semibold text-gold-warm tabular-nums sm:h-28 sm:w-24 sm:text-6xl">
        {String(v).padStart(2, '0')}
        <span className="absolute inset-x-0 top-1/2 h-px bg-black/50" aria-hidden />
      </span>
      <span className="mt-3 font-sans text-[10px] tracking-[0.3em] text-sand uppercase">{label}</span>
    </div>
  )
}

export default function ImportantDates() {
  const next = nextMilestone()
  const cd = useCountdown(next?.iso)

  return (
    <section id="dates" aria-labelledby="dates-title" className="sandstone relative overflow-hidden py-28 sm:py-36">
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="dates-title" kicker="Important dates" title="The Royal Proclamation" deva="घोषणा" />

        <Reveal>
          <FramedPanel className="mx-auto max-w-4xl border border-gold/30 bg-[#1a120c]/80 px-6 py-12 text-center sm:px-12">
            {cd && next ? (
              <>
                <p className="font-serif text-xl text-sand italic sm:text-2xl">
                  Until the <span className="text-gold-warm not-italic">{next.label.toLowerCase()}</span>
                </p>
                <div className="mt-8 flex justify-center gap-3 sm:gap-6" role="timer" aria-live="off">
                  <Unit v={cd.days} label="Days" />
                  <Unit v={cd.hours} label="Hours" />
                  <Unit v={cd.minutes} label="Minutes" />
                  <Unit v={cd.seconds} label="Seconds" />
                </div>
                <p className="mt-6 font-sans text-sm text-sand/70">{formatDate(next.iso, { hour: '2-digit', minute: '2-digit' })}</p>
              </>
            ) : (
              <>
                <p className="font-display text-xs tracking-[0.5em] text-gold uppercase">Hear ye</p>
                <p className="mt-5 font-serif text-[clamp(1.5rem,3.6vw,2.4rem)] leading-snug text-ivory italic">
                  {eventConfig.dateAnnouncement}
                </p>
              </>
            )}
          </FramedPanel>
        </Reveal>

        <ol className="mx-auto mt-14 grid max-w-5xl gap-px bg-gold/15 sm:grid-cols-5">
          {MILESTONES.map((m, i) => (
            <Reveal as="li" key={m.key} delay={i * 0.06} className="bg-charcoal px-5 py-6 text-center">
              <p className="font-sans text-[10px] tracking-[0.25em] text-gold uppercase">{m.label}</p>
              <p className="mt-2 font-serif text-lg text-ivory">
                <Pending value={formatDate(eventConfig.dates[m.key])} />
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
