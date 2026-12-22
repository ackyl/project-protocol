import { agents, type Ending, type Incident, type Line, type Agent, type Order } from './model'
import { room } from './room'
import { promise } from './promise'
import { campaign } from './campaign'
export const cases: Incident[] = [room, promise, campaign]
export const levels = [35, 65, 85]
export type Action =
  | { type: 'inspect'; id: string }
  | { type: 'pin'; id: string }
  | { type: 'connect'; a: string; b: string }
  | { type: 'send'; link: number; option: number }
  | { type: 'respond'; choice: 0 | 1 }
  | { type: 'talk'; agent: Agent }
  | { type: 'next' }
  | { type: 'retry' }
export type State = {
  index: number
  progress: number
  found: string[]
  pinned: string[]
  pairs: [string, string][]
  theories: number[]
  log: Line[]
  strain: number[]
  ending?: Ending
  past: Ending[]
  talked: Agent[]
  choice?: number
}
export function start(past: Ending[] = []): State {
  const index = past.length,
    c = cases[index]
  const log: Line[] = [['Control', c.brief], c.opening]
  if (index) log.unshift(cases[index - 1].followup[past[index - 1]])
  return {
    index,
    past,
    pinned: [],
    progress: 8,
    found: [],
    pairs: [],
    theories: [],
    log,
    strain: [0, 0, 0],
    talked: [],
  }
}
export const feeds = (s: State) => cases[s.index].feeds.filter((f) => !f[3] || s.found.includes(f[3]))
export const stage = (s: State) => levels.filter((n) => s.progress >= n).length
export const phase = (s: State) =>
  s.ending ?? (stage(s) === 3 ? 'Critical' : stage(s) ? 'Expansion' : 'Bloom')
export function match(c: Incident, x: string, y: string) {
  return c.links.flatMap(({ a, b }, i) =>
    (a.includes(x) && b.includes(y)) || (a.includes(y) && b.includes(x)) ? [i] : [],
  )
}
export function restriction(s: State, o: Order) {
  if (o.gain && s.found.includes(o.gain)) return o.falseLead ? 'Contradicted' : 'Completed'
  if (s.ending) return 'Case closed'
  if (o.ending === 'Destruction' && stage(s) < 2) return 'Emergency only · opens at 65%'
  if (o.ending === 'Pacifist' && stage(s) === 3) return 'Route lost at 85%'
  const miss = o.needs?.filter((id) => !s.found.includes(id))
  if (miss?.length) return 'Needs ' + miss.map((id) => cases[s.index].clues[id][0]).join(' + ')
  return ''
}
export function orders(s: State) {
  return s.theories.flatMap((i) => cases[s.index].links[i].orders.map((o, j) => ({ o, i, j })))
}
export const price = (s: State, o: Order) => o.cost + (s.strain[agents.indexOf(o.who)] >= 60 ? 4 : 0)
export const atRisk = (s: State) => s.progress >= 65 && !s.found.includes('safe')
export function step(s: State, a: Action): State {
  const c = cases[s.index]
  if (a.type === 'retry') return start(s.past)
  if (s.ending) {
    if (a.type === 'next' && cases[s.index + 1]) return start([...s.past, s.ending])
    if (a.type === 'talk' && agents.includes(a.agent) && !s.talked.includes(a.agent)) {
      return { ...s, talked: [...s.talked, a.agent], log: [...s.log, c.talks[agents.indexOf(a.agent)]] }
    }
    return s
  }
  switch (a.type) {
    case 'respond':
      if (s.choice != null || ![0, 1].includes(a.choice)) return s
      return {
        ...s,
        choice: a.choice,
        log: [...s.log, ['Operator 16', c.question[0]], c.question[a.choice + 1] as Line],
      }
    case 'pin':
      if (!s.found.includes(a.id)) return s
      return {
        ...s,
        pinned: s.pinned.includes(a.id) ? s.pinned.filter((x) => x !== a.id) : [a.id, ...s.pinned],
      }
    case 'inspect':
      if (
        s.found.includes(a.id) ||
        !(a.id === 'record' || feeds(s).some((f) => f[2].some((p) => p[0] === a.id)))
      )
        return s
      return { ...s, found: [...s.found, a.id] }
    case 'connect': {
      if (
        a.a === a.b ||
        ![a.a, a.b].every((x) => s.found.includes(x)) ||
        s.pairs.some((p) => p.includes(a.a) && p.includes(a.b))
      )
        return s
      const unlocked = match(c, a.a, a.b)
      return { ...s, pairs: [...s.pairs, [a.a, a.b]], theories: [...new Set([...s.theories, ...unlocked])] }
    }
    case 'send': {
      if (!s.theories.includes(a.link) || !Number.isInteger(a.option)) return s
      const o = c.links[a.link].orders[a.option]
      if (!o || restriction(s, o)) return s
      const progress = Math.min(100, s.progress + price(s, o))
      const ending = progress === 100 ? 'Collapse' : o.ending
      const found = o.gain && ending !== 'Collapse' ? [...s.found, o.gain] : s.found
      const log: Line[] = [
        ...s.log,
        ['Operator 16', o.label],
        [
          o.who,
          ending === 'Collapse' ? 'Sixteen? The signal is breaking up. I can’t finish in time.' : o.result,
        ],
      ]
      if (o.gain === 'key' && ending !== 'Collapse') log.push(['Host', c.witness])
      const crossings = levels.filter((n) => s.progress < n && progress >= n)
      if (!ending || ending === 'Collapse')
        for (const n of crossings) log.push(['Control', c.crises[levels.indexOf(n)]])
      const strain = s.strain.map((v, i) =>
        Math.min(100, v + (agents[i] === o.who ? 20 : 0) + crossings.length * 10),
      )
      if (ending) log.push(['Control', c.aftermath[ending][1]], c.followup[ending])
      return { ...s, log, found, progress, ending, strain }
    }
    default:
      return s
  }
}
