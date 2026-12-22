import { airLine, chart, drift, driftLimit, flight, habitKnown, windLead } from './config'

// The sky is a pure function of the calendar. Day 1 is the morning Sil first walks in.
// `truth` is what happens. `forecast` is what Geo can work out from the shop.
export interface Point { x: number; y: number } // per cent of the chart. A smaller y is higher.
export type Place = 'home' | 'lamp' | 'crystal' | 'echo' | 'reef' | 'whale' | 'horn' | 'ray' | 'calf' | 'shelf'
export type Phase = 'island' | 'singing' | 'climbing' | 'star' | 'gone' | 'walking' | 'slowing' | 'stone' | 'flying' | 'firm'
export type Mark = Place | 'upper' | 'way-ray' | 'way-horn' | 'way-calf' | 'way-storm' | 'way-wind'

interface Body {
  name: string
  art: string
  size: number
  kind: 'island' | 'titan' | 'cloud'
  larder?: boolean
  spring?: boolean
  calm?: boolean // slow enough to step onto without a latch
  at: (day: number) => Point
  phase: (day: number) => Phase
}

const still = (x: number, y: number) => () => ({ x, y })
const island = () => 'island' as const
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
export const leagues = (a: Point, b: Point) =>
  Math.hypot(((a.x - b.x) * chart.w) / 100, ((a.y - b.y) * chart.h) / 100)

// --- Weather -------------------------------------------------------------
export interface Zone extends Point { r: number; spread: number }
const frontEvery = 9
const frontLife = 6
const frontHeight = [59, 42, 62, 50, 58, 44]
function front(day: number) {
  const n = Math.floor((day - 3) / frontEvery)
  return { n, age: day - 3 - n * frontEvery }
}
// A front crosses from east to west in six days. Each one is a little bigger than the last.
export function stormAt(day: number): Zone | null {
  const { n, age } = front(day)
  if (n < 0 || age >= frontLife) return null
  return { x: 94 - 13 * age, y: frontHeight[n % frontHeight.length], r: 6 + Math.min(n, 5) * 0.4, spread: 0 }
}
// Hawks move their roost twice during the chapter.
export function hawksAt(day: number): Zone {
  const p = day < 20 ? { x: 70, y: 85 } : day < 38 ? { x: 58, y: 41 } : { x: 72, y: 61 }
  return { ...p, r: 5, spread: 0 }
}
export const mistAt = (day: number) => day % 4 === 1 // at Lantern Spire
export const tradeWind = (day: number): 1 | -1 => ((day - 1) % 12 < 7 ? 1 : -1)

const curve = (parts: number[][]) => {
  const out: Point[] = []
  for (const p of parts)
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, u = 1 - t
      const at = (o: number) =>
        p.length === 8
          ? u ** 3 * p[o] + 3 * u * u * t * p[o + 2] + 3 * u * t * t * p[o + 4] + t ** 3 * p[o + 6]
          : u * u * p[o] + 2 * u * t * p[o + 2] + t * t * p[o + 4]
      out.push({ x: at(0) / 4.8, y: at(1) / 3 })
    }
  return out
}
// Traced from the two rivers of air on Geo's chart.
export const currents = {
  trade: curve([[0, 150, 136, 100, 200, 250, 324, 159], [324, 159, 404, 95, 480, 153]]),
  upper: curve([[145, 0, 220, 96, 352, 35]]),
}
export type Current = keyof typeof currents

// --- Titans and islands --------------------------------------------------
// An ascender follows her song upward. The climb ends in a star.
const climb: Point[] = [{ x: 27, y: 48 }, { x: 28, y: 59 }, { x: 41, y: 53 }, { x: 57, y: 41 }, { x: 68, y: 25 }, { x: 74, y: 13 }]
export const starDay = climb.length
// A horned Titan slows by the day until he is stone.
export const stoneDay = 26
const briar = (day: number) => {
  const t = Math.min(day, stoneDay) / stoneDay
  return mix({ x: 9, y: 35 }, { x: 35, y: 49 }, 1 - (1 - t) ** 3)
}
// A skittish Titan keeps a seven-day round and shies away from storms.
const round: Point[] = [{ x: 62, y: 71 }, { x: 54, y: 66 }, { x: 47, y: 55 }, { x: 46, y: 38 }, { x: 53, y: 20 }, { x: 62, y: 30 }, { x: 67, y: 52 }]
function shy(day: number): Point {
  const p = round[(day + 5) % round.length]
  const s = stormAt(day)
  if (!s) return p
  const d = leagues(p, s)
  if (d >= 13) return p
  const k = (13 - d) / Math.max(d, 1)
  return { x: Math.min(92, Math.max(8, p.x + (p.x - s.x) * k)), y: Math.min(86, Math.max(16, p.y + (p.y - s.y) * k)) }
}
// The calf circles Echo Steps every four days, rising a little higher than she means to.
const calfDay = 10
const lap: Point[] = [{ x: 45, y: 72 }, { x: 52, y: 60 }, { x: 47, y: 44 }, { x: 41, y: 62 }]
// A storm shelf stays firm for two days after the front has passed.
const shelf = (day: number) => {
  const { n, age } = front(day)
  return n >= 0 && (age === 4 || age === 5) ? { x: 68, y: frontHeight[n % frontHeight.length] - 5 } : null
}

