import { expect, it } from 'vitest'
import { dt, fling, lane, laneX, length, machines, threat, width, zones } from '../fling/content'
import { Signal, type Mover } from '../fling/sim'
import { flinger } from './flingBot'

// A quiet stretch: the signal in a car, nothing else, nothing spawning.
function quiet(y = 1200, x = laneX(zones[0].roads[1], 1)) {
  const g = new Signal(5)
  const car = g.player.ride!
  car.x = x
  car.y = y
  g.player.x = x
  g.player.y = y
  g.movers = [car]
  g.blocks = []
  g.cross = []
  const timers = g as unknown as Record<string, number>
  for (const k of ['spawnAt', 'trafficAt', 'droneAt', 'trainAt', 'heliAt']) timers[k] = Infinity
  return { g, car }
}
function step(g: Signal, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
function add(g: Signal, m: Mover, speed = m.speed) {
  m.speed = speed
  m.vy = m.dir ? 0 : speed
  m.vx = m.dir * speed
  g.movers.push(m)
  return m
}
it('replays a seed identically', () => {
  const run = () => {
    const g = new Signal(4242)
    const bot = flinger(g, 6, 3)
    for (let i = 0; i < 60 * 30 && g.phase === 'play'; i++) {
      bot()
      g.tick()
    }
    return [g.time, g.score, g.player.x, g.player.y, g.stats.flings, g.stats.takedowns]
  }
  expect(run()).toEqual(run())
})
it('refuses flings in the air, too short or not a number, and clamps long ones to range', () => {
  const { g, car } = quiet()
  g.fling(car.x + 2, car.y + 3)
  g.fling(NaN, 0)
  expect(g.player.mode).toBe('ride')
  expect(g.stats.flings).toBe(0)
  g.fling(car.x, car.y + 1000)
  expect(g.player.mode).toBe('air')
  expect(Math.hypot(g.player.to.x - car.x, g.player.to.y - car.y)).toBeCloseTo(fling.range, 0)
  const to = { ...g.player.to }
  g.fling(car.x + 100, car.y)
  expect(g.player.to).toEqual(to)
  expect(g.stats.flings).toBe(1)
})
it('catches a moving machine aimed at where it is now and builds a combo', () => {
  const { g, car } = quiet()
  const a = add(g, g.make('Truck', 'traffic', car.x + lane, car.y + 120, 0), 110)
  g.fling(a.x, a.y)
  step(g, 40)
  expect(g.player.ride).toBe(a)
  expect(car.role).toBe('loose')
  expect(g.combo).toBe(1)
  const b = add(g, g.make('Bike', 'traffic', a.x - lane, a.y + 100, 0), 160)
  g.fling(b.x, b.y)
  step(g, 30)
  expect(g.player.ride).toBe(b)
  expect(g.combo).toBe(2)
  expect(g.score).toBeGreaterThan(0)
})
it('drops a missed fling on the ground, where another fling saves it or the ring closes', () => {
  for (const save of [true, false]) {
    const { g, car } = quiet()
    g.fling(car.x + 150, car.y + 60)
    step(g, 30)
    expect(g.player.mode).toBe('ground')
    expect(g.combo).toBe(0)
    if (save) {
      const m = add(g, g.make('Car', 'traffic', g.player.x - 40, g.player.y + 60, 0), 140)
      g.fling(m.x, m.y)
      step(g, 30)
      expect(g.player.ride).toBe(m)
    } else {
      step(g, Math.round(fling.scramble / dt) + 2)
      expect(g.phase).toBe('caught')
    }
  }
})
it('smashes a patrol or a barricade and keeps flying', () => {
  const { g, car } = quiet()
  const patrol = add(g, g.make('Patrol', 'patrol', car.x + lane, car.y + 90, 0), 200)
  g.blocks.push({ x: car.x + lane, y: car.y + 300, w: lane - 3, h: 8, kind: 'barricade', broken: false })
  g.fling(patrol.x, patrol.y)
  step(g, 30)
  expect(patrol.role).toBe('wreck')
  expect(g.stats.takedowns).toBe(1)
  expect(g.player.y).toBeGreaterThan(patrol.y)
})
it('fires each machine action', () => {
  // Car boost reaches its burst speed.
  let { g, car } = quiet()
  g.action()
  step(g, 30)
  expect(car.vy).toBeGreaterThan(machines.Car.ride + 40)
  // A wheelie carries a bike over a barricade that wrecks it otherwise.
  for (const jump of [true, false]) {
    ;({ g, car } = quiet())
    // In the next lane, so the car left behind cannot run into it.
    const bike = add(g, g.make('Bike', 'traffic', car.x + lane, car.y + 40, 0), 150)
    g.fling(bike.x, bike.y)
    step(g, 20)
    expect(g.player.ride).toBe(bike)
    g.blocks.push({ x: bike.x, y: bike.y + 70, w: lane - 3, h: 8, kind: 'barricade', broken: false })
    if (jump) g.action()
    step(g, 30)
    expect(g.player.mode).toBe(jump ? 'ride' : 'ground')
  }
  // A jackknifed truck wrecks the patrol that runs into it.
  ;({ g, car } = quiet())
  const truck = add(g, g.make('Truck', 'traffic', car.x + lane, car.y + 50, 0), 110)
  g.fling(truck.x, truck.y)
  step(g, 20)
  g.action()
  expect(truck.jack).toBeGreaterThan(0)
  const patrol = add(g, g.make('Patrol', 'patrol', truck.x, truck.y - 80, 0), 280)
  step(g, 40)
  expect(patrol.role).toBe('wreck')
})
it('clears the track ahead with the train horn and halts at the buffers', () => {
  const { g } = quiet(4000)
  const x = zones[1].tracks[0]
  const train = add(g, g.make('Train', 'traffic', x, 4000, 0), machines.Train.ride)
  train.front = true
  train.train = 99
  g.player.ride = train
  train.role = 'ridden'
  g.player.x = x
  g.player.y = 4000
  const patrol = add(g, g.make('Patrol', 'patrol', x, 4150, 0), 0)
  g.blocks.push({ x, y: 4200, w: lane - 3, h: 8, kind: 'barricade', broken: false })
  g.action()
  expect(patrol.role).toBe('wreck')
  expect(g.blocks.find((b) => b.y === 4200)!.broken).toBe(true)
  g.blocks.push({ x, y: zones[1].to - 20, w: 18, h: 10, kind: 'bumper', broken: false })
  train.y = zones[1].to - 400
  step(g, 180)
  expect(train.vy).toBeLessThan(1)
  expect(train.role).toBe('ridden')
  expect(g.phase).toBe('play')
})
it('dive bombs with the drone and drops the signal to the ground', () => {
  const { g, car } = quiet()
  const drone = add(g, g.make('Drone', 'traffic', car.x + 30, car.y + 60, 0), 110)
  g.fling(drone.x, drone.y)
  step(g, 20)
  expect(g.player.ride).toBe(drone)
  const patrol = add(g, g.make('Patrol', 'patrol', drone.x, drone.y + 40, 0), 0)
  g.action()
  expect(patrol.role).toBe('wreck')
  expect(g.player.mode).toBe('ground')
  expect(g.movers).not.toContain(drone)
})
it('locks a missile on the ridden machine, which a fling away escapes', () => {
  for (const escape of [true, false]) {
    const { g, car } = quiet(4000)
    g.heli = { x: car.x, y: car.y + 150, state: 'hover', t: threat.heli.hover }
    const spare = add(g, g.make('Car', 'traffic', car.x + lane, car.y + 100, 0), 140)
    step(g, 2)
    expect(g.heli.lock).toBe(car)
    step(g, Math.round(threat.heli.lock / dt))
    if (escape) g.fling(spare.x, spare.y)
    step(g, Math.round(threat.heli.missile / dt) + 30)
    expect(car.role).toBe('wreck')
    expect(g.player.mode).toBe(escape ? 'ride' : 'ground')
  }
})
it('escapes past the exit', () => {
  const { g } = quiet(length - 40, laneX(zones[2].roads[0], 0))
  step(g, 30)
  expect(g.phase).toBe('escape')
})
it('is escaped by the autopilot on a share of seeds', () => {
  let escapes = 0
  for (let n = 1; n <= 24; n++) {
    const g = new Signal(n * 7919)
    const bot = flinger(g, 0, n)
    for (let i = 0; i < 60 * 240 && g.phase === 'play'; i++) {
      bot()
      g.tick()
      g.events.length = 0
    }
    if (g.phase === 'escape') escapes++
  }
  expect(escapes).toBeGreaterThanOrEqual(8)
})
it('names the latest failure on the results, not a wreck the signal recovered from', () => {
  const { g, car } = quiet()
  ;(g as unknown as { wreck: (m: Mover, reason: string) => void }).wreck(car, 'Rear-ended traffic.')
  expect(g.crash).toBe('Rear-ended traffic.')
  expect(g.player.mode).toBe('ground')
  const m = add(g, g.make('Car', 'traffic', g.player.x + lane, g.player.y + 60, 0), 140)
  g.fling(m.x, m.y)
  step(g, 30)
  expect(g.player.ride).toBe(m)
  expect(g.crash).toBe('')
  // A later miss that fades out is reported as the fade.
  g.fling(m.x + 150, m.y + 60)
  step(g, 30 + Math.round(fling.scramble / dt) + 2)
  expect(g.phase).toBe('caught')
  expect(g.crash).toMatch(/faded/)
})
it('warns before ridden cross traffic reaches either map edge', () => {
  for (const [dir, x, edge] of [
    [1, width - 60, 1],
    [-1, 60, -1],
    [1, 300, 0],
  ] as const) {
    const { g, car } = quiet()
    car.dir = dir
    car.x = x
    g.player.x = x
    step(g, 1)
    expect(g.edgeAhead()).toBe(edge)
  }
  const { g } = quiet()
  step(g, 1)
  expect(g.edgeAhead()).toBe(0)
})
