import { expect, it } from 'vitest'
import { body, limit, object, dt } from '../game/content'
import { Run } from '../game/simulation'
import { course } from '../game/course'
function advance(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
it('rejects distant, destroyed, and foreign hosts and cycles only eligible machines', () => {
  const g = new Run(8)
  g.hop(g.map.bodies[2])
  g.hop(body('Drone', 10))
  expect(g.hops).toBe(0)
  const near = body('Magnet', 40)
  g.map.bodies.push(near, body('Runner', 60))
  expect(g.target).toBe(near)
  g.cycle()
  expect(g.target.kind).toBe('Runner')
  near.dead = true
  g.hop(near)
  expect(g.hops).toBe(0)
})
it('preserves bounded momentum, leaves a committed bike and allows a clean break', () => {
  const g = new Run(18)
  const bike = body('Racer', 75)
  const drone = body('Drone', 142, 98)
  g.map.bodies.push(bike, drone)
  g.map.walls = [object('shutter', 191)]
  g.hop(bike)
  g.action()
  advance(g, 17)
  g.hop(drone)
  expect(g.player.v).toBeGreaterThan(155)
  expect(g.player.v).toBeLessThanOrEqual(limit)
  expect(g.targets).not.toContain(bike)
  advance(g, 25)
  expect(g.map.walls[0].broken).toBe(true)
  expect(g.longest).toBe(2)
  expect(g.player.dead).toBe(false)
  advance(g, 180)
  expect(g.map.bodies).not.toContain(bike)
})
it('recovers inside a wreck window, expires outside it', () => {
  const g = new Run(0)
  advance(g, 78)
  expect(g.emergency).toBeGreaterThan(0)
  g.hop()
  expect(g.player.kind).toBe('Racer')
  expect(g.emergency).toBe(0)
  const lost = new Run(0)
  advance(lost, 250)
  lost.hop()
  expect(lost.phase).toBe('fail')
  expect(lost.hops).toBe(0)
})
it('requires a charge against blast doors and stops thrust at empty', () => {
  for (const active of [false, true]) {
    const g = new Run(1)
    g.player.kind = 'Demolisher'
    g.map.walls = [object('armor', 100)]
    if (active) g.action()
    advance(g, 70)
    expect(g.map.walls[0].broken).toBe(active)
  }
  const g = new Run(3)
  g.player.kind = 'Drone'
  g.action()
  g.map.walls = []
  advance(g, 111)
  expect(g.player.fuel).toBe(0)
  g.held = false
  advance(g, 20)
  expect(g.player.fuel).toBeGreaterThan(0)
})
it('reproduces a seed and varies order', () => {
  expect(course(1, 2)).toEqual(course(1, 2))
  expect(course(1, 2).order).not.toEqual(course(212345, 2).order)
})
// Drive the same action and possession commands as the keyboard. Each chunk
// has a conservative route with no emergency escapes or extended reach.
function drive(g: Run) {
  const p = g.player
  const x = p.x
  if (!g.stage && x < 900) {
    if (x > 85 && x < 100 && p.kind === 'Runner' && p.ground) g.action()
    if (x > 139 && p.kind === 'Runner' && x < 380) {
      g.hop()
      g.action()
    }
    if (p.kind === 'Racer' && x > 382) {
      g.hop()
      g.action()
    }
    if (p.kind === 'Drone' && x > 695) g.hop()
    return
  }
  const start = g.stage ? 416 : 1110
  const index = Math.max(0, Math.ceil((x - start - 145) / g.sector.gap))
  const anchor = start + index * g.sector.gap
  const name = g.map.order[index]
  if (!name || x < anchor - 281) return
  const target = (
    {
      launch: 'Runner',
      express: 'Racer',
      press: 'Racer',
      breaker: 'Demolisher',
      bridge: 'Magnet',
      lift: 'Drone',
      tunnel: 'Racer',
      bypass: 'Magnet',
      arc: 'Magnet',
      breach: 'Demolisher',
      relay: 'Drone',
      split: 'Magnet',
      underpass: 'Drone',
      kiln: 'Demolisher',
      foundry: 'Demolisher',
      rivets: 'Racer',
      spill: 'Magnet',
      gantry: 'Drone',
      collapse: 'Demolisher',
      slipstream: 'Racer',
      skyway: 'Drone',
      overtake: 'Racer',
      freight: 'Demolisher',
      bypassLift: 'Magnet',
      toll: 'Racer',
      squeeze: 'Demolisher',
      blackout: 'Magnet',
      decoy: 'Drone',
      lockdown: 'Demolisher',
    } as const
  )[name]
  const machine = g.targets.find(
    (b) => !b.lock && !b.used && b.kind === target && anchor - b.x > 20 && anchor - b.x < 175,
  )
  if (machine) {
    g.hop(machine)
    if (target !== 'Runner') g.action()
  }
  if (name === 'launch' && g.player.kind === 'Runner' && x > anchor - 84 && x < anchor && p.ground) g.action()
  if (name === 'relay' && x > anchor + 16 && x < anchor + 65 && p.kind === 'Drone')
    g.hop(g.targets.find((b) => !b.lock && b.kind === 'Runner'))
}
it('clears every encounter in 64 complete generated runs without losing a body', () => {
  const covered = new Set()
  for (let seed = 1; seed <= 64; seed++) {
    const g = new Run(seed * 72151)
    for (let frame = 0; frame < 160 / dt; frame++) {
      if (g.phase === 'select') {
        const before = g.stage
        g.choose('bad' as never)
        expect(g.stage).toBe(before)
        g.choose(g.offers[seed % 3])
      }
      if (g.phase === 'escape') break
      drive(g)
      g.tick()
      if (g.player.dead || g.player.v > limit)
        throw Error(
          JSON.stringify({
            seed,
            stage: g.stage,
            p: g.player,
            order: g.map.order,
            near: g.map.walls.filter((w) => Math.abs(w.x - g.player.x) < 80),
          }),
        )
      if (frame % 60 === 0) for (const n of g.map.order) covered.add(n)
    }
    expect(g.phase).toBe('escape')
    expect(g.mods).toHaveLength(2)
  }
  expect(covered.size).toBe(29)
})
it('allows an intact body to be reused without farming chain points', () => {
  const g = new Run(2)
  const old = g.player
  g.map.walls = []
  g.map.bodies.push(body('Demolisher', 6))
  g.player.v = 300
  g.hop()
  advance(g, 42)
  expect(g.targets).toContain(old)
  const score = g.score
  g.hop(old)
  expect(g.player).toBe(old)
  expect(g.score).toBe(score)
  expect(g.longest).toBe(1)
})
it('extends range, carries momentum and times out inactive chains', () => {
  const g = new Run(2)
  g.player.v = 204
  g.map.bodies = [g.player, body('Demolisher', 277)]
  expect(g.targets).toHaveLength(0)
  g.mods.push('Relay', 'Inertia')
  g.hop()
  expect(g.player.kind).toBe('Demolisher')
  expect(g.player.v).toBeGreaterThan(210)
  g.map.walls = []
  advance(g, 300)
  expect(g.chain).toBe(0)
  expect(g.heat).toBe(0)
})
it('supports one-way lifts, belt acceleration and rail release', () => {
  const g = new Run(5)
  g.map.walls = [object('belt', 40)]
  advance(g, 18)
  expect(g.player.v).toBeGreaterThan(120)
  g.map.walls = [object('lift', 0)]
  g.player.y = 53
  g.player.vy = -120
  g.player.x = 0
  g.time = 0
  advance(g, 2)
  expect(g.player.ground).toBe(true)
  expect(g.player.y).toBeGreaterThan(50)
  g.player.kind = 'Magnet'
  g.map.walls = [object('rail', g.player.x)]
  g.action()
  advance(g, 20)
  expect(g.player.y).toBe(104)
  g.action()
  advance(g, 10)
  expect(g.player.y).toBeLessThan(104)
})
it('knocks another machine forward with a departing boosted body', () => {
  const g = new Run(1)
  const bike = g.player
  bike.kind = 'Racer'
  const other = body('Runner', 44)
  const drone = body('Drone', 80, 100)
  g.map.bodies.push(other, drone)
  g.action()
  g.hop(drone)
  advance(g, 14)
  expect(other.v).toBeGreaterThan(100)
  expect(other.y).toBeGreaterThan(0)
})
