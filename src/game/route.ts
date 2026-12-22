import { camp, chart, flight, week } from './config'
import { count, type Kit, type SupplyId } from './kit'
import type { Traveler } from './people'
import { atlas, called, effort, passes, solid, standable, thin, type Place, type Point, type Sky } from './sky'

export interface Stop { id: Place; day: number } // the calendar day this place is reached
export type Doubt = 'no' | 'maybe' | 'yes'

export interface Hop {
  from: Place; to: Place; day: number
  a: Point; b: Point // where the traveler leaves in the morning, and where the target will be
  effort: number; worst: number // forecast effort, and effort if both ends drift the wrong way
  push: number; guess: boolean
  fall: number // leagues dropped
  storm: Doubt; hawks: Doubt; mist: boolean; thin: boolean
  board: boolean
}

export const bestReach = (who: Traveler) => who.wings + flight.rig + flight.cell
export const reachWith = (who: Traveler, kit: Kit) => who.wings + (kit.includes('rig') ? flight.rig : 0)

const crossing = (a: Point, b: Point, z: (Point & { r: number; spread: number }) | null): Doubt => {
  if (!z) return 'no'
  const d = passes(a, b, z)
  return d < z.r - z.spread * 0.5 ? 'yes' : d < z.r + z.spread ? 'maybe' : 'no'
}

// One day in the air. Distances run from where the traveler wakes to where the target will be that evening.
export function hop(sky: Sky, from: Place, to: Place, day: number): Hop {
  const a = sky.body(from, day - 1), b = sky.body(to, day)
  const flown = effort(sky, a, b, day)
  const wind = sky.wind(day)
  const slip = a.spread + b.spread + (wind.guess && Math.abs(flown.push) > 0.15 ? 4 : 0)
  return {
    from, to, day, a, b, effort: flown.effort, worst: flown.effort + slip, push: flown.push, guess: wind.guess,
    fall: Math.max(0, ((b.y - a.y) * chart.h) / 100),
    storm: crossing(a, b, sky.storm(day)), hawks: crossing(a, b, sky.hawks(day)),
    mist: to === 'lamp' && sky.mist(day), thin: thin(b),
    board: atlas[to].kind === 'titan' && !atlas[to].calm && !solid(to, b.phase),
  }
}
export const open = (sky: Sky, id: Place, day: number) => sky.marked(id) && standable(sky.body(id, day).phase)

// Where the traveler wakes up on the day before `day`, given the plan so far.
export const lastStop = (route: Stop[]) => route[route.length - 1]

export type Verdict = { ok: true; hop: Hop | null } | { ok: false; why: string; hop: Hop | null }
export function canPlot(sky: Sky, who: Traveler, start: number, route: Stop[], id: Place, day: number): Verdict {
  const from = lastStop(route), no = (why: string, h: Hop | null = null): Verdict => ({ ok: false, why, hop: h })
  const body = sky.body(id, day)
  if (day <= from.day) return no(day === start ? 'Turn the forecast on a day to plan a departure.' : `The route already covers Day ${day}. Look further ahead.`)
  if (day >= start + week) return no('Too far ahead to forecast.')
  if (!open(sky, id, day)) return no(body.phase === 'star' ? 'She’s a star by then. There’s nothing left to stand on.' : 'Nothing there to land on.')
  for (let d = from.day; d < day; d++)
    if (!standable(sky.body(from.id, d).phase)) return no(`${atlas[from.id].name} won’t be there to leave from. Go sooner.`)
  if (id === from.id) {
    if (id === 'home' && route.length === 1) return no('Pick somewhere to go.')
    return { ok: true, hop: null }
  }
  const h = hop(sky, from.id, id, day)
  return h.effort > bestReach(who) ? no(`${Math.round(h.effort)} leagues of work. Even a rig and a cell only manage ${bestReach(who)}.`, h) : { ok: true, hop: h }
}

// The hops in a route, re-checked against today's chart.
export function hops(sky: Sky, route: Stop[]): Hop[] {
  return route.slice(1).flatMap((stop, i) => (stop.id === route[i].id ? [] : [hop(sky, route[i].id, stop.id, stop.day)]))
}
export function broken(sky: Sky, who: Traveler, start: number, route: Stop[]): string {
  for (let i = 1; i < route.length; i++) {
    const v = canPlot(sky, who, start, route.slice(0, i), route[i].id, route[i].day)
    if (!v.ok) return `${atlas[route[i].id].name}: ${v.why}`
  }
  if (route.length < 2) return 'Draw a route first.'
  const end = lastStop(route)
  if (!solid(end.id, sky.body(end.id, end.day).phase)) return `Nobody can stay on ${called(end.id)}. End on solid ground.`
  return ''
}

