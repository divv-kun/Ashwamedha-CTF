/**
 * 2D illustrated intro for devices without WebGL (or very low power),
 * and the fallback if the 3D scene fails: lamps kindle, the palace
 * doors part and golden light pours out (≈4.5 s).
 */
import { useEffect } from 'react'
import { motion } from 'framer-motion'

const DOOR_STUDS = Array.from({ length: 40 })

function Door({ side }) {
  const dir = side === 'left' ? -1 : 1
  return (
    <motion.div
      className="absolute top-0 h-full w-1/2"
      style={{ [side]: 0 }}
      initial={{ x: 0 }}
      animate={{ x: `${dir * 102}%` }}
      transition={{ delay: 1.9, duration: 1.9, ease: [0.65, 0, 0.35, 1] }}
    >
      <div
        className="relative h-full w-full border-gold/70"
        style={{
          background: 'linear-gradient(90deg,#2b190e,#3d2415 40%,#2b190e)',
          borderWidth: side === 'left' ? '0 2px 0 0' : '0 0 0 2px',
        }}
      >
        <div className="absolute inset-[6%] border-2 border-gold/50" />
        <div className="absolute inset-[6%] grid grid-cols-5 place-items-center">
          {DOOR_STUDS.map((_, i) => (
            <span key={i} className="h-2 w-2 rounded-full bg-gold/70" />
          ))}
        </div>
        <div className="absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold/70 jali-bg" />
      </div>
    </motion.div>
  )
}

export default function IntroLite({ onEnd }) {
  useEffect(() => {
    const id = setTimeout(onEnd, 4600)
    return () => clearTimeout(id)
  }, [onEnd])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b0705]" aria-hidden="true">
      {/* light behind the doors */}
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(60% 60% at 50% 55%, #fff1cf, #e4c783 35%, #7a4a1a 70%, transparent)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.2, 1] }}
        transition={{ duration: 3.8, times: [0, 0.4, 1] }}
      />
      {/* arch frame */}
      <div className="absolute inset-x-[8%] top-[6%] bottom-0 sm:inset-x-[22%]">
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-t-[50%_30%] border-[3px] border-gold/60"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4 }}
        >
          <Door side="left" />
          <Door side="right" />
        </motion.div>
      </div>
      {/* lamps */}
      {[12, 88].map((x) => (
        <motion.div
          key={x}
          className="absolute top-[42%] h-6 w-6 rounded-full"
          style={{ left: `${x}%`, background: '#ffb45a', boxShadow: '0 0 40px 18px rgba(255,170,80,.45)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.8, 1] }}
          transition={{ duration: 1.6, delay: 0.3 }}
        />
      ))}
      <motion.div
        className="absolute inset-0 bg-[#fff3d6]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1] }}
        transition={{ duration: 4.6, times: [0, 0.8, 1] }}
      />
    </div>
  )
}
