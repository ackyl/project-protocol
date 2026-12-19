import { chase, dt, laneY, layout, rides, road, type Block, type Ride } from './content'

// A deterministic 60 Hz chase. The signal drives one vehicle at a time and can
// hop into traffic nearby. Patrols chase the vehicle they believe it is in: a
// hop nobody sees leaves them chasing an empty car.
export type Role = 'traffic' | 'empty' | 'player' | 'wreck' | 'chaser'
export type Vehicle = {
  id: number
  ride: Ride | 'Patrol'
  role: Role
  x: number
  y: number
  v: number
  vy: number
  w: number
  h: number
  hp: number
  // Ability time left and cooldown.
  burst: number
  cool: number
  // Seconds a vehicle left mid-ability keeps driving as a weapon.
  armed: number
  // Seconds before a vehicle just left can be taken again.
  spent: number
  // Contact damage cooldown.
  hit: number
  // Lane the vehicle is steering toward, and the speed traffic keeps.
  goal: number
  cruise: number
  passed: boolean
  // Patrol state: what it chases, when it last saw that, and where.
  target?: Vehicle
  seen: number
  sx: number
  sy: number
  // 0 to 1: how reliably a patrol swerves around traffic.
  skill: number
}
export type Obstacle = { x: number; y: number; w: number; h: number; kind: Block; broken: boolean }
export type Input = { steer: number; throttle: number }
export type Cue =
  | 'hop'
  | 'ghost'
  | 'spotted'
  | 'lost'
  | 'near'
  | 'crash'
  | 'takedown'
  | 'payback'
  | 'smash'
  | 'cones'
  | 'wreck'
  | 'escape'
  | 'caught'
  | 'boost'
  | 'siren'
  | 'empty'
export type Effect = { cue: Cue; x: number; y: number; from?: { x: number; y: number }; text?: string; points?: number }
export type Status = 'seen' | 'hunted' | 'ghost' | 'clear'
type Band = readonly [number, number]

const sideAt = (x: number) => layout.side.find((s) => x >= s.from && x <= s.to)
const rampAt = (x: number) => layout.ramps.find((r) => x >= r.from && x <= r.to)
// Drivable bands across the road at a point along it.
export function bands(x: number): Band[] {
  if (rampAt(x)) return [[road.side[0], road.highway[1]]]
  return sideAt(x) ? [road.side, road.highway] : [road.highway]
}
export function inCover(v: { x: number; y: number }) {
  const band = v.y < road.verge[0] + 16 ? 'side' : 'highway'
  return layout.cover.some((c) => v.x >= c.from && v.x <= c.to && c.band === band)
}
const overlap = (a: Vehicle | Obstacle, b: Vehicle | Obstacle) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))

