import { restore, type Game, type Save } from '../game/visit'
export function read(key: string) {
  try { return JSON.parse(localStorage.getItem('skydrifters.' + key) ?? 'null') } catch { return null }
}
export function save(key: string, data: unknown) {
  try { localStorage.setItem('skydrifters.' + key, JSON.stringify(data)); return true } catch { return false }
}
// A page that fails its checks is dropped rather than half-loaded.
export function load(): Game | null {
  try { return restore(read('book')) } catch { return null }
}
export const keep = (game: Game) => save('book', { version: 3, game } satisfies Save)
export function levels(): number[] {
  const data = read('audio')
  return Array.isArray(data) && data.length === 2 && data.every(n => Number.isFinite(n) && n >= 0 && n <= 100) ? data : [50, 65]
}
