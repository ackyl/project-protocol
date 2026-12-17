import { expect, it } from 'vitest'
import { earned, featNames, type Context } from '../app/feats'
import { kinds } from '../game/content'
import { Run } from '../game/simulation'

const run = (set: Partial<Run>) => Object.assign(new Run(3), set)
const names = (g: Run, c: Context = {}, assisted = false) => earned(g, c, assisted, [])
it('awards nothing for an untouched run', () => {
  expect(names(new Run(3))).toEqual([])
})
it('can award every feat', () => {
  const best = run({
    phase: 'escape',
    seen: new Set(kinds),
    peak: 100,
    hijacks: 3,
    bestStreak: 12,
    longest: 60,
    paybacks: 100,
    fulfilled: 3,
    score: 2_000_000,
    time: 70,
  })
  const all = new Set([
    ...names(best, { day: '2028-01-01', rival: 10 }),
    ...names(run({ phase: 'escape', rescues: 5 })),
  ])
  expect(all.size).toBe(featNames.length)
})
it('needs an earlier run for a rival and full speed for ranked feats', () => {
  const g = run({ phase: 'escape', score: 2_500_000, time: 70 })
  expect(names(g)).not.toContain('Old rival')
  expect(names(g, { rival: 3_000_000 })).not.toContain('Old rival')
  expect(names(g, { rival: 9 })).toContain('Old rival')
  expect(names(g, { rival: 9 }, true)).toEqual(['Way out', 'Spotless'])
})
it('awards each feat once', () => {
  const g = run({ phase: 'escape' })
  expect(earned(g, {}, false, ['Way out'])).toEqual(['Spotless', 'Express exit'])
})
