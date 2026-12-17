import { expect, it } from 'vitest'
import { body, limit, object, type Kind } from '../game/content'
import { Run } from '../game/simulation'
import { deploy } from '../game/security'
import { ready, verb } from '../game/physics'
import { drive } from './driver'
function arena(kind: Kind = 'Runner') {
  const g = new Run(91)
  g.map.walls = []
  g.map.deployments = []
  g.player.kind = kind
  g.map.bodies = [g.player]
  return g
}
function step(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
function leave(g: Run, live: boolean) {
  const drone = body('Drone', g.player.x + 150, 110)
  g.map.bodies.push(drone)
  if (live) g.action()
  g.hop(drone)
}
it('arms a body only when it is left in the middle of an ability', () => {
  for (const kind of ['Runner', 'Racer', 'Demolisher'] as Kind[]) {
    for (const live of [true, false]) {
      const g = arena(kind)
      const old = g.player
      leave(g, live)
      expect(old.armed > 0).toBe(live)
      expect(g.player.armed).toBe(0)
    }
  }
})
it('lets a live chassis blow through a gate, while a cold one just wrecks', () => {
  for (const live of [true, false]) {
    const g = arena('Racer')
    g.map.walls = [object('gate', 90)]
    const old = g.player
    old.v = 300
    leave(g, live)
    step(g, 40)
    expect(g.map.walls[0].broken).toBe(live)
    expect(g.paybacks).toBe(live ? 1 : 0)
    expect(old.dead).toBe(true)
    expect(g.player.dead).toBe(false)
  }
})
it('turns a locked pursuer into a payback when the bait is live', () => {
  const g = arena('Racer')
  deploy(g, 'Hunter')
  step(g, 50)
  leave(g, true)
  step(g, 60)
  expect(g.traps).toBe(1)
  expect(g.paybacks).toBe(1)
})
it('escalates quick paybacks, resets later ones and keeps speed bounded', () => {
  const g = arena()
  g.player.v = limit
  g.payback(g.player, 100)
  g.payback(g.player, 100)
  expect(g.streak).toBe(2)
  expect(g.player.v).toBe(limit)
  step(g, 170)
  g.payback(g.player, 100)
  expect(g.streak).toBe(1)
  expect(g.bestStreak).toBe(2)
})
it('detonates chained fuel, opens nearby doors and spares a boosting rider', () => {
  for (const boosting of [true, false]) {
    const g = arena('Racer')
    g.map.walls = [object('tank', 70), object('tank', 160), object('armor', 250), object('armor', 420)]
    if (boosting) g.action()
    step(g, 24)
    expect(g.map.walls.map((w) => w.broken)).toEqual([true, true, true, false])
    expect(g.player.dead).toBe(!boosting)
  }
})
it('launches a boosted Racer over a blast door and leaves a slow one short', () => {
  for (const boosting of [true, false]) {
    const g = arena('Racer')
    g.map.walls = [object('ramp', 90), object('armor', 238)]
    if (boosting) g.action()
    else g.player.v = 200
    step(g, 75)
    expect(g.player.dead).toBe(!boosting)
    expect(g.map.walls[1].broken).toBe(false)
  }
})
it('slams through a block from the air and keeps running', () => {
  const g = arena()
  g.player.v = 200
  g.map.walls = [object('block', 100)]
  g.action()
  expect(verb(g)).toBe('Slam')
  g.action()
  expect(g.player.slam).toBe(false)
  step(g, 23)
  expect(ready(g)).toBe(1)
  g.action()
  step(g, 12)
  expect(g.map.walls[0].broken).toBe(true)
  expect(g.player.dead).toBe(false)
  expect(g.player.ground).toBe(true)
})
it('pulses gates and flyers off the rail without delaying a latch', () => {
  const g = arena('Magnet')
  g.map.walls = [object('gate', 150), object('gate', 400)]
  deploy(g, 'Pursuit')
  g.action()
  expect(g.map.walls.map((w) => w.broken)).toEqual([true, false])
  expect(g.kills).toBe(1)
  expect(ready(g)).toBe(0)
  g.map.walls.push(object('rail', 0))
  g.action()
  expect(g.player.latched).toBe(true)
})
it('clears the same routes while throwing bodies and earns more paybacks', () => {
  for (let seed = 1; seed <= 32; seed++) {
    const total = [false, true].map((throwing) => {
      const g = new Run(seed * 90017)
      for (let i = 0; i < 9600 && g.phase !== 'escape' && !g.player.dead; i++) {
        if (g.phase === 'select') g.choose(g.offers[seed % 3])
        drive(g, throwing)
        g.tick()
      }
      expect(g.phase).toBe('escape')
      return g.paybacks
    })
    expect(total[1]).toBeGreaterThan(total[0])
  }
})