// Where the traveler is on every day of the plan, from the first morning away.
export function itinerary(route: Stop[]): Stop[] {
  const out: Stop[] = []
  for (let i = 1; i < route.length; i++)
    for (let d = route[i - 1].day + 1; d <= route[i].day; d++) out.push({ id: d < route[i].day ? route[i - 1].id : route[i].id, day: d })
  const away = out.findIndex(s => s.id !== 'home')
  return away < 0 ? [] : out.slice(away)
}

export interface Need { id: SupplyId; count: number; sure: boolean; why: string }
export function needs(sky: Sky, who: Traveler, route: Stop[]): Need[] {
  const list: Need[] = [], legs = hops(sky, route), days = itinerary(route)
  const add = (id: SupplyId, n: number, sure: boolean, why: string) => {
    if (n > 0) list.push({ id, count: n, sure, why })
  }
  const name = (h: Hop) => called(h.to)
  const boards = legs.filter(h => h.board)
  if (boards.length && !who.grip) add('hook', 1, true, `To board ${name(boards[0])}.`)

  // Long hops can be flown on a rig, on single cells, or on both.
  const long = legs.filter(h => h.effort > who.wings), far = long.filter(h => h.effort > who.wings + flight.cell), extreme = long.filter(h => h.effort > who.wings + flight.rig)
  const tight = legs.filter(h => h.effort <= who.wings && h.worst > who.wings)
  if (far.length || long.length > 2) add('rig', 1, true, `${atlas[(far[0] ?? long[0]).to].name} is ${Math.round((far[0] ?? long[0]).effort)} leagues of work. Wings alone manage ${who.wings}.`)
  else if (long.length) add('cell', long.length, true, `${atlas[(long[0]).to].name} is ${Math.round(long[0].effort)} leagues of work. A cell or a rig covers it.`)
  if (extreme.length) add('cell', extreme.length, true, `${atlas[(extreme[0]).to].name} is beyond a rig on its own.`)
  if (!long.length && tight.length) add('cell', 1, false, `${atlas[(tight[0]).to].name} could drift out of reach.`)
  if (long.length > flight.rigWear && !who.handy) add('tools', 1, true, 'Three long hops will wear out a rig.')

  const camped = days.filter(s => s.id !== 'home')
  const dry = camped.filter(s => !atlas[s.id].spring).length, bare = camped.filter(s => !atlas[s.id].larder).length
  add('water', Math.ceil(dry / camp.days), true, `${dry} ${dry > 1 ? 'nights' : 'night'} away from a spring.`)
  add('food', Math.ceil(bare / camp.days), true, `${bare} ${bare > 1 ? 'nights' : 'night'} away from a larder.`)
  const high = days.filter(s => thin(sky.body(s.id, s.day))).length - who.lungs
  add('air', Math.ceil(high / camp.days), true, `${high} ${high > 1 ? 'days' : 'day'} above the air line.`)

  const wet = legs.filter(h => h.storm !== 'no')
  const sat = days.filter(s => !solid(s.id, sky.body(s.id, s.day).phase) && crossing(sky.body(s.id, s.day), sky.body(s.id, s.day), sky.storm(s.day)) !== 'no')
  if (!who.refuses?.includes('cape') && (wet.length || sat.length))
    add('cape', 1, wet.some(h => h.storm === 'yes'), wet.length ? `The storm is near ${name(wet[0])} on Day ${wet[0].day}.` : `The storm comes close on Day ${sat[0].day}.`)
  const birds = legs.filter(h => h.hawks !== 'no')
  add('flare', Math.min(2, birds.length), birds.some(h => h.hawks === 'yes'), birds.length ? `Hawks hunt on the way to ${name(birds[0])}.` : '')
  const fog = legs.find(h => h.mist)
  if (fog) add('compass', 1, true, `Mist at Lantern Spire on Day ${fog.day}.`)
  const fall = legs.find(h => h.fall >= flight.hardLanding)
  if (fall) add('med', 1, true, `A ${Math.round(fall.fall)} league drop into ${name(fall)}.`)
  return list
}
// A cell on the list can be answered by a rig, since either covers a middling hop.
export function met(need: Need, all: Need[], kit: Kit, who: Traveler): boolean {
  if (need.id === 'cell' && kit.includes('rig') && !all.some(n => n.id === 'rig')) return true
  if (need.id === 'tools' && who.handy) return true
  return count(kit, need.id) >= need.count
}
