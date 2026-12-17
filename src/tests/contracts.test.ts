import { expect, it } from 'vitest'
import { body, mods, object, type Mod } from '../game/content'
import { contracts, deal, judge, progress, type Contract } from '../game/contracts'
import { choices } from '../game/course'
import { Run } from '../game/simulation'
import { deploy } from '../game/security'
import { wreck } from '../game/physics'
function arena(contract: Contract, ...owned: Mod[]) {
  const g = new Run(91)
  g.contract = contract
  g.mods = owned
  g.map.walls = []
  g.map.deployments = []
  g.map.bodies = [g.player]
  return g
}
function step(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
it('offers three cards from different families and fixes contracts to the seed', () => {
  for (let seed = 1; seed < 200; seed++) {
    const offers = choices(seed, seed % 2, ['Relay', 'Phase'])
    expect(offers).toHaveLength(3)
    expect(new Set(offers.map((m) => mods[m].family)).size).toBe(3)
    expect(deal(seed, 1)).toEqual(deal(seed, 1))
  }
})
it('fulfils a counted contract once, then grants two picks and deals the paired contract', () => {
  const g = arena('Demolition')
  for (let i = 0; i < 9; i++) g.payback(g.player, 100)
  step(g, 2)
  expect(g.deal).toBe('done')
  expect(g.fulfilled).toBe(1)
  expect(g.events.filter((e) => e.cue === 'contract')).toHaveLength(1)
  g.player.x = g.map.end - 1
  step(g, 2)
  expect(g.phase).toBe('select')
  const [first] = g.offers
  const next = g.terms(first)
  g.choose(first)
  expect(g.phase).toBe('select')
  expect(g.offers).not.toContain(first)
  g.choose(g.offers[1])
  expect(g.phase).toBe('play')
  expect(g.mods).toHaveLength(2)
  expect(g.contract).toBe(next.name)
  expect(g.deal).toBe('open')
  expect(progress(g).text).toBe(next.text)
  expect(g.tally.paybacks).toBe(0)
})
it('gives one pick without a fulfilled contract', () => {
  const g = arena('Thief')
  g.player.x = g.map.end - 1
  step(g, 2)
  g.choose(g.offers[0])
  expect(g.phase).toBe('play')
  expect(g.mods).toHaveLength(1)
})
it('settles Flawless at the exit and loses it on a wreck', () => {
  for (const wrecked of [false, true]) {
    const g = arena('Flawless')
    step(g, 5)
    expect(g.deal).toBe('open')
    if (wrecked) g.tally.wrecks++
    judge(g)
    expect(g.deal).toBe(wrecked ? 'lost' : 'open')
    g.player.x = g.map.end - 1
    step(g, 2)
    expect(g.deal).toBe(wrecked ? 'lost' : 'done')
  }
})
it('counts links within the sector rather than the run', () => {
  const g = arena('Unbroken')
  g.chain = 40
  g.lastHop = g.time
  const next = body('Drone', 60, 90)
  g.map.bodies.push(next)
  g.hop(next)
  expect(g.chain).toBe(41)
  expect(g.tally.chain).toBe(1)
})
it('has a goal and wording for every contract in every sector', () => {
  for (const c of Object.values(contracts)) {
    expect(c.goals).toHaveLength(3)
    for (const goal of c.goals) expect(c.text(goal).length).toBeGreaterThan(8)
  }
})
it('lets Warhead open walls beyond the one it hits', () => {
  for (const owned of [true, false]) {
    const g = arena('Thief', ...((owned ? ['Warhead'] : []) as Mod[]))
    g.player.kind = 'Racer'
    g.player.v = 300
    const drone = body('Drone', 170, 110)
    g.map.walls = [object('gate', 90), object('armor', 180)]
    g.map.bodies.push(drone)
    g.action()
    g.hop(drone)
    step(g, 30)
    expect(g.map.walls[0].broken).toBe(true)
    expect(g.map.walls[1].broken).toBe(owned)
  }
})
it('recharges through Salvage and shoves harder with Kickback', () => {
  const g = arena('Thief', 'Salvage', 'Kickback')
  g.player.kind = 'Racer'
  g.action()
  const { v } = g.player
  g.payback(g.player, 100)
  expect(g.player.cool).toBe(0)
  expect(g.player.v).toBe(v + 66)
  // Kickback also doubles the 1.8 second streak window.
  step(g, 180)
  g.payback(g.player, 100)
  expect(g.streak).toBe(2)
})
it('lets Phase pass one hazard and then makes it recharge', () => {
  const g = arena('Thief', 'Phase')
  g.map.bodies.push(body('Runner', 40))
  g.hop()
  g.map.walls = [object('gate', 90)]
  step(g, 30)
  expect(g.player.dead).toBe(false)
  g.map.bodies.push(body('Runner', g.player.x + 40))
  g.hop()
  g.map.walls = [object('gate', g.player.x + 50)]
  step(g, 30)
  expect(g.player.dead).toBe(true)
})
it('opens blast doors with Redline only near the top', () => {
  for (const heat of [100, 80]) {
    const g = arena('Thief', 'Redline')
    g.heat = heat
    g.lastHop = 0
    g.map.walls = [object('armor', 22)]
    step(g, 3)
    expect(g.player.dead).toBe(heat < 90)
    if (heat === 100) expect(g.heat).toBeLessThan(80)
  }
})
it('stretches the first rescue of a sector with Lifeline', () => {
  for (const owned of [true, false]) {
    const g = arena('Thief', ...((owned ? ['Lifeline'] : []) as Mod[]))
    g.map.bodies.push(body('Runner', g.player.x + 400))
    wreck(g, g.player, 'test')
    expect(g.targets).toHaveLength(owned ? 1 : 0)
    g.tally.wrecks++
    expect(g.targets).toHaveLength(0)
  }
})
it('shortens rescue reach as the sectors advance', () => {
  const reach = [0, 1, 2].map((stage) => {
    const g = arena('Thief')
    g.stage = stage
    const far = body('Runner', 0)
    g.map.bodies.push(far)
    wreck(g, g.player, 'test')
    let d = 0
    for (far.x = g.player.x; g.targets.length; far.x++) d = far.x - g.player.x
    return d
  })
  expect(reach).toEqual([378, 338, 298])
})
it('keeps thrown bodies live twice as long with Capacitor and pays Slipstream links', () => {
  const armed = (...owned: Mod[]) => {
    const g = arena('Thief', ...owned)
    const racer = g.player
    racer.kind = 'Racer'
    g.map.bodies.push(body('Runner', racer.x + 60))
    g.action()
    g.hop()
    return { armed: racer.armed, score: g.score }
  }
  expect(armed('Capacitor').armed).toBeCloseTo(armed().armed * 2)
  expect(armed('Slipstream').score).toBeGreaterThan(armed().score * 1.4)
})
it('halves Overclock on a wreck with Feedback and clears it without', () => {
  for (const owned of [true, false]) {
    const g = arena('Thief', ...((owned ? ['Feedback'] : []) as Mod[]))
    g.heat = 60
    wreck(g, g.player, 'test')
    expect(g.heat).toBe(owned ? 30 : 0)
  }
})
it('carries an unfinished charge with Slipstream', () => {
  const g = arena('Thief', 'Slipstream')
  g.player.kind = 'Racer'
  g.map.bodies.push(body('Runner', 80))
  g.action()
  g.hop()
  expect(g.player.drive).toBeGreaterThan(0.7)
})
it('phases through one hazard after a hop, then collides normally', () => {
  for (const x of [90, 320]) {
    const g = arena('Thief', 'Phase')
    g.map.bodies.push(body('Runner', 40))
    g.hop()
    g.map.walls = [object('gate', x)]
    step(g, 100)
    expect(g.tally.wrecks).toBe(x === 90 ? 0 : 1)
  }
})
it('breaks blocks at high Overclock with Redline and steals a Hunter with Spoofer', () => {
  for (const heat of [100, 30]) {
    const g = arena('Thief', 'Redline')
    g.heat = heat
    g.lastHop = 0
    g.map.walls = [object('block', 40)]
    step(g, 10)
    expect(g.player.dead).toBe(heat < 75)
  }
  const g = arena('Thief', 'Spoofer')
  const hunter = deploy(g, 'Hunter')
  step(g, 20)
  g.hop(hunter)
  expect(g.player).toBe(hunter)
  expect(g.deal).toBe('open')
  step(g, 1)
  expect(g.deal).toBe('done')
})
