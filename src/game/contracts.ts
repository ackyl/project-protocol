import { shuffle } from './random'
import type { Run } from './simulation'

// Counts kept for the current sector only. Streak and chain hold their best.
export const tally = () => ({
  paybacks: 0,
  streak: 0,
  traps: 0,
  hijacks: 0,
  links: 0,
  chain: 0,
  close: 0,
  fast: 0,
  air: 0,
  wrecks: 0,
})
type Count = keyof ReturnType<typeof tally>
type Terms = { count: Count; goals: [number, number, number]; text: (n: number) => string }
export const contracts = {
  Demolition: { count: 'paybacks', goals: [6, 8, 10], text: (n) => `Earn ${n} paybacks` },
  Domino: { count: 'streak', goals: [4, 4, 5], text: (n) => `Build a ×${n} payback streak` },
  Baited: { count: 'traps', goals: [2, 3, 5], text: (n) => `Destroy ${n} patrols with abandoned bodies` },
  Thief: { count: 'hijacks', goals: [1, 2, 3], text: (n) => `Hijack ${n} patrol${n > 1 ? 's' : ''}` },
  Unbroken: { count: 'chain', goals: [12, 18, 22], text: (n) => `Link ${n} fresh bodies without a break` },
  Razor: { count: 'close', goals: [3, 4, 7], text: (n) => `Make ${n} close passes or dodges` },
  Redshift: { count: 'fast', goals: [6, 14, 11], text: (n) => `Spend ${n} seconds at top speed` },
  Skybound: { count: 'air', goals: [8, 10, 12], text: (n) => `Spend ${n} seconds in the air` },
  Flawless: { count: 'wrecks', goals: [0, 0, 0], text: () => 'Clear the sector without a wreck' },
} satisfies Record<string, Terms>
export type Contract = keyof typeof contracts
export function deal(seed: number, stage: number) {
  return shuffle(Object.keys(contracts) as Contract[], seed ^ ((stage + 3) * 50021))
}
export function progress(g: Run) {
  const terms: Terms = contracts[g.contract]
  const goal = terms.goals[g.stage]
  return { text: terms.text(goal), goal, count: Math.min(goal, Math.floor(g.tally[terms.count])) }
}
// Settles counted contracts as soon as they are met. Flawless waits for the exit.
export function judge(g: Run, leaving = false) {
  if (g.deal !== 'open') return
  if (g.contract === 'Flawless') {
    if (g.tally.wrecks) g.deal = 'lost'
    else if (leaving) g.fulfil()
    return
  }
  const { count, goal } = progress(g)
  if (count >= goal) g.fulfil()
}
