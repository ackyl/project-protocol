import { start, step, type Action } from '../game/engine'
const key = 'body-hop:adam:1'
export const channels = ['Music', 'Ambience', 'Effects']
export function restore() {
  try {
    const { actions, volume } = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (
      Array.isArray(actions) &&
      actions.length <= 2048 &&
      Array.isArray(volume) &&
      volume.length === 3 &&
      volume.every((v) => Number.isFinite(v) && v >= 0 && v <= 100)
    ) {
      let state = start()
      for (const a of actions) {
        const next = step(state, a)
        if (next === state) throw Error()
        state = next
      }
      return { state, actions: actions as Action[], volume: volume as number[] }
    }
  } catch {}
  return { state: start(), actions: [] as Action[], volume: [36, 34, 54] }
}
export function persist(actions: Action[], volume: number[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ actions, volume }))
    return true
  } catch {
    return false
  }
}

// Replay only the surviving branch. Paired pin toggles cancel without changing rules.
export function append(actions: Action[], a: Action) {
  const offset = actions.map((x) => x.type).lastIndexOf('next') + 1
  if (a.type === 'retry') return actions.slice(0, offset)
  if (a.type === 'pin') {
    const prior = actions.findIndex((x, i) => i >= offset && x.type === 'pin' && x.id === a.id)
    if (prior !== -1) return actions.filter((_, i) => i !== prior)
  }
  return [...actions, a]
}
