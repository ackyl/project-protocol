import { expect, it } from 'vitest'
import { chase, laneY, layout, road } from '../chase/content'
import { bands, Chase, inCover } from '../chase/sim'
import { autopilot } from './chaseBot'

// A quiet stretch of highway: no traffic, no patrols, no drone.
function quiet(x = 400, y = laneY(2)) {
  const g = new Chase(9)
  g.vehicles = [g.player]
  g.player.x = x
  g.player.y = y
  ;(g as unknown as { spawnAt: number }).spawnAt = Infinity
  return g
}
function step(g: Chase, n: number, input = { steer: 0, throttle: 0 }) {
  for (let i = 0; i < n; i++) g.tick(input)
}
it('replays a seed identically', () => {
  const run = () => {
    const g = new Chase(31337)
    const bot = autopilot(g, 4, 7)
    for (let i = 0; i < 60 * 40 && g.phase === 'play'; i++) g.tick(bot())
    return [g.time, g.score, g.player.x, g.player.y, g.stats.hops, g.stats.takedowns]
  }
  expect(run()).toEqual(run())
})
it('keeps vehicles on the road and walls off the verge away from ramps', () => {
  const g = quiet(400, laneY(0))
  step(g, 60, { steer: -1, throttle: 0 })
  expect(g.player.y).toBe(road.highway[0] + g.player.h / 2)
  step(g, 90, { steer: 1, throttle: 0 })
  expect(g.player.y).toBe(road.highway[1] - g.player.h / 2)
  // At a ramp the service road opens above the highway.
  expect(bands(layout.ramps[0].from + 40)).toHaveLength(1)
  expect(bands(layout.side[0].from + 400)).toHaveLength(2)
})
it('takes a ramp up to the service road and hits the dead end if it stays there', () => {
  const g = quiet(layout.ramps[0].from - 60, laneY(0))
  step(g, 80, { steer: -1, throttle: 0 })
  expect(g.player.y).toBeLessThan(road.verge[0])
  g.player.x = layout.side[0].to - 80
  g.player.y = road.sideLanes[0]
  step(g, 60)
  expect(g.player.hp).toBeLessThan(3)
  expect(g.player.x).toBeLessThan(layout.side[0].to)
})
it('refuses hops out of reach, into patrols and too soon after the last', () => {
  const g = quiet()
  const p = g.player
  const far = g.make('Car', 'traffic', p.x + chase.reach + 10, p.y, 120)
  const patrol = g.make('Patrol', 'chaser', p.x + 40, laneY(1), 200)
  const near = g.make('Truck', 'traffic', p.x + 60, laneY(3), 110)
  const other = g.make('Bike', 'traffic', p.x + 90, laneY(1), 130)
  g.vehicles.push(far, patrol, near, other)
  g.hop(far)
  g.hop(patrol)
  expect(g.player).toBe(p)
  expect(g.stats.hops).toBe(0)
  g.hop(near)
  expect(g.player).toBe(near)
  expect(p.role).toBe('empty')
  g.hop(other)
  expect(g.player).toBe(near)
  step(g, 20)
  g.hop(other)
  expect(g.player).toBe(other)
  // The vehicle just left cannot be taken straight back.
  expect(g.targets).not.toContain(near)
})
it('leaves patrols chasing the empty car after a hop nobody sees', () => {
  for (const hidden of [true, false]) {
    const x = hidden ? layout.cover[5].from + 200 : 5600
    const g = quiet(x, laneY(1))
    const p = g.player
    const c = g.make('Patrol', 'chaser', x - (hidden ? 330 : 120), laneY(1), 240)
    c.target = p
    c.seen = g.time
    g.vehicles.push(c)
    const car = g.make('Car', 'traffic', x + 60, laneY(2), 150)
    g.vehicles.push(car)
    expect(inCover(p)).toBe(hidden)
    g.hop(car)
    expect(c.target).toBe(hidden ? p : car)
    expect(g.stats.ghosts).toBe(hidden ? 1 : 0)
    expect(g.status).toBe(hidden ? 'ghost' : 'seen')
  }
})
it('loses a patrol after enough time out of sight, and speeding gives the signal away', () => {
  const g = quiet(layout.cover[5].from + 40, laneY(1))
  const c = g.make('Patrol', 'chaser', g.player.x - 300, laneY(3), 200)
  c.target = g.player
  c.seen = g.time
  g.vehicles.push(c)
  g.player.v = 150
  step(g, Math.round((chase.lose + 0.2) * 60), { steer: 0, throttle: -0.6 })
  expect(c.target).toBeUndefined()
  expect(g.known).toBeUndefined()
  expect(g.status).toBe('clear')
  // Out of the tunnel at full throttle, the searching patrol recognises the signal.
  g.player.x = layout.cover[5].to + 80
  c.x = g.player.x - 200
  g.player.v = chase.speeding + 10
  step(g, 2, { steer: 0, throttle: 1 })
  expect(g.known).toBe(g.player)
  expect(c.target).toBe(g.player)
})
it('lets a ramming truck smash a barricade that wrecks a car', () => {
  for (const ram of [true, false]) {
    const block = layout.blocks.find((b) => b.lanes.length === 4)!
    const g = quiet(block.x - 120, laneY(1))
    if (ram) {
      const truck = g.make('Truck', 'traffic', g.player.x + 40, laneY(1), 150)
      g.vehicles.push(truck)
      g.hop(truck)
      g.use()
    }
    step(g, 60, { steer: 0, throttle: 1 })
    const wall = g.obstacles.find((o) => o.x === block.x && o.y === laneY(1))!
    expect(wall.broken).toBe(ram)
    if (ram) expect(g.player.hp).toBe(6)
    else expect(g.player.hp).toBeLessThan(3)
  }
})
it('wrecks after patrol rams, then rescues with a hop or ends caught', () => {
  for (const rescue of [true, false]) {
    const g = quiet()
    const p = g.player
    p.hp = 0.5
    const c = g.make('Patrol', 'chaser', p.x - 20, p.y, 200)
    c.target = p
    g.vehicles.push(c)
    step(g, 3)
    expect(p.role).toBe('wreck')
    expect(g.downed).toBeGreaterThan(0)
    const car = g.make('Car', 'traffic', p.x + 140, laneY(0), 120)
    g.vehicles.push(car)
    if (rescue) g.hop(car)
    step(g, Math.round(chase.rescue * 60) + 2)
    expect(g.phase).toBe(rescue ? 'play' : 'caught')
  }
})
it('turns a vehicle left mid-boost into a weapon against patrols', () => {
  const g = quiet()
  const p = g.player
  g.use()
  const car = g.make('Car', 'traffic', p.x + 50, laneY(0), 150)
  g.vehicles.push(car)
  step(g, 2)
  g.hop(car)
  expect(p.armed).toBeGreaterThan(0)
  const c = g.make('Patrol', 'chaser', p.x + 30, p.y, 150)
  g.vehicles.push(c)
  step(g, 20)
  expect(c.role).toBe('wreck')
  expect(g.stats.takedowns).toBe(1)
})
it('escapes at the exit and scores the run', () => {
  const g = quiet(layout.exit - 30)
  step(g, 20, { steer: 0, throttle: 1 })
  expect(g.phase).toBe('escape')
  expect(g.score).toBeGreaterThan(chase.points.escape)
})
it('can be escaped by the autopilot on most seeds', () => {
  let escapes = 0
  for (let n = 1; n <= 24; n++) {
    const g = new Chase(n * 7919)
    const bot = autopilot(g, 0, n)
    for (let i = 0; i < 60 * 200 && g.phase === 'play'; i++) g.tick(bot())
    if (g.phase === 'escape') escapes++
  }
  expect(escapes).toBeGreaterThanOrEqual(18)
})
