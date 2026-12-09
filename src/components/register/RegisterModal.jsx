/**
 * Registration flow:
 *   1. choose a track
 *   2. continue to the official portal for that track (opens in a new tab)
 *   3. a clear next-step message
 * No fake backend: if a link is not configured yet, the visitor is told
 * that registration has not opened.
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ExternalLink, ArrowLeft } from 'lucide-react'
import Modal from '../shared/Modal'
import RoyalButton from '../shared/RoyalButton'
import { tracksConfig } from '../../config/tracksConfig'
import { eventConfig } from '../../config/eventConfig'
import TrackEmblem from '../tracks/TrackEmblem'
import { formatDate } from '../../utils/links'

const statusCopy = {
  upcoming: 'Registration has not opened yet.',
  open: 'Registration is open.',
  closed: 'Registration has closed.',
}

export default function RegisterModal({ open, onClose, initialTrack }) {
  const [trackId, setTrackId] = useState(initialTrack)
  const [continued, setContinued] = useState(false)

  useEffect(() => {
    if (open) {
      setTrackId(initialTrack)
      setContinued(false)
    }
  }, [open, initialTrack])

  const track = tracksConfig.find((t) => t.id === trackId)
  const link = track ? track.registrationUrl || eventConfig.registrationLinks.general : null
  const status = eventConfig.registrationStatus
  const canRegister = status === 'open' && !!link
  const deadline = formatDate(eventConfig.dates.registrationDeadline)

  return (
    <Modal open={open} onClose={onClose} labelledBy="register-title" wide>
      <p className="font-sans text-[11px] font-semibold tracking-[0.42em] text-gold uppercase">
        Register for the quest
      </p>
      <h2 id="register-title" className="mt-3 font-display text-2xl font-semibold tracking-wide sm:text-3xl">
        {track ? track.name : 'Choose your path'}
      </h2>
      <p className="mt-2 font-sans text-sm text-sand/80">
        {statusCopy[status]}
        {deadline && status === 'open' && <> Deadline: {deadline}.</>}
      </p>

      <AnimatePresence mode="wait">
        {!track ? (
          <motion.ul
            key="pick"
            className="mt-8 grid gap-3"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            {tracksConfig.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => setTrackId(t.id)}
                  className="group flex w-full items-center gap-5 border border-gold/25 bg-black/20 p-4 text-left transition-colors hover:border-gold/70 hover:bg-maroon/30"
                >
                  <TrackEmblem kind={t.emblem} className="h-12 w-12 shrink-0 text-gold" />
                  <span className="flex-1">
                    <span className="block font-display text-base tracking-wider text-ivory">{t.name}</span>
                    <span className="mt-1 block font-sans text-sm text-sand/80">{t.audience}</span>
                  </span>
                  <ArrowRight size={18} className="text-gold transition-transform group-hover:translate-x-1" />
                </button>
              </li>
            ))}
          </motion.ul>
        ) : (
          <motion.div
            key="go"
            className="mt-8"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
          >
            <div className="flex items-start gap-5 border border-gold/25 bg-black/20 p-5">
              <TrackEmblem kind={track.emblem} className="h-14 w-14 shrink-0 text-gold" />
              <div>
                <p className="font-serif text-lg text-sand italic">{track.epithet}</p>
                <p className="mt-1 font-sans text-sm text-ivory/85">{track.audience}</p>
              </div>
            </div>

            {canRegister ? (
              continued ? (
                <div className="mt-6 border-l-2 border-gold pl-4 font-sans text-sm text-ivory/90" role="status">
                  The official registration form has opened in a new tab. Complete it there. Your registration is
                  only confirmed once you submit that form and receive the organizers' confirmation.
                </div>
              ) : (
                <p className="mt-6 font-sans text-sm text-sand/80">
                  You will continue to the official registration form in a new tab.
                </p>
              )
            ) : (
              <div className="mt-6 border-l-2 border-gold/60 pl-4 font-sans text-sm text-ivory/85" role="status">
                {status === 'closed'
                  ? 'Registration for this edition has closed.'
                  : 'The registration portal will be announced soon. Please check back here.'}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {canRegister ? (
                <RoyalButton href={link} onClick={() => setContinued(true)} data-autofocus>
                  Continue to registration <ExternalLink size={14} aria-hidden />
                </RoyalButton>
              ) : (
                <RoyalButton disabled aria-disabled="true">
                  {status === 'closed' ? 'Registration closed' : 'Opening soon'}
                </RoyalButton>
              )}
              {!initialTrack && (
                <button
                  onClick={() => setTrackId(null)}
                  className="inline-flex items-center gap-2 font-sans text-xs tracking-[0.2em] text-sand uppercase hover:text-ivory"
                >
                  <ArrowLeft size={14} /> Other tracks
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}
