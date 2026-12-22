import { fresh, week } from './config'
import { count, isSupply, supply, validKit, weigh, type Kit, type SupplyId } from './kit'
import { discoveries, finds, travel } from './journey'
import { broken, canPlot, lastStop, type Stop } from './route'
import { charted, forecast, isPlace, truth, type Mark, type Place, type Sky } from './sky'
import { closing, visitors, type Grade, type Line, type Outcome, type Past, type Visitor } from './visitors'

export interface Plan { route: Stop[]; kit: Kit }
export type Stage = 'meet' | 'map' | 'pack' | 'confirm' | 'depart' | 'home' | 'review' | 'closing' | 'end'
export interface Game {
  stage: Stage
  visit: number // whose turn it is
  line: number
  day: number // calendar day shown on the chart
  route: Stop[]
  kit: Kit
  plans: Plan[] // one per finished visit. Everything Geo knows is worked out from these.
}
export type Action =
  | { type: 'next' | 'back' | 'undo' | 'replan' | 'restart' }
  | { type: 'forecast'; day: number }
  | { type: 'plot'; id: Place }
  | { type: 'cut'; index: number }
  | { type: 'shift'; index: number; by: 1 | -1 }
  | { type: 'pack' | 'unpack'; id: SupplyId }

export const visitor = (g: Pick<Game, 'visit'>): Visitor => visitors[g.visit]
const setOut = (visit: number) => ({ day: visitors[visit].start, route: [{ id: 'home' as Place, day: visitors[visit].start }], kit: [] as Kit })
export const begin = (): Game => ({ stage: 'meet', visit: 0, line: 0, plans: [], ...setOut(0) })

function grade(o: Omit<Outcome, 'grade'>): Grade {
  if (o.trace.silent) return 'lost'
  if (o.wishes.every(Boolean) && o.trace.strain <= fresh) return 'kept'
  if (o.wishes[0]) return 'done'
  return o.trace.end === 'turned back' ? 'back' : 'part'
}
function resolve(v: Visitor, plan: Plan, known: readonly Mark[]): Outcome {
  const trace = travel(truth, stamina(v, plan.kit), plan.route, plan.kit)
  const o = { id: v.id, ...plan, trace, wishes: v.wishes.map(w => w.test(trace, truth)), finds: discoveries(trace, plan.kit, known) }
  return { ...o, grade: grade(o) }
}
// Something they like in the bag is worth a little extra patience.
export const stamina = (v: Visitor, kit: Kit) => (kit.includes(v.who.fond) ? { ...v.who, stamina: v.who.stamina + 1 } : v.who)

const memory = new WeakMap<Plan[], Past>()
export function past(plans: Plan[]): Past {
  const seen = memory.get(plans)
  if (seen) return seen
  const known: Mark[] = [], results: Past['results'] = {}
  const learn = (marks: Mark[] = []) => marks.forEach(m => known.includes(m) || known.push(m))
  plans.forEach((plan, i) => {
    learn(visitors[i].reveals)
    const o = resolve(visitors[i], plan, known)
    // Sil writes about the steps once he has heard the song.
    if (o.id === 'note' && o.wishes[0] && !o.finds.includes(finds.echo)) o.finds.unshift(finds.echo)
    results[o.id] = o
    learn(o.finds.map(f => f.mark))
  })
  const now: Past = { known, results }
  memory.set(plans, now)
  return now
}
// What Geo can put on the chart while this visitor is in the shop.
export function chartNow(g: Game): { sky: Sky; known: Mark[] } {
  const known = [...new Set([...past(g.plans).known, ...(g.plans.length > g.visit ? [] : visitor(g).reveals ?? [])])]
  return { sky: forecast(visitor(g).start, known), known }
}
export const outcome = (g: Game): Outcome | undefined => past(g.plans).results[visitor(g).id]
export function dialogue(g: Game): Line[] {
  if (g.stage === 'closing') return closing(past(g.plans), g.route)
  const o = outcome(g)
  return g.stage === 'home' && o ? visitor(g).tell(o, past(g.plans)).lines : visitor(g).talk(past(g.plans))
}
export function preview(g: Game) {
  const v = visitor(g), { sky } = chartNow(g)
  const trace = travel(sky, stamina(v, g.kit), g.route, g.kit)
  return { trace, wishes: v.wishes.map(w => w.test(trace, sky)) }
}
// The day the shop hears back.
export function homecoming(g: Game) {
  const o = outcome(g), last = o?.trace.steps[o.trace.steps.length - 1]?.day ?? g.day
  const next = visitors[g.visit + 1]?.start ?? last + 3
  return Math.min(next - 1, last + (o?.grade === 'lost' ? 3 : 1))
}

