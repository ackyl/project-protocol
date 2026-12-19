import { expect, it } from 'vitest'
import { body, dt, height, limit, object, pieces, surge, type Kind } from '../game/content'
import { chunks, course } from '../game/course'
import { deploy } from '../game/security'
import { ready, verb } from '../game/physics'
import { Run } from '../game/simulation'
import { drive } from './driver'

const { window, linger, open } = pieces.press
function step(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
// A flat arena with one wired press ahead of the player.
function arena(kind: Kind = 'Racer', at = 160) {
  const g = new Run(77)
  g.map.walls = []
  g.map.deployments = []
  g.player.kind = kind
  g.player.v = 250
  g.map.bodies = [g.player]
  const press = object('crusher', at)
  press.wired = true
  g.map.walls.push(press)
  return { g, press }
}
it('banks a surge at full Overclock and loses it in a wreck', () => {
  const { g } = arena()
  g.reward(40, 0)
  expect(g.surge).toBe(false)
  for (let i = 0; i < 40 && g.heat < surge; i++) g.reward(30, 0)
  expect(g.heat).toBe(surge)
  expect(g.surge).toBe(true)
  expect(g.events.filter((e) => e.cue === 'surge')).toHaveLength(1)
  // The surge outlasts the peak itself.
  g.heat = 40
  step(g, 30)
  expect(g.surge).toBe(true)
  g.map.walls.push(object('block', g.player.x + 10))
  step(g, 10)
  expect(g.player.dead).toBe(true)
  expect(g.surge).toBe(false)
})
it('offers a wired press only with a surge, in reach and intact', () => {
  const { g, press } = arena()
  const plain = object('crusher', 100)
  g.map.walls.unshift(plain)
  g.map.bodies.push(body('Runner', 80))
  // Without a surge the press is not a destination and commands change nothing.
  expect(g.hosts).not.toContain(press)
  g.possess(press)
  expect(g.inside).toBeUndefined()
  expect(g.player.kind).toBe('Racer')
  expect(g.focus?.x).toBe(80)
  g.surge = true
  expect(g.hosts).toContain(press)
  expect(g.hosts).not.toContain(plain)
  // The press is the default destination while it is in reach, and cycling reaches the machine.
  expect(g.focus).toBe(press)
  g.cycle()
  expect(g.focus?.x).toBe(80)
  g.cycle()
  expect(g.focus).toBe(press)
  press.x = g.player.x + 249
  expect(g.hosts).not.toContain(press)
  g.mods.push('Relay')
  expect(g.hosts).toContain(press)
  press.x = g.player.x - 45
  expect(g.hosts).not.toContain(press)
  press.x = g.player.x + 60
  press.broken = true
  expect(g.hosts).not.toContain(press)
  g.possess(press)
  expect(g.inside).toBeUndefined()
  expect(g.surge).toBe(true)
})
it('holds the press open, arms the body left behind and leaves when the window closes', () => {
  const { g, press } = arena('Racer')
  // Flying, so the boosting Racer left behind cannot knock it away.
  const exit = body('Drone', 300, 90)
  g.map.bodies.push(exit)
  g.surge = true
  const old = g.player
  g.action()
  step(g, 6)
  const speed = old.v
  g.possess(press)
  expect(g.inside?.piece).toBe(press)
  expect(g.surge).toBe(false)
  expect(g.player).not.toBe(old)
  expect(g.player.x).toBe(press.x)
  expect(old.armed).toBeGreaterThan(0)
  expect(press.held).toBe(true)
  expect(height(press, g.time)).toBe(open)
  expect(verb(g)).toBe('Drop')
  expect(ready(g)).toBeCloseTo(1, 5)
  // Inside, the signal holds still and the old body coasts on alone.
  step(g, Math.round(window / dt) - 1)
  expect(g.inside).toBeDefined()
  expect(g.player.x).toBe(press.x)
  expect(old.x).toBeGreaterThan(press.x)
  expect(ready(g)).toBeLessThan(0.02)
  step(g, 1)
  expect(g.inside).toBeUndefined()
  expect(g.player).toBe(exit)
  expect(press.broken).toBe(true)
  // The exit carries the speed the signal entered with, as a normal transfer
  // would: the Drone cruises at 165 but leaves the press far faster.
  expect(speed).toBeGreaterThan(300)
  expect(g.player.v).toBeGreaterThan(165 + (speed - 165) * 0.8 + 20)
  expect(g.events.some((e) => e.cue === 'seize' && e.from)).toBe(true)
})
it('drops once, crushing walls and patrols beneath it for escalating paybacks', () => {
  const { g, press } = arena('Runner', 200)
  const exit = body('Racer', 330)
  g.map.bodies.push(exit)
  const beneath = [object('block', 154), object('armor', 246), object('tank', 140)]
  const far = object('shutter', 300)
  g.map.walls.push(...beneath, far)
  g.surge = true
  g.possess(press)
  const enemy = deploy(g, 'Interceptor')
  enemy.lock!.victim = g.inside!.from
  enemy.x = press.x - 30
  g.action()
  expect(beneath.every((o) => o.broken)).toBe(true)
  expect(far.broken).toBe(false)
  expect(enemy.dead).toBe(true)
  expect(g.paybacks).toBe(4)
  expect(g.streak).toBe(4)
  expect(g.traps).toBe(1)
  expect(press.broken).toBe(true)
  expect(press.dropped).toBe(g.time)
  expect(g.events.some((e) => e.cue === 'crush')).toBe(true)
  // A second drop does nothing.
  const score = g.score
  g.action()
  expect(g.score).toBe(score)
  expect(g.paybacks).toBe(4)
  step(g, Math.round(linger / dt))
  expect(g.inside).toBeUndefined()
  expect(g.player).toBe(exit)
})
it('leaves on command for a chosen machine and refuses anything else', () => {
  const { g, press } = arena()
  const near = body('Drone', 260, 90)
  const far = body('Runner', 700)
  g.map.bodies.push(near, far)
  g.surge = true
  g.possess(press)
  const host = g.player
  // Out of reach, a press, and plain machine hops are all refused from inside.
  g.possess(far)
  g.hop(far)
  g.possess(press)
  expect(g.inside).toBeDefined()
  expect(g.player).toBe(host)
  expect(g.focus).toBe(near)
  g.possess()
  expect(g.inside).toBeUndefined()
  expect(g.player).toBe(near)
  expect(g.chain).toBeGreaterThan(0)
})
it('falls back to the old body, or strands the signal when that is gone too', () => {
  for (const lost of [false, true]) {
    const { g, press } = arena('Demolisher')
    g.surge = true
    const old = g.player
    g.possess(press)
    if (lost) old.dead = true
    step(g, Math.round(window / dt))
    expect(g.inside).toBeUndefined()
    if (lost) {
      expect(g.player.dead).toBe(true)
      expect(g.emergency).toBeGreaterThan(0)
      expect(g.crash).toMatch(/press/)
    } else {
      expect(g.player).toBe(old)
      expect(g.player.dead).toBe(false)
    }
  }
})
it('holds patrol deployments until the signal leaves the press', () => {
  const { g, press } = arena()
  g.map.bodies.push(body('Runner', 360))
  g.map.deployments = [{ at: 100, type: 'Pursuit' }]
  g.surge = true
  g.possess(press)
  step(g, 30)
  expect(g.map.deployments).toHaveLength(1)
  g.possess()
  step(g, 1)
  expect(g.map.deployments).toHaveLength(0)
})
// Where a host first has to act, measured from where it stands.
function reaction(name: 'stamp') {
  const c = chunks[name]
  return c.hosts.map(([kind, at]) => {
    const walls: [string, number][] = [[c.wall, 0], ...c.parts]
    const first = walls
      .filter(([type, x]) => x > at && !(type === 'crusher' && (kind as Kind) !== 'Drone'))
      .sort((a, b) => a[1] - b[1])[0]
    return first ? first[1] - at - 21 : Infinity
  })
}
it('leaves each Stamp host a quarter second at 310 px/s before its first reaction', () => {
  for (const gap of reaction('stamp')) expect(gap).toBeGreaterThanOrEqual(310 * 0.25)
})
// Arrive at a Stamp encounter at a chosen speed and drive through it.
const seed = Array.from({ length: 50 }, (_, i) => i + 1).find((n) => course(n, 1).order.includes('stamp'))!
function stamp(speed: number, press: boolean, throwing = false) {
  const g = new Run(seed)
  const map = course(seed, 1)
  g.stage = 1
  g.map = map
  const anchor = 416 + map.order.indexOf('stamp') * g.sector.gap
  // Start alone in a Racer just before the encounter, with no patrols.
  map.deployments = []
  map.walls = map.walls.filter((o) => o.x > anchor - 300)
  map.bodies = map.bodies.filter((b) => b.x > anchor - 300)
  g.player = body('Racer', anchor - 330)
  g.player.used = true
  g.player.v = speed
  map.bodies.unshift(g.player)
  g.surge = press
  const score = g.score
  const before = g.paybacks
  let frames = 0
  while (g.player.x < anchor + 300 && frames < 600) {
    drive(g, throwing, press)
    g.tick()
    frames++
    if (g.player.dead) break
  }
  return { g, frames, score: g.score - score, paybacks: g.paybacks - before }
}
it('clears Stamp with the conservative line from the speed cap', () => {
  expect(seed).toBeDefined()
  for (const speed of [180, limit]) {
    for (const throwing of [false, true]) {
      const { g } = stamp(speed, false, throwing)
      expect(g.player.dead).toBe(false)
      expect(g.inside).toBeUndefined()
    }
  }
})
it('makes Stamp faster and richer with a surge spent on the press', () => {
  const plain = stamp(limit, false)
  const pressed = stamp(limit, true)
  expect(pressed.g.player.dead).toBe(false)
  expect(pressed.g.seized).toBe(1)
  expect(pressed.paybacks).toBe(2)
  expect(pressed.frames).toBeLessThan(plain.frames)
  expect(pressed.score).toBeGreaterThan(plain.score)
})
it('plays the same press line identically twice', () => {
  const a = stamp(260, true)
  const b = stamp(260, true)
  expect(a.g.score).toBe(b.g.score)
  expect(a.g.player.x).toBe(b.g.player.x)
})
it('clears whole routes that spend a surge on every Stamp press', () => {
  let pressed = 0
  for (let n = 1; n <= 24; n++) {
    const g = new Run(n * 72151)
    for (let frame = 0; frame < 200 / dt && g.phase !== 'escape'; frame++) {
      if (g.phase === 'select') g.choose(g.offers[n % 3])
      // Grant the surge just before each wired press, as a hot run would have.
      if (g.map.walls.some((o) => o.wired && !o.broken && o.x - g.player.x < 300)) g.surge ||= !g.inside
      drive(g, n % 2 === 0, true)
      g.tick()
      if (g.player.dead || g.player.v > limit) throw Error('press line lost a body at seed ' + n)
    }
    expect(g.phase).toBe('escape')
    pressed += g.seized
  }
  expect(pressed).toBeGreaterThan(12)
})
it('drills straight to a Stamp with a clear runway and a banked surge', async () => {
  const { drill, drillSeed } = await import('../app/drill')
  const seed = drillSeed('stamp')!
  const g = new Run(seed)
  drill(g, 'stamp')
  const press = g.map.walls.find((o) => o.wired)!
  expect(g.stage).toBeGreaterThan(0)
  expect(g.surge).toBe(true)
  expect(press.x - g.player.x).toBe(620)
  expect(g.map.walls.filter((o) => o.x < press.x - 250)).toHaveLength(0)
  for (let i = 0; i < 300 && !g.inside; i++) {
    drive(g, false, true)
    g.tick()
  }
  expect(g.inside?.piece).toBe(press)
})
