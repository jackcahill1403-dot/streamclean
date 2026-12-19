import { useSyncExternalStore } from 'react'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

const subs = new Set()
let state = {
  prefs: { theme: 'dark', autoplay: true, muted: true, theater: false, ...read('sc.prefs', {}) },
  streams: read('sc.streams', {}), // matchKey -> stream URL the user added
}

export function update(key, patch) {
  const next = { ...state[key], ...patch }
  for (const k in next) if (next[k] === undefined) delete next[k] // undefined = remove
  state = { ...state, [key]: next }
  try { localStorage.setItem('sc.' + key, JSON.stringify(state[key])) } catch {}
  subs.forEach((f) => f())
}

export const useStore = () =>
  useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state)
