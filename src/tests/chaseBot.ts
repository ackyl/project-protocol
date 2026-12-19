import { laneY, layout, road } from '../chase/content'
import { bands, inCover, type Chase, type Input } from '../chase/sim'

// A plain autopilot for the chase slice. It picks the lane with the longest
// clear run ahead, takes the service road when the highway is shut, rams with
// trucks, boosts away from patrols, hops out of a dying vehicle and hops
// inside cover to shake pursuit. `error` adds a steering wobble in pixels.
export function autopilot(g: Chase, error = 0, seed = 1) {
  let roll = seed >>> 0 || 1
  const random = () => (roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0) / 4294967296
  let goal = g.player.y,
    wobble = 0
  return (): Input => {
    const p = g.player
    if (p.role === 'wreck') {
      g.hop()
      return { steer: 0, throttle: 1 }
    }
    // How far each lane runs clear ahead of the player.
    const run = (y: number) => {
      let best = 600
      for (const v of g.vehicles) {
        if (v === p || Math.abs(v.y - y) > (v.h + p.h) / 2 + 2) continue
        const gap = v.x - p.x - (v.w + p.w) / 2
        if (gap > -6 && gap < best && v.v < p.v + 20) best = Math.max(0, gap - Math.max(0, v.v - 60))
      }
      for (const o of g.obstacles) {
        if (o.broken || o.kind === 'cones' || Math.abs(o.y - y) > (o.h + p.h) / 2) continue
        if (o.kind !== 'wall' && p.ride === 'Truck' && p.cool <= 0) continue
        const gap = o.x - p.x - (o.w + p.w) / 2
        if (gap > -6 && gap < best) best = gap
      }
      return best
    }
    const here = bands(p.x)
    const lanes = [...[0, 1, 2, 3].map(laneY), ...road.sideLanes].filter((y) =>
      here.some(([a, b]) => y > a && y < b && (here.length === 1 || (p.y > a - 2 && p.y < b + 2))),
    )
    // Leave the service road before its dead end.
    const side = layout.side.find((s) => p.x >= s.from && p.x <= s.to)
    const choices = lanes.map((y) => {
      let score = run(y) - Math.abs(y - p.y) * 1.2
      if (side && y < road.verge[0] && side.to - p.x < 260) score -= 400
      return { y, score }
    })
    const best = choices.reduce((a, b) => (b.score > a.score ? b : a), { y: goal, score: -Infinity })
    if (Math.abs(best.y - goal) > 2 && best.score > (choices.find((c) => c.y === goal)?.score ?? -999) + 25)
      goal = best.y
    if (random() < 0.05) wobble = (random() * 2 - 1) * error
    const ownRun = run(p.y)
    const behind = g.chasers.find((c) => c.target === p && c.x < p.x && p.x - c.x < 140)
    if (p.cool <= 0 && (behind || (p.ride === 'Truck' && ownRun < 90 && ownRun < 600))) g.use()
    // Hop when the vehicle is nearly done, when stuck, or out of sight to shake patrols.
    const hunted = g.status === 'seen' || g.status === 'hunted'
    if (g.target && (p.hp <= 1 || ownRun < 18 || (inCover(p) && hunted))) g.hop()
    return { steer: Math.max(-1, Math.min(1, (goal + wobble - p.y) / 10)), throttle: ownRun < 50 ? -1 : 1 }
  }
}
