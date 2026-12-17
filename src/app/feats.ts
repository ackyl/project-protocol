import type { Run } from '../game/simulation'

// One-run goals kept in the record book. `ranked` ones need full game speed.
export type Context = { day?: string; rival?: number }
type Feat = { text: string; ranked?: true; met: (g: Run, c: Context) => boolean }
const out = (g: Run) => g.phase === 'escape'
export const feats = {
  'Full roster': { text: 'Possess all five machines in one run', met: (g) => g.seen.size === 5 },
  'White hot': { text: 'Reach 100% Overclock', met: (g) => g.peak >= 100 },
  Poacher: { text: 'Hijack three patrols in one run', met: (g) => g.hijacks >= 3 },
  Domino: { text: 'Build a ×12 payback streak', met: (g) => g.bestStreak >= 12 },
  Unbroken: { text: 'Chain 60 bodies', met: (g) => g.longest >= 60 },
  'Daily driver': { text: 'Escape a daily route', met: (g, c) => out(g) && !!c.day },
  'Way out': { text: 'Escape the factory', met: out },
  'Nine lives': { text: 'Escape after five rescues', met: (g) => out(g) && g.rescues >= 5 },
  'Wrecking crew': { text: 'Earn 100 paybacks in one run', met: (g) => g.paybacks >= 100 },
  'Old rival': {
    text: 'Escape with a better score than your ghost',
    ranked: true,
    met: (g, c) => out(g) && c.rival !== undefined && g.score > c.rival,
  },
  'Fine print': { text: 'Fulfil all three contracts', met: (g) => g.fulfilled === 3 },
  Spotless: { text: 'Escape without a wreck', met: (g) => out(g) && g.rescues === 0 },
  'High voltage': { text: 'Score two million', ranked: true, met: (g) => g.score >= 2_000_000 },
  'Express exit': { text: 'Escape in under 75 seconds', ranked: true, met: (g) => out(g) && g.time < 75 },
} satisfies Record<string, Feat>
export type FeatName = keyof typeof feats
export const featNames = Object.keys(feats) as FeatName[]
export function earned(g: Run, context: Context, assisted: boolean, owned: FeatName[]) {
  return featNames.filter((name) => {
    const feat: Feat = feats[name]
    return !owned.includes(name) && !(assisted && feat.ranked) && feat.met(g, context)
  })
}
