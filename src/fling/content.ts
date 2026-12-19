// Signal run: a bottom-up escape in which the signal never steers. It rides
// moving machines, flings itself between them and fires each machine's own
// action. World x runs across (0 to `width`), world y runs up the route.
export const dt = 1 / 60
export const width = 720
export const length = 9600
export const lane = 18
export const machines = {
  Car: {
    action: 'Boost',
    ride: 235,
    burst: 330,
    traffic: [135, 170],
    w: 12,
    h: 22,
    hp: 2,
    cool: 2.2,
    duration: 0.9,
    detail: 'Boost rams patrols and traffic out of the way.',
  },
  Truck: {
    action: 'Jackknife',
    ride: 175,
    burst: 0,
    traffic: [100, 125],
    w: 15,
    h: 36,
    hp: 4,
    cool: 99,
    duration: 3,
    detail: 'Jackknife across the road. Patrols behind pile into it.',
  },
  Bike: {
    action: 'Wheelie',
    ride: 270,
    burst: 290,
    traffic: [150, 180],
    w: 7,
    h: 14,
    hp: 1,
    cool: 1.6,
    duration: 0.7,
    detail: 'Wheelie over barricades and traffic.',
  },
  Train: {
    action: 'Horn',
    ride: 330,
    burst: 330,
    traffic: [330, 330],
    w: 16,
    h: 40,
    hp: 99,
    cool: 3,
    duration: 0.3,
    detail: 'Fastest ride. The horn clears the track ahead. Jump before the line ends.',
  },
  Drone: {
    action: 'Dive',
    ride: 175,
    burst: 0,
    traffic: [100, 125],
    w: 16,
    h: 16,
    hp: 1,
    cool: 99,
    duration: 0,
    detail: 'Flies over everything. Dive bomb whatever is below.',
  },
}
export type Kind = keyof typeof machines
export const kinds = Object.keys(machines) as Kind[]
export const fling = {
  // Furthest a fling can reach, and from the ground after a miss.
  range: 190,
  groundRange: 190,
  // Airtime is short so a fling reads as one snap: base plus distance.
  airtime: 0.14,
  perPixel: 1 / 1100,
  // A machine predicted within this distance of the aim point catches the signal.
  magnet: 22,
  pad: 5,
  // After smashing an enemy the signal carries on along its line this far.
  rebound: 64,
  // Seconds on the ground before the signal is caught.
  scramble: 1.8,
  // Seconds of warning before ridden cross traffic reaches the map edge and wrecks.
  edgeWarning: 1.1,
  // Landings this close together build the combo.
  combo: 2.6,
}
export const threat = {
  patrol: { speed: 290, w: 12, h: 22, hitCool: 1, shift: 95 },
  spawnEvery: 2.8,
  heli: { hover: 3.2, lock: 1.15, missile: 0.35, blast: 34, respawn: 9, speed: 240 },
}
export const points = { land: 60, smash: 200, takedown: 300, heli: 800, clutch: 250, escape: 3000 }
export type Road = { x: number; lanes: number }
export type Zone = {
  name: string
  from: number
  to: number
  roads: Road[]
  tracks: number[]
  // Distance between cross streets, 0 for none.
  cross: number
  water: boolean
  traffic: number
  drones: number
  patrols: number
  heli: boolean
  blocks: number
}
export const zones: Zone[] = [
  {
    name: 'City streets',
    from: 0,
    to: 3200,
    roads: [
      { x: 150, lanes: 2 },
      { x: 300, lanes: 4 },
      { x: 540, lanes: 2 },
    ],
    tracks: [],
    cross: 430,
    water: false,
    traffic: 1,
    drones: 0.1,
    patrols: 2,
    heli: false,
    blocks: 6,
  },
  {
    name: 'Highway and rail yard',
    from: 3200,
    to: 6600,
    roads: [
      { x: 300, lanes: 4 },
      { x: 540, lanes: 2 },
    ],
    tracks: [232, 268],
    cross: 760,
    water: false,
    traffic: 1.2,
    drones: 0.25,
    patrols: 3,
    heli: true,
    blocks: 7,
  },
  {
    name: 'Harbor',
    from: 6600,
    to: length,
    roads: [{ x: 318, lanes: 2 }],
    tracks: [],
    cross: 0,
    water: true,
    traffic: 1,
    drones: 1.8,
    patrols: 1,
    heli: true,
    blocks: 3,
  },
]
export const zoneAt = (y: number) => zones.find((z) => y < z.to) ?? zones[zones.length - 1]
export const laneX = (r: Road, i: number) => r.x + lane / 2 + i * lane
