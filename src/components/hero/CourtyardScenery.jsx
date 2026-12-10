/**
 * Courtyard architecture for the Hero: foreground pillars that frame the
 * view, a carved stone floor laid in perspective, and the Royal Seal cut
 * into a translucent golden disc set into the palace facade.
 *
 * Lighting convention: the low sun sits behind the palace, so every
 * foreground form is near-black with a warm rim on the edge facing it.
 */
import { useId } from 'react'

const uidOf = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '')

/* ───────────── Foreground pillar ───────────── */

/**
 * A carved pillar with its corbel and a fragment of the lintel and arch
 * above it. Drawn as the LEFT pillar (inner edge on the right); mirror it
 * with `flip` for the right side.
 */
export function ForegroundPillar({ className = '', flip = false, style }) {
  const uid = uidOf(useId())
  const rim = 'rgba(236,186,118,.42)'
  const cut = 'rgba(0,0,0,.55)'
  const lip = 'rgba(214,170,104,.10)'
  const flutes = [54, 76, 98, 120, 142, 164]
  const bells = [48, 78, 108, 138, 168]
  return (
    <div className={`pointer-events-none ${className}`} style={style} aria-hidden>
      <svg
        viewBox="0 0 300 1000"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
      >
        <defs>
          <linearGradient id={`shaft-${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#040302" />
            <stop offset="0.55" stopColor="#0d0906" />
            <stop offset="0.84" stopColor="#21150d" />
            <stop offset="0.95" stopColor="#3a2616" />
            <stop offset="1" stopColor="#150d08" />
          </linearGradient>
          <linearGradient id={`mass-${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#030201" />
            <stop offset="0.75" stopColor="#0e0906" />
            <stop offset="1" stopColor="#1c130c" />
          </linearGradient>
        </defs>

        {/* lintel with the springing of a cusped arch */}
        <path
          d="M0 0 H300 V98 H288 Q266 100 250 120 Q236 114 224 130 Q208 136 204 160 Q190 166 190 192 V214 H0 Z"
          fill={`url(#mass-${uid})`}
        />
        <path
          d="M300 98 H288 Q266 100 250 120 Q236 114 224 130 Q208 136 204 160 Q190 166 190 192 V214"
          fill="none"
          stroke={rim}
          strokeWidth="1.4"
        />
        <g strokeWidth="1.2">
          <path d="M0 22 H300 M0 34 H300 M0 78 H300" stroke={cut} />
          <path d="M0 23.5 H300 M0 35.5 H300 M0 79.5 H300" stroke={lip} />
        </g>
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={i * 14 + 3} y="44" width="8" height="22" fill="rgba(214,170,104,.06)" />
        ))}

        {/* corbel */}
        <path d="M0 214 H238 V226 H228 V238 H216 V250 H0 Z" fill={`url(#mass-${uid})`} />
        <path d="M238 214 V226 H228 V238 H216 V250" fill="none" stroke={rim} strokeWidth="1.1" />

        {/* capital */}
        <path
          d="M14 250 H216 L208 266 H200 Q208 284 198 300 H28 Q18 284 24 266 H18 Z"
          fill={`url(#shaft-${uid})`}
        />
        <path d="M216 250 L208 266 H200 Q208 284 198 300" fill="none" stroke={rim} strokeWidth="1.2" />
        <path d="M22 266 H206" stroke={cut} strokeWidth="1.5" />

        {/* shaft */}
        <rect x="30" y="300" width="168" height="500" fill={`url(#shaft-${uid})`} />
        <g strokeWidth="1.4">
          {flutes.map((x) => (
            <path key={x} d={`M${x} 392 V490 M${x} 574 V772`} stroke={cut} />
          ))}
          {flutes.map((x) => (
            <path key={`l${x}`} d={`M${x + 1.5} 392 V490 M${x + 1.5} 574 V772`} stroke={lip} />
          ))}
        </g>
        {/* chain-and-bell band below the capital */}
        <path d="M30 314 H198" stroke={cut} strokeWidth="2" />
        {bells.map((x) => (
          <g key={x}>
            <path d={`M${x} 316 V336`} stroke={lip} />
            <path d={`M${x - 7} 352 Q${x - 7} 336 ${x} 336 Q${x + 7} 336 ${x + 7} 352 Z`} fill="rgba(214,170,104,.09)" />
          </g>
        ))}
        {/* carved girdle */}
        <rect x="30" y="500" width="168" height="64" fill="rgba(0,0,0,.35)" />
        <path d="M30 500 H198 M30 564 H198" stroke={cut} strokeWidth="2" />
        <path d="M30 502 H198 M30 566 H198" stroke={lip} />
        {Array.from({ length: 6 }, (_, i) => {
          const cx = 44 + i * 28
          return (
            <path
              key={i}
              d={`M${cx} 512 L${cx + 10} 532 L${cx} 552 L${cx - 10} 532 Z`}
              fill="none"
              stroke="rgba(214,170,104,.16)"
            />
          )
        })}
        <path d="M197 300 V800" stroke={rim} strokeWidth="1.6" />

        {/* kumbha base and plinth */}
        <path
          d="M30 800 H198 Q216 820 212 846 Q208 868 222 880 H10 Q22 868 18 846 Q14 820 30 800 Z"
          fill={`url(#shaft-${uid})`}
        />
        <path d="M198 800 Q216 820 212 846 Q208 868 222 880" fill="none" stroke={rim} strokeWidth="1.2" />
        <rect x="0" y="880" width="238" height="30" fill={`url(#mass-${uid})`} />
        <rect x="0" y="910" width="254" height="90" fill={`url(#mass-${uid})`} />
        <path d="M238 880 V910 H254 V1000" fill="none" stroke={rim} strokeWidth="1.1" />
        <path d="M0 940 H254" stroke={cut} strokeWidth="1.5" />
      </svg>
    </div>
  )
}

