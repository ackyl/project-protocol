import { expect, it } from 'vitest'
import { Ghost, readTapes, record, shelve, type Tape } from '../app/ghost'
import { kinds } from '../game/content'
import { Run } from '../game/simulation'
import { drive } from './driver'

function play(seed: number, each: (g: Run) => void = () => {}, throwing = true) {
  const g = new Run(seed)
  const tape: Tape = { seed, score: 0, data: [] }
  for (let i = 0; i < 20000; i++) {
    while (g.phase === 'select') g.choose(g.offers[0])
    if (g.phase !== 'play') break
    drive(g, throwing)
    g.tick()
    record(tape, g)
    each(g)
  }
  return { g, tape }
}
it('follows an identical run closely from start to escape', () => {
  const first = play(31)
  expect(first.g.phase).toBe('escape')
  const ghost = new Ghost(first.tape)
  let seen = 0,
    total = 0,
    far = 0,
    lead = 0
  play(31, (g) => {
    total++
    const shade = ghost.shade(g)
    // Four ticks of travel is the widest honest gap, apart from a hop between samples.
    lead = Math.max(lead, Math.abs(ghost.lead(g)))
    if (!shade) return
    seen++
    if (Math.abs(shade.x - g.player.x) > 30) far++
  })
  expect(seen / total).toBeGreaterThan(0.98)
  expect(far / seen).toBeLessThan(0.06)
  expect(lead).toBeLessThan(first.g.score * 0.002)
})
it('compares score at the same point of the route', () => {
  const { tape } = play(31)
  const ghost = new Ghost(tape)
  const slow = play(31, (g) => ghost.lead(g), false)
  expect(ghost.lead(slow.g)).toBeLessThan(0)
})
it('does not change the run it records', () => {
  const g = new Run(77)
  const copy = new Run(77)
  const tape: Tape = { seed: 77, score: 0, data: [] }
  const ghost = new Ghost(play(77).tape)
  for (let i = 0; i < 900; i++) {
    for (const r of [g, copy]) {
      while (r.phase === 'select') r.choose(r.offers[0])
      if (r.phase === 'play') {
        drive(r, true)
        r.tick()
      }
    }
    record(tape, g)
    ghost.shade(g)
    ghost.lead(g)
  }
  expect([g.score, g.player.x, g.hops, g.heat]).toEqual([copy.score, copy.player.x, copy.hops, copy.heat])
})
it('keeps the better tape per route and forgets old routes', () => {
  const tape = (seed: number, score: number) => ({ seed, score, data: [] })
  let shelf: Tape[] = []
  for (const t of [tape(1, 50), tape(1, 20), tape(2, 5), tape(3, 5), tape(4, 5), tape(5, 5)])
    shelf = shelve(shelf, t)
  expect(shelf.map((t) => t.seed)).toEqual([5, 4, 3, 2])
  expect(shelve([tape(1, 50)], tape(1, 20))[0].score).toBe(50)
  expect(shelve([tape(1, 50)], tape(1, 90))[0].score).toBe(90)
})
it('reads saved tapes and discards damaged ones', () => {
  const { tape } = play(31)
  const text = JSON.stringify({ rules: 1, tapes: [tape] })
  expect(readTapes(text)).toEqual([tape])
  expect(text.length).toBeLessThan(80_000)
  const bad = { seed: 1, score: 1, data: [0, kinds.length, 0, 0, 0, 0] }
  expect(readTapes(JSON.stringify({ rules: 1, tapes: [bad, { seed: 2 }, null] }))).toEqual([])
  for (const junk of [null, '', '{', '{"rules":0,"tapes":[]}', '[]']) expect(readTapes(junk)).toEqual([])
})
