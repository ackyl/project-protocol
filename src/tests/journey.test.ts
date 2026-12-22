import { describe, expect, it } from 'vitest'
import { discoveries, travel, type Trouble } from '../game/journey'
import type { Kit } from '../game/kit'
import { travelers, type Traveler } from '../game/people'
import { bestReach, broken, canPlot, met, needs, type Stop } from '../game/route'
import { charted, truth, type Place, type Sky } from '../game/sky'

// Still air and no trouble, so each test can add exactly one thing.
const quiet: Sky = { ...truth, storm: () => null, hawks: () => ({ x: 0, y: 0, r: 0, spread: 0 }), mist: () => false, wind: () => ({ dir: 1, guess: false }) }
const everywhere = { x: 50, y: 50, r: 99, spread: 0 }
const { sil, ernie, luna } = travelers
const far: Traveler = { ...sil, wings: 99, stamina: 99 }
const go = (start: number, ...stops: [Place, number][]): Stop[] => [{ id: 'home', day: start }, ...stops.map(([id, day]) => ({ id, day }))]
const troubles = (sky: Sky, who: Traveler, route: Stop[], kit: Kit) => travel(sky, who, route, kit).log.flatMap(e => (e.trouble ? [e.trouble] : [])) as Trouble[]

describe('planning', () => {
  it('refuses today, places out of reach, and nights on something that will not hold', () => {
    expect(canPlot(truth, sil, 9, go(9), 'echo', 9).ok).toBe(false)
    expect(canPlot(truth, sil, 9, go(9), 'lamp', 10).ok).toBe(false)
    expect(canPlot(truth, sil, 9, go(9), 'echo', 10).ok).toBe(true)
    expect(broken(truth, sil, 1, go(1, ['whale', 2]))).toMatch(/solid ground/)
    expect(broken(truth, sil, 9, go(9))).toMatch(/route/)
  })
  it('will not plan past the day a star is born', () => {
    expect(canPlot(truth, far, 1, go(1, ['whale', 2]), 'lamp', 6).ok).toBe(true)
    expect(canPlot(truth, far, 1, go(1, ['whale', 2]), 'lamp', 7)).toMatchObject({ ok: false, why: expect.stringMatching(/won’t be there/) })
    expect(canPlot(truth, far, 1, go(1, ['whale', 2]), 'whale', 6)).toMatchObject({ ok: false })
  })
  it('lists what a route asks for, and knows a rig can stand in for one cell', () => {
    const list = needs(truth, sil, go(9, ['echo', 10], ['echo', 12]))
    expect(list.find(n => n.id === 'water')?.count).toBe(2)
    const cell = { id: 'cell' as const, count: 1, sure: true, why: '' }
    expect(met(cell, [cell], ['rig'], sil)).toBe(true)
    expect(met(cell, [cell], [], sil)).toBe(false)
  })
  it('caps reach at wings, a rig and one cell', () => expect(bestReach(sil)).toBe(33))
})