/* ───────────── Carved stone floor ───────────── */

const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// One floor slab: cut joints with a lit lip, a brass-filled diamond inlay
// and a rosette where four slabs meet.
const SLAB = enc(
  `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
    <g fill='none'>
      <path d='M0 1 H200 M1 0 V200' stroke='rgba(0,0,0,.6)' stroke-width='2.5'/>
      <path d='M0 3.5 H200 M3.5 0 V200' stroke='rgba(255,220,170,.07)' stroke-width='1'/>
      <path d='M100 22 L178 100 L100 178 L22 100 Z' stroke='rgba(0,0,0,.4)' stroke-width='2'/>
      <path d='M100 25 L175 100 L100 175 L25 100 Z' stroke='rgba(201,164,92,.16)' stroke-width='1'/>
      <circle cx='100' cy='100' r='16' stroke='rgba(0,0,0,.35)' stroke-width='1.5'/>
      <circle cx='100' cy='100' r='6' fill='rgba(201,164,92,.12)'/>
    </g>
    <g fill='rgba(201,164,92,.14)'>
      ${[[0, 0], [200, 0], [0, 200], [200, 200]]
        .map(([x, y]) => `<path d='M0 -10 Q4 0 0 10 Q-4 0 0 -10Z M-10 0 Q0 4 10 0 Q0 -4 -10 0Z' transform='translate(${x} ${y})'/>`)
        .join('')}
    </g>
  </svg>`,
)

/** Concentric inlaid medallion at the centre of the courtyard. */
function FloorMedallion({ className }) {
  const petals = Array.from({ length: 24 }, (_, i) => (i / 24) * 360)
  const rays = Array.from({ length: 48 }, (_, i) => (i / 48) * 360)
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden fill="none">
      <circle r="196" fill="rgba(20,12,7,.55)" />
      <g stroke="rgba(0,0,0,.55)" strokeWidth="3">
        <circle r="194" />
        <circle r="176" />
        <circle r="120" />
        <circle r="64" />
      </g>
      <g stroke="rgba(214,170,104,.22)" strokeWidth="1.4">
        <circle r="191" />
        <circle r="173" />
        <circle r="117" />
        <circle r="61" />
      </g>
      {rays.map((a) => (
        <path key={a} d="M0 -176 V-190" stroke="rgba(214,170,104,.16)" strokeWidth="2" transform={`rotate(${a})`} />
      ))}
      {petals.map((a) => (
        <path
          key={a}
          d="M0 -170 Q16 -146 0 -124 Q-16 -146 0 -170Z"
          stroke="rgba(214,170,104,.2)"
          strokeWidth="1.5"
          fill="rgba(0,0,0,.18)"
          transform={`rotate(${a})`}
        />
      ))}
      <path
        d="M0 -112 L26 -26 L112 0 L26 26 L0 112 L-26 26 L-112 0 L-26 -26 Z"
        stroke="rgba(214,170,104,.24)"
        strokeWidth="2"
        fill="rgba(90,26,38,.18)"
      />
      <path
        d="M0 -112 L26 -26 L112 0 L26 26 L0 112 L-26 26 L-112 0 L-26 -26 Z"
        stroke="rgba(214,170,104,.24)"
        strokeWidth="2"
        transform="rotate(45)"
      />
      <circle r="22" fill="rgba(201,164,92,.16)" />
    </svg>
  )
}

/**
 * The courtyard floor: a plane tilted back to the horizon with CSS 3D.
 * The plane's far edge sits at the top of this box, so place the box with
 * its top on the horizon line.
 */
