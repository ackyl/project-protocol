import { type Body, type Obstacle, dt, height, limit, machines, pieces } from './content'
import { destroyUnit } from './security'
import type { Run } from './simulation'

export function rail(g: Run, b: Body) {
  return g.map.walls.find((o) => o.type === 'rail' && Math.abs(o.x - b.x) < o.w / 2)
}
// The label for what the action button would do right now.
export function verb(g: Run) {
  const b = g.player
  if (g.inside) return g.inside.dropped ? 'Leaving' : pieces.press.action
  if (b.kind === 'Runner' && !b.ground) return 'Slam'
  if (b.kind === 'Magnet') return b.latched ? 'Release' : rail(g, b) ? 'Latch' : 'Pulse'
  return machines[b.kind].ability
}
// 0 to 1 readiness of that action.
export function ready(g: Run) {
  const b = g.player
  // Inside a press the bar shows the time left before the signal leaves.
  if (g.inside) return g.inside.dropped ? 0 : Math.max(0, (g.inside.until - g.time) / pieces.press.window)
  if (b.kind === 'Drone') return b.fuel
  if (b.kind === 'Runner') return b.ground || (!b.slam && b.y >= 22) ? 1 : 0
  if (b.kind === 'Magnet') return rail(g, b) ? 1 : 1 - b.cool / 1.5
  return 1 - b.cool / (b.kind === 'Racer' ? 1.23 : 1.34)
}
export function action(g: Run) {
  const b = g.player
  if (g.phase !== 'play' || b.dead) return
  if (b.cool > 0 && !(b.kind === 'Magnet' && rail(g, b))) return
  const duration = g.mods.includes('Flywheel') ? 1.7 : 1
  switch (b.kind) {
    case 'Runner':
      if (!b.ground) {
        if (b.slam || b.y < 22) return
        b.slam = true
        b.vy = -640
        g.emit('slam', b)
        return
      }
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
      if (!rail(g, b)) {
        b.cool = 1.5
        pulse(g, b)
        return
      }
      if (b.latched) b.v = Math.min(limit, b.v + 45)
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
  const pace = machines[b.kind].speed + g.sector.speed + g.heat * 0.46 + (b.latched ? 40 : 0)
  const target = b.drive ? (b.kind === 'Racer' ? limit : 292) : live ? pace : 0
  const change = b.drive ? 16 : live ? 1.6 : 0.48
  b.v = Math.min(limit, b.v + ((target - b.v) * change + (belt ? 110 : 0)) * dt)
  const ramp = b.ground && b.kind !== 'Drone' ? slope(g, b) : undefined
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
    b.fuel = Math.min(1, Math.max(0, b.fuel + (live && g.held ? -0.61 : 0.42) * dt))
  } else b.vy -= 1100 * dt
  if (ramp && b.x >= ramp.x + ramp.w / 2) {
    b.vy = Math.min(440, b.v * 1.35)
    b.y = ramp.h
    g.emit('ramp', b)
  }
  const incline = slope(g, b)
  let floor = incline ? (incline.h * (b.x - incline.x + incline.w / 2)) / incline.w : 0
  for (const o of g.map.walls) {
    if (o.type !== 'lift' || Math.abs(o.x - b.x) > o.w / 2) continue
    const h = height(o, g.time)
    if (b.y >= h - 2 && b.vy <= 0) floor = h
  }
  b.y = Math.min(149, Math.max(floor, b.y + b.vy * dt))
  b.ground = b.y === floor
  if (b.ground || b.y === 149) b.vy = 0
  if (b.ground && b.slam) {
    b.slam = false
    b.v = Math.min(limit, b.v + 40)
    shockwave(g, b)
  }
}
function slope(g: Run, b: Body) {
  return g.map.walls.find((o) => o.type === 'ramp' && Math.abs(o.x - b.x) < o.w / 2)
}
export function clearance(o: Obstacle, b: Body, time: number) {
  return o.type === 'crusher' ? height(o, time) - b.y - machines[b.kind].height : b.y - o.h
}
export function solid(o: Obstacle) {
  return !o.broken && o.type !== 'rail' && o.type !== 'lift' && o.type !== 'belt' && o.type !== 'ramp'
}
const crashHints: Partial<Record<Obstacle['type'], string>> = {
  block: 'Low block hit. Vault with the Runner or transfer before impact.',
  gate: 'Electrical gate hit. Take the rail or fly above the current.',
  crusher: 'Caught by a press. Hop to a ground body before it closes.',
  armor: 'Blast door hit. Charge with a Demolisher or take the high route.',
  shutter: 'Shutter hit. Boost the Racer before reaching the amber bars.',
  tank: 'Fuel tank hit. Vault it, or leave a boosting body to set it off.',
}
// Phase lets one fresh arrival through a hazard, then needs time to recover.
function phased(g: Run, b: Body) {
  if (b !== g.player || !g.mods.includes('Phase')) return false
  if (g.time < g.phaseUntil) return true
  if (g.time - g.swapped >= 0.4 || g.time < g.phaseReady) return false
  g.phaseUntil = g.time + 0.4
  g.phaseReady = g.time + 12
  g.emit('near', b)
  return true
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
        g.tally.close++
        g.award('near', b, 'CLOSE', g.reward(11, 130))
      }
    }
    if (Math.abs(offset) > half || gap >= 0) continue
    const heavy = b.kind === 'Demolisher'
    const thrown = b !== g.player && b.armed > 0
    const slip = b === g.player && b.drive > 0 && g.mods.includes('Slipstream')
    const redline = b === g.player && g.mods.includes('Redline') && g.heat >= 75
    if (o.type === 'tank') {
      const braced = b.drive > 0 || b.slam
      if (!braced && phased(g, b)) continue
      blast(g, o, b)
      if (b === g.player && braced) b.v = limit
      else wreck(g, b, crashHints.tank!)
      return
    }
    if (b.slam && o.type === 'block') {
      o.broken = true
      smashed(g, b, 320)
      continue
    }
    const impact = b.v + (heavy ? 35 : 0)
    if (
      (o.type === 'block' && (heavy || redline || slip)) ||
      (o.type === 'shutter' && (impact >= 250 || redline)) ||
      (o.type === 'armor' && ((heavy && b.drive > 0) || (redline && g.heat >= 90)))
    ) {
      o.broken = true
      const forced = o.type === 'armor' && !(heavy && b.drive > 0)
      smashed(g, b, impact * 1.5 * (b.drive > 0 && g.mods.includes('Flywheel') ? 1.5 : 1))
      if (forced) g.heat = Math.max(0, g.heat - 40)
      if (thrown && g.mods.includes('Warhead')) burst(g, o.x, b)
      b.v *= heavy ? 0.93 : 0.84
    } else if (thrown) {
      // A live chassis takes out anything it hits, even a gate or a press.
      o.broken = true
      smashed(g, b, 450)
      if (g.mods.includes('Warhead')) burst(g, o.x, b)
      wreck(g, b, '')
      return
    } else if (!phased(g, b)) {
      wreck(g, b, crashHints[o.type] ?? '')
      return
    }
  }
}
// Destruction by the live body pays at once. Destruction by a body left behind
// is a payback, which escalates and returns speed to whoever threw it.
export function smashed(g: Run, b: Body, points: number, heat = 16) {
  if (b === g.player) g.award('smash', b, 'BREAK', g.reward(heat, Math.round(points)))
  else {
    g.emit('smash', b)
    g.payback(b, Math.round(points))
  }
}
export function blast(g: Run, o: Obstacle, source: Body) {
  o.broken = true
  smashed(g, source, 380)
  burst(g, o.x, source)
}
// Open every breakable wall around a point and catch patrols in the blast.
function burst(g: Run, x: number, source: Body) {
  g.emit('blast', { ...source, x, y: 12 })
  for (const other of g.map.walls) {
    if (other.broken || Math.abs(other.x - x) > 118) continue
    if (other.type === 'tank') blast(g, other, source)
    else if (other.type === 'block' || other.type === 'shutter' || other.type === 'armor') {
      other.broken = true
      smashed(g, source, 160, 6)
    }
  }
  for (const enemy of g.map.bodies) {
    if (enemy.lock && !enemy.dead && Math.abs(enemy.x - x) < 130) destroyUnit(g, enemy, source)
  }
}
function shockwave(g: Run, b: Body) {
  for (const o of g.map.walls) {
    if (o.type === 'tank' && !o.broken && Math.abs(o.x - b.x) < 44) blast(g, o, b)
  }
  for (const enemy of g.map.bodies) {
    if (enemy.lock && !enemy.dead && enemy.y < 60 && Math.abs(enemy.x - b.x) < 62) destroyUnit(g, enemy, b)
  }
}
function pulse(g: Run, b: Body) {
  g.emit('pulse', b)
  for (const o of g.map.walls) {
    if (o.type !== 'gate' || o.broken || o.x < b.x - 40 || o.x > b.x + 170) continue
    o.broken = true
    smashed(g, { ...b, x: o.x }, 180, 8)
  }
  for (const enemy of g.map.bodies) {
    if (!enemy.lock || enemy.dead || enemy.kind === 'Racer' || enemy.kind === 'Demolisher') continue
    if (Math.abs(enemy.x - b.x) < 140) destroyUnit(g, enemy, b)
  }
}
export function wreck(g: Run, b: Body, reason: string) {
  b.dead = true
  g.emit('wreck', b)
  if (b === g.player) {
    g.tally.wrecks++
    g.crash = reason
    g.emergency = g.mods.includes('Lifeline') && g.tally.wrecks === 1 ? 2.35 : 1.35
    g.heat = g.mods.includes('Feedback') ? g.heat / 2 : 0
    g.surge = false
    g.chain = 0
    g.held = false
  }
}
