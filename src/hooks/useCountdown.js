import { useEffect, useState } from 'react'

function useNow(active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

function split(diff) {
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  }
}

/** Live countdown to an ISO date. Returns null when the date is missing or invalid. */
export function useCountdown(iso) {
  const target = iso ? new Date(iso).getTime() : NaN
  const now = useNow(!Number.isNaN(target))
  if (Number.isNaN(target)) return null
  return split(Math.max(0, target - now))
}

/**
 * Countdown to whichever milestone comes next. Re-evaluated every tick,
 * so when one milestone passes it moves on to the following one by
 * itself (no reload needed). Returns { milestone, ...parts } or null
 * once every dated milestone has passed.
 *
 * @param {{ key: string, iso: string|null }[]} milestones
 */
export function useNextMilestone(milestones) {
  const dated = milestones
    .map((m) => ({ ...m, t: m.iso ? new Date(m.iso).getTime() : NaN }))
    .filter((m) => !Number.isNaN(m.t))
  const now = useNow(dated.length > 0)
  const next = dated.filter((m) => m.t > now).sort((a, b) => a.t - b.t)[0]
  if (!next) return null
  return { milestone: next, ...split(next.t - now) }
}
