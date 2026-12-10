/**
 * Registration dialog, opened by every "Register" button.
 * Shows the confirmed terms of entry, then continues to the official
 * registration link in a new tab. No fake backend: until the official
 * link is configured it says "Registration Opening Soon".
 */
import { useEffect, useState } from 'react'
import Modal from '../shared/Modal'
import { eventConfig } from '../../config/eventConfig'
import { formatDate, registrationState } from '../../utils/links'
import { ListingPlatforms, RegistrationAction, RegistrationTerms } from './RegistrationParts'

export default function RegisterModal({ open, onClose }) {
  const [continued, setContinued] = useState(false)
  useEffect(() => {
    if (open) setContinued(false)
  }, [open])

  const reg = registrationState()
  const deadline = formatDate(eventConfig.dates.registrationDeadline)

  return (
    <Modal open={open} onClose={onClose} labelledBy="register-title" wide>
      <p className="type-inscription text-gold">Register for the quest</p>
      <h2 id="register-title" className="type-heading mt-3 text-[clamp(1.6rem,1.4rem+1vw,2rem)]">
        {eventConfig.eventFullName}
      </h2>
      <p className="type-note mt-2 text-sand/80">
        {reg.label}.{deadline && reg.canRegister && <> Deadline: {deadline}.</>}
      </p>

      <div className="mt-7">
        <RegistrationTerms compact />
      </div>

      {continued && (
        <div className="mt-6 border-l-2 border-gold pl-4 font-sans text-sm text-ivory/90" role="status">
          The official registration form has opened in a new tab. Complete it there. Your registration is only
          confirmed once you submit that form and receive the organizers' confirmation.
        </div>
      )}

      <div className="mt-8 flex flex-col gap-8">
        <RegistrationAction size="md" autoFocus onContinue={() => setContinued(true)} />
        <ListingPlatforms />
      </div>
    </Modal>
  )
}
