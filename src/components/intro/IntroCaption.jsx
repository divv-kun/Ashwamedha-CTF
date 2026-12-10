import { useEffect, useRef } from 'react'
import { animate, stagger } from 'animejs'

/** Letter-by-letter inscription reveal (anime.js owns the letters). */
export default function IntroCaption({ text, sub }) {
  const ref = useRef(null)

  useEffect(() => {
    const letters = ref.current?.querySelectorAll('[data-l]')
    if (!letters?.length) return
    const a = animate(letters, {
      opacity: [0, 1],
      translateY: [14, 0],
      filter: ['blur(8px)', 'blur(0px)'],
      delay: stagger(38),
      duration: 900,
      ease: 'outExpo',
    })
    return () => a.revert()
  }, [text])

  return (
    <div ref={ref} className="text-center select-none">
      <p className="font-display text-[clamp(1.1rem,3.2vw,2.4rem)] tracking-[0.3em] text-gold-warm uppercase">
        {[...text].map((ch, i) => (
          <span key={i} data-l className="inline-block opacity-0" style={{ whiteSpace: 'pre' }}>
            {ch}
          </span>
        ))}
      </p>
      {sub && (
        <p lang="sa" className="mt-3 font-deva text-[clamp(1.05rem,1rem+0.4vw,1.3rem)] text-sand/80">
          {sub}
        </p>
      )}
    </div>
  )
}
