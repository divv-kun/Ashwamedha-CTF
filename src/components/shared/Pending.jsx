import { TBA } from '../../config/eventConfig'

/**
 * Shows a configured value, or a clearly marked placeholder when the
 * organizers have not confirmed it yet.
 */
export default function Pending({ value, label = TBA, className = '' }) {
  if (value !== null && value !== undefined && value !== '') return <span className={className}>{value}</span>
  return (
    <span
      className={`inline-flex items-center gap-2 font-sans text-[0.8em] tracking-[0.14em] text-sand/60 uppercase ${className}`}
      title="Placeholder: awaiting confirmation from the organizers"
    >
      <span className="h-1 w-1 rotate-45 bg-gold/60" aria-hidden />
      {label}
    </span>
  )
}
