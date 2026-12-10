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

/**
 * Format an event date. Until start times are confirmed only the day is
 * shown; afterwards the time is included.
 */
export function formatEventDate(iso, { withTime = false } = {}) {
  if (!withTime || !eventConfig.timesConfirmed) return formatDate(iso)
  return formatDate(iso, { hour: '2-digit', minute: '2-digit' })
}

/** Shorter form for tight spaces: "14 Feb 2027". */
export const formatShortDate = (iso) => formatDate(iso, { month: 'short' })

/**
 * Registration state, derived from config. The site only offers a live
 * registration button when the status is 'open' AND an official link is set.
 */
export function registrationState() {
  const link = eventConfig.registrationLinks.general
  const status = eventConfig.registrationStatus
  const canRegister = status === 'open' && !!link
  const label = canRegister ? 'Registration open' : status === 'closed' ? 'Registration closed' : 'Registration Opening Soon'
  return { link, status, canRegister, label }
}
