import { body, pieces, type Body, type Obstacle } from './content'
import { blast, smashed, wreck } from './physics'
import { destroyUnit } from './security'
import { abandon, hop, reach, targets } from './possession'
import type { Run } from './simulation'

// Possessing the factory itself. With a banked surge the signal can enter a
// wired press, hold it open, drop it once on whatever sits below, and leave for
// the nearest machine. While inside, `g.player` is a stand-in body parked at
// the press that carries the signal's speed into the next host.
export type Host = Body | Obstacle
export type Inside = { piece: Obstacle; from: Body; until: number; dropped: boolean }
export const isPiece = (h: Host): h is Obstacle => 'type' in h
// Wired pieces the signal can enter right now.
export function rigs(g: Run) {
  const p = g.player
  if (g.phase !== 'play' || p.dead || g.inside || !g.surge) return []
  const ahead = reach(g)
  return g.map.walls.filter((o) => o.wired && !o.broken && o.x - p.x >= -44 && o.x - p.x <= ahead)
}
export function seize(g: Run, o: Obstacle) {
  if (!rigs(g).includes(o)) return
  const old = g.player
  abandon(g, old)
  const host = body(old.kind, o.x, pieces.press.open + 1)
  host.used = true
  host.v = old.v
  o.held = true
  g.surge = false
  g.inside = { piece: o, from: old, until: g.time + pieces.press.window, dropped: false }
  g.player = host
  g.seized++
  g.swapped = g.time
  // Entering a piece keeps the chain open. The next host continues it.
  g.lastHop = g.time
  g.selected = undefined
  g.held = false
  g.emit('seize', host, old)
}
// One drop per press. Everything breakable under the teeth is crushed, and each
// wall and patrol counts as a payback.
export function drop(g: Run) {
  const inside = g.inside
  if (!inside || inside.dropped || g.phase !== 'play' || g.player.dead) return
  const o = inside.piece,
    { crush, points, linger, open } = pieces.press
  inside.dropped = true
  inside.until = Math.min(inside.until, g.time + linger)
  o.held = false
  o.broken = true
  o.dropped = g.time
  // Paybacks come from a copy of the signal, so the live host is never credited.
  const source = { ...g.player, x: o.x, y: 0 }
  g.emit('crush', source)
  const span = o.w / 2 + crush
  for (const wall of g.map.walls) {
    if (wall === o || wall.broken || Math.abs(wall.x - o.x) > span + wall.w / 2) continue
    if (wall.type === 'tank') blast(g, wall, { ...source, x: wall.x })
    else if (wall.type === 'block' || wall.type === 'shutter' || wall.type === 'armor' || wall.type === 'gate') {
      wall.broken = true
      smashed(g, { ...source, x: wall.x }, points)
    }
  }
  for (const enemy of g.map.bodies) {
    if (enemy.lock && !enemy.dead && Math.abs(enemy.x - o.x) <= span && enemy.y < open)
      destroyUnit(g, enemy, source)
  }
}
// Leave for the chosen body, or the best one in reach. With nothing in reach
// the signal returns to the body it came from. If that is gone too, the signal
// is stranded and the rescue window opens.
export function leave(g: Run, b?: Body) {
  const inside = g.inside
  if (!inside || g.phase !== 'play' || g.player.dead) return
  if (b) {
    if (targets(g).includes(b)) hop(g, b)
    return
  }
  const next = g.target
  if (next) hop(g, next)
  else if (!inside.from.dead) hop(g, inside.from, true)
  else {
    inside.piece.held = false
    inside.piece.broken = true
    g.inside = undefined
    wreck(g, g.player, 'Stranded in the press. Leave before its window closes, with a machine in reach.')
  }
}
