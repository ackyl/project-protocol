export const agents = ['Adam', 'Elektra', 'Billy'] as const
export type Agent = (typeof agents)[number]
export const disciplines = ['Resonance', 'Alteration', 'Destruction']
export const materials = ['Bird', 'Blueprint', 'Watch']
export type Ending = 'Pacifist' | 'Containment' | 'Destruction' | 'Collapse'
export type Speaker = Agent | 'Control' | 'Operator 16' | 'Host'
export type Line = [Speaker, string]
export type Evidence = [title: string, source: string, observation: string, artwork: string]
export type Camera = [name: string, scene: string, points: [string, number, number][], requires?: string]
export type Order = {
  who: Agent
  label: string
  cost: number
  result: string
  gain?: string
  needs?: string[]
  ending?: Exclude<Ending, 'Collapse'>
  scene?: string
  falseLead?: boolean
}
export type Link = { a: string[]; b: string[]; idea: string; orders: Order[] }
export type Incident = {
  title: string
  date: string
  place: string
  time: string
  host: string
  opening: Line
  brief: string
  feeds: Camera[]
  clues: Record<string, Evidence>
  links: Link[]
  crises: [string, string, string]
  loss: string
  aftermath: Record<Ending, [string, string]>
  witness: string
  footage: [string, string, string]
  followup: Record<Ending, Line>
  hints: [string, string][]
  question: [string, Line, Line]
  talks: Line[]
  memory: string
}
export const link = (a: string, b: string, idea: string, ...orders: Order[]): Link => ({
  a: a.split(' '),
  b: b.split(' '),
  idea,
  orders,
})
export const field = (
  who: Agent,
  label: string,
  cost: number,
  gain: string,
  result: string,
  extra: Partial<Order> = {},
): Order => ({ who, label, cost, gain, result, ...extra })
export const finish = (
  who: Agent,
  ending: Order['ending'],
  label: string,
  cost: number,
  result: string,
  ...needs: string[]
): Order => ({ who, ending, label, cost, result, needs })