export const atlas: Record<Place, Body> = {
  home: { name: 'Third Reach', art: 'home', size: 17, kind: 'island', larder: true, spring: true, at: still(13, 74), phase: island },
  lamp: { name: 'Lantern Spire', art: 'lamp', size: 13, kind: 'island', larder: true, spring: true, at: still(87, 36), phase: island },
  crystal: { name: 'Glassfall', art: 'crystal', size: 12, kind: 'island', spring: true, at: still(87, 78), phase: island },
  echo: { name: 'Echo Steps', art: 'echo', size: 11, kind: 'island', at: still(33, 81), phase: island },
  reef: { name: 'Splinter Reef', art: 'crystal', size: 9, kind: 'island', at: still(43, 13), phase: island },
  whale: {
    name: 'Bellwether', art: 'whale', size: 21, kind: 'titan', spring: true,
    at: d => climb[Math.min(Math.max(d, 1), climb.length) - 1],
    phase: d => (d < 3 ? 'singing' : d < starDay ? 'climbing' : d === starDay ? 'star' : 'gone'),
  },
  horn: {
    name: 'Old Briar', art: 'horn', size: 15, kind: 'titan', larder: true, spring: true, calm: true, at: briar,
    phase: d => (d < 14 ? 'walking' : d < stoneDay ? 'slowing' : 'stone'),
  },
  ray: { name: 'Kitefin', art: 'ray', size: 12, kind: 'titan', at: shy, phase: () => 'flying' },
  calf: { name: 'The calf', art: 'whale', size: 11, kind: 'titan', at: d => lap[d % lap.length], phase: d => (d < calfDay ? 'gone' : 'flying') },
  shelf: { name: 'Storm shelf', art: 'clouds', size: 11, kind: 'cloud', at: d => shelf(d) ?? { x: 68, y: 50 }, phase: d => (shelf(d) ? 'firm' : 'gone') },
}
// The name as it reads in the middle of a sentence.
export const called = (id: Place) => (id === 'calf' ? 'the calf' : id === 'shelf' ? 'the storm shelf' : atlas[id].name)
export const places = Object.keys(atlas) as Place[]
export const isPlace = (id: unknown): id is Place => places.includes(id as Place)

// Stone counts as an island from then on.
export const solid = (id: Place, phase: Phase) => atlas[id].kind === 'island' || phase === 'stone'
export const standable = (phase: Phase) => phase !== 'gone' && phase !== 'star'

// --- Two views of the same sky -------------------------------------------
export interface Sighting extends Point { phase: Phase; spread: number }
export interface Sky {
  body: (id: Place, day: number) => Sighting
  storm: (day: number) => Zone | null
  hawks: (day: number) => Zone
  wind: (day: number) => { dir: 1 | -1; guess: boolean }
  mist: (day: number) => boolean
  marked: (mark: Mark) => boolean
}

export const truth: Sky = {
  body: (id, day) => ({ ...atlas[id].at(day), phase: atlas[id].phase(day), spread: 0 }),
  storm: stormAt,
  hawks: hawksAt,
  wind: day => ({ dir: tradeWind(day), guess: false }),
  mist: mistAt,
  marked: () => true,
}

// A small repeatable hash, so the same morning always gives the same forecast.
function chance(...keys: (string | number)[]) {
  let h = 2166136261
  for (const c of keys.join('/')) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296
}

const habit: Partial<Record<keyof typeof drift, Mark>> = {
  ray: 'way-ray', horn: 'way-horn', calf: 'way-calf', storm: 'way-storm', shelf: 'way-storm',
}
// What starts out on Geo's chart. Everything else is waiting for someone to report it.
export const charted: Mark[] = ['home', 'lamp', 'crystal', 'whale', 'horn', 'ray']