describe('what goes wrong, and what prevents it', () => {
  const lamp = go(1, ['lamp', 2]), echo = go(9, ['echo', 10])
  const storm: Sky = { ...quiet, storm: () => everywhere }, hawks: Sky = { ...quiet, hawks: () => everywhere }, mist: Sky = { ...quiet, mist: () => true }
  it('storm and oilskin', () => { expect(troubles(storm, far, lamp, [])).toContain('storm'); expect(troubles(storm, far, lamp, ['cape'])).toEqual([]) })
  it('hawks and flare', () => { expect(troubles(hawks, far, lamp, [])).toContain('hawks'); expect(troubles(hawks, far, lamp, ['flare'])).toEqual([]) })
  it('mist and compass', () => { expect(troubles(mist, far, lamp, [])).toContain('mist'); expect(troubles(mist, far, lamp, ['compass'])).toEqual([]) })
  it('hunger and supplies', () => { expect(troubles(quiet, far, echo, [])).toContain('hungry'); expect(troubles(quiet, far, echo, ['food', 'water'])).toEqual([]) })
  it('thin air and oxygen', () => { expect(troubles(quiet, far, go(9, ['reef', 10]), ['food', 'water'])).toContain('thin'); expect(troubles(quiet, far, go(9, ['reef', 10]), ['food', 'water', 'air'])).toEqual([]) })
  it('a moving Titan and a latch, unless they have the grip', () => {
    const ride = go(1, ['whale', 2])
    expect(troubles(quiet, far, ride, [])).toContain('missed')
    expect(travel(quiet, far, ride, ['hook']).steps[0].id).toBe('whale')
    expect(travel(quiet, { ...luna, wings: 99 }, ride, []).steps[0].id).toBe('whale')
  })
  it('a long hop and a rig or a cell', () => {
    const who = { ...sil, wings: 8, stamina: 99 }
    expect(troubles(quiet, who, echo, ['food', 'water'])).toContain('missed')
    expect(troubles(quiet, who, echo, ['food', 'water', 'rig'])).toEqual([])
    const cell = travel(quiet, who, echo, ['food', 'water', 'cell'])
    expect(cell.steps[0].id).toBe('echo'); expect(cell.left).not.toContain('cell')
  })
  it('a worn rig and tools, unless they are handy', () => {
    const who = { ...sil, wings: 8, stamina: 99 }, laps = go(9, ['echo', 10], ['home', 11], ['echo', 12], ['home', 13]), kit: Kit = ['rig', 'food', 'food', 'water', 'water']
    expect(troubles(quiet, who, laps, kit)).toContain('fault')
    expect(troubles(quiet, who, laps, [...kit, 'tools'])).toEqual([])
    expect(troubles(quiet, { ...who, handy: ernie.handy }, laps, kit)).toEqual([])
  })
  it('a hard landing and first aid', () => {
    const fall = go(9, ['reef', 10], ['echo', 11]), kit: Kit = ['food', 'water', 'air']
    expect(troubles(quiet, far, fall, kit)).toContain('hard')
    expect(travel(quiet, far, fall, kit).strain - travel(quiet, far, fall, [...kit, 'med']).strain).toBe(1)
  })
})

describe('how a trip ends', () => {
  it('sends worn-out travelers home early', () => {
    const t = travel({ ...quiet, storm: () => everywhere }, { ...far, stamina: 2 }, go(9, ['lamp', 10], ['crystal', 11], ['lamp', 12]), [])
    expect(t.end).toBe('turned back'); expect(t.silent).toBe(false)
  })
  it('loses touch with someone stuck on a Titan, unless they can light a flare', () => {
    const route = go(9, ['ray', 10], ['lamp', 11]), who = { ...far, stamina: 1 }
    const wet: Sky = { ...quiet, storm: () => everywhere }
    expect(travel(wet, who, route, ['hook']).silent).toBe(true)
    expect(travel(wet, who, route, ['hook', 'flare']).silent).toBe(false)
  })
  it('drops anyone still aboard when a Titan goes', () => {
    const t = travel(quiet, far, go(1, ['whale', 2], ['whale', 6], ['lamp', 7]), ['hook', 'food', 'food', 'air', 'air'])
    expect(t.log.some(e => e.trouble === 'thrown')).toBe(true)
    expect(t.steps.find(s => s.day === 6)?.id).not.toBe('whale')
  })
  it('never mutates the bag or the plan', () => {
    const kit: Kit = ['food', 'water'], route = go(9, ['echo', 10])
    travel(truth, sil, route, kit)
    expect(kit).toEqual(['food', 'water']); expect(route).toEqual(go(9, ['echo', 10]))
  })
})

it('reports only what is new, and a spyglass sees more', () => {
  const t = travel(quiet, far, go(9, ['horn', 10], ['ray', 11], ['crystal', 12]), ['hook'])
  const seen = discoveries(t, ['hook'], charted).map(f => f.mark)
  expect(seen).toEqual(expect.arrayContaining(['way-horn', 'way-ray']))
  expect(discoveries(t, ['hook'], [...charted, 'way-horn']).map(f => f.mark)).not.toContain('way-horn')
  expect(discoveries(t, ['hook', 'scope'], charted).length).toBeGreaterThanOrEqual(seen.length)
})