export class Chase {
  phase: 'play' | 'escape' | 'caught' = 'play'
  time = 0
  score = 0
  frontier = 0
  vehicles: Vehicle[] = []
  obstacles: Obstacle[] = []
  player: Vehicle
  // What the patrols believe the signal is driving, if anything.
  known?: Vehicle
  // Time left to hop after the current vehicle is wrecked.
  downed = 0
  drone?: { x: number; y: number; on: number }
  input: Input = { steer: 0, throttle: 0 }
  events: Effect[] = []
  selected?: Vehicle
  crash = ''
  stats = { hops: 0, ghosts: 0, takedowns: 0, near: 0, smashes: 0, spotted: 0 }
  private hopCool = 0
  private spawnAt = 2.5
  private next = 0
  private roll: number
  constructor(public seed: number) {
    this.roll = seed >>> 0 || 1
    for (const b of layout.blocks)
      for (const lane of b.lanes)
        this.obstacles.push({
          x: b.x,
          y: laneY(lane),
          w: b.kind === 'cones' ? 8 : 12,
          h: 22,
          kind: b.kind,
          broken: false,
        })
    // Dead ends close each service road, and walls close each ramp.
    for (const s of layout.side)
      this.obstacles.push({ x: s.to, y: (road.side[0] + road.side[1]) / 2, w: 10, h: 48, kind: 'wall', broken: false })
    for (const r of layout.ramps)
      this.obstacles.push({ x: r.to + 6, y: (road.verge[0] + road.verge[1]) / 2, w: 10, h: 32, kind: 'wall', broken: false })
    for (const p of layout.parked) this.vehicles.push(this.make(p.ride, 'empty', p.x, road.sideLanes[p.lane], 0))
    let x = 240
    while (x < layout.exit - 200) {
      x += 60 + this.random() * 110
      const lane = Math.floor(this.random() * 4)
      const r = this.random()
      const ride: Ride = r < 0.62 ? 'Car' : r < 0.85 ? 'Truck' : 'Bike'
      const speed =
        ride === 'Truck' ? 95 + this.random() * 25 : ride === 'Bike' ? 125 + this.random() * 30 : 105 + this.random() * 40
      if (this.obstacles.some((o) => o.y === laneY(lane) && Math.abs(o.x - x) < 260)) continue
      this.vehicles.push(this.make(ride, 'traffic', x, laneY(lane), speed))
    }
    this.player = this.make('Car', 'player', 80, laneY(2), 190)
    this.vehicles.push(this.player)
    this.known = this.player
  }
  random() {
    this.roll = (Math.imul(this.roll, 1664525) + 1013904223) >>> 0
    return this.roll / 4294967296
  }
  make(ride: Ride | 'Patrol', role: Role, x: number, y: number, v: number): Vehicle {
    const spec = ride === 'Patrol' ? { ...chase.chaser, hp: 1 } : rides[ride]
    return {
      id: this.next++,
      ride,
      role,
      x,
      y,
      v,
      vy: 0,
      w: spec.w,
      h: spec.h,
      hp: spec.hp,
      burst: 0,
      cool: 0,
      armed: 0,
      spent: 0,
      hit: 0,
      goal: y,
      cruise: v,
      passed: false,
      seen: 0,
      sx: x,
      sy: y,
      skill: 0,
    }
  }
  get chasers() {
    return this.vehicles.filter((v) => v.role === 'chaser')
  }
  emit(cue: Cue, at: { x: number; y: number }, text?: string, points?: number, from?: { x: number; y: number }) {
    this.events.push({ cue, x: at.x, y: at.y, text, points, from: from && { x: from.x, y: from.y } })
  }
  award(at: { x: number; y: number }, text: string, points: number, cue: Cue) {
    this.score += points
    this.emit(cue, at, text, points)
  }
  // Can any patrol or the drone see this vehicle right now?
  watched(v: Vehicle) {
    if (inCover(v)) return false
    if (this.drone && Math.hypot(this.drone.x - v.x, this.drone.y - v.y) < chase.drone.radius) return true
    return this.chasers.some((c) => Math.abs(c.x - v.x) < chase.sight && Math.abs(c.y - v.y) < 220)
  }
  get status(): Status {
    const hunting = this.chasers.filter((c) => c.target)
    if (hunting.some((c) => c.target === this.player)) return this.watched(this.player) ? 'seen' : 'hunted'
    return hunting.length ? 'ghost' : 'clear'
  }
  get targets() {
    const p = this.player,
      down = p.role === 'wreck'
    const reach = down ? chase.rescueReach : chase.reach
    return this.vehicles
      .filter((v) => {
        const dx = v.x - p.x
        return (
          v !== p &&
          (v.role === 'traffic' || v.role === 'empty') &&
          v.spent <= 0 &&
          dx >= -chase.behind - (down ? 40 : 0) &&
          dx <= reach &&
          Math.abs(v.y - p.y) <= chase.lateral + (down ? 40 : 0)
        )
      })
      .sort((a, b) => rank(a) - rank(b))
    function rank(v: Vehicle) {
      return Math.hypot(v.x - p.x, (v.y - p.y) * 1.4) + (v.x < p.x ? 160 : 0)
    }
  }
  get target() {
    const list = this.targets
    return this.selected && list.includes(this.selected) ? this.selected : list[0]
  }
  cycle() {
    const list = this.targets,
      t = this.target
    if (t && list.length > 1) this.selected = list[(list.indexOf(t) + 1) % list.length]
  }
  // Patrols that can see the signal pin it to its current vehicle.
  reveal() {
    const p = this.player
    if (!this.watched(p)) return
    if (this.known !== p) {
      this.stats.spotted++
      this.emit('spotted', p, 'SPOTTED')
    }
    this.known = p
    for (const c of this.chasers) {
      c.target = p
      c.seen = this.time
    }
  }
  use() {
    const p = this.player
    if (this.phase !== 'play' || p.role !== 'player' || p.cool > 0 || p.ride === 'Patrol') return
    const r = rides[p.ride]
    p.burst = r.duration
    p.cool = r.cool
    this.emit('boost', p)
    this.reveal()
  }
  hop(v = this.target) {
    if (!v || this.phase !== 'play' || !this.targets.includes(v)) return
    const old = this.player
    const down = old.role === 'wreck'
    if (this.hopCool > 0 && !down) return
    const seen = this.watched(old) || this.watched(v)
    if (!down) {
      old.role = 'empty'
      old.armed = old.burst > 0 ? chase.armed : 0
      old.goal = old.y
      old.spent = chase.reuse
    }
    v.role = 'player'
    v.v = Math.max(v.v, down ? 0 : old.v * 0.9, rides[v.ride as Ride].cruise * 0.8)
    v.burst = 0
    v.cool = 0
    this.player = v
    this.downed = 0
    this.crash = ''
    this.hopCool = chase.hopCool
    this.selected = undefined
    this.stats.hops++
    this.emit('hop', v, undefined, undefined, old)
    const fooled = this.chasers.filter((c) => c.target === old)
    if (seen) {
      if (this.known !== v && this.known !== old) this.stats.spotted++
      this.known = v
      for (const c of fooled) c.target = v
    } else if (fooled.length) {
      // Nobody saw the hop. The patrols keep chasing the empty vehicle.
      this.stats.ghosts++
      this.award(v, 'GHOSTED', chase.points.ghost, 'ghost')
    }
  }
  tick(input: Input = this.input) {
    if (this.phase !== 'play') return
    this.time += dt
    this.hopCool = Math.max(0, this.hopCool - dt)
    const p = this.player
    if (p.role === 'wreck') {
      this.downed = Math.max(0, this.downed - dt)
      if (!this.downed) {
        this.phase = 'caught'
        this.emit('caught', p, 'CAUGHT')
        return
      }
    }
    this.spawn()
    this.watch()
    for (const v of this.vehicles) {
      v.spent = Math.max(0, v.spent - dt)
      v.hit = Math.max(0, v.hit - dt)
      v.cool = Math.max(0, v.cool - dt)
      v.burst = Math.max(0, v.burst - dt)
      v.armed = Math.max(0, v.armed - dt)
      if (v.role !== 'chaser' && v.role !== 'player' && (v.x < p.x - 700 || v.x > p.x + 1000)) continue
      if (v.role === 'player') this.steer(v, clamp(input.steer, -1, 1), clamp(input.throttle, -1, 1))
      else if (v.role === 'chaser') this.pursue(v)
      else if (v.role === 'traffic') this.flow(v)
      else this.coast(v)
    }
    this.collide()
    this.vehicles = this.vehicles.filter(
      (v) => v === this.player || v.x > p.x - (v.role === 'chaser' ? chase.drop : 760),
    )
    if (this.selected && !this.targets.includes(this.selected)) this.selected = undefined
    const q = this.player
    if (q.role === 'player') {
      this.score += Math.max(0, q.x - this.frontier) * 0.5
      this.frontier = Math.max(this.frontier, q.x)
      if (q.x >= layout.exit) {
        this.phase = 'escape'
        const bonus = chase.points.escape + Math.max(0, Math.round((100 - this.time) * 40))
        this.award(q, 'ESCAPED', bonus, 'escape')
      }
    }
  }
  // Patrol cars arrive from behind, up to the count for this stretch.
  private spawn() {
    const p = this.player
    const wave = [...chase.waves].reverse().find((w) => p.x >= w.from)!
    if (this.time < this.spawnAt || this.chasers.length >= wave.count) return
    this.spawnAt = this.time + chase.spawnEvery
    const lanes = [0, 1, 2, 3].filter(
      (l) => !this.vehicles.some((v) => Math.abs(v.y - laneY(l)) < 14 && Math.abs(v.x - (p.x - chase.spawn)) < 50),
    )
    if (!lanes.length) return
    const lane = lanes[Math.floor(this.random() * lanes.length)]
    const c = this.make('Patrol', 'chaser', p.x - chase.spawn, laneY(lane), chase.chaser.top * 0.92)
    c.target = this.known
    c.seen = this.time
    c.skill = 0.7 + this.random() * 0.28
    this.vehicles.push(c)
    this.emit('siren', c)
  }
  // Patrols track what they can see. The drone's light identifies the signal.
  private watch() {
    const p = this.player
    for (const c of this.chasers) {
      const t = c.target
      if (!t) {
        if (this.known && !inCover(this.known) && Math.abs(this.known.x - c.x) < chase.sight) {
          c.target = this.known
          c.seen = this.time
        } else if (
          p.role === 'player' &&
          p.v > chase.speeding &&
          !inCover(p) &&
          Math.abs(p.x - c.x) < chase.sight
        ) {
          // Nothing on this road drives that fast except the signal.
          this.known = p
          this.stats.spotted++
          this.emit('spotted', p, 'SPEEDING')
          for (const o of this.chasers) {
            o.target = p
            o.seen = this.time
          }
        }
        continue
      }
      const visible = !inCover(t) && Math.abs(t.x - c.x) < chase.sight
      if (visible) {
        c.seen = this.time
        c.sx = t.x
        c.sy = t.y
      } else if (this.time - c.seen > chase.lose) c.target = undefined
    }
    if (this.known && !this.chasers.some((c) => c.target === this.known) && this.chasers.length) {
      if (this.known === p) this.emit('lost', p, 'THEY LOST YOU')
      this.known = undefined
    }
    if (!this.drone && p.x >= chase.drone.from) this.drone = { x: p.x - 160, y: laneY(1), on: 0 }
    const d = this.drone
    if (!d) return
    // The drone follows the vehicle it believes is the signal, or sweeps the road ahead.
    const goal = this.known ?? {
      x: p.x + 60 + Math.sin(this.time * 0.9) * 120,
      y: (road.highway[0] + road.highway[1]) / 2 + Math.sin(this.time * 1.7) * 70,
    }
    const dx = goal.x - d.x,
      dy = goal.y - d.y,
      far = Math.hypot(dx, dy)
    const step = Math.min(far, (chase.drone.speed + (dx > 0 ? Math.max(0, p.v - 150) * 0.6 : 0)) * dt)
    if (far > 0) {
      d.x += (dx / far) * step
      d.y += (dy / far) * step
    }
    if (p.role === 'player' && !inCover(p) && Math.hypot(d.x - p.x, d.y - p.y) < chase.drone.radius) {
      d.on += dt
      if (d.on >= chase.drone.identify && this.known !== p) {
        this.known = p
        this.stats.spotted++
        this.emit('spotted', p, 'SCANNED')
        for (const c of this.chasers) {
          c.target = p
          c.seen = this.time
        }
      }
    } else d.on = Math.max(0, d.on - dt)
  }
  // Shared driving: approach a speed and a lateral velocity, then stay on the road.
  private drive(v: Vehicle, speed: number, accel: number, lateral: number, brake = 340) {
    v.v += clamp(speed - v.v, -brake * dt, accel * dt)
    v.vy += (lateral - v.vy) * Math.min(1, 12 * dt)
    v.x += v.v * dt
    v.y += v.vy * dt
    this.keep(v)
  }
  private steer(v: Vehicle, steer: number, throttle: number) {
    const r = rides[v.ride as Ride]
    let speed = throttle >= 0 ? r.cruise + throttle * (r.top - r.cruise) : r.cruise * (1 + throttle * 0.5)
    let accel = r.accel
    if (v.burst > 0) {
      speed = r.burst
      accel *= 2.5
    }
    this.drive(v, speed, accel, steer * r.steer * clamp(v.v / 120, 0.35, 1))
  }
  // Keep a vehicle inside the band it is in. Scraping a wall costs speed.
  private keep(v: Vehicle) {
    const list = bands(v.x)
    const band =
      list.find(([a, b]) => v.y >= a - 3 && v.y <= b + 3) ??
      list.reduce((a, b) => (Math.abs(v.y - (a[0] + a[1]) / 2) < Math.abs(v.y - (b[0] + b[1]) / 2) ? a : b))
    const lo = band[0] + v.h / 2,
      hi = band[1] - v.h / 2
    if (v.y < lo || v.y > hi) {
      if (Math.abs(v.vy) > 40) v.v *= 0.97
      v.y = clamp(v.y, lo, hi)
      v.vy = 0
    }
  }
  // Lanes a vehicle could move to: the band it is in, one lane either way.
  private lanes(v: Vehicle) {
    const list = v.y < road.verge[0] ? road.sideLanes : [0, 1, 2, 3].map(laneY)
    return list.filter((y) => Math.abs(y - v.goal) > 4 && Math.abs(y - v.goal) < road.lane + 4)
  }
  private clear(v: Vehicle, y: number, back: number, ahead: number) {
    return (
      !this.vehicles.some(
        (o) => o !== v && Math.abs(o.y - y) < (o.h + v.h) / 2 + 3 && o.x - v.x > -back && o.x - v.x < ahead,
      ) &&
      !this.obstacles.some(
        (o) => !o.broken && Math.abs(o.y - y) < (o.h + v.h) / 2 && o.x - v.x > -back && o.x - v.x < ahead,
      ) &&
      bands(v.x + ahead).some(([a, b]) => y > a && y < b)
    )
  }
  // What is ahead in a vehicle's lane, and how far.
  private ahead(v: Vehicle, y = v.y, range = 90) {
    let best: { gap: number; v: number } | undefined
    for (const o of this.vehicles) {
      if (o === v || Math.abs(o.y - y) > (o.h + v.h) / 2 + 2) continue
      const gap = o.x - v.x - (o.w + v.w) / 2
      if (gap > -4 && gap < range && (!best || gap < best.gap)) best = { gap, v: o.v }
    }
    for (const o of this.obstacles) {
      if (o.broken || o.kind === 'cones' || Math.abs(o.y - y) > (o.h + v.h) / 2) continue
      const gap = o.x - v.x - (o.w + v.w) / 2
      if (gap > -4 && gap < range && (!best || gap < best.gap)) best = { gap, v: 0 }
    }
    return best
  }
  // Traffic keeps its lane, changes lane around trouble and queues when stuck.
  private flow(v: Vehicle) {
    const own = this.ahead(v)
    let speed = v.cruise
    if (own && own.gap < 70 && Math.abs(v.y - v.goal) < 2) {
      const free = this.lanes(v).filter((y) => this.clear(v, y, 30, 90))
      if (free.length) v.goal = free[0]
    }
    if (own && own.gap < 46) speed = Math.min(speed, own.v + (own.gap - 18) * 2)
    v.v += clamp(Math.max(0, speed) - v.v, -260 * dt, 120 * dt)
    v.x += v.v * dt
    v.y += clamp(v.goal - v.y, -42 * dt, 42 * dt)
  }
  // An empty vehicle rolls to a stop. One left mid-ability keeps its speed first.
  private coast(v: Vehicle) {
    if (v.role === 'wreck') v.v *= 0.9
    else if (v.armed <= 0) v.v = Math.max(0, v.v - 60 * dt)
    v.x += v.v * dt
    v.y += clamp(v.goal - v.y, -30 * dt, 30 * dt)
    if (v.role === 'empty' && v.v > 0) this.keep(v)
  }
  private pursue(c: Vehicle) {
    const t = c.target,
      { top, accel, steer, search } = chase.chaser
    let goalY = c.y,
      speed = search
    if (t) {
      const seen = this.time - c.seen < 0.05
      const tx = seen ? t.x : c.sx + (this.time - c.seen) * 190,
        ty = seen ? t.y : c.sy
      goalY = ty
      const dx = tx - c.x
      speed = c.hit > 0.6 ? Math.min(top, t.v - 40) : dx > 18 ? top : Math.max(60, t.v - (dx < -24 ? 50 : 0))
      // An empty car they have caught up with gives the game away.
      if (t.role === 'empty' && overlap(c, t) && t.v < 40) {
        c.target = undefined
        this.emit('empty', t, 'EMPTY')
      }
    } else {
      // Searching: hurry back up to the traffic around the signal, then cruise and look.
      const lanes = [0, 1, 2, 3].map(laneY)
      goalY = lanes.reduce((a, b) => (Math.abs(b - c.y) < Math.abs(a - c.y) ? b : a))
      if (this.player.x - c.x > 160) speed = top
    }
    // Patrols always swerve around barricades, and only sometimes around traffic.
    const block = this.ahead(c, c.y, 150)
    if (block && block.v < c.v - 30) {
      const fixed = block.v === 0
      if (fixed || this.random() < c.skill) {
        const up = this.clear(c, c.y - road.lane, 20, 70),
          down = this.clear(c, c.y + road.lane, 20, 70)
        if (up || down) goalY = c.y + (up && (!down || goalY < c.y) ? -road.lane : road.lane)
        else speed = Math.min(speed, block.v)
      }
    }
    this.drive(c, speed, accel, clamp((goalY - c.y) / 10, -1, 1) * steer, chase.chaser.brake)
  }
  private damage(v: Vehicle, amount: number, reason: string) {
    if (v !== this.player || v.role !== 'player') return
    v.hp -= amount
    if (v.hp > 0) return
    v.role = 'wreck'
    v.burst = 0
    this.downed = chase.rescue
    this.crash = reason
    this.emit('wreck', v, 'WRECKED')
  }
  private takedown(c: Vehicle, by: Vehicle) {
    if (c.role !== 'chaser') return
    c.role = 'wreck'
    c.target = undefined
    this.stats.takedowns++
    const payback = by.role === 'empty'
    if (Math.abs(c.x - this.player.x) < 520)
      this.award(c, payback ? 'PAYBACK' : 'TAKEDOWN', chase.points.takedown * (payback ? 1.5 : 1), payback ? 'payback' : 'takedown')
  }
  private collide() {
    const p = this.player
    const movers = this.vehicles.filter((v) => v.role === 'player' || v.role === 'chaser' || v.armed > 0)
    for (const a of movers) {
      for (const o of this.obstacles) {
        if (o.broken || !overlap(a, o)) continue
        const ram = (a.ride === 'Truck' && a.burst > 0) || (a.armed > 0 && a.ride === 'Truck')
        if (o.kind === 'cones') {
          o.broken = true
          a.v *= 0.85
          this.emit('cones', o)
        } else if (ram && o.kind !== 'wall') {
          o.broken = true
          this.stats.smashes++
          if (a === p) this.award(o, 'SMASH', chase.points.smash, 'smash')
          else this.emit('smash', o)
        } else if (a.role === 'chaser') this.takedown(a, a)
        else {
          a.x = o.x - (o.w + a.w) / 2 - 0.5
          const hard = a.v
          a.v = 0
          if (a === p && a.hit <= 0) {
            // One impact per crash, however long the vehicle stays pressed against it.
            a.hit = 0.6
            this.emit('crash', a)
            this.damage(a, 1 + hard / 150, 'Hit a ' + o.kind + '. Change lane early or take the service road.')
            this.reveal()
          } else if (a.role === 'empty') a.armed = 0
        }
      }
    }
    for (let i = 0; i < movers.length; i++) {
      const a = movers[i]
      for (const b of this.vehicles) {
        if (a === b || !overlap(a, b) || (movers.indexOf(b) >= 0 && movers.indexOf(b) < i)) continue
        this.contact(a, b)
      }
    }
    // Close passes at speed pay out.
    if (p.role === 'player') {
      for (const v of this.vehicles) {
        if (v === p || v.passed || (v.role !== 'traffic' && v.role !== 'empty')) continue
        if (p.x - v.x <= (p.w + v.w) / 2) continue
        v.passed = true
        const gap = Math.abs(p.y - v.y) - (p.h + v.h) / 2
        if (gap >= 0 && gap < chase.near && p.v > chase.nearSpeed) {
          this.stats.near++
          this.award(v, 'CLOSE', chase.points.near, 'near')
        }
      }
    }
  }
  private contact(a: Vehicle, b: Vehicle) {
    const p = this.player
    const px = (a.w + b.w) / 2 - Math.abs(a.x - b.x),
      py = (a.h + b.h) / 2 - Math.abs(a.y - b.y)
    const chaserA = a.role === 'chaser',
      chaserB = b.role === 'chaser'
    const ram = (v: Vehicle) => (v.ride === 'Truck' && v.burst > 0) || v.armed > 0
    if (chaserA !== chaserB) {
      const c = chaserA ? a : b,
        o = chaserA ? b : a
      if (o === p && p.role === 'player') {
        if (ram(p) || (p.x < c.x && p.v - c.v > 80)) {
          this.takedown(c, p)
          if (!ram(p)) this.damage(p, 0.5, 'Rear-ended a patrol car.')
        } else {
          if (c.hit <= 0) {
            // A ram is one hit, then the patrol drops back to line up the next.
            c.hit = chase.chaser.hitCool
            this.damage(p, chase.chaser.damage, 'Rammed by a patrol. Shake them in cover or hop when nobody sees.')
            p.vy += Math.sign(p.y - c.y || 1) * 90
            c.v *= 0.6
            this.emit('crash', p)
          }
          this.separate(c, p, px, py)
        }
      } else if (o.armed > 0 || (o.role !== 'wreck' && py > px && Math.abs(c.v - o.v) > 95)) {
        this.takedown(c, o)
        if (o.role === 'traffic') o.v *= 0.6
      } else if (o.role === 'wreck' && py > px) this.takedown(c, c)
      else this.separate(c, o, px, py)
      return
    }
    if (chaserA && chaserB) {
      this.separate(a, b, px, py)
      return
    }
    const me = a === p ? a : b === p ? b : undefined
    if (me && me.role === 'player') {
      const o = me === a ? b : a
      if (ram(me) && o.role !== 'wreck') {
        o.y += Math.sign(o.y - me.y || 1) * py
        o.goal = o.y
        o.v = Math.max(o.v, me.v * 0.8)
        this.emit('crash', o)
        return
      }
      if (py < px) {
        me.y += Math.sign(me.y - o.y || 1) * py
        if (Math.abs(me.vy) > 50 && me.hit <= 0) {
          me.hit = 0.4
          this.damage(me, 0.25, 'Side-swiped traffic.')
          this.emit('crash', me)
          this.reveal()
        }
        me.vy = 0
      } else if (me.x < o.x) {
        me.x -= px
        const rel = me.v - o.v
        if (rel > 70 && me.hit <= 0) {
          me.hit = 0.6
          this.damage(me, rel / 300, 'Rear-ended traffic. Thread the gaps or hop over the jam.')
          this.emit('crash', me)
          this.reveal()
        }
        o.v += Math.max(0, rel) * 0.3
        me.v = Math.min(me.v, o.v * 0.95)
      }
      return
    }
    this.separate(a, b, px, py)
  }
  private separate(a: Vehicle, b: Vehicle, px: number, py: number) {
    if (py < px) {
      const s = Math.sign(a.y - b.y || 1) * (py / 2)
      a.y += s
      b.y -= s
      a.vy = b.vy = 0
    } else {
      const back = a.x < b.x ? a : b,
        front = back === a ? b : a
      back.x -= px
      back.v = Math.min(back.v, front.v)
    }
  }
}
