import { week } from '../game/config'
import { count, supplies, supply, weigh, type Kit, type SupplyId } from '../game/kit'
import { travel, type Trace } from '../game/journey'
import type { Traveler } from '../game/people'
import { bestReach, broken, hop, needs, open, type Hop, type Stop } from '../game/route'
import { forecast, places, truth, type Mark, type Place, type Sky } from '../game/sky'
import { stamina } from '../game/visit'
import type { Visitor } from '../game/visitors'

// Tries every route a player could draw, up to `most` stops.
export function routes(sky: Sky, v: Visitor, most = 5): Stop[][] {
  const out: Stop[][] = [], cache = new Map<string, Hop | null>(), last = v.start + week - 1
  const link = (a: Place, b: Place, day: number) => {
    const key = a + b + day
    if (!cache.has(key)) {
      const h = open(sky, b, day) && open(sky, a, day - 1) ? hop(sky, a, b, day) : null
      cache.set(key, h && h.effort <= bestReach(v.who) ? h : null)
    }
    return cache.get(key)
  }
  function grow(route: Stop[]) {
    const from = route[route.length - 1]
    if (route.length > 1 && !broken(sky, v.who, v.start, route)) out.push(route)
    if (route.length > most) return
    for (let day = from.day + 1; day <= last; day++) {
      if (day - 1 > from.day && !open(sky, from.id, day - 1)) break
      for (const id of places) {
        if (id === from.id) { if (route.length > 1 && route[route.length - 2].id !== id && open(sky, id, day)) grow([...route, { id, day }]) }
        else if (link(from.id, id, day) && !(route.length === 1 && day - from.day > 4)) {
          if (route.length > 1 && route[route.length - 2].id === from.id && day - from.day > 1) continue
          grow([...route, { id, day }])
        }
      }
    }
  }
  grow([{ id: 'home', day: v.start }])
  return out
}

// Kits a sensible player might settle on for a route: everything on the list, with a rig or with cells.
export function kits(sky: Sky, who: Traveler, route: Stop[]): Kit[] {
  const list = needs(sky, who, route), base: Kit = []
  for (const n of list) if (n.sure) for (let i = 0; i < n.count; i++) base.push(n.id)
  const cells = count(base, 'cell'), choices = [base]
  if (cells && !base.includes('rig')) choices.push([...base.filter(id => id !== 'cell'), 'rig'])
  // First aid and a ration for whoever is waiting at the other end.
  for (const k of [...choices]) choices.push([...k, 'food', ...(k.includes('med') ? [] : ['med' as const])])
  return choices.filter(k => k.every(id => count(k, id) <= supply(id).max) && !weigh(k, who).over)
}
export interface Solution { route: Stop[]; kit: Kit; trace: Trace; wishes: boolean[] }
export function solve(v: Visitor, known: Mark[], most = 5) {
  const sky = forecast(v.start, known), found: Solution[] = [], plans = routes(sky, v, most)
  let promised = 0, slipped = 0
  for (const route of plans)
    for (const kit of kits(sky, v.who, route)) {
      const who = stamina(v, kit), hoped = travel(sky, who, route, kit)
      if (!v.wishes[0].test(hoped, sky)) continue
      promised++
      const trace = travel(truth, who, route, kit)
      const wishes = v.wishes.map(w => w.test(trace, truth))
      if (wishes[0]) found.push({ route, kit, trace, wishes })
      else slipped++
    }
  return { plans: plans.length, promised, slipped, found }
}
export const path = (route: Stop[]) => route.map(s => s.id).filter((id, i, all) => id !== all[i - 1]).join('>')
export const share = (list: Solution[], id: SupplyId) => list.filter(s => s.kit.includes(id)).length / Math.max(1, list.length)
export const allSupplies = supplies.map(s => s.id)
