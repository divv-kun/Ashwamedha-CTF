/**
 * Line emblems for each challenge chamber. Paths marked data-draw are
 * re-inscribed by anime.js on hover.
 */
const E = {
  web: (
    <>
      <path data-draw d="M14 54 V30 Q14 12 32 10 Q50 12 50 30 V54" />
      <path data-draw d="M20 54 V32 Q20 18 32 16 Q44 18 44 32 V54" />
      <circle cx="32" cy="30" r="2.5" fill="currentColor" />
      <circle cx="24" cy="42" r="2" fill="currentColor" />
      <circle cx="40" cy="42" r="2" fill="currentColor" />
      <path data-draw d="M32 30 L24 42 M32 30 L40 42 M24 42 H40" />
      <path data-draw d="M8 54 H56" />
    </>
  ),
  crypto: (
    <>
      <path data-draw d="M16 12 H44 a4 4 0 0 1 4 4 V48 a4 4 0 0 1 -4 4 H20 a4 4 0 0 1 -4 -4 Z" />
      <path data-draw d="M22 22 h4 M30 22 h10 M22 30 h12 M38 30 h4 M22 38 h6 M32 38 h8" />
      <circle data-draw cx="44" cy="46" r="7" />
      <path data-draw d="M44 42 V46 L46 48" />
    </>
  ),
  forensics: (
    <>
      <circle data-draw cx="27" cy="27" r="14" />
      <path data-draw d="M37 37 L52 52" strokeWidth="3" />
      <path data-draw d="M21 30 Q21 21 27 21 Q33 21 33 30" />
      <path data-draw d="M24 33 Q24 25 27 25 Q30 25 30 33" />
      <path data-draw d="M18 26 Q19 17 27 17 Q35 17 36 26" />
    </>
  ),
  network: (
    <>
      <circle data-draw cx="32" cy="32" r="20" />
      <circle cx="32" cy="12" r="3" fill="currentColor" />
      <circle cx="49" cy="42" r="3" fill="currentColor" />
      <circle cx="15" cy="42" r="3" fill="currentColor" />
      <circle cx="32" cy="32" r="4" fill="currentColor" />
      <path data-draw d="M32 12 V32 L49 42 M32 32 L15 42" />
      <path data-draw d="M32 4 V8 M56 46 L52 44 M8 46 L12 44" />
    </>
  ),
  reversing: (
    <>
      <circle data-draw cx="24" cy="26" r="10" />
      <circle data-draw cx="24" cy="26" r="3.5" />
      <path data-draw d="M24 12 V16 M24 36 V40 M10 26 H14 M34 26 H38 M14 16 L17 19 M31 33 L34 36 M14 36 L17 33 M31 19 L34 16" />
      <circle data-draw cx="42" cy="44" r="8" />
      <circle cx="42" cy="44" r="2.5" fill="currentColor" />
      <path data-draw d="M42 33 V36 M42 52 V55 M31 44 H34 M50 44 H53" />
    </>
  ),
  pwn: (
    <>
      <path data-draw d="M12 20 H52 V48 H12 Z" />
      <path data-draw d="M12 28 H52 M12 38 H52 M24 20 V48 M40 20 V48" opacity="0.6" />
      <path data-draw d="M30 14 L34 26 L28 32 L36 52" strokeWidth="2.2" />
    </>
  ),
  osint: (
    <>
      <path data-draw d="M6 32 Q32 8 58 32 Q32 56 6 32 Z" />
      <circle data-draw cx="32" cy="32" r="9" />
      <circle cx="32" cy="32" r="3.5" fill="currentColor" />
      <path data-draw d="M32 6 V12 M32 52 V58 M10 14 L14 18 M54 14 L50 18" />
    </>
  ),
  stego: (
    <>
      <path data-draw d="M10 16 H46 V44 H10 Z" />
      <path data-draw d="M18 24 H54 V52 H18 Z" opacity="0.7" />
      <path data-draw d="M22 46 L30 36 L36 42 L42 34 L50 46" />
      <circle cx="44" cy="28" r="2" fill="currentColor" />
    </>
  ),
  malware: (
    <>
      <path data-draw d="M10 46 Q16 34 24 42 Q32 50 38 38 Q44 26 50 32" strokeWidth="2.4" />
      <path data-draw d="M50 32 Q56 26 52 20 Q46 18 46 24 Q46 30 50 32 Z" />
      <circle cx="51" cy="23" r="1.2" fill="currentColor" />
      <path data-draw d="M55 27 L59 28 M55 27 L58 31" />
      <path data-draw d="M10 46 Q8 52 14 52" />
    </>
  ),
  boot2root: (
    <>
      <path data-draw d="M18 56 V22 L32 12 L46 22 V56" />
      <path data-draw d="M26 56 V46 Q32 40 38 46 V56" />
      <path data-draw d="M18 30 H46 M18 38 H46" opacity="0.55" />
      <path data-draw d="M25 9 L27 3 L32 7 L37 3 L39 9 Z" />
      <path data-draw d="M10 56 H54" />
    </>
  ),
  iot: (
    <>
      <path data-draw d="M16 44 H48 Q45 54 32 54 Q19 54 16 44 Z" />
      <path data-draw d="M32 44 Q26 36 32 27 Q38 36 32 44 Z" />
      <path data-draw d="M23 22 Q32 14 41 22" />
      <path data-draw d="M17 16 Q32 3 47 16" opacity="0.7" />
      <circle cx="32" cy="38" r="1.6" fill="currentColor" />
    </>
  ),
  web3: (
    <>
      <path data-draw d="M6 40 H20 V54 H6 Z" />
      <path data-draw d="M25 25 H39 V39 H25 Z" />
      <path data-draw d="M44 10 H58 V24 H44 Z" />
      <path data-draw d="M20 40 L25 39 M39 25 L44 24" strokeWidth="2.2" />
      <circle cx="13" cy="47" r="2" fill="currentColor" />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
      <circle cx="51" cy="17" r="2" fill="currentColor" />
    </>
  ),
  mobile: (
    <>
      <path data-draw d="M23 6 H41 a3 3 0 0 1 3 3 V55 a3 3 0 0 1 -3 3 H23 a3 3 0 0 1 -3 -3 V9 a3 3 0 0 1 3 -3 Z" />
      <path data-draw d="M28 11 H36" />
      <circle data-draw cx="32" cy="28" r="5" />
      <path data-draw d="M30 32 L28.5 41 H35.5 L34 32" />
      <circle cx="32" cy="51" r="1.6" fill="currentColor" />
    </>
  ),
  ics: (
    <>
      <path data-draw d="M4 40 H24 M40 40 H60 M4 50 H24 M40 50 H60" />
      <path data-draw d="M24 36 H40 V54 H24 Z" />
      <path data-draw d="M32 36 V24" />
      <circle data-draw cx="32" cy="17" r="8" />
      <path data-draw d="M24 17 H40 M32 9 V25" opacity="0.7" />
      <circle cx="32" cy="45" r="2" fill="currentColor" />
    </>
  ),
  api: (
    <>
      <path data-draw d="M22 12 Q14 12 14 20 V28 Q14 32 9 32 Q14 32 14 36 V44 Q14 52 22 52" />
      <path data-draw d="M42 12 Q50 12 50 20 V28 Q50 32 55 32 Q50 32 50 36 V44 Q50 52 42 52" />
      <path data-draw d="M24 26 H40 M36 22 L40 26 L36 30" />
      <path data-draw d="M40 38 H24 M28 34 L24 38 L28 42" />
    </>
  ),
  hardware: (
    <>
      <path data-draw d="M18 18 H46 V46 H18 Z" />
      <path data-draw d="M24 24 H40 V40 H24 Z" opacity="0.6" />
      <path data-draw d="M25 18 V10 M32 18 V10 M39 18 V10 M25 46 V54 M32 46 V54 M39 46 V54 M18 25 H10 M18 32 H10 M18 39 H10 M46 25 H54 M46 32 H54 M46 39 H54" />
      <circle cx="28" cy="28" r="1.6" fill="currentColor" />
    </>
  ),
  misc: (
    <>
      <circle data-draw cx="32" cy="32" r="22" />
      <circle data-draw cx="32" cy="32" r="6" />
      <path data-draw d="M32 10 V26 M32 38 V54 M10 32 H26 M38 32 H54 M16.5 16.5 L27.8 27.8 M36.2 36.2 L47.5 47.5 M47.5 16.5 L36.2 27.8 M27.8 36.2 L16.5 47.5" />
    </>
  ),
}

export default function ChamberEmblem({ kind, className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {E[kind] || E.misc}
    </svg>
  )
}
