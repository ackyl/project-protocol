import { kinds, type Kind } from '../game/content'
import type { Run } from '../game/simulation'

export const empty = {
  best: 0,
  chain: 0,
  fastest: 0,
  runs: 0,
  wins: 0,
  seen: [] as Kind[],
  last: 0,
  contracts: 0,
  payback: 0,
  music: 0.58,
  effects: 0.76,
  muted: false,
}
export type RecordBook = typeof empty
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
      'music',
      'effects',
    ] as const) {
      if (Number.isFinite(data[k]) && data[k] >= 0) book[k] = data[k]
    }
    if (data.rules !== rules) book.best = 0
    book.muted = data.muted === true
    book.seen = kinds.filter((k) => Array.isArray(data.seen) && data.seen.includes(k))
    return book
  } catch {
    return { ...empty }
  }
}
export function save(book: RecordBook) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...book, rules }))
  } catch {
    /* Private browsing can limit storage. */
  }
}
export function finish(book: RecordBook, g: Run) {
  book.runs++
  book.last = g.seed
  book.best = Math.max(book.best, Math.floor(g.score))
  book.chain = Math.max(book.chain, g.longest)
  book.contracts += g.fulfilled
  book.payback = Math.max(book.payback, g.bestStreak)
  if (g.phase === 'escape') {
    book.wins++
    book.fastest = Math.min(book.fastest || Infinity, g.time)
  }
}
