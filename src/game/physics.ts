import { type Body, type Obstacle, dt, height, limit, machines } from './content'
import type { Run } from './simulation'

export function rail(g: Run, b: Body) {
  return g.map.walls.find((o) => o.type === 'rail' && Math.abs(o.x - b.x) < o.w / 2)
}
export function action(g: Run) {
  const b = g.player
  if (g.phase !== 'play' || b.dead || b.cool > 0) return
  const duration = g.mods.includes('Flywheel') ? 1.4 : 1
  switch (b.kind) {
    case 'Runner':
      if (!b.ground) return
      b.vy = 408
      b.ground = false
      break
    case 'Racer':
      b.drive = 0.76 * duration
      b.cool = 1.23
      break
    case 'Demolisher':
      b.drive = 0.94 * duration
      b.cool = 1.34
      break
    case 'Magnet':
      if (!rail(g, b)) return
      b.latched = !b.latched
      b.vy = 0
      break
  }
  g.held = true
  g.emit(b.kind, b)
}
export function move(g: Run, b: Body) {
  const live = b === g.player
  const belt = b.ground && g.map.walls.some((o) => o.type === 'belt' && Math.abs(o.x - b.x) < o.w / 2)
  const pace = machines[b.kind].speed + g.sector.speed + g.heat * 0.46
  const target = b.drive ? (b.kind === 'Racer' ? limit : 292) : live ? pace : 0
  const change = b.drive ? 16 : live ? 1.6 : 0.48
  b.v = Math.min(limit, b.v + ((target - b.v) * change + (belt ? 110 : 0)) * dt)
  b.x += b.v * dt
  b.cool = Math.max(0, b.cool - dt)
  b.drive = Math.max(0, b.drive - dt)
  const top = b.latched && rail(g, b)
  if (top) {
    b.y = Math.min(top.h - machines[b.kind].height, b.y + dt * 760)
    b.ground = false
    return
  }
  b.latched = false
  if (b.kind === 'Drone') {
    const thrust = live && g.held && b.fuel > 0
    b.vy = Math.max(-124, Math.min(205, b.vy + (thrust ? 1300 : -550) * dt))
    const recharge = g.mods.includes('Capacitor') ? 0.84 : 0.42
    b.fuel = Math.min(1, Math.max(0, b.fuel + (live && g.held ? -0.61 : recharge) * dt))
  } else b.vy -= 1100 * dt
  let floor = 0
  for (const o of g.map.walls) {
    if (o.type !== 'lift' || Math.abs(o.x - b.x) > o.w / 2) continue
    const h = height(o, g.time)
    if (b.y >= h - 2 && b.vy <= 0) floor = h
  }
  b.y = Math.min(149, Math.max(floor, b.y + b.vy * dt))
  b.ground = b.y === floor
  if (b.ground || b.y === 149) b.vy = 0
}
export function clearance(o: Obstacle, b: Body, time: number) {
  return o.type === 'crusher' ? height(o, time) - b.y - machines[b.kind].height : b.y - o.h
}
export function solid(o: Obstacle) {
  return !o.broken && o.type !== 'rail' && o.type !== 'lift' && o.type !== 'belt'
}
const crashHints: Partial<Record<Obstacle['type'], string>> = {
  block: 'Low block hit. Vault with the Runner or transfer before impact.',
  gate: 'Electrical gate hit. Take the rail or fly above the current.',
  crusher: 'Caught by a press. Hop to a ground body before it closes.',
  armor: 'Blast door hit. Charge with a Demolisher or take the high route.',
  shutter: 'Shutter hit. Boost the Racer before reaching the amber bars.',
}
export function collisions(g: Run, b: Body) {
  for (const o of g.map.walls) {
    if (!solid(o)) continue
    const offset = b.x - o.x,
      half = o.w / 2 + 8
    const gap = clearance(o, b, g.time)
    if (b === g.player && !o.passed && offset > half) {
      o.passed = true
      if (offset < half + 5 && gap >= 0 && gap < 17) {
        g.reward(11, 130)
        g.emit('near', b)
      }
    }
    if (Math.abs(offset) > half || gap >= 0) continue
    const heavy = b.kind === 'Demolisher'
    const impact = b.v + (heavy ? 35 : 0)
    if (
      (o.type === 'block' && heavy) ||
      (o.type === 'shutter' && impact >= 250) ||
      (o.type === 'armor' && heavy && b.drive > 0)
    ) {
      o.broken = true
      g.emit('smash', b)
      g.reward(16, Math.round(impact * 1.5))
      b.v *= heavy ? 0.93 : 0.84
    } else {
      wreck(g, b, crashHints[o.type] ?? '')
      return
    }
  }
}
export function wreck(g: Run, b: Body, reason: string) {
  b.dead = true
  g.emit('wreck', b)
  if (b === g.player) {
    g.crash = reason
    g.emergency = g.mods.includes('Lifeline') ? 2.35 : 1.35
    g.heat = 0
    g.chain = 0
    g.held = false
  }
}
