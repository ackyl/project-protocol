import { dt, kinds, type Kind } from '../game/content'
import type { Run } from '../game/simulation'

// One sample every four ticks: stage, machine, x, height, frontier and score.
const every = 4
const width = 6
export type Tape = { seed: number; score: number; data: number[] }
export type Shade = { kind: Kind; x: number; y: number }

export function record(tape: Tape, g: Run) {
  const ticks = Math.round(g.time / dt)
  if (ticks < (tape.data.length / width) * every) return
  const p = g.player
  tape.data.push(
    g.stage,
    kinds.indexOf(p.kind),
    Math.round(p.x),
    Math.round(p.y),
    Math.round(g.frontier),
    Math.floor(g.score),
  )
  tape.score = Math.floor(g.score)
}
// Plays a tape beside a live run. It reads the run and never changes it.
export class Ghost {
  private mark = 0
  constructor(public tape: Tape) {}
  // Where the recorded run was at this moment, or nothing once it ended or left the sector.
  shade(g: Run): Shade | undefined {
    const at = g.time / dt / every
    const i = Math.floor(at) * width
    const d = this.tape.data
    if (d[i] !== g.stage) return
    const next = d[i + width] === g.stage && d[i + width + 1] === d[i + 1] ? i + width : i
    const part = at % 1
    const mix = (k: number) => d[i + k] + (d[next + k] - d[i + k]) * part
    return { kind: kinds[d[i + 1]], x: mix(2), y: mix(3) }
  }
  // Score difference at the same point of the route, so speed alone does not decide it.
  lead(g: Run) {
    const d = this.tape.data
    const passed = (i: number) => d[i] < g.stage || (d[i] === g.stage && d[i + 4] <= g.frontier)
    while (this.mark + width < d.length && passed(this.mark + width)) this.mark += width
    // A payout can land between two samples, so anywhere inside that span counts as level.
    const low = d[this.mark + 5] ?? 0
    const high = d[this.mark + width + 5] ?? Math.max(low, this.tape.score)
    const now = Math.floor(g.score)
    return now < low ? now - low : Math.max(0, now - high)
  }
}

const key = 'body-hop:ghosts:v1'
const kept = 4
// Raise when routes or scoring change enough that old tapes stop matching.
const rules = 1
export function shelve(tapes: Tape[], tape: Tape) {
  const old = tapes.find((t) => t.seed === tape.seed)
  const best = old && old.score >= tape.score ? old : tape
  return [best, ...tapes.filter((t) => t.seed !== tape.seed)].slice(0, kept)
}
export function readTapes(text: string | null): Tape[] {
  try {
    const { rules: saved, tapes } = JSON.parse(text || '{}')
    if (saved !== rules || !Array.isArray(tapes)) return []
    return tapes
      .filter(
        (t) =>
          Number.isInteger(t?.seed) &&
          Number.isFinite(t.score) &&
          Array.isArray(t.data) &&
          t.data.length % width === 0 &&
          t.data.every(Number.isFinite) &&
          t.data.every((n: number, i: number) => i % width !== 1 || kinds[n]),
      )
      .slice(0, kept)
  } catch {
    return []
  }
}
export function loadTapes() {
  try {
    return readTapes(localStorage.getItem(key))
  } catch {
    return []
  }
}
export function saveTapes(tapes: Tape[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ rules, tapes }))
  } catch {
    /* A full or private store only costs the saved ghosts. */
  }
}
