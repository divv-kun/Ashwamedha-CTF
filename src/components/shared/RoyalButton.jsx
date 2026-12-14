import { forwardRef } from 'react'
import { useMagnetic } from '../../hooks/useMagnetic'
import { uiSound } from '../../audio/uiSounds'
import { safeExternalUrl } from '../../config/ctfdConfig'

// Pressing sinks the button a pixel into its setting rather than shrinking it.
const base =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden type-ui transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] active:translate-y-px active:duration-100 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50'

// Each surface carries a second ruled line inside its edge, like an inlaid border.
const variants = {
  primary:
    'border border-brass-light/80 bg-linear-to-b from-[#6e1d2b] to-maroon text-gold-warm shadow-[inset_0_1px_0_rgba(255,228,186,.15),inset_0_0_0_3px_#4a101b,inset_0_0_0_4px_rgba(205,176,122,.28),0_10px_24px_-14px_rgba(0,0,0,.9)] hover:border-gold-warm hover:text-ivory hover:shadow-[inset_0_1px_0_rgba(255,228,186,.2),inset_0_0_0_3px_#4a101b,inset_0_0_0_4px_rgba(205,176,122,.5),0_0_22px_-6px_rgba(205,176,122,.35),0_10px_24px_-14px_rgba(0,0,0,.9)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,.55),inset_0_0_0_3px_#4a101b,inset_0_0_0_4px_rgba(205,176,122,.4)]',
  ghost:
    'border border-brass/70 text-sand shadow-[inset_0_0_0_3px_transparent,inset_0_0_0_4px_rgba(176,141,79,.18)] hover:border-brass-light hover:text-ivory hover:shadow-[inset_0_0_0_3px_transparent,inset_0_0_0_4px_rgba(176,141,79,.38)]',
  gold: 'bg-linear-to-b from-brass-light to-brass text-charcoal shadow-[inset_0_1px_0_rgba(255,244,214,.5),inset_0_0_0_3px_rgba(0,0,0,0),inset_0_0_0_4px_rgba(60,38,14,.3)] hover:from-gold-warm',
}

const sizes = {
  sm: 'px-5 py-2.5 text-[11px]',
  md: 'px-7 py-3.5 text-xs',
  lg: 'px-9 py-4.5 text-[13px]',
}

function Inner({ children, variant }) {
  return (
    <>
      {/* lamplight passing across the face on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-gold-warm/15 to-transparent motion-safe:transition-transform motion-safe:duration-1000 group-hover:translate-x-full group-focus-visible:translate-x-full"
      />
      <span className="relative z-10 flex items-center gap-3">{children}</span>
    </>
  )
}

/**
 * Primary call-to-action. Renders an <a> when `href` is given.
 * `magnetic` adds the subtle pointer pull on desktop.
 */
const RoyalButton = forwardRef(function RoyalButton(
  { children, href, variant = 'primary', size = 'md', magnetic = false, className = '', onClick, ...rest },
  _ref,
) {
  const mag = useMagnetic(magnetic ? 0.12 : 0)
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  const handle = (e) => {
    uiSound('press')
    onClick?.(e)
  }
  const wrap = (el) => (magnetic ? <span ref={mag} className="inline-block will-change-transform">{el}</span> : el)

  if (href) {
    // Chandransh : Sirf safe URL schemes (https/http/mailto/tel/relative) hi allow karte hain.
    const safeHref = safeExternalUrl(href)
    if (!safeHref) return null
    const external = /^https?:/.test(safeHref)
    return wrap(
      <a
        href={safeHref}
        className={cls}
        onClick={handle}
        data-cursor="hover"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        <Inner variant={variant}>{children}</Inner>
      </a>,
    )
  }
  return wrap(
    <button type="button" className={cls} onClick={handle} data-cursor="hover" {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </button>,
  )
})

export default RoyalButton
