import { fling, length } from '../fling/content'
import type { Mover, Signal } from '../fling/sim'

// An autopilot for Signal run. It flings when its machine is in danger or a
// clearly better machine is in reach, uses obvious actions and leads moving
// targets. `error` adds aim error in pixels.
export function flinger(g: Signal, error = 0, seed = 1) {
  let roll = seed >>> 0 || 1
  const random = () => (roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296
  let lastLook = 0
  // Distance to the first thing a machine will hit in its path.
  const clear = (m: Mover, range: number) => {
    let gap = range
    if (m.kind === 'Drone') return gap
    for (const o of g.movers) {
      if (o === m || o.kind === 'Drone' || o.dir !== 0 || Math.abs(o.x - m.x) > (o.w + m.w) / 2) continue
      if (o.kind === 'Train' && m.kind === 'Train' && o.train === m.train) continue
      const d = o.y - m.y - (o.h + m.h) / 2
      if (d > -2 && d < gap && o.vy < m.vy - 10) gap = d
    }
    for (const b of g.blocks) {
      if (b.broken || Math.abs(b.x - m.x) > (b.w + m.w) / 2) continue
      if (m.kind === 'Train' && b.kind !== 'bumper') continue
      const d = b.y - m.y - (b.h + m.h) / 2
      if (d > -2 && d < gap) gap = d
    }
    // Cross traffic heading into its path.
    for (const o of g.movers) {
      if (o.dir === 0 || m.kind === 'Train') continue
      const dy = o.y - m.y
      if (dy > 0 && dy < 90 && Math.abs(o.x - m.x) < 120 && Math.sign(m.x - o.x) === o.dir) gap = Math.min(gap, dy - 20)
    }
    return gap
  }
  const pick = (range: number) => {
    const p = g.player
    let best: { x: number; y: number; score: number } | undefined
    for (const m of g.catchable) {
      if (m.kind === 'Train' && g.blocks.some((b) => b.kind === 'bumper' && Math.abs(b.x - m.x) < 12 && b.y - m.y < 420 && b.y > m.y)) continue
      const d = Math.hypot(m.x - p.x, m.y - p.y)
      if (d > range) continue
      const T = fling.airtime + d * fling.perPixel
      const x = m.x + m.vx * T,
        y = m.y + m.vy * T
      if (Math.hypot(x - p.x, y - p.y) > range) continue
      const safe = clear(m, 120)
      const score = (y - p.y) * 0.6 + m.vy * 0.5 + Math.min(safe, 120) * 1.2 - (m.dir ? 60 : 0) + (m.kind === 'Train' ? 60 : 0)
      if (!best || score > best.score) best = { x, y, score }
    }
    return best
  }
  return () => {
    const p = g.player
    if (p.mode === 'air' || g.phase !== 'play') return
    if (p.mode === 'ground') {
      const t = pick(fling.groundRange)
      if (t && p.ground < fling.scramble - 0.15) g.fling(t.x + (random() - 0.5) * error, t.y + (random() - 0.5) * error)
      return
    }
    const m = p.ride!
    const look = Math.max(60, m.vy * 0.42)
    const ahead = clear(m, look)
    const locked = g.heli?.lock === m && g.heli.state !== 'hover'
    const chased = g.movers.some((o) => o.role === 'patrol' && o.y < m.y && m.y - o.y < 70 && Math.abs(o.x - m.x) < 24)
    const bumper = m.kind === 'Train' && g.blocks.some((b) => b.kind === 'bumper' && Math.abs(b.x - m.x) < 12 && b.y - m.y < 360 && b.y > m.y)
    if (m.kind === 'Bike' && m.cool <= 0 && ahead < 34) g.action()
    if (m.kind === 'Car' && m.cool <= 0 && chased) g.action()
    if (m.kind === 'Train' && m.cool <= 0 && ahead < 200 && !bumper) g.action()
    const edge = m.dir !== 0 && (m.x < 90 || m.x > 630)
    const stopped = m.vy < 20 && m.dir === 0 && m.kind !== 'Drone'
    const danger = ahead < look * 0.75 || locked || (chased && m.hp <= 1) || bumper || m.jack > 0 || edge || stopped
    const browse = g.time - lastLook > 1.1 && (m.dir !== 0 || m.vy < 150 || p.y > length - 3000)
    if (danger || browse) {
      lastLook = g.time
      const t = pick(fling.range)
      if (t && (danger || t.score > 140)) g.fling(t.x + (random() - 0.5) * error, t.y + (random() - 0.5) * error)
    }
  }
}
