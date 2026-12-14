import { forwardRef } from 'react'
import { useMagnetic } from '../../hooks/useMagnetic'
import { sound } from '../../audio/soundEngine'
import { safeExternalUrl } from '../../config/ctfdConfig'

const base =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden type-ui transition-[color,background-color,border-color,box-shadow,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

const variants = {
  primary:
    'border border-brass-light/80 bg-linear-to-b from-[#6e1d2b] to-maroon text-gold-warm shadow-[inset_0_1px_0_rgba(255,228,186,.15),0_10px_24px_-14px_rgba(0,0,0,.9)] hover:border-gold-warm hover:text-ivory',
  ghost: 'border border-brass/70 text-sand hover:border-brass-light hover:text-ivory',
  gold: 'bg-linear-to-b from-brass-light to-brass text-charcoal hover:from-gold-warm',
}

const sizes = {
  sm: 'px-5 py-2.5 text-[11px]',
  md: 'px-7 py-3.5 text-xs',
  lg: 'px-9 py-4.5 text-[13px]',
}

function Inner({ children, variant }) {
  return (
    <>
      {/* travelling gold border light */}
      {variant !== 'gold' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-gold-warm/15 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
        />
      )}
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
  const mag = useMagnetic(magnetic ? 0.22 : 0)
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`
  const handle = (e) => {
    sound.tick()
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
