import { createContext, useCallback, useContext, useState } from 'react'
import RegisterModal from './RegisterModal'

const Ctx = createContext({ openRegister: () => {} })

export function RegisterProvider({ children }) {
  const [state, setState] = useState({ open: false, track: null })
  const openRegister = useCallback((track = null) => setState({ open: true, track }), [])
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), [])
  return (
    <Ctx.Provider value={{ openRegister }}>
      {children}
      <RegisterModal open={state.open} initialTrack={state.track} onClose={close} />
    </Ctx.Provider>
  )
}

export const useRegister = () => useContext(Ctx)
