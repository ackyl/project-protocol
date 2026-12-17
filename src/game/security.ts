import { body, dt, type Body, type Kind } from './content'
import { wreck } from './physics'
import type { Run } from './simulation'

export const units = {
  Pursuit: { host: 'Drone', delay: 1.38, hack: true },
  Interceptor: { host: 'Racer', delay: 1.21, hack: true },
  Enforcer: { host: 'Demolisher', delay: 1.36, hack: true },
  Hunter: { host: 'Drone', delay: 1.54, hack: false },
  Jammer: { host: 'Magnet', delay: 1.44, hack: false },
} satisfies Record<string, { host: Kind; delay: number; hack: boolean }>
export type Unit = keyof typeof units
export type Lock = { type: Unit; victim: Body; age: number; duration: number }
export type Deployment = { at: number; type: Unit }
const squads: Unit[][] = [
  ['Pursuit'],
  ['Interceptor', 'Pursuit', 'Hunter'],
  ['Enforcer', 'Jammer', 'Interceptor', 'Hunter', 'Pursuit'],
]
export function patrol(stage: number, index: number, anchor: number, final = false): Deployment | undefined {
  if (!final && (!stage ? index % 2 === 1 : stage === 1 && index % 4 === 2)) return
  const roster = squads[stage]
  return { at: anchor - 359, type: final && stage === 1 ? 'Interceptor' : roster[index % roster.length] }
}
export function deploy(g: Run, type: Unit) {
  const p = g.player,
    unit = units[type]
  const enemy = body(unit.host, p.x, type === 'Hunter' ? 157 : type === 'Pursuit' ? 110 : 0)
  enemy.lock = { type, victim: p, age: 0, duration: unit.delay }
  g.map.bodies.push(enemy)
  g.emit('alarm', p)
  return enemy
}
export function intercept(g: Run, b: Body, lock: Lock) {
  const { type, victim } = lock
  lock.age += dt
  const progress = Math.min(1, lock.age / lock.duration)
  const remaining = 1 - progress
  if (victim.dead) {
    b.dead = true
    return
  }
  // Track the committed chassis even after a hop. The last dive follows its
  // original lane, giving the player a chance to dodge vertically.
  const flying = type === 'Hunter' || type === 'Pursuit'
  const front = type === 'Enforcer' || type === 'Jammer'
  const offset = front ? 305 : type === 'Hunter' ? 60 : -110
  b.x = victim.x + offset * remaining
  b.v = type === 'Interceptor' ? 330 : Math.max(120, victim.v)
  if (flying && progress < 0.79) b.y = type === 'Hunter' ? 156 : Math.min(149, victim.y + 85)
  if (flying && progress >= 0.79) b.y += Math.max(-13, Math.min(13, victim.y - b.y))
  if (type === 'Jammer') {
    b.y = 88 + Math.sin(lock.age * 8) * 12
    if (progress > 0.32 && victim === g.player) g.jammed = true
  }
  if (type === 'Interceptor' || type === 'Enforcer') {
    for (const wall of g.map.walls) {
      if (wall.broken || Math.abs(wall.x - b.x) > wall.w / 2 + 6) continue
      if (wall.type === 'shutter' || (type === 'Enforcer' && wall.type === 'block')) {
        wall.broken = true
        g.emit('smash', b)
      }
    }
  }
  for (const friend of g.map.bodies) {
    if (
      friend.lock ||
      friend.dead ||
      !(friend.drive || friend.armed > 0 || friend.slam) ||
      Math.abs(friend.x - b.x) > (friend.armed > 0 ? 34 : 27) ||
      Math.abs(friend.y - b.y) > (friend.armed > 0 ? 42 : 31)
    )
      continue
    destroyUnit(g, b, friend)
    return
  }
  if (progress < 1) return
  b.dead = true
  if (type === 'Jammer' || victim.dead) return
  if (victim.armed > 0) {
    destroyUnit(g, b, victim)
    return
  }
  if (Math.abs(victim.y - b.y) > 32) {
    if (victim === g.player) {
      g.tally.close++
      g.award('near', victim, 'DODGE', g.reward(15, 220))
    }
    return
  }
  if (type === 'Enforcer' && victim.v > 292) {
    destroyUnit(g, b, victim)
    return
  }
  wreck(g, victim, type + ' caught your signal. Hop while the red lock closes.')
}
export function destroyUnit(g: Run, enemy: Body, source: Body) {
  enemy.dead = true
  g.kills++
  if (source === g.player) g.award('smash', enemy, 'KILL', g.reward(16, 340))
  else {
    g.traps++
    g.tally.traps++
    g.emit('smash', enemy)
    g.payback(enemy, 340)
  }
}
