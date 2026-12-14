import { useEffect, useState } from 'react'
import { trackEvent } from '../utils/telemetry'

/** Track which section is currently in the middle band of the viewport. */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setActive(e.target.id)
            // Chandransh : Jab user kisi naye section par scroll kare toh analytics mein record karo.
            trackEvent('section_viewed', { sectionId: e.target.id })
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [ids])

  return active
}
