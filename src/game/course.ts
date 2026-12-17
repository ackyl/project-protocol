import { body, object, sectors, mods, type Mod, type Kind, type Tile } from './content'
type Chunk = { wall: Tile; hosts: [Kind, number, number?, boolean?][]; parts?: [Tile, number][] }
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
      ['Drone', -121, 91],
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
      ['Magnet', -122],
      ['Demolisher', -77],
    ],
    parts: [['rail', -12]],
  },
  arc: {
    wall: 'gate',
    hosts: [
      ['Drone', -136, 99],
      ['Magnet', -71],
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
      ['Drone', -67, 96],
      ['Runner', 68],
    ],
    parts: [
      ['shutter', -22],
      ['crusher', 136],
    ],
  },
  underpass: {
    wall: 'gate',
    hosts: [
      ['Racer', -162],
      ['Drone', -55, 99],
    ],
    parts: [
      ['crusher', -114],
      ['belt', -121],
    ],
  },
  split: {
    wall: 'armor',
    hosts: [
      ['Demolisher', -138],
      ['Magnet', -89],
      ['Drone', 12, 111],
    ],
    parts: [
      ['rail', 3],
      ['gate', 78],
    ],
  },
} satisfies Record<string, Chunk>
type Name = keyof typeof chunks
const pools: Name[][] = [
  ['breaker', 'bridge', 'lift', 'press', 'express'],
  ['express', 'launch', 'press', 'bypass', 'arc', 'breaker', 'tunnel', 'lift', 'underpass', 'bridge'],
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
    'press',
    'underpass',
    'split',
  ],
]
export function shuffle<T>(items: T[], seed: number) {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function choices(seed: number, stage: number, owned: Mod[]) {
  return shuffle(
    (Object.keys(mods) as Mod[]).filter((m) => !owned.includes(m)),
    seed ^ ((stage + 1) * 8311),
  ).slice(0, 3)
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
  const order = shuffle(pools[stage], seed + stage * 9277).slice(0, sector.count)
  let x = stage ? 416 : 1110
  const deployments: Deployment[] = []
  for (const [index, name] of order.entries()) {
    const threat = patrol(stage, index, x)
    if (threat) deployments.push(threat)
    const chunk: Chunk = chunks[name]
    walls.push(object(chunk.wall, x))
    for (const [type, offset] of chunk.parts ?? []) walls.push(object(type, x + offset))
    const variation = ((Math.imul(seed ^ x, 2654435761) >>> 24) % 19) - 9
    for (const [kind, offset, y, moving] of chunk.hosts) {
      bodies.push(body(kind, x + offset + variation, y, moving))
    }
    x += sector.gap
  }
  return { deployments, walls: walls.sort((a, b) => a.x - b.x), bodies, end: x - sector.gap + 300, order }
}
