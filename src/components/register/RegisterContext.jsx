import { createContext, useCallback, useContext, useState } from 'react'
import RegisterModal from './RegisterModal'

const Ctx = createContext({ openRegister: () => {} })

export function RegisterProvider({ children }) {
  const [open, setOpen] = useState(false)
  const openRegister = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])
  return (
    <Ctx.Provider value={{ openRegister }}>
      {children}
      <RegisterModal open={open} onClose={close} />
    </Ctx.Provider>
  )
}

export const useRegister = () => useContext(Ctx)
