import { describe, expect, it } from 'vitest'
import { dt, limit } from '../game/content'
import { Run } from '../game/simulation'
import { drive } from './driver'
import { pilot, type Skill } from './pilot'

// Longer measurements for balance work. Skipped unless STUDY is set, e.g.
// `STUDY=512 npx vitest run src/tests/study.test.ts`. Results print to the console.
// PILOTS sets a different seed count for the pilot runs.
const runs = Number(import.meta.env.STUDY ?? 0)
const flights = Number(import.meta.env.PILOTS ?? runs)
const skills: Record<string, Skill> = {
  perfect: { delay: 0, miss: 0, throwing: false },
  expert: { delay: 0.1, miss: 0.01, throwing: true },
  good: { delay: 0.16, miss: 0.03, throwing: true },
  casual: { delay: 0.24, miss: 0.08, throwing: false },
  novice: { delay: 0.34, miss: 0.15, throwing: false },
}
describe.skipIf(!runs)('study', () => {
  it('clears every seed with both scripted lines', () => {
    for (const throwing of [false, true]) {
      let escapes = 0
      for (let seed = 1; seed <= runs; seed++) {
        const g = new Run(seed * 72151)
        for (let frame = 0; frame < 200 / dt && g.phase !== 'escape'; frame++) {
          if (g.phase === 'select') g.choose(g.offers[seed % 3])
          drive(g, throwing)
          g.tick()
          if (g.player.dead || g.player.v > limit) break
        }
        if (g.phase === 'escape') escapes++
      }
      console.log(`${throwing ? 'throwing' : 'conservative'} line: ${escapes}/${runs}`)
      expect(escapes).toBe(runs)
    }
  }, 0)
  it('measures pilots', () => {
    const rows = Object.entries(skills).flatMap(([name, skill]) =>
      name === 'perfect' || name === 'novice'
        ? [[name, skill] as const]
        : [[name, skill] as const, [name + '+press', { ...skill, press: true }] as const],
    )
    for (const [name, skill] of rows) {
      let wins = 0,
        score = 0,
        transport = 0,
        surged = 0,
        met = 0,
        seized = 0,
        wrecks = 0
      for (let seed = 1; seed <= flights; seed++) {
        const g = new Run(seed * 40503)
        const step = pilot(g, skill, seed)
        const seen = new WeakSet<object>()
        let down = false
        while (g.phase !== 'escape' && g.phase !== 'fail') {
          while (g.phase === 'select') g.choose(g.offers[seed % 3])
          step()
          g.tick()
          g.events.length = 0
          // Whether a surge was banked when a Stamp press first came in reach.
          const press = g.map.walls.find((o) => o.wired && o.x - g.player.x < 248 && o.x > g.player.x - 44)
          if (press && !seen.has(press)) {
            seen.add(press)
            met++
            if (g.surge) surged++
          }
          // Wrecks within a Stamp encounter, from its approach to just past the door.
          if (g.player.dead && !down) {
            const near = g.map.walls.find((o) => o.wired && g.player.x > o.x - 300 && g.player.x < o.x + 140)
            if (near) wrecks++
          }
          down = g.player.dead
          if (g.time > 200) throw Error('run out of bounds at seed ' + seed)
        }
        if (g.phase === 'escape') wins++
        if (g.stage >= 1) transport++
        seized += g.seized
        score += g.score
      }
      console.log(
        `${name}: escapes ${wins}/${flights}, reached Transport ${transport}, avg score ${Math.round(score / flights / 1000)}k, ` +
          `met Stamp ${met} with a surge ${surged}, seized ${seized}, wrecks at Stamp ${wrecks}`,
      )
    }
  }, 0)
})
