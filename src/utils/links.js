import { eventConfig } from '../config/eventConfig'
import { contactConfig } from '../config/contactConfig'

/** Build a mailto: link, or null if no address is configured. */
export function mailto(email, subject) {
  if (!email) return null
  const q = subject ? `?subject=${encodeURIComponent(subject)}` : ''
  return `mailto:${email}${q}`
}

export const officialEmail = () => contactConfig.email || eventConfig.officialEmail

export function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  // Move focus for keyboard and screen-reader users without a second jump.
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

export function formatDate(iso, opts) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(opts || {}),
  })
}