export function visit(g: Game, a: Action): Game {
  const v = visitor(g), go = (stage: Stage, more: Partial<Game> = {}): Game => ({ ...g, stage, ...more })
  switch (a.type) {
    case 'next':
      switch (g.stage) {
        case 'meet': return g.line < dialogue(g).length - 1 ? go('meet', { line: g.line + 1 }) : go('map')
        case 'map': return broken(chartNow(g).sky, v.who, v.start, g.route) ? g : go('pack')
        case 'pack': return weigh(g.kit, v.who).over ? g : go('confirm')
        case 'confirm': {
          const plans = [...g.plans, { route: g.route, kit: g.kit }]
          return v.id === 'stairs' ? go('closing', { plans, line: 0 }) : go('depart', { plans })
        }
        case 'depart': return go('home', { line: outcome(g)?.grade === 'lost' ? -1 : 0 })
        case 'home':
          if (g.line < 0) return go('home', { line: 0 })
          if (g.line < dialogue(g).length - 1) return go('home', { line: g.line + 1 })
          return go('review', { day: v.start })
        case 'review': return g.visit < visitors.length - 1 ? go('meet', { visit: g.visit + 1, line: 0, ...setOut(g.visit + 1) }) : g
        case 'closing': return g.line < dialogue(g).length - 1 ? go('closing', { line: g.line + 1 }) : go('end')
      }
      break
    case 'back':
      if ((g.stage === 'meet' || g.stage === 'closing' || g.stage === 'home') && g.line > 0) return { ...g, line: g.line - 1 }
      if (g.stage === 'map') return go('meet', { line: dialogue({ ...g, stage: 'meet' }).length - 1 })
      if (g.stage === 'pack') return go('map')
      if (g.stage === 'confirm') return go('pack')
      if (g.stage === 'review') return go('home', { line: Math.max(0, dialogue({ ...g, stage: 'home' }).length - 1) })
      break
    case 'forecast':
      if ((g.stage === 'map' || g.stage === 'review') && Number.isInteger(a.day) && a.day >= v.start && a.day < v.start + week) return { ...g, day: a.day }
      break
    case 'plot': {
      if (g.stage !== 'map' || !canPlot(chartNow(g).sky, v.who, v.start, g.route, a.id, g.day).ok) return g
      const last = lastStop(g.route), stayed = last.id === a.id && g.route[g.route.length - 2]?.id === a.id
      const route = [...(stayed ? g.route.slice(0, -1) : g.route), { id: a.id, day: g.day }]
      return { ...g, route, day: Math.min(g.day + 1, v.start + week - 1) }
    }
    case 'undo':
      if (g.stage === 'map' && g.route.length > 1) return { ...g, route: g.route.slice(0, -1), day: lastStop(g.route).day }
      break
    case 'cut':
      if (g.stage === 'map' && a.index > 0 && a.index < g.route.length) {
        // Taking out a place takes out any nights spent there too.
        let end = a.index
        while (g.route[end + 1]?.id === g.route[a.index].id) end++
        const route = [...g.route.slice(0, a.index), ...g.route.slice(end + 1)]
        while (route[1]?.id === 'home') route.splice(1, 1)
        return { ...g, route, day: g.route[a.index].day }
      }
      break
    case 'shift': {
      if (g.stage !== 'map' || a.index < 1 || a.index >= g.route.length) break
      const day = g.route[a.index].day + a.by
      if (day <= g.route[a.index - 1].day || day >= (g.route[a.index + 1]?.day ?? v.start + week)) break
      return { ...g, route: g.route.map((s, i) => (i === a.index ? { ...s, day } : s)), day }
    }
    case 'pack':
      if (g.stage === 'pack' && !v.who.refuses?.includes(a.id) && isSupply(a.id) && count(g.kit, a.id) < supply(a.id).max) return { ...g, kit: [...g.kit, a.id] }
      break
    case 'unpack': {
      const i = g.kit.lastIndexOf(a.id)
      if (g.stage === 'pack' && i >= 0) return { ...g, kit: g.kit.filter((_, k) => k !== i) }
      break
    }
    case 'replan': {
      // Turn back the page: the same morning, before anyone left.
      const plan = g.plans[g.visit]
      if (!plan || !['home', 'review', 'end'].includes(g.stage)) break
      return go('map', { plans: g.plans.slice(0, g.visit), route: plan.route, kit: plan.kit, day: v.start })
    }
    case 'restart': return begin()
  }
  return g
}

// --- Saved games ----------------------------------------------------------
export interface Save { version: 3; game: Game }
const stages: Stage[] = ['meet', 'map', 'pack', 'confirm', 'depart', 'home', 'review', 'closing', 'end']
const isRoute = (r: unknown, start: number): r is Stop[] =>
  Array.isArray(r) && r.length > 0 && r.length <= week + 1 && r[0]?.id === 'home' && r[0].day === start &&
  r.every((s, i) => isPlace(s?.id) && Number.isInteger(s.day) && s.day < start + week && (!i || s.day > r[i - 1].day))
const isPlan = (p: unknown, i: number): p is Plan => {
  const plan = p as Plan | null, v = visitors[i]
  return !!v && isRoute(plan?.route, v.start) && plan!.route.length > 1 && Array.isArray(plan!.kit) && validKit(plan!.kit, v.who) && !weigh(plan!.kit, v.who).over
}
export function restore(data: unknown): Game | null {
  const save = data as Save | null, g = save?.game
  if (save?.version !== 3 || !g || !stages.includes(g.stage) || !visitors[g.visit]) return null
  const v = visitors[g.visit], after = ['depart', 'home', 'review', 'closing', 'end'].includes(g.stage)
  if (!Array.isArray(g.plans) || g.plans.length !== g.visit + (after ? 1 : 0) || !g.plans.every(isPlan)) return null
  if ((g.stage === 'closing' || g.stage === 'end') && v.id !== 'stairs') return null
  if (!isRoute(g.route, v.start) || !Array.isArray(g.kit) || !validKit(g.kit, v.who)) return null
  if (!Number.isInteger(g.day) || g.day < v.start || g.day >= v.start + week) return null
  if (['pack', 'confirm'].includes(g.stage) && broken(chartNow(g).sky, v.who, v.start, g.route)) return { ...g, stage: 'map' }
  if (!Number.isInteger(g.line) || g.line < -1 || (['meet', 'closing', 'home'].includes(g.stage) && g.line >= Math.max(1, dialogue(g).length))) return { ...g, line: 0 }
  return g
}
