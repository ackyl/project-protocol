import { describe, expect, it } from 'vitest'
import type { Kit } from '../game/kit'
import type { Place } from '../game/sky'
import { begin, chartNow, dialogue, outcome, past, restore, visit, visitor, type Action, type Game } from '../game/visit'
import { visitors } from '../game/visitors'

const run = (g: Game, ...actions: Action[]) => actions.reduce(visit, g)
const next: Action = { type: 'next' }
const until = (g: Game, stage: Game['stage']) => { for (let i = 0; i < 60 && g.stage !== stage; i++) g = visit(g, next); expect(g.stage).toBe(stage); return g }
const draw = (g: Game, stops: [Place, number][]) => stops.reduce((g, [id, day]) => run(g, { type: 'forecast', day }, { type: 'plot', id }), g)
const bag = (g: Game, kit: Kit) => kit.reduce((g, id) => visit(g, { type: 'pack', id }), g)
const play = (g: Game, stops: [Place, number][], kit: Kit) => until(bag(until(draw(until(g, 'map'), stops), 'pack'), kit), 'review')
const book = (game: Game) => JSON.parse(JSON.stringify({ version: 3, game }))
const sang: [Place, number][] = [['whale', 2], ['whale', 3], ['whale', 4], ['lamp', 6]]
const song: Kit = ['hook', 'food', 'food', 'air', 'compass']

describe('a visit', () => {
  it('runs from hello to the looking-back page', () => {
    const g = play(begin(), sang, song)
    expect(outcome(g)!.trace.steps.length).toBeGreaterThan(0)
    expect(past(g.plans).known).toContain('echo')
    expect(visit(g, next)).toMatchObject({ stage: 'meet', visit: 1, kit: [], route: [{ id: 'home', day: 9 }] })
  })
  it('will not leave the map without a sound route, or the shelves with a heavy bag', () => {
    const map = until(begin(), 'map')
    expect(visit(map, next)).toBe(map)
    const pack = bag(until(draw(map, sang), 'pack'), ['rig', 'air', 'air', 'hook'])
    expect(visit(pack, next)).toBe(pack)
  })
  it('edits a route: undo, move a day, take a stop out', () => {
    const g = draw(until(begin(), 'map'), [['whale', 2], ['whale', 4], ['lamp', 6]])
    expect(visit(g, { type: 'undo' }).route).toHaveLength(g.route.length - 1)
    expect(visit(g, { type: 'shift', index: 1, by: 1 }).route[1].day).toBe(3)
    expect(visit(g, { type: 'shift', index: 1, by: -1 })).toEqual(g)
    expect(visit(g, { type: 'cut', index: 1 }).route.map(s => s.id)).toEqual(['home', 'lamp'])
  })
  it('respects what a traveler refuses to carry', () => {
    const g: Game = { ...begin(), visit: 2, stage: 'pack', plans: [] }
    expect(visit(g, { type: 'pack', id: 'cape' })).toBe(g)
  })
  it('lets Geo turn the page back without keeping what he learned', () => {
    const g = play(begin(), sang, song), again = visit(g, { type: 'replan' })
    expect(again).toMatchObject({ stage: 'map', plans: [], kit: song })
    expect(chartNow(again).known).not.toContain('echo')
  })
  it('gives different plans different endings', () => {
    const good = outcome(play(begin(), sang, song))!, bare = outcome(play(begin(), sang, []))!
    expect(good.wishes[0]).toBe(true); expect(bare.wishes[0]).toBe(false)
    expect(good.grade).not.toBe(bare.grade)
  })
  it('gives no credit for a calm trip to someone who never left', () => {
    const g = until(until({ ...begin(), stage: 'meet', visit: 1, day: 9, route: [{ id: 'home', day: 9 }], plans: play(begin(), sang, song).plans }, 'map'), 'map')
    const stuck = play(g, [['horn', 10], ['home', 12]], [])
    expect(outcome(stuck)!.wishes).toEqual([false, false, false])
  })
  it('has something to say after every plan, good or bad, for every visitor', () => {
    for (const kit of [[], ['food', 'water']] as Kit[]) {
      let g = begin()
      for (const v of visitors) {
        g = until(g, 'map')
        expect(visitor(g).id).toBe(v.id)
        // Out to whatever is nearest and straight home again.
        for (const id of ['echo', 'horn', 'whale'] as Place[]) if (g.route.length === 1) g = draw(g, [[id, v.start + 1], ['home', v.start + 2]])
        g = bag(until(g, 'pack'), kit)
        g = until(g, v.id === 'stairs' ? 'closing' : 'home')
        expect(dialogue(g).every(l => l[1].trim().length > 0)).toBe(true)
        g = until(g, v.id === 'stairs' ? 'end' : 'review')
        if (v.id !== 'stairs') g = visit(g, next)
      }
      expect(g.plans).toHaveLength(visitors.length)
      expect(restore(book(g))).toEqual(g)
    }
  })
})

describe('the save', () => {
  it('comes back the same at every stage', () => {
    let g = until(begin(), 'map')
    for (const next of [g, (g = draw(g, sang)), (g = until(g, 'pack')), (g = bag(g, song)), (g = until(g, 'confirm')), (g = until(g, 'depart')), (g = until(g, 'home')), (g = until(g, 'review'))])
      expect(restore(book(next))).toEqual(next)
  })
  it('drops anything it cannot trust', () => {
    const good = book(play(begin(), sang, song))
    const spoil = (f: (g: any) => void) => { const s = structuredClone(good); f(s.game); return restore(s) }
    expect(restore(good)).not.toBeNull()
    for (const bad of [null, 7, 'x', {}, { version: 2, game: good.game }, { version: 3 }]) expect(restore(bad)).toBeNull()
    expect(spoil(g => { g.visit = 99 })).toBeNull()
    expect(spoil(g => { g.plans = [] })).toBeNull()
    expect(spoil(g => { g.plans[0].kit = ['crown'] })).toBeNull()
    expect(spoil(g => { g.plans[0].route[1].id = 'moon' })).toBeNull()
    expect(spoil(g => { g.plans[0].route.reverse() })).toBeNull()
    expect(spoil(g => { g.stage = 'end' })).toBeNull()
    expect(spoil(g => { g.day = 1.5 })).toBeNull()
  })
})
