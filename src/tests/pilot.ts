import { machines, type Body, type Obstacle } from '../game/content'
import { rail, solid } from '../game/physics'
import { isPiece } from '../game/pieces'
import type { Run } from '../game/simulation'

// A player who reads hazards instead of knowing the route. Presses are aimed
// with a timing error, sometimes missed, and wrecks get a late rescue hop.
// `press` spends a surge on any wired press in reach and drops it at once.
export type Skill = { delay: number; miss: number; throwing: boolean; press?: boolean }
const order = (g: Run) => g.map.walls.filter(solid)
function next(g: Run, x: number, v: number) {
  return order(g).find((o) => o.x + o.w / 2 + 8 > x && o.x - x < Math.max(230, v * 1.05))
}
function ramp(g: Run, x: number, o: Obstacle) {
  return g.map.walls.find((r) => r.type === 'ramp' && r.x > x && o.x - r.x > 60 && o.x - r.x < 190)
}
// Whether a body at its current position has a known answer to a hazard.
function handles(g: Run, b: Body, o?: Obstacle) {
  if (!o) return true
  const dx = o.x - o.w / 2 - 8 - b.x
  if (o.type === 'crusher') {
    if (b.kind === 'Drone') return b.y < 26 || dx > b.y * 2.8
    return b.kind !== 'Magnet' || !b.latched || dx > 110
  }
  if (b.y > o.h + 4 && dx < 60) return true
  switch (b.kind) {
    case 'Runner':
      return (o.type === 'block' || o.type === 'tank') && dx > 14 && b.ground
    case 'Demolisher':
      return o.type === 'block' || (o.type !== 'gate' && dx > 24)
    case 'Racer':
      if (o.type === 'shutter' || o.type === 'tank') return dx > 34
      return o.type !== 'block' && !!ramp(g, b.x, o)
    case 'Drone':
      return b.y >= o.h + 4 || dx > (o.h + 10 - b.y) * 1.6 + 30
    case 'Magnet': {
      const r =
        rail(g, b) ?? g.map.walls.find((w) => w.type === 'rail' && w.x > b.x && w.x - w.w / 2 - b.x < 40)
      if (r && r.x + r.w / 2 > o.x + o.w / 2 + 8) return b.latched || dx > 40
      return o.type === 'gate' && dx > 10
    }
  }
}
// The press the current body wants right now. A Drone holds or releases.
function wants(g: Run, b: Body, lead: number) {
  const seen = order(g).filter((o) => o.x + o.w / 2 + 8 > b.x && o.x - b.x < 270)
  // People aim ahead of their own reaction time, which leaves only the error.
  const gap = (o: Obstacle) => o.x - o.w / 2 - 8 - b.x - b.v * lead
  const near = (reach: number, ...types: Obstacle['type'][]) =>
    seen.find((o) => types.includes(o.type) && gap(o) < reach)
  if (b.kind === 'Drone') {
    const press = seen.findIndex((o) => o.type === 'crusher')
    const tall = Math.max(0, ...seen.slice(0, press < 0 ? undefined : press).map((o) => o.h))
    return tall > 0 && b.y < tall + (g.held ? 64 : 32) && b.fuel > 0.04
  }
  if (b.cool && !(b.kind === 'Magnet' && rail(g, b))) return false
  switch (b.kind) {
    case 'Runner':
      return b.ground && !!near(b.v * 0.17 + 6, 'block', 'tank')
    case 'Racer': {
      const r = g.map.walls.find((o) => o.type === 'ramp' && o.x > b.x)
      if (r && gap(r) < 120 && seen.some((o) => o.x > r.x && ramp(g, b.x, o))) return true
      return !!near(130, 'shutter', 'tank')
    }
    case 'Demolisher':
      return !!near(130, 'armor', 'tank', 'shutter')
    case 'Magnet': {
      if (!rail(g, b)) return !!near(130, 'gate')
      const first = seen[0]
      if (b.latched) return first?.type === 'crusher' && gap(first) < 170
      return !!near(190, 'gate', 'armor', 'shutter', 'block', 'tank') && !near(240, 'crusher')
    }
  }
}
export function pilot(g: Run, skill: Skill, seed: number) {
  let roll = seed >>> 0
  const random = () => (roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296
  const queue: { at: number; run: () => void }[] = []
  const busy = { hop: 0, act: 0 }
  let clock = 0,
    downed = 0
  const plan = (kind: 'hop' | 'act', scale: number, run: () => void) => {
    if (busy[kind] > clock) return
    const wait = skill.delay * scale * (0.6 + random() * 0.8)
    busy[kind] = clock + wait + 0.07
    if (random() >= skill.miss) queue.push({ at: clock + wait, run })
  }
  return () => {
    clock += 1 / 60
    const p = g.player
    const options = g.targets.filter((b) => handles(g, b, next(g, b.x, machines[b.kind].speed + 60)))
    if (p.dead) {
      queue.length = 0
      downed += 1 / 60
      if (downed > skill.delay + 0.18) g.hop(options[0] ?? g.target)
      return
    }
    downed = 0
    for (const item of queue.filter((q) => q.at <= clock)) {
      queue.splice(queue.indexOf(item), 1)
      item.run()
    }
    if (g.player !== p) return
    if (skill.press) {
      if (g.inside) {
        if (!g.inside.dropped) plan('act', 0.7, () => g.player === p && g.action())
        return
      }
      const rig = g.hosts.find(isPiece)
      if (rig) plan('hop', 0.6, () => g.player === p && g.possess(rig))
    }
    const o = next(g, p.x, p.v),
      safe = handles(g, p, o)
    const fresh = options.find((b) => !b.used && b.x > p.x - 20)
    const choice = fresh ?? (safe ? undefined : options[0])
    if (choice && (g.time - g.swapped > 0.4 || !safe)) {
      const arm =
        skill.throwing &&
        !p.cool &&
        (p.kind === 'Racer' || p.kind === 'Demolisher' || (p.kind === 'Runner' && p.ground))
      plan('hop', 0.6, () => {
        if (g.player !== p || p.dead) return
        if (arm) g.action()
        if (g.targets.includes(choice)) g.hop(choice)
      })
    }
    const press = wants(g, p, skill.delay * 0.7)
    if (p.kind === 'Drone') {
      if (press !== g.held)
        plan('act', 0.7, () => {
          if (g.player !== p || p.dead) return
          if (press) g.action()
          else g.held = false
        })
    } else if (press) plan('act', 0.7, () => g.player === p && g.action())
  }
}
