import { expect, it } from 'vitest'
import { travel } from '../game/journey'
import { validKit, weigh, type Kit } from '../game/kit'
import type { Stop } from '../game/route'
import { forecast, truth, type Mark } from '../game/sky'
import { stamina } from '../game/visit'
import { visitors, type Visitor, type VisitId } from '../game/visitors'
import { path, routes, solve } from './solver'

// What Geo knows on the worst possible run: only what conversations and Sil's letter give him.
const least: Mark[] = []
export const cases = visitors.map(v => {
  least.push(...(v.reveals ?? []))
  if (v.id === 'cutting') least.push('echo')
  return { v, known: [...least] }
})
export const plans = ({ v, known }: { v: Visitor; known: Mark[] }) => routes(forecast(v.start, known), v, 4)
// Everything they hoped for, and home in good shape.
export function delighted(v: Visitor, route: Stop[], kit: Kit) {
  const t = travel(truth, stamina(v, kit), route, kit)
  return t.strain <= 1 && v.wishes.every(w => w.test(t, truth))
}
export const suits = (kit: Kit) => cases.filter(c => validKit(kit, c.v.who) && !weigh(kit, c.v.who).over && plans(c).some(r => delighted(c.v, r, kit))).map(c => c.v.id)

// Each visit gets its own test file so the search runs side by side.
export function balanced(id: VisitId) {
  const c = cases.find(c => c.v.id === id)!
  it(`${id}: several paths work, and an empty bag never delights`, () => {
    const { found } = solve(c.v, c.known, 4)
    expect(new Set(found.map(s => path(s.route))).size).toBeGreaterThanOrEqual(3)
    expect(found.some(s => s.wishes.every(Boolean))).toBe(true)
    if (id !== 'stairs') expect(plans(c).filter(r => delighted(c.v, r, [])).map(path)).toEqual([])
  }, 60000)
}
