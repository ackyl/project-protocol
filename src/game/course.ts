import { body, object, sectors, mods, type Mod, type Kind, type Tile } from './content'
import { shuffle } from './random'
// `wired` makes the main wall a piece the signal can possess with a surge.
type Chunk = {
  wall: Tile
  hosts: [Kind, number, number?, boolean?][]
  parts?: [Tile, number][]
  wired?: true
}
// Offsets are relative to the main obstacle. Negative positions are on approach.
export const chunks = {
  launch: {
    wall: 'block',
    hosts: [
      ['Runner', -123],
      ['Racer', 69, 0, true],
    ],
    parts: [['belt', 102]],
  },
  express: {
    wall: 'shutter',
    hosts: [
      ['Racer', -137, 0, true],
      ['Drone', -51, 89],
    ],
    parts: [['belt', -94]],
  },
  press: {
    wall: 'crusher',
    hosts: [
      ['Racer', -125],
      ['Runner', 90],
    ],
    parts: [['belt', -35]],
  },
  breaker: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -132],
      ['Drone', -53, 110],
    ],
  },
  bridge: {
    wall: 'gate',
    hosts: [
      ['Magnet', -122],
      ['Runner', 79],
    ],
    parts: [['rail', -17]],
  },
  lift: {
    wall: 'gate',
    hosts: [
      ['Drone', -128, 114],
      ['Racer', 104],
    ],
    parts: [['lift', -48]],
  },
  tunnel: {
    wall: 'crusher',
    hosts: [
      ['Runner', -147],
      ['Racer', -75, 0, true],
    ],
    parts: [
      ['shutter', 93],
      ['belt', -27],
    ],
  },
  bypass: {
    wall: 'armor',
    hosts: [
      ['Magnet', -158],
      ['Demolisher', -108],
    ],
    parts: [['rail', -22]],
  },
  arc: {
    wall: 'gate',
    hosts: [
      ['Drone', -160, 116],
      ['Magnet', -114],
    ],
    parts: [
      ['rail', 5],
      ['block', 103],
    ],
  },
  breach: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -114],
      ['Racer', 95],
    ],
    parts: [
      ['block', -48],
      ['belt', 106],
    ],
  },
  relay: {
    wall: 'gate',
    hosts: [
      ['Racer', -139],
      ['Drone', -67, 112],
      ['Runner', 68],
    ],
    parts: [
      ['shutter', -62],
      ['crusher', 136],
    ],
  },
  underpass: {
    wall: 'gate',
    hosts: [
      ['Racer', -162],
      ['Drone', -55, 112],
    ],
    parts: [
      ['crusher', -114],
      ['belt', -121],
    ],
  },
  split: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -164],
      ['Magnet', -118],
      ['Drone', 12, 111],
    ],
    parts: [
      ['rail', 3],
      ['gate', 78],
    ],
  },
  kiln: {
    wall: 'shutter',
    hosts: [
      ['Demolisher', -149],
      ['Drone', -61, 110],
    ],
    parts: [
      ['armor', 64],
      ['belt', -38],
    ],
  },
  foundry: {
    wall: 'block',
    hosts: [
      ['Runner', -130],
      ['Demolisher', -82],
    ],
    parts: [
      ['block', 58],
      ['lift', 92],
    ],
  },
  rivets: {
    wall: 'shutter',
    hosts: [
      ['Racer', -149, 0, true],
      ['Runner', 118],
    ],
    parts: [
      ['shutter', 76],
      ['belt', -30],
    ],
  },
  spill: {
    wall: 'gate',
    hosts: [
      ['Drone', -166, 118, true],
      ['Magnet', -122],
    ],
    parts: [
      ['rail', -5],
      ['gate', 98],
    ],
  },
  gantry: {
    wall: 'armor',
    hosts: [
      ['Drone', -148, 128],
      ['Demolisher', -106],
    ],
    parts: [
      ['lift', -54],
      ['block', 86],
    ],
  },
  collapse: {
    wall: 'crusher',
    hosts: [
      ['Demolisher', -132],
      ['Racer', 124],
    ],
    parts: [
      ['block', -57],
      ['armor', 80],
    ],
  },
  slipstream: {
    wall: 'shutter',
    hosts: [
      ['Racer', -159, 0, true],
      ['Drone', -73, 100, true],
      ['Runner', 152],
    ],
    parts: [
      ['crusher', 85],
      ['belt', 89],
    ],
  },
  skyway: {
    wall: 'gate',
    hosts: [
      ['Drone', -160, 128, true],
      ['Drone', 48, 124, true],
    ],
    parts: [
      ['armor', -61],
      ['gate', 109],
    ],
  },
  overtake: {
    wall: 'crusher',
    hosts: [
      ['Racer', -148, 0, true],
      ['Racer', 72, 0, true],
    ],
    parts: [
      ['crusher', 96],
      ['belt', -54],
    ],
  },
  freight: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -174],
      ['Drone', -75, 107, true],
      ['Runner', 160],
    ],
    parts: [
      ['shutter', -68],
      ['crusher', 94],
    ],
  },
  bypassLift: {
    wall: 'gate',
    hosts: [
      ['Magnet', -148],
      ['Drone', -42, 110],
    ],
    parts: [
      ['rail', -22],
      ['lift', 64],
      ['armor', 82],
    ],
  },
  toll: {
    wall: 'shutter',
    hosts: [
      ['Racer', -145, 0, true],
      ['Drone', -68, 102],
      ['Runner', 111],
    ],
    parts: [
      ['shutter', -32],
      ['shutter', 48],
      ['belt', 18],
    ],
  },
  squeeze: {
    wall: 'crusher',
    hosts: [
      ['Demolisher', -170],
      ['Racer', 116],
    ],
    parts: [
      ['armor', -47],
      ['armor', 68],
    ],
  },
  blackout: {
    wall: 'gate',
    hosts: [
      ['Magnet', -176],
      ['Drone', -108, 116],
    ],
    parts: [
      ['armor', -24],
      ['rail', -52],
      ['armor', 95],
    ],
  },
  decoy: {
    wall: 'armor',
    hosts: [
      ['Racer', -172],
      ['Drone', -66, 110],
      ['Magnet', 34],
    ],
    parts: [
      ['shutter', -84],
      ['rail', 89],
      ['gate', 128],
    ],
  },
  lockdown: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -172],
      ['Magnet', -140],
      ['Drone', 56, 109],
    ],
    parts: [
      ['rail', -16],
      ['armor', 82],
      ['shutter', -44],
    ],
  },
  // Ramps need a boosted Racer. Everything else has a high or braced line.
  jumpgate: {
    wall: 'gate',
    hosts: [
      ['Racer', -212],
      ['Drone', -70, 116],
    ],
    parts: [['ramp', -140]],
  },
  overpass: {
    wall: 'armor',
    hosts: [
      ['Racer', -220],
      ['Drone', -88, 128],
    ],
    parts: [
      ['ramp', -148],
      ['tank', 98],
    ],
  },
  powder: {
    wall: 'armor',
    hosts: [
      ['Racer', -165],
      ['Drone', -104, 108],
    ],
    parts: [
      ['tank', -50],
      ['belt', -120],
    ],
  },
  chainReaction: {
    wall: 'shutter',
    hosts: [
      ['Demolisher', -184],
      ['Racer', -144],
      ['Drone', -84, 112],
    ],
    parts: [
      ['tank', -54],
      ['tank', 54],
      ['armor', 102],
    ],
  },
  // One boost carries through all three shutters.
  drag: {
    wall: 'shutter',
    hosts: [
      ['Racer', -158, 0, true],
      ['Drone', -62, 108],
      ['Runner', 172],
    ],
    parts: [
      ['belt', -92],
      ['shutter', 58],
      ['shutter', 116],
    ],
  },
  // A heavy chassis rolls over the blocks and only needs its charge for the door.
  bowling: {
    wall: 'block',
    hosts: [
      ['Demolisher', -152],
      ['Runner', 158],
    ],
    parts: [
      ['block', 40],
      ['armor', 88],
    ],
  },
  // A thrown Racer sets off the first tank and the rest follow.
  tanker: {
    wall: 'tank',
    hosts: [
      ['Racer', -160],
      ['Drone', -72, 112],
    ],
    parts: [
      ['tank', 62],
      ['tank', 124],
    ],
  },
  hurdles: {
    wall: 'block',
    hosts: [
      ['Runner', -136],
      ['Racer', 124, 0, true],
    ],
    parts: [['tank', 30]],
  },
  longjump: {
    wall: 'gate',
    hosts: [
      ['Racer', -216],
      ['Drone', -70, 120],
    ],
    parts: [
      ['ramp', -146],
      ['gate', 40],
    ],
  },
  scrapline: {
    wall: 'tank',
    hosts: [
      ['Demolisher', -148],
      ['Drone', -92, 110],
      ['Racer', 188],
    ],
    parts: [
      ['block', -58],
      ['armor', 62],
      ['crusher', 128],
    ],
  },
  pylon: {
    wall: 'gate',
    hosts: [
      ['Magnet', -146],
      ['Drone', -78, 102],
      ['Runner', 154],
    ],
    parts: [['crusher', 92]],
  },
  // A wired press over a block and a blast door. The Demolisher charges under it.
  // With a surge, drop the press on both and leave for the Racer beyond.
  stamp: {
    wall: 'crusher',
    wired: true,
    hosts: [
      ['Racer', -205],
      ['Demolisher', -150],
      ['Racer', 125],
    ],
    parts: [
      ['block', -46],
      ['armor', 46],
    ],
  },
} satisfies Record<string, Chunk>
type Name = keyof typeof chunks
// Patterns that drop a Drone straight at a wall wait until the second sector.
const pools: Name[][] = [
  [
    'breaker',
    'bridge',
    'press',
    'express',
    'launch',
    'kiln',
    'foundry',
    'rivets',
    'breach',
    'collapse',
    'bypass',
    'jumpgate',
    'powder',
    'hurdles',
    'pylon',
    'drag',
    'bowling',
    'tanker',
  ],
  [
    'drag',
    'tanker',
    'express',
    'launch',
    'bypass',
    'arc',
    'tunnel',
    'lift',
    'underpass',
    'slipstream',
    'skyway',
    'overtake',
    'freight',
    'bypassLift',
    'toll',
    'rivets',
    'spill',
    'press',
    'jumpgate',
    'overpass',
    'chainReaction',
    'hurdles',
    'pylon',
    'powder',
    'stamp',
  ],
  [
    'relay',
    'arc',
    'tunnel',
    'breach',
    'bypass',
    'breaker',
    'express',
    'lift',
    'bridge',
    'underpass',
    'split',
    'squeeze',
    'blackout',
    'decoy',
    'lockdown',
    'skyway',
    'toll',
    'gantry',
    'collapse',
    'freight',
    'longjump',
    'overpass',
    'chainReaction',
    'scrapline',
    'pylon',
  ],
]
const finales: Name[][] = [
  ['powder', 'kiln', 'collapse'],
  ['overtake', 'overpass', 'slipstream', 'chainReaction'],
  ['squeeze', 'longjump', 'blackout', 'scrapline', 'lockdown'],
]
// One clear answer each, for the first stretch after the opening.
const warmup: Name[] = ['express', 'press', 'breaker', 'launch', 'pylon', 'drag', 'bowling']
function sequence(seed: number, stage: number) {
  const end = finales[stage]
  const order: Name[] = stage ? [] : shuffle(warmup, seed + 17).slice(0, 5)
  const length = sectors[stage].count - end.length
  while (order.length < length) {
    const wave = shuffle(pools[stage], seed + stage * 9277 + order.length * 731)
    for (const pattern of wave) {
      if (order.slice(-4).includes(pattern)) continue
      if (order.length >= length - 2 && pattern === end[0]) continue
      order.push(pattern)
      if (order.length === length) break
    }
  }
  return order.concat(end)
}
export function choices(seed: number, stage: number, owned: Mod[]) {
  const pool = shuffle(
    (Object.keys(mods) as Mod[]).filter((m) => !owned.includes(m)),
    seed ^ ((stage + 1) * 8311),
  )
  // One card from each of three families, so every exit offers a real fork.
  const picks: Mod[] = []
  for (const mod of pool) {
    if (picks.length < 3 && !picks.some((p) => mods[p].family === mods[mod].family)) picks.push(mod)
  }
  return picks
}
import { patrol, type Deployment } from './security'
export function course(seed: number, stage: number) {
  const start = body('Runner', 0)
  start.used = true
  start.v = 170 + sectors[stage].speed
  const bodies = [start]
  const walls: ReturnType<typeof object>[] = []
  if (!stage) {
    walls.push(object('block', 172), object('shutter', 498), object('gate', 674))
    bodies.push(body('Racer', 237, 0, true), body('Drone', 453, 104), body('Runner', 761))
  }
  const sector = sectors[stage]
  const order = sequence(seed, stage)
  let x = stage ? 416 : 1110
  const deployments: Deployment[] = []
  for (const [index, name] of order.entries()) {
    const final = index >= order.length - finales[stage].length
    const threat = patrol(stage, index, x, final)
    if (threat) deployments.push(threat)
    if (final && stage === 2)
      deployments.push({ at: x - 345, type: threat?.type === 'Hunter' ? 'Enforcer' : 'Hunter' })
    const chunk: Chunk = chunks[name]
    const main = object(chunk.wall, x)
    main.wired = chunk.wired ?? false
    walls.push(main)
    for (const [type, offset] of chunk.parts ?? []) walls.push(object(type, x + offset))
    const variation = ((Math.imul(seed ^ x, 2654435761) >>> 24) % 19) - 9
    for (const [kind, offset, y, moving] of chunk.hosts) {
      bodies.push(body(kind, x + offset + variation, y, moving))
    }
    x += sector.gap
  }
  return {
    finale: x - sector.gap * finales[stage].length - 350,
    deployments,
    walls: walls.sort((a, b) => a.x - b.x),
    bodies,
    end: x - sector.gap + 300,
    order,
  }
}
