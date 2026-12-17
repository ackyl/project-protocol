import { limit, machines, type Body } from './content'
import { clearance, solid } from './physics'
import { units } from './security'
import type { Run } from './simulation'

export function targets(g: Run) {
  const p = g.player
  // Lifeline answers the first wreck of each sector only.
  const lifeline = p.dead && g.mods.includes('Lifeline') && g.tally.wrecks === 1
  const reach = (g.mods.includes('Relay') ? 290 : 248) + (lifeline ? 170 : p.dead ? g.sector.rescue : 0)
  const behind = lifeline ? -120 : -44
  return g.map.bodies
    .filter((b) => {
      const dx = b.x - p.x
      return (
        b !== p &&
        !b.dead &&
        b.spent <= 0 &&
        (!b.lock || units[b.lock.type].hack || g.mods.includes('Spoofer')) &&
        (!g.jammed || p.dead || !b.used || dx >= 0) &&
        dx >= Math.min(behind, b.lock ? -108 : -44) &&
        dx <= reach &&
        !g.map.walls.some(
          (o) => solid(o) && Math.abs(b.x - o.x) <= o.w / 2 + 9 && clearance(o, b, g.time) < 0,
        )
      )
    })
    .sort((a, b) => rank(a) - rank(b))
  function rank(b: Body) {
    return (b.lock ? 260 : 0) + (b.used ? 500 : 0) + (b.x < p.x - 10 ? 300 : 0) + Math.abs(b.x - p.x)
  }
}
// Leaving in the middle of an ability arms the empty chassis. Its fuse outlasts
// most locks so a patrol can be baited into the body it was chasing.
export function fuse(g: Run, b: Body) {
  if (b.drive) return b.drive + 0.6
  if (b.latched) return 1.4
  if (b.kind === 'Runner' && !b.ground) return 1.2
  return b.kind === 'Drone' && g.held && b.fuel > 0 ? 1.4 : 0
}
export function hop(g: Run, b?: Body) {
  if (!b || g.phase !== 'play' || !targets(g).includes(b)) return
  const old = g.player
  if (old.dead) g.rescues++
  if (b.lock) {
    g.hijacks++
    g.tally.hijacks++
    g.reward(12, 275)
    g.emit('hijack', b)
    b.lock = undefined
    b.ground = b.y === 0
  }
  const { drive } = old
  if (!old.dead) {
    const times = g.mods.includes('Capacitor') ? 2 : 1
    old.armed = fuse(g, old) * times
    old.drive *= times
  }
  old.slam = false
  old.spent = 0.68
  old.life = Math.max(2.65, old.armed)
  const { speed, inherit } = machines[b.kind]
  const base = speed + g.sector.speed
  const carry = g.mods.includes('Inertia') ? 0.98 : inherit
  b.v = Math.min(limit, Math.max(base, b.v, base + Math.max(0, old.v - base) * carry + 30 + g.heat * 0.24))
  if (g.mods.includes('Inertia')) b.v = Math.max(b.v, 300)
  if (g.mods.includes('Slipstream')) b.drive = Math.max(b.drive, drive)
  g.player = b
  g.swapped = g.time
  g.emergency = 0
  g.crash = ''
  g.selected = undefined
  g.held = false
  g.hops++
  g.seen.add(b.kind)
  if (!b.used) {
    g.chain = g.time - g.lastHop < 4.4 ? g.chain + 1 : 1
    g.longest = Math.max(g.longest, g.chain)
    g.tally.links = g.chain > 1 ? g.tally.links + 1 : 1
    g.tally.chain = Math.max(g.tally.chain, g.tally.links)
    g.lastHop = g.time
    const slip = drive > 0 && g.mods.includes('Slipstream')
    const combo = (g.chain > 1 && g.mods.includes('Cascade') ? 1.5 : 1) * (slip ? 1.5 : 1)
    // Repeating a chassis is worth half the charge. Mixing bodies runs hot.
    const charge = (old.v >= 290 ? 17 : 12) * (old.kind === b.kind ? 0.5 : 1)
    g.reward(charge, (100 + 35 * Math.min(20, g.chain)) * combo)
  }
  b.used = true
  b.armed = 0
  b.traffic = false
  g.emit('hop', b, old)
}