export function CarvedFloor({ className = '' }) {
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} style={{ perspective: '820px', perspectiveOrigin: '50% 0%' }} aria-hidden>
      <div
        className="absolute top-0 left-1/2 h-[170%] w-[320%]"
        style={{
          transform: 'translateX(-50%) rotateX(68deg)',
          transformOrigin: '50% 0%',
          backgroundColor: '#2e2017',
          backgroundImage: `${SLAB}, linear-gradient(180deg, #4a3221 0%, #2f2117 45%, #1c140e 100%)`,
          backgroundSize: '200px 200px, 100% 100%',
          backgroundPosition: 'center top, 0 0',
        }}
      >
        <FloorMedallion className="absolute top-[6%] left-1/2 aspect-square w-[22%] -translate-x-1/2" />
      </div>
      {/* sky reflected in polished stone near the horizon, shadowed toward the viewer */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 60% at 50% 0%, rgba(246,196,128,.30), transparent 70%), linear-gradient(180deg, rgba(40,22,14,.0) 0%, rgba(14,11,9,.55) 70%, rgba(14,11,9,.92) 100%)',
        }}
      />
    </div>
  )
}

/* ───────────── Seal disc ───────────── */

/** The seal's lines, drawn as engraved grooves (stroke only) in a 120×120 box. */
function SealLines() {
  const petals = Array.from({ length: 16 }, (_, i) => (i / 16) * 360)
  return (
    <>
      <circle cx="60" cy="60" r="57" />
      <circle cx="60" cy="60" r="52" strokeDasharray="1.5 3" />
      {petals.map((a) => (
        <path key={a} d="M60 9 Q64 16 60 22 Q56 16 60 9Z" transform={`rotate(${a} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="36" />
      <circle cx="60" cy="60" r="33" />
      <path d="M60 28 L66 52 L90 60 L66 68 L60 92 L54 68 L30 60 L54 52 Z" />
      <path d="M60 37 L71 49 L83 60 L71 71 L60 83 L49 71 L37 60 L49 49 Z" />
      <path d="M60 60 H76 L80 56 M60 60 V44 L56 40 M60 60 L48 72" />
      <circle cx="80" cy="56" r="1.6" />
      <circle cx="56" cy="40" r="1.6" />
      <circle cx="48" cy="72" r="1.6" />
      <circle cx="60" cy="60" r="6" />
    </>
  )
}

/**
 * The Royal Seal engraved into a translucent disc of gilded glass, held in
 * a carved stone ring. The glass softens what lies behind it.
 */
export function SealDisc({ className = '', style }) {
  const uid = uidOf(useId())
  const dentils = Array.from({ length: 64 }, (_, i) => (i / 64) * 360)
  return (
    <div className={`pointer-events-none relative aspect-square ${className}`} style={style} aria-hidden>
      {/* frosted glass: blurs the palace behind it */}
      <div
        className="absolute inset-[7.5%] rounded-full"
        style={{ backdropFilter: 'blur(3px) saturate(1.1)', WebkitBackdropFilter: 'blur(3px) saturate(1.1)' }}
      />
      <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id={`glass-${uid}`} cx="0.42" cy="0.36" r="0.7">
            <stop offset="0" stopColor="rgba(246,218,160,.30)" />
            <stop offset="0.55" stopColor="rgba(196,150,82,.16)" />
            <stop offset="1" stopColor="rgba(110,70,32,.26)" />
          </radialGradient>
          <linearGradient id={`ring-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgba(120,88,56,.75)" />
            <stop offset="0.5" stopColor="rgba(58,38,24,.8)" />
            <stop offset="1" stopColor="rgba(26,16,10,.85)" />
          </linearGradient>
          <linearGradient id={`spec-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgba(255,240,210,.20)" />
            <stop offset="0.35" stopColor="rgba(255,240,210,0)" />
          </linearGradient>
        </defs>

        {/* carved stone ring */}
        <circle cx="120" cy="120" r="111" fill="none" stroke={`url(#ring-${uid})`} strokeWidth="14" />
        <circle cx="120" cy="120" r="118" fill="none" stroke="rgba(255,226,180,.14)" strokeWidth="0.8" />
        <circle cx="120" cy="120" r="104" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="1.2" />
        {dentils.map((a) => (
          <rect key={a} x="119" y="7" width="2" height="6" fill="rgba(0,0,0,.4)" transform={`rotate(${a} 120 120)`} />
        ))}

        {/* gilded glass */}
        <circle cx="120" cy="120" r="103.5" fill={`url(#glass-${uid})`} />
        <circle cx="120" cy="120" r="57" fill="rgba(74,16,27,.16)" />

        {/* engraving: lit lower wall of each groove, then the cut itself */}
        <g transform="translate(24 24) scale(1.6)" fill="none" strokeLinejoin="round">
          <g transform="translate(.5 .5)" stroke="rgba(255,232,186,.34)" strokeWidth="0.7">
            <SealLines />
          </g>
          <g stroke="rgba(48,26,12,.72)" strokeWidth="0.8">
            <SealLines />
          </g>
        </g>

        {/* specular light across the glass */}
        <circle cx="120" cy="120" r="103.5" fill={`url(#spec-${uid})`} />
      </svg>
    </div>
  )
}
