const PREFIX = ''

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch {
    /* ignore */
  }
}

export const KEYS = {
  groups: 'bloom-groups-v1',
  tasks: 'bloom-tasks-v1',
  goals: 'bloom-goals-v1',
  coach: 'bloom-coach-v1',
  settings: 'bloom-settings-v1',
}
