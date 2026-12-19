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
  {
    name: 'Assembly Line',
    color: '#36faff',
    speed: 0,
    gap: 510,
    count: 23,
    finale: 'Line collapse',
    rescue: 130,
  },
  {
    name: 'Transport Network',
    color: '#ff9344',
    speed: 12,
    gap: 478,
    count: 28,
    finale: 'Convoy raid',
    rescue: 90,
  },
  {
    name: 'Security Perimeter',
    color: '#ff4566',
    speed: 22,
    gap: 452,
    count: 32,
    finale: 'Full lockdown',
    rescue: 50,
  },
]
export const mods = {
  Relay: { family: 'Flow', text: 'Reach machines 42 pixels farther away.' },
  Inertia: { family: 'Flow', text: 'Enter bodies at 300 speed. Ground covered that fast pays triple.' },
  Cascade: { family: 'Flow', text: 'Chained transfers are worth half as much again.' },
  Warhead: { family: 'Demolition', text: 'Live bodies explode like fuel tanks when they hit something.' },
  Salvage: { family: 'Demolition', text: 'Paybacks recharge your ability and pay 25% more.' },
  Kickback: { family: 'Demolition', text: 'Paybacks shove you harder and streaks last twice as long.' },
  Flywheel: { family: 'Engine', text: 'Boosts and charges last 70% longer and their impacts pay 50% more.' },
  Slipstream: {
    family: 'Engine',
    text: 'Hop mid-boost to carry it into the next body and earn 50% more for the link.',
  },
  Capacitor: { family: 'Engine', text: 'Bodies you throw stay live twice as long.' },
  Redline: {
    family: 'Overclock',
    text: 'Above 75 Overclock, any body breaks blocks and shutters. Above 90, blast doors too.',
  },
  Feedback: { family: 'Overclock', text: 'Overclock fades half as fast, and a wreck only halves it.' },
  Phase: {
    family: 'Ghost',
    text: 'Pass through a hazard you hit right after a hop. Recharges in 12 seconds.',
  },
  Spoofer: { family: 'Ghost', text: 'Hijack Hunters and Jammers too.' },
  Lifeline: {
    family: 'Ghost',
    text: 'The first wreck in each sector gets more time and much longer reach.',
  },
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
// Reaching this much Overclock banks a surge. A surge lets the signal possess
// one wired factory piece and is lost on a wreck.
export const surge = 100
// Factory pieces the signal can possess with a surge. Each has one action.
export const pieces = {
  press: {
    action: 'Drop',
    // Seconds inside before the signal leaves on its own.
    window: 2,
    // Seconds between the drop and the exit, so the crush can be seen.
    linger: 0.2,
    // Pixels past each side of the housing that a drop reaches.
    crush: 40,
    // Payback value of each wall the drop crushes. Patrols pay as usual.
    points: 450,
    // Teeth height while the signal holds the press open.
    open: 109,
    detail: 'With a surge, possess a wired press. Drop it on what sits below, then hop on.',
  },
}
export type Piece = keyof typeof pieces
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
  // Wired pieces can be possessed. `held` keeps a press open while the signal is
  // inside, and `dropped` records when it came down, for drawing.
  return { type, x, ...terrain[type], broken: false, passed: false, wired: false, held: false, dropped: -1 }
}
export type Obstacle = ReturnType<typeof object>
export function height(o: Obstacle, time: number) {
  if (o.type === 'lift') return 50 + Math.sin(time * 2 + o.x) * 23
  if (o.type === 'crusher') return o.held ? pieces.press.open : 77 + Math.cos(time * 3 + o.x) * 32
  return o.h
}
