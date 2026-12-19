import { course } from '../game/course'
import type { Run } from '../game/simulation'

// Development only. `?drill=<pattern>` finds a route with that encounter,
// skips to its sector, clears a runway before it and banks a surge, so a new
// encounter can be played again and again. Drill runs set no records.
export function drillSeed(name: string) {
  for (let seed = 1; seed < 500; seed++)
    for (let stage = 0; stage < 3; stage++) if (course(seed, stage).order.includes(name as never)) return seed
}
export function drill(g: Run, name: string) {
  while (!g.map.order.includes(name as never) && g.stage < 2) {
    g.phase = 'select'
    g.picks = 1
    g.choose(g.offers[0])
  }
  const index = g.map.order.indexOf(name as never)
  if (index < 0) return
  const anchor = (g.stage ? 416 : 1110) + index * g.sector.gap
  const p = g.player
  p.x = anchor - 620
  g.frontier = p.x
  // An empty stretch of deck, then the encounter as the route has it.
  g.map.walls = g.map.walls.filter((o) => o.x > anchor - 250)
  g.map.bodies = g.map.bodies.filter((b) => b === p || b.x > anchor - 250)
  g.map.deployments = g.map.deployments.filter((d) => d.at > anchor - 250)
  g.surge = true
}
