import type { Run } from '../game/simulation'
// Drive the same action and possession commands as the keyboard. Each chunk
// has a conservative route with no emergency escapes or extended reach. The
// browser checks import this module too.
export function drive(g: Run, throwing = false) {
  const p = g.player
  const x = p.x
  if (!g.stage && x < 900) {
    if (x > 85 && x < 100 && p.kind === 'Runner' && p.ground) g.action()
    if (x > 139 && p.kind === 'Runner' && x < 380) {
      g.hop()
      g.action()
    }
    if (p.kind === 'Racer' && x > 382) {
      g.hop()
      g.action()
    }
    if (p.kind === 'Drone' && x > 695) g.hop()
    return
  }
  const start = g.stage ? 416 : 1110
  const index = Math.max(0, Math.ceil((x - start - 145) / g.sector.gap))
  const anchor = start + index * g.sector.gap
  const name = g.map.order[index]
  if (!name || x < anchor - 281) return
  const target = (
    {
      launch: 'Runner',
      express: 'Racer',
      press: 'Racer',
      breaker: 'Demolisher',
      bridge: 'Magnet',
      lift: 'Drone',
      tunnel: 'Racer',
      bypass: 'Magnet',
      arc: 'Magnet',
      breach: 'Demolisher',
      relay: 'Drone',
      split: 'Magnet',
      underpass: 'Drone',
      kiln: 'Demolisher',
      foundry: 'Demolisher',
      rivets: 'Racer',
      spill: 'Magnet',
      gantry: 'Drone',
      collapse: 'Demolisher',
      slipstream: 'Racer',
      skyway: 'Drone',
      overtake: 'Racer',
      freight: 'Demolisher',
      bypassLift: 'Magnet',
      toll: 'Racer',
      squeeze: 'Demolisher',
      blackout: 'Magnet',
      decoy: 'Drone',
      lockdown: 'Demolisher',
      jumpgate: 'Racer',
      overpass: 'Racer',
      powder: 'Racer',
      chainReaction: 'Racer',
      hurdles: 'Runner',
      longjump: 'Racer',
      scrapline: 'Demolisher',
      pylon: 'Magnet',
      drag: 'Racer',
      bowling: 'Demolisher',
      tanker: 'Racer',
    } as const
  )[name]
  const machine = g.targets.find(
    (b) => !b.lock && !b.used && b.kind === target && anchor - b.x > 20 && anchor - b.x < 235,
  )
  if (machine) {
    // The expert line fires the current ability on the way out to arm the body.
    if (throwing && (p.kind !== 'Runner' || p.ground)) g.action()
    g.hop(machine)
    if (target !== 'Runner') g.action()
  }
  const jump = name === 'launch' ? 84 : name === 'hurdles' ? 60 : 0
  if (g.player.kind === 'Runner' && x > anchor - jump && x < anchor && p.ground) g.action()
  if (name === 'relay' && x > anchor + 16 && x < anchor + 65 && p.kind === 'Drone')
    g.hop(g.targets.find((b) => !b.lock && b.kind === 'Runner'))
}
