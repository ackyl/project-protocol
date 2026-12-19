// Highway chase slice. Top-down, in logical pixels: x runs forward along the
// road and y runs down the screen. Ten pixels are one displayed metre.
export const dt = 1 / 60
export const rides = {
  Car: {
    action: 'Boost',
    cruise: 190,
    top: 240,
    burst: 330,
    accel: 240,
    steer: 120,
    hp: 3,
    w: 24,
    h: 12,
    duration: 0.9,
    cool: 2.2,
    detail: 'Balanced. Boost to break away.',
  },
  Truck: {
    action: 'Ram',
    cruise: 150,
    top: 195,
    burst: 260,
    accel: 150,
    steer: 80,
    hp: 6,
    w: 38,
    h: 15,
    duration: 1.1,
    cool: 2.6,
    detail: 'Slow and tough. Ram through barricades and patrol cars.',
  },
  Bike: {
    action: 'Nitro',
    cruise: 210,
    top: 270,
    burst: 360,
    accel: 330,
    steer: 165,
    hp: 1.5,
    w: 15,
    h: 7,
    duration: 0.8,
    cool: 2,
    detail: 'Fast and fragile. Threads gaps nothing else fits.',
  },
}
export type Ride = keyof typeof rides
export const rideKinds = Object.keys(rides) as Ride[]
// Bands of road, top to bottom. The verge between the service road and the
// highway is walled except at ramps.
export const road = {
  side: [60, 108] as const,
  verge: [108, 140] as const,
  highway: [140, 244] as const,
  lane: 26,
  lanes: 4,
  sideLanes: [72, 96],
}
export const laneY = (i: number) => road.highway[0] + road.lane / 2 + i * road.lane
export const chase = {
  // Hop reach from the current vehicle, and the longer reach after a wreck.
  reach: 130,
  behind: 40,
  lateral: 100,
  rescueReach: 170,
  rescue: 1.4,
  hopCool: 0.3,
  reuse: 0.6,
  // A patrol sees anything in the open within this distance, and loses a
  // target it has not seen for this long.
  sight: 420,
  lose: 3,
  chaser: { top: 285, accel: 300, brake: 560, steer: 125, w: 26, h: 12, hitCool: 1.6, damage: 1, search: 225 },
  // A searching patrol recognises the signal in anything faster than traffic.
  speeding: 225,
  drone: { radius: 42, speed: 160, from: 2400, identify: 0.45 },
  // Patrol cars on the road at once, by distance.
  waves: [
    { from: 0, count: 1 },
    { from: 3300, count: 2 },
    { from: 7600, count: 3 },
  ],
  spawnEvery: 3.2,
  // Patrols arrive this far behind, and leave once they fall this far back.
  spawn: 300,
  drop: 820,
  // A vehicle left mid-ability keeps its speed this long and wrecks patrols it hits.
  armed: 1.6,
  near: 5,
  nearSpeed: 170,
  points: { near: 150, takedown: 500, ghost: 400, smash: 200, escape: 3000 },
}
export type Block = 'barricade' | 'cones' | 'wreck' | 'wall'
// The authored stretch for the slice. Traffic is generated from the seed.
export const layout = {
  exit: 12900,
  side: [
    { from: 1600, to: 3420 },
    { from: 6000, to: 8220 },
  ],
  ramps: [
    { from: 1600, to: 1720 },
    { from: 3200, to: 3320 },
    { from: 6000, to: 6120 },
    { from: 7980, to: 8100 },
  ],
  // Covered road hides everything under it from patrols and the drone.
  cover: [
    { from: 1000, to: 1064, band: 'highway', kind: 'overpass' },
    { from: 2300, to: 2720, band: 'side', kind: 'tunnel' },
    { from: 4200, to: 4264, band: 'highway', kind: 'overpass' },
    { from: 6780, to: 7360, band: 'side', kind: 'warehouse' },
    { from: 9000, to: 9064, band: 'highway', kind: 'overpass' },
    { from: 10000, to: 11200, band: 'highway', kind: 'tunnel' },
  ] as { from: number; to: number; band: 'highway' | 'side'; kind: 'overpass' | 'tunnel' | 'warehouse' }[],
  // Lanes 0–3 are highway lanes from the top; 's0' and 's1' are service lanes.
  blocks: [
    { x: 2600, lanes: [0, 1, 2], kind: 'barricade' },
    { x: 3900, lanes: [1, 2], kind: 'cones' },
    { x: 5000, lanes: [2, 3], kind: 'barricade' },
    { x: 5200, lanes: [2, 3], kind: 'cones' },
    { x: 5400, lanes: [2, 3], kind: 'barricade' },
    { x: 7000, lanes: [0, 1, 2, 3], kind: 'barricade' },
    { x: 9600, lanes: [1, 2], kind: 'wreck' },
    { x: 11800, lanes: [0, 1, 3], kind: 'barricade' },
  ] as { x: number; lanes: number[]; kind: Block }[],
  // Empty vehicles parked on the service road, for hops out of sight.
  parked: [
    { x: 2420, lane: 1, ride: 'Car' },
    { x: 2600, lane: 0, ride: 'Bike' },
    { x: 3000, lane: 1, ride: 'Truck' },
    { x: 6900, lane: 0, ride: 'Car' },
    { x: 7150, lane: 1, ride: 'Bike' },
    { x: 7700, lane: 0, ride: 'Truck' },
  ] as { x: number; lane: number; ride: Ride }[],
}
