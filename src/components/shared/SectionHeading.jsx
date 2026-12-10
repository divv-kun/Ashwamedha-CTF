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
        <p className="type-inscription mb-4 text-gold">{kicker}</p>
      )}
      <h2
        id={id}
        className={`type-heading text-ivory ${
          compact ? 'text-[clamp(1.7rem,1.2rem+2.2vw,2.7rem)]' : 'text-[clamp(2rem,1.3rem+3.2vw,3.7rem)]'
        }`}
      >
        {title}
      </h2>
      {deva && (
        <p lang="sa" className="mt-2 font-deva text-[clamp(1.05rem,1rem+0.3vw,1.25rem)] text-gold/70">
          {deva}
        </p>
      )}
      <OrnamentDivider className={`${compact ? 'mt-4' : 'mt-6'} ${center ? '' : 'ml-0'}`} width={compact ? 200 : center ? 280 : 220} />
      {intro && (
        <p className="type-lede mt-6 text-sand">{intro}</p>
      )}
    </motion.header>
  )
}
