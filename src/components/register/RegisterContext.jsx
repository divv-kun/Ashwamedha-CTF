import { createContext, useCallback, useContext, useState } from 'react'
import RegisterModal from './RegisterModal'
import { newTrace, startSpan, trackEvent } from '../../utils/telemetry'

const Ctx = createContext({ openRegister: () => {} })

export function RegisterProvider({ children }) {
  const [open, setOpen] = useState(false)
  const openRegister = useCallback((source = 'unknown') => {
    // Chandransh : Har register modal open hone par naya traceId aur source track karte hain.
    const traceId = newTrace('ui:open_register', { source })
    const sp = startSpan({ step: 'register:open_modal', file: 'src/components/register/RegisterContext.jsx', fn: 'openRegister', line: 8, traceId, inputs: { source } })
    setOpen(true)
    sp.touch('state', 'RegisterModal', 'write', { open: true })
    sp.end('ok')
    trackEvent('register_modal_open', { source }, traceId)
  }, [])
  const close = useCallback(() => {
    setOpen(false)
    trackEvent('register_modal_close')
  }, [])
  return (
    <Ctx.Provider value={{ openRegister }}>
      {children}
      <RegisterModal open={open} onClose={close} />
    </Ctx.Provider>
  )
}

export const useRegister = () => useContext(Ctx)
