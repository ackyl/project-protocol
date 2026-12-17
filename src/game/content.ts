export const machines = {
  Runner: {
    ability: 'Vault',
    speed: 175,
    inherit: 0.82,
    height: 31,
    color: '#fff2d9',
    detail: 'Jump red blocks. Press again in the air to slam patrols, blocks and fuel.',
  },
  Drone: {
    ability: 'Thrust',
    speed: 165,
    inherit: 0.8,
    height: 17,
    color: '#bcfa5e',
    detail: 'Hold to climb. Release to cool the jets and dive under presses.',
  },
  Racer: {
    ability: 'Boost',
    speed: 211,
    inherit: 0.94,
    height: 20,
    color: '#ff7135',
    detail: 'Boost through amber or off a ramp. Hop out and let the bike hit for you.',
  },
  Demolisher: {
    ability: 'Charge',
    speed: 145,
    inherit: 0.74,
    height: 36,
    color: '#ffc03e',
    detail: 'Shrug off low blocks. Charge to shatter red blast doors.',
  },
  Magnet: {
    ability: 'Latch',
    speed: 186,
    inherit: 0.76,
    height: 24,
    color: '#f59bff',
    detail: 'Snap up to pink rails. Elsewhere, pulse to short gates and drop flyers.',
  },
}
export type Kind = keyof typeof machines
export const kinds = Object.keys(machines) as Kind[]
export const limit = 332
export const dt = 1 / 60
export const sectors = [
  { name: 'Assembly Line', color: '#36faff', speed: 0, gap: 510, count: 23, finale: 'Line collapse' },
  { name: 'Transport Network', color: '#ff9344', speed: 12, gap: 478, count: 28, finale: 'Convoy raid' },
  { name: 'Security Perimeter', color: '#ff4566', speed: 22, gap: 452, count: 32, finale: 'Full lockdown' },
]
export const mods = {
  Relay: { family: 'Flow', text: 'Reach machines 42 pixels farther away.' },
  Inertia: { family: 'Flow', text: 'Carry more speed into every new body.' },
  Cascade: { family: 'Flow', text: 'Double the points for chained transfers.' },
  Warhead: { family: 'Demolition', text: 'Live bodies explode like fuel tanks when they hit something.' },
  Salvage: { family: 'Demolition', text: 'Every payback recharges your current ability.' },
  Kickback: { family: 'Demolition', text: 'Paybacks shove you forward three times as hard.' },
  Flywheel: { family: 'Engine', text: 'Boosts and charges last 40% longer.' },
  Slipstream: { family: 'Engine', text: 'An unfinished boost or charge carries into your next body.' },
  Capacitor: { family: 'Engine', text: 'Recover drone thrust and magnet pulses twice as fast.' },
  Redline: { family: 'Overclock', text: 'Above 75 Overclock, any body breaks blocks and shutters.' },
  Feedback: { family: 'Overclock', text: 'Keep Overclock twice as long between hops.' },
  Phase: { family: 'Ghost', text: 'Hazards cannot touch you for 0.6 seconds after a hop.' },
  Spoofer: { family: 'Ghost', text: 'Hijack Hunters and Jammers too.' },
  Lifeline: { family: 'Ghost', text: 'Gain an extra second to escape a wreck.' },
}
export type Mod = keyof typeof mods
export const terrain = {
  block: { w: 24, h: 26 },
  shutter: { w: 18, h: 63 },
  armor: { w: 26, h: 91 },
  gate: { w: 22, h: 76 },
  crusher: { w: 52, h: 112 },
  rail: { w: 308, h: 128 },
  lift: { w: 96, h: 48 },
  belt: { w: 172, h: 0 },
  ramp: { w: 64, h: 22 },
  tank: { w: 26, h: 34 },
}
export type Tile = keyof typeof terrain
export function body(kind: Kind, x: number, y = 0, traffic = false) {
  return {
    lock: undefined as import('./security').Lock | undefined,
    kind,
    x,
    y,
    v: 0,
    vy: 0,
    fuel: 1,
    drive: 0,
    cool: 0,
    dead: false,
    spent: 0,
    ground: y === 0,
    latched: false,
    traffic,
    used: false,
    life: 0,
    // Seconds an abandoned chassis stays live after a mid-ability exit.
    armed: 0,
    slam: false,
  }
}
export type Body = ReturnType<typeof body>
export function object(type: Tile, x: number) {
  return { type, x, ...terrain[type], broken: false, passed: false }
}
export type Obstacle = ReturnType<typeof object>
export function height(o: Obstacle, time: number) {
  if (o.type === 'lift') return 50 + Math.sin(time * 2 + o.x) * 23
  if (o.type === 'crusher') return 77 + Math.cos(time * 3 + o.x) * 32
  return o.h
}
