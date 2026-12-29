import { createContext, useContext } from 'react'

export const Session = createContext(null)
export const useSession = () => useContext(Session)
export const cloud = import.meta.env.VITE_AUTH === 'firebase'
export const profiles = ['main', 'second', 'guest']
export const avatars = ['🌄', '🌿', '🪐', '🌊']

export function read(key) {
  try { return JSON.parse(localStorage.getItem('afterglow:' + key)) }
  catch { return null }
}
export function write(key, value) {
  try {
    localStorage.setItem('afterglow:' + key, JSON.stringify(value))
    return true
  } catch { return false }
}
