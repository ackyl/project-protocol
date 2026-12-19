import { expect, it } from 'vitest'
import { body, limit } from '../game/content'
import { chunks } from '../game/course'
import { Run } from '../game/simulation'
import { pilot, type Skill } from './pilot'
function fly(skill: Skill, runs: number) {
  let wins = 0,
    score = 0,
    hot = 0,
    frames = 0
  for (let seed = 1; seed <= runs; seed++) {
    const g = new Run(seed * 40503)
    const step = pilot(g, skill, seed)
    while (g.phase !== 'escape' && g.phase !== 'fail') {
      while (g.phase === 'select') g.choose(g.offers[seed % 3])
      step()
      g.tick()
      g.events.length = 0
      frames++
      if (g.heat >= 75) hot++
      if (g.player.v > limit || g.time > 200) throw Error('run out of bounds at seed ' + seed)
    }
    if (g.phase === 'escape') wins++
    score += g.score
  }
  return { wins, score: score / runs, hot: hot / frames }
}
it('can be read without route knowledge when reactions are perfect', () => {
  expect(fly({ delay: 0, miss: 0, throwing: false }, 40).wins).toBeGreaterThanOrEqual(39)
})
it('separates skill levels in escapes, score and Overclock', () => {
  const good = fly({ delay: 0.16, miss: 0.03, throwing: true }, 60)
  const casual = fly({ delay: 0.24, miss: 0.08, throwing: false }, 60)
  const novice = fly({ delay: 0.34, miss: 0.15, throwing: false }, 60)
  expect(good.wins).toBeGreaterThan(casual.wins)
  expect(casual.wins).toBeGreaterThanOrEqual(1)
  expect(good.score).toBeGreaterThan(casual.score * 1.8)
  expect(casual.score).toBeGreaterThan(novice.score * 1.8)
  expect(casual.hot).toBeLessThan(0.6)
  expect(novice.hot).toBeLessThan(0.25)
  // 180 full side-scroller runs take about six seconds on a slower machine, past Vitest's 5 s default.
}, 30_000)
it('gives any airborne host before a press a ground body nearby', () => {
  for (const [name, c] of Object.entries(chunks)) {
    const parts: (string | number)[][] = [[c.wall, 0], ...('parts' in c ? c.parts : [])]
    for (const [type, x] of parts) {
      if (type !== 'crusher') continue
      const at = Number(x)
      const trapped = c.hosts.some(([kind, u]) => kind === 'Drone' && Number(u) < at)
      const exit = c.hosts.some(([kind, u]) => kind !== 'Drone' && Number(u) > at - 120)
      if (trapped) expect(exit, name).toBe(true)
    }
  }
})
it('charges Overclock less for repeating a chassis and holds it under a ceiling', () => {
  const gain = (kind: 'Runner' | 'Racer') => {
    const g = new Run(4)
    g.map.walls = []
    g.map.bodies = [g.player, body(kind, 60)]
    g.hop()
    return g.heat
  }
  expect(gain('Racer')).toBeCloseTo(gain('Runner') * 2, 5)
  const g = new Run(4)
  for (let i = 0; i < 200; i++) g.reward(30, 0)
  expect(g.heat).toBe(100)
})
