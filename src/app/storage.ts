import { kinds, type Kind } from '../game/content'
import type { Run } from '../game/simulation'
import { featNames, type FeatName } from './feats'

export const empty = {
  best: 0,
  chain: 0,
  fastest: 0,
  runs: 0,
  wins: 0,
  seen: [] as Kind[],
  feats: [] as FeatName[],
  last: 0,
  contracts: 0,
  payback: 0,
  music: 0.58,
  effects: 0.76,
  muted: false,
  haptics: true,
  ghosts: true,
  pace: 1,
  day: '',
  daily: 0,
}
export type RecordBook = typeof empty
// Slower game speeds. Runs that use them keep discoveries and wins but set no scores or times.
export const paces = [1, 0.85, 0.7]
const key = 'body-hop:v1'
// Raise when scoring changes enough that old best scores cannot be compared.
const rules = 2
export function read(): RecordBook {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    const book = { ...empty }
    for (const k of [
      'best',
      'chain',
      'fastest',
      'runs',
      'wins',
      'last',
      'contracts',
      'payback',
      'daily',
      'music',
      'effects',
    ] as const) {
      if (Number.isFinite(data[k]) && data[k] >= 0) book[k] = data[k]
    }
    if (data.rules !== rules) book.best = 0
    if (typeof data.day === 'string') book.day = data.day
    book.muted = data.muted === true
    book.haptics = data.haptics !== false
    book.ghosts = data.ghosts !== false
    if (paces.includes(data.pace)) book.pace = data.pace
    book.seen = kinds.filter((k) => Array.isArray(data.seen) && data.seen.includes(k))
    book.feats = featNames.filter((f) => Array.isArray(data.feats) && data.feats.includes(f))
    return book
  } catch {
    return { ...empty, seen: [], feats: [] }
  }
}
export function save(book: RecordBook) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...book, rules }))
  } catch {
    /* Private browsing can limit storage. */
  }
}
export function finish(book: RecordBook, g: Run, day?: string, assisted = false) {
  if (day && !assisted) {
    if (book.day !== day) book.daily = 0
    book.day = day
    book.daily = Math.max(book.daily, Math.floor(g.score))
  }
  book.runs++
  book.last = g.seed
  if (!assisted) book.best = Math.max(book.best, Math.floor(g.score))
  book.chain = Math.max(book.chain, g.longest)
  book.contracts += g.fulfilled
  book.payback = Math.max(book.payback, g.bestStreak)
  if (g.phase === 'escape') {
    book.wins++
    if (!assisted) book.fastest = Math.min(book.fastest || Infinity, g.time)
  }
}
