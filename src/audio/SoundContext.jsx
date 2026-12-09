import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { sound } from './soundEngine'

const SoundCtx = createContext(null)

export function SoundProvider({ children }) {
  const [muted, setMuted] = useState(sound.muted)

  useEffect(() => sound.subscribe(setMuted), [])

  /** Call only from a user gesture (click / key press). */
  const toggle = useCallback(() => {
    sound.unlock()
    sound.setMuted(!sound.muted)
  }, [])

  return <SoundCtx.Provider value={{ muted, toggle, sound }}>{children}</SoundCtx.Provider>
}

export const useSound = () => useContext(SoundCtx)
