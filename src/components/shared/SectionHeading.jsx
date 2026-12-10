import { motion } from 'framer-motion'
import { OrnamentDivider } from './Ornament'

/** Section title with small-caps kicker, Devanagari accent and drawn ornament. */
export default function SectionHeading({ kicker, title, deva, intro, align = 'center', id, compact = false }) {
  const center = align === 'center'
  return (
    <motion.header
      className={`relative ${compact ? 'mb-10 sm:mb-12' : 'mb-14 sm:mb-20'} ${center ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {kicker && (
        <p className="mb-4 font-sans text-[11px] font-semibold tracking-[0.42em] text-gold uppercase">{kicker}</p>
      )}
      <h2
        id={id}
        className={`font-display leading-[1.08] font-semibold tracking-[0.06em] text-ivory ${
          compact ? 'text-[clamp(1.6rem,3.6vw,2.6rem)]' : 'text-[clamp(1.9rem,4.6vw,3.6rem)]'
        }`}
      >
        {title}
      </h2>
      {deva && (
        <p lang="sa" className="mt-3 font-deva text-lg text-gold/70">
          {deva}
        </p>
      )}
      <OrnamentDivider className={`${compact ? 'mt-4' : 'mt-6'} ${center ? '' : 'ml-0'}`} width={compact ? 200 : center ? 280 : 220} />
      {intro && (
        <p className="mt-6 font-serif text-[1.25rem] leading-relaxed text-sand sm:text-[1.4rem]">{intro}</p>
      )}
    </motion.header>
  )
}