export function forecast(today: number, known: readonly Mark[]): Sky {
  const has = (m: Mark) => charted.includes(m) || known.includes(m)
  function blur<T extends Point>(id: keyof typeof drift, day: number, p: T): T & { spread: number } {
    const mark = habit[id]
    const spread = Math.min(driftLimit, drift[id] * Math.max(0, day - today)) * (mark && has(mark) ? habitKnown : 1)
    // The real thing is always somewhere inside the ring.
    const turn = chance(id, today) * Math.PI * 2, off = spread * (0.35 + 0.55 * chance(today, id))
    return { ...p, x: p.x + (Math.cos(turn) * off * 100) / chart.w, y: p.y + (Math.sin(turn) * off * 100) / chart.h, spread }
  }
  return {
    body(id, day) {
      const real = truth.body(id, day)
      return id in drift && real.phase !== 'stone' ? blur(id as keyof typeof drift, day, real) : real
    },
    storm(day) { const s = stormAt(day); return s && blur('storm', day, s) },
    hawks: day => blur('hawks', day, hawksAt(day)),
    wind(day) {
      const guess = !has('way-wind') && day - today > windLead
      return { dir: tradeWind(guess ? today : day), guess }
    },
    mist: mistAt,
    marked: has,
  }
}

export const thin = (p: Point) => p.y < airLine

// --- Flying through it ---------------------------------------------------
function windAt(sky: Sky, p: Point, ux: number, uy: number, day: number) {
  let best = flight.windReach, push = 0
  for (const id of Object.keys(currents) as Current[]) {
    if (id === 'upper' && !sky.marked('upper')) continue
    const line = currents[id], dir = id === 'trade' ? sky.wind(day).dir : 1
    for (let i = 1; i < line.length; i++) {
      const d = leagues(p, line[i])
      if (d >= best) continue
      const tx = (line[i].x - line[i - 1].x) * chart.w, ty = (line[i].y - line[i - 1].y) * chart.h
      const l = Math.hypot(tx, ty)
      if (l) { best = d; push = (dir * (ux * tx + uy * ty)) / l }
    }
  }
  return push
}
const cost = (sky: Sky, p: Point, ux: number, uy: number, day: number) => {
  const push = windAt(sky, p, ux, uy, day)
  return { push, effort: Math.hypot(ux, uy * (uy < 0 ? flight.climb : flight.drop)) * (1 - flight.windHelp * push) }
}

// How hard a day's flight is, with height and wind taken into account.
export function effort(sky: Sky, a: Point, b: Point, day: number) {
  const length = leagues(a, b)
  if (length < 0.01) return { effort: 0, push: 0 }
  const ux = ((b.x - a.x) * chart.w) / 100 / length, uy = ((b.y - a.y) * chart.h) / 100 / length
  const steps = Math.ceil(length), step = length / steps
  let total = 0, push = 0
  for (let i = 0; i < steps; i++) {
    const c = cost(sky, mix(a, b, (i + 0.5) / steps), ux, uy, day)
    total += c.effort * step
    push += c.push / steps
  }
  return { effort: total, push }
}

// The edge of a day's flight, for drawing on the chart.
export function reachOutline(sky: Sky, from: Point, reach: number, day: number): Point[] {
  return Array.from({ length: 60 }, (_, i) => {
    const ux = Math.cos((i / 60) * Math.PI * 2), uy = Math.sin((i / 60) * Math.PI * 2)
    let left = reach, x = from.x, y = from.y
    for (let n = 0; n < 90 && left > 0; n++) {
      const e = cost(sky, { x, y }, ux, uy, day).effort
      const step = Math.min(1, left / e)
      x += (ux * step * 100) / chart.w
      y += (uy * step * 100) / chart.h
      left -= e * step
    }
    return { x, y }
  })
}

// Closest approach of a flight to a point, in leagues.
export function passes(a: Point, b: Point, p: Point) {
  const k = { x: chart.w / 100, y: chart.h / 100 }
  const dx = (b.x - a.x) * k.x, dy = (b.y - a.y) * k.y, l = dx * dx + dy * dy
  const t = l ? Math.min(1, Math.max(0, (((p.x - a.x) * k.x * dx + (p.y - a.y) * k.y * dy) / l))) : 0
  return leagues(mix(a, b, t), p)
}
