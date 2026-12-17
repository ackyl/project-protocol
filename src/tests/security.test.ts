import { it, expect } from 'vitest'
import { Run } from '../game/simulation'
import { deploy } from '../game/security'
import { body, object } from '../game/content'
function arena() {
  const g = new Run(111)
  g.map.walls = []
  g.map.deployments = []
  g.map.bodies = [g.player]
  return g
}
function step(g: Run, n: number) {
  for (let i = 0; i < n; i++) g.tick()
}
it('lets a player steal a pursuer and retain a usable flying chassis', () => {
  const g = arena()
  const enemy = deploy(g, 'Pursuit')
  step(g, 14)
  g.hop(enemy)
  g.action()
  step(g, 90)
  expect(g.hijacks).toBe(1)
  expect(g.player.kind).toBe('Drone')
  expect(g.player.dead).toBe(false)
  expect(g.player.y).toBeGreaterThan(110)
})
it('draws a Hunter away with a discarded body, but intercepts an idle player', () => {
  for (const escape of [true, false]) {
    const g = arena()
    const hunter = deploy(g, 'Hunter')
    const decoy = g.player
    step(g, 31)
    expect(g.targets).not.toContain(hunter)
    if (escape) {
      const drone = body('Drone', 180, 110)
      g.map.bodies.push(drone)
      g.hop(drone)
    }
    step(g, 68)
    expect(decoy.dead).toBe(true)
    expect(g.player.dead).toBe(!escape)
  }
})
it('allows ramming an Enforcer and lets Interceptors blast shutters', () => {
  const g = arena()
  g.player.kind = 'Racer'
  deploy(g, 'Enforcer')
  g.map.walls = [object('shutter', 225)]
  deploy(g, 'Interceptor')
  step(g, 42)
  g.action()
  step(g, 44)
  expect(g.map.walls[0].broken).toBe(true)
  expect(g.kills).toBeGreaterThan(0)
})
it('keeps forward and rescue targets available during jamming', () => {
  const g = arena()
  deploy(g, 'Jammer')
  step(g, 40)
  const old = body('Runner', g.player.x - 10)
  old.used = true
  const fresh = body('Runner', g.player.x + 100)
  g.map.bodies.push(old, fresh)
  expect(g.targets).toEqual([fresh])
  g.player.dead = true
  expect(g.targets).toContain(old)
})
