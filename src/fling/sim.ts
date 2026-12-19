import { dt, fling, lane, laneX, length, machines, points, threat, width, zoneAt, zones, type Kind } from './content'

// A deterministic 60 Hz escape. The signal rides one machine at a time and
// never steers it: it flings to another, or fires the machine's action.
export type Role = 'traffic' | 'ridden' | 'loose' | 'wreck' | 'patrol'
export type Mover = {
  id: number
  kind: Kind | 'Patrol'
  role: Role
  x: number
  y: number
  vx: number
  vy: number
  // Cruise speed along its heading. Cross traffic heads left (-1) or right (1).
  speed: number
  dir: -1 | 0 | 1
  w: number
  h: number
  hp: number
  cool: number
  burst: number
  armed: number
  // Bike wheelie time left, truck jackknife time left.
  air: number
  jack: number
  hit: number
  // Lane centre the vehicle is moving toward.
  lx: number
  // Train it belongs to, and whether it is the locomotive.
  train: number
  front: boolean
  // When the signal last left it.
  left: number
  burnt: boolean
}
export type Block = { x: number; y: number; w: number; h: number; kind: 'barricade' | 'wall' | 'bumper'; broken: boolean }
export type Cross = { y: number; next: [number, number] }
export type Heli = { x: number; y: number; state: 'hover' | 'lock' | 'fire'; t: number; lock?: Mover }
export type Cue =
  | 'fling'
  | 'land'
  | 'smash'
  | 'takedown'
  | 'wreck'
  | 'blast'
  | 'miss'
  | 'splash'
  | 'boost'
  | 'jack'
  | 'wheelie'
  | 'horn'
  | 'dive'
  | 'lock'
  | 'clutch'
  | 'escape'
  | 'caught'
  | 'zone'
  | 'siren'
export type Effect = { cue: Cue; x: number; y: number; text?: string; points?: number; hot?: boolean }
type Target = Mover | Block | Heli
export type Player = {
  mode: 'ride' | 'air' | 'ground'
  ride?: Mover
  x: number
  y: number
  from: { x: number; y: number }
  to: { x: number; y: number }
  t: number
  T: number
  target?: Target
  // Seconds left on the ground before the signal is caught.
  ground: number
}
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }, pad = 0) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 + pad && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + pad
const isMover = (t: Target): t is Mover => 'role' in t
const isBlock = (t: Target): t is Block => 'broken' in t
export class Signal {
  phase: 'play' | 'escape' | 'caught' = 'play'
  time = 0
  score = 0
  best = 0
  movers: Mover[] = []
  blocks: Block[] = []
  cross: Cross[] = []
  heli?: Heli
  player: Player
  events: Effect[] = []
  combo = 0
  crash = ''
  stats = { flings: 0, lands: 0, smashes: 0, takedowns: 0, misses: 0, clutch: 0, bestCombo: 0 }
  private lastLand = -9
  private next = 0
  private roll: number
  private spawnAt = 2.2
  private heliAt = 0
  private trafficAt = 0
  private droneAt = 0
  private trainAt = 0
  private zone = 0
  constructor(public seed: number) {
    this.roll = seed >>> 0 || 1
    this.build()
    for (let y = 40; y < 520; y += 36) this.traffic(y)
    const start = this.make('Car', 'ridden', laneX(zones[0].roads[1], 1), 30, 0)
    start.vy = start.speed = machines.Car.ride
    this.movers = this.movers.filter((m) => !overlap(m, start, 20))
    this.movers.push(start)
    this.player = { mode: 'ride', ride: start, x: start.x, y: start.y, from: start, to: start, t: 0, T: 0, ground: 0 }
  }
  random() {
    this.roll = (Math.imul(this.roll, 1664525) + 1013904223) >>> 0
    return this.roll / 4294967296
  }
  emit(cue: Cue, at: { x: number; y: number }, text?: string, pts?: number, hot = false) {
    this.events.push({ cue, x: at.x, y: at.y, text, points: pts, hot })
  }
  award(at: { x: number; y: number }, text: string, pts: number, cue: Cue, hot = false) {
    this.score += pts
    this.emit(cue, at, text, pts, hot)
  }
  // Fixed parts of the route: cross streets, roadblocks, dead ends and buffers.
  private build() {
    for (const z of zones) {
      if (z.cross) for (let y = z.from + 320; y < z.to - 200; y += z.cross + Math.floor(this.random() * 90)) this.cross.push({ y, next: [0, 0] })
      for (let i = 0; i < z.blocks; i++) {
        let y = z.from + 520 + ((z.to - z.from - 820) * (i + this.random() * 0.6)) / z.blocks
        if (this.cross.some((c) => Math.abs(c.y - y) < 90)) y += 140
        const road = z.roads[Math.floor(this.random() * z.roads.length)]
        const open = Math.floor(this.random() * road.lanes)
        for (let l = 0; l < road.lanes; l++)
          if (l !== open) this.blocks.push({ x: laneX(road, l), y, w: lane - 3, h: 8, kind: 'barricade', broken: false })
      }
      const next = zones[zones.indexOf(z) + 1]
      if (!next) continue
      const ahead = next.roads.flatMap((r) => Array.from({ length: r.lanes }, (_, i) => laneX(r, i)))
      for (const r of z.roads)
        for (let l = 0; l < r.lanes; l++) {
          const x = laneX(r, l)
          if (!ahead.some((a) => Math.abs(a - x) < 2)) this.blocks.push({ x, y: z.to, w: lane, h: 10, kind: 'wall', broken: false })
        }
      for (const x of z.tracks) this.blocks.push({ x, y: z.to - 20, w: 18, h: 10, kind: 'bumper', broken: false })
    }
  }
  make(kind: Kind | 'Patrol', role: Role, x: number, y: number, dir: -1 | 0 | 1): Mover {
    const spec = kind === 'Patrol' ? { ...threat.patrol, hp: 1, traffic: [threat.patrol.speed, threat.patrol.speed] } : machines[kind]
    const [lo, hi] = spec.traffic
    const across = dir !== 0
    return {
      id: this.next++,
      kind,
      role,
      x,
      y,
      vx: 0,
      vy: 0,
      speed: lo + this.random() * (hi - lo),
      dir,
      w: across ? spec.h : spec.w,
      h: across ? spec.w : spec.h,
      hp: spec.hp,
      cool: 0,
      burst: 0,
      armed: 0,
      air: 0,
      jack: 0,
      hit: 0,
      lx: x,
      train: -1,
      front: false,
      left: -9,
      burnt: false,
    }
  }
  // Ground under a point: for landings and drawing.
  surface(x: number, y: number): 'road' | 'track' | 'cross' | 'water' | 'land' {
    const z = zoneAt(y)
    if (z.roads.some((r) => x >= r.x && x <= r.x + r.lanes * lane)) return 'road'
    if (z.tracks.some((t) => Math.abs(t - x) < 11) && y < z.to) return 'track'
    if (this.cross.some((c) => y >= c.y && y <= c.y + lane * 2)) return 'cross'
    return z.water ? 'water' : 'land'
  }
  private clearAt(x: number, y: number, h: number) {
    return !this.movers.some((m) => Math.abs(m.x - x) < (m.w + 12) / 2 && Math.abs(m.y - y) < (m.h + h) / 2 + 24)
  }
  private traffic(y: number) {
    const z = zoneAt(y)
    const road = z.roads[Math.floor(this.random() * z.roads.length)]
    const l = Math.floor(this.random() * road.lanes)
    const r = this.random()
    const kind: Kind = z.water ? (r < 0.6 ? 'Truck' : 'Car') : r < 0.62 ? 'Car' : r < 0.84 ? 'Truck' : 'Bike'
    const x = laneX(road, l)
    if (!this.clearAt(x, y, machines[kind].h) || this.blocks.some((b) => !b.broken && Math.abs(b.x - x) < 9 && Math.abs(b.y - y) < 90)) return
    const m = this.make(kind, 'traffic', x, y, 0)
    m.vy = m.speed
    this.movers.push(m)
  }
  private spawn() {
    const p = this.player,
      z = zoneAt(p.y)
    // Traffic ahead of the view, cross traffic on nearby cross streets.
    if (this.time >= this.trafficAt) {
      this.trafficAt = this.time + 1 / (2.4 * z.traffic)
      this.traffic(p.y + 300 + this.random() * 120)
    }
    for (const c of this.cross) {
      if (c.y < p.y - 160 || c.y > p.y + 360) continue
      for (const side of [0, 1] as const) {
        if (this.time < c.next[side]) continue
        c.next[side] = this.time + 1.3 + this.random() * 1.6
        const dir = side ? -1 : 1
        const y = c.y + lane / 2 + side * lane
        const m = this.make(this.random() < 0.8 ? 'Car' : 'Truck', 'traffic', dir > 0 ? -30 : width + 30, y, dir)
        m.speed = 110 + this.random() * 50
        m.vx = dir * m.speed
        this.movers.push(m)
      }
    }
    // Trains come up from behind and pass, so the signal can catch them.
    if (z.tracks.length && this.time >= this.trainAt && p.y > z.from - 100) {
      this.trainAt = this.time + 5 + this.random() * 3
      const x = z.tracks[Math.floor(this.random() * z.tracks.length)]
      const y0 = Math.max(z.from + 30, p.y - 280)
      if (y0 < z.to - 400) {
        const id = this.next
        for (let i = 0; i < 4; i++) {
          const car = this.make('Train', 'traffic', x, y0 - i * 42, 0)
          car.train = id
          car.front = i === 0
          car.vy = car.speed
          this.movers.push(car)
        }
      }
    }
    if (this.time >= this.droneAt) {
      this.droneAt = this.time + 1 / Math.max(0.05, 1.1 * z.drones)
      const m = this.make('Drone', 'traffic', 30 + this.random() * (width - 60), p.y + 280 + this.random() * 140, 0)
      m.vy = m.speed
      this.movers.push(m)
    }
    // Patrols arrive from below on the road nearest the signal.
    const patrols = this.movers.filter((m) => m.role === 'patrol').length
    if (this.time >= this.spawnAt && patrols < z.patrols) {
      this.spawnAt = this.time + threat.spawnEvery
      const y = p.y - 250
      const roads = zoneAt(y).roads
      const road = roads.reduce((a, b) => (Math.abs(b.x + b.lanes * 9 - p.x) < Math.abs(a.x + a.lanes * 9 - p.x) ? b : a))
      const x = laneX(road, Math.floor(this.random() * road.lanes))
      if (this.clearAt(x, y, 22)) {
        const c = this.make('Patrol', 'patrol', x, y, 0)
        c.vy = c.speed
        this.movers.push(c)
        this.emit('siren', c)
      }
    }
    if (z.heli && !this.heli && this.time >= this.heliAt)
      this.heli = { x: p.x, y: p.y + 300, state: 'hover', t: 0 }
  }
  // Every machine the signal could land in, and every enemy it could smash.
  /**
   * Which map edge the ridden cross-traffic machine will reach within `seconds`: -1 left, 1 right,
   * 0 for none. Riding past the edge wrecks the machine, so the renderer warns about it.
   */
  edgeAhead(seconds = fling.edgeWarning): -1 | 0 | 1 {
    const m = this.player.ride
    if (!m || m.dir === 0 || !m.vx || this.phase !== 'play') return 0
    const edge = m.vx < 0 ? 8 : width - 8
    const time = (edge - m.x) / m.vx
    return time >= 0 && time <= seconds ? (m.vx < 0 ? -1 : 1) : 0
  }
  get catchable(): Mover[] {
    return this.movers.filter((m) => m !== this.player.ride && m.role !== 'patrol' && m.role !== 'wreck')
  }
  // Where a fling aimed at a point would land and what it would hit.
  aim(tx: number, ty: number) {
    const p = this.player
    const range = p.mode === 'ground' ? fling.groundRange : fling.range
    let dx = tx - p.x,
      dy = ty - p.y
    const d = Math.hypot(dx, dy)
    if (d > range) {
      dx *= range / d
      dy *= range / d
    }
    let to = { x: Math.max(4, Math.min(width - 4, p.x + dx)), y: p.y + dy }
    const T = fling.airtime + Math.hypot(to.x - p.x, to.y - p.y) * fling.perPixel
    let target: Target | undefined,
      best = Infinity
    // Aiming at where a machine is now or where it will be both count, so
    // nobody has to lead a target by hand.
    const consider = (t: Target, x: number, y: number, size: number, nx = x, ny = y) => {
      const d = Math.min(Math.hypot(x - to.x, y - to.y), Math.hypot(nx - to.x, ny - to.y))
      if (d < fling.magnet + size && d < best && Math.hypot(x - p.x, y - p.y) <= range + 12) {
        best = d
        target = t
      }
    }
    for (const m of this.catchable) consider(m, m.x + m.vx * T, m.y + m.vy * T, Math.min(m.w, m.h) * 0.4, m.x, m.y)
    for (const m of this.movers) if (m.role === 'patrol') consider(m, m.x + m.vx * T, m.y + m.vy * T, 4, m.x, m.y)
    for (const b of this.blocks) if (!b.broken && b.kind === 'barricade') consider(b, b.x, b.y, 2)
    const h = this.heli
    if (h) consider(h, h.x, h.y, 8)
    if (target) {
      const t = target
      // Lead the target by the airtime to where it will be, refined once.
      let lead = fling.airtime + Math.hypot(t.x - p.x, t.y - p.y) * fling.perPixel
      if (isMover(t)) {
        lead = fling.airtime + Math.hypot(t.x + t.vx * lead - p.x, t.y + t.vy * lead - p.y) * fling.perPixel
        to = { x: t.x + t.vx * lead, y: t.y + t.vy * lead }
      } else to = { x: t.x, y: t.y }
    }
    return { to, T: fling.airtime + Math.hypot(to.x - p.x, to.y - p.y) * fling.perPixel, target }
  }
  fling(tx: number, ty: number) {
    const p = this.player
    if (this.phase !== 'play' || p.mode === 'air' || !Number.isFinite(tx) || !Number.isFinite(ty)) return
    const shot = this.aim(tx, ty)
    if (Math.hypot(shot.to.x - p.x, shot.to.y - p.y) < 8) return
    const old = p.ride
    if (old) this.leave(old)
    p.mode = 'air'
    p.ride = undefined
    p.from = { x: p.x, y: p.y }
    p.to = shot.to
    p.T = shot.T
    p.t = 0
    p.target = shot.target
    // A new attempt: if it fails, the results should name this failure, not an earlier wreck.
    this.crash = ''
    this.stats.flings++
    this.emit('fling', p)
  }
  private leave(m: Mover) {
    m.left = this.time
    if (m.kind === 'Train' || m.kind === 'Drone') m.role = 'traffic'
    else if (m.jack > 0) m.role = 'wreck'
    else {
      m.role = 'loose'
      m.armed = m.burst > 0 ? 1.6 : 0.6
    }
  }
  action() {
    const p = this.player,
      m = p.ride
    if (this.phase !== 'play' || p.mode !== 'ride' || !m || m.kind === 'Patrol' || m.cool > 0) return
    const spec = machines[m.kind]
    m.cool = spec.cool
    switch (m.kind) {
      case 'Car':
        m.burst = spec.duration
        this.emit('boost', m)
        break
      case 'Bike':
        m.air = spec.duration
        this.emit('wheelie', m)
        break
      case 'Truck':
        m.jack = spec.duration
        ;[m.w, m.h] = [38, 14]
        this.emit('jack', m, 'JACKKNIFE')
        break
      case 'Train': {
        const head = this.movers.find((o) => o.train === m.train && o.front) ?? m
        this.emit('horn', head, 'HORN')
        for (const o of this.movers)
          if (o.train !== m.train && Math.abs(o.x - head.x) < 14 && o.y > head.y && o.y - head.y < 260) this.destroy(o, head, 'CLEARED')
        for (const b of this.blocks)
          if (!b.broken && b.kind !== 'bumper' && Math.abs(b.x - head.x) < 14 && b.y > head.y && b.y - head.y < 260) {
            b.broken = true
            this.award(b, 'CLEARED', points.smash, 'smash')
          }
        break
      }
      case 'Drone': {
        const at = { x: m.x, y: m.y + 40 }
        this.blast(at, 54, m)
        this.movers = this.movers.filter((o) => o !== m)
        p.ride = undefined
        this.down(at, 'dive')
        break
      }
    }
  }
  // An explosion destroys patrols, barricades, the helicopter and loose traffic around it.
  private blast(at: { x: number; y: number }, radius: number, source: Mover) {
    this.emit('blast', at)
    for (const o of this.movers)
      if (o !== source && o !== this.player.ride && o.kind !== 'Train' && o.role !== 'wreck' && Math.hypot(o.x - at.x, o.y - at.y) < radius)
        this.destroy(o, source, 'BLAST')
    for (const b of this.blocks)
      if (!b.broken && b.kind === 'barricade' && Math.hypot(b.x - at.x, b.y - at.y) < radius) {
        b.broken = true
        this.award(b, 'SMASH', points.smash, 'smash')
      }
    const h = this.heli
    if (h && Math.hypot(h.x - at.x, h.y - at.y) < radius + 16) this.downHeli()
  }
  private destroy(m: Mover, by: Mover | undefined, text: string) {
    if (m.role === 'wreck' && m.burnt) return
    const patrol = m.role === 'patrol'
    if (m === this.player.ride) {
      this.wreck(
        m,
        text === 'TRAIN'
          ? 'Hit by a train. Clear the tracks or ride the train instead.'
          : text === 'BLAST'
            ? 'Missile strike. Fling off when the red lock closes.'
            : 'Your machine was destroyed. Fling before it goes.',
      )
      return
    }
    m.role = 'wreck'
    m.burnt = true
    m.speed = 0
    if (patrol) {
      this.stats.takedowns++
      const near = Math.abs(m.y - this.player.y) < 420
      const payback = by && by.role === 'loose'
      if (near) this.award(m, payback ? 'PAYBACK' : text, points.takedown * (payback ? 1.5 : 1), 'takedown', true)
    } else this.emit('wreck', m)
    if (m.left > 0 && this.time - m.left < 0.45 && this.player.ride !== m) {
      this.stats.clutch++
      this.award(this.player, 'CLUTCH', points.clutch, 'clutch', true)
    }
  }
  // The ridden machine is gone: the signal is thrown onto the ground.
  private wreck(m: Mover, reason: string) {
    m.role = 'wreck'
    m.burnt = true
    m.speed = 0
    this.crash = reason
    this.emit('wreck', m, 'WRECKED')
    if (this.player.ride === m) {
      this.player.ride = undefined
      this.down(m, 'miss')
    }
  }
  private down(at: { x: number; y: number }, cue: Cue) {
    const p = this.player
    p.mode = 'ground'
    p.x = at.x
    p.y = at.y
    p.ground = fling.scramble
    this.combo = 0
    if (cue !== 'dive') this.stats.misses++
    this.emit(this.surface(at.x, at.y) === 'water' ? 'splash' : cue, at)
  }
  private downHeli() {
    const h = this.heli
    if (!h) return
    this.award(h, 'CHOPPER DOWN', points.heli, 'takedown', true)
    this.emit('blast', h)
    this.stats.takedowns++
    this.heli = undefined
    this.heliAt = this.time + threat.heli.respawn
  }
  private land() {
    const p = this.player
    p.x = p.to.x
    p.y = p.to.y
    const t = p.target
    // Smash an enemy and keep flying along the same line.
    const smashable = (x: Target) =>
      isBlock(x) ? !x.broken && overlap(x, { x: p.x, y: p.y, w: 2, h: 2 }, fling.pad + 4) : isMover(x) ? x.role === 'patrol' && overlap(x, { x: p.x, y: p.y, w: 2, h: 2 }, fling.pad + 4) : Math.hypot(x.x - p.x, x.y - p.y) < 22
    const enemy =
      (t && smashable(t) ? t : undefined) ??
      this.movers.find((m) => m.role === 'patrol' && smashable(m)) ??
      this.blocks.find((b) => b.kind === 'barricade' && smashable(b)) ??
      (this.heli && smashable(this.heli) ? this.heli : undefined)
    if (enemy) {
      if (isBlock(enemy)) {
        enemy.broken = true
        this.stats.smashes++
        this.award(enemy, 'SMASH', points.smash, 'smash')
      } else if (isMover(enemy)) this.destroy(enemy, undefined, 'TAKEDOWN')
      else this.downHeli()
      const dx = p.to.x - p.from.x,
        dy = p.to.y - p.from.y,
        d = Math.hypot(dx, dy) || 1
      p.from = { x: p.x, y: p.y }
      p.to = { x: Math.max(4, Math.min(width - 4, p.x + (dx / d) * fling.rebound)), y: p.y + (dy / d) * fling.rebound }
      p.t = 0
      p.T = 0.12
      p.target = this.catchable.find((m) => overlap(m, { x: p.to.x, y: p.to.y, w: 2, h: 2 }, fling.magnet / 2))
      return
    }
    const ride =
      (t && isMover(t) && t.role !== 'wreck' && t.role !== 'patrol' && overlap(t, { x: p.x, y: p.y, w: 2, h: 2 }, fling.magnet / 2) ? t : undefined) ??
      this.catchable.find((m) => overlap(m, { x: p.x, y: p.y, w: 2, h: 2 }, fling.pad))
    if (ride) {
      this.possess(ride)
      return
    }
    this.down(p, 'miss')
  }
  private possess(m: Mover) {
    const p = this.player
    this.crash = ''
    m.role = 'ridden'
    m.armed = 0
    m.hit = 0
    p.mode = 'ride'
    p.ride = m
    p.x = m.x
    p.y = m.y
    this.combo = this.time - this.lastLand < fling.combo ? this.combo + 1 : 1
    this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo)
    this.lastLand = this.time
    this.stats.lands++
    this.award(m, this.combo > 1 ? 'x' + this.combo : '', points.land * this.combo, 'land')
  }
  tick() {
    if (this.phase !== 'play') return
    this.time += dt
    const p = this.player
    this.spawn()
    for (const m of this.movers) this.move(m)
    this.collide()
    this.updateHeli()
    if (p.mode === 'ride' && p.ride) {
      p.x = p.ride.x
      p.y = p.ride.y
    } else if (p.mode === 'air') {
      p.t += dt
      const k = Math.min(1, p.t / p.T)
      p.x = p.from.x + (p.to.x - p.from.x) * k
      p.y = p.from.y + (p.to.y - p.from.y) * k
      if (p.t >= p.T) this.land()
    } else if (p.mode === 'ground') {
      p.ground = Math.max(0, p.ground - dt)
      const run = this.movers.find((m) => m.role === 'patrol' && overlap(m, { x: p.x, y: p.y, w: 4, h: 4 }))
      if (run || !p.ground) {
        this.crash ||= 'The signal faded on the ground. Fling to a machine before the ring closes.'
        if (run) this.crash = 'A patrol ran over the signal on the ground.'
        this.phase = 'caught'
        this.emit('caught', p, 'CAUGHT')
        return
      }
    }
    const z = zones.indexOf(zoneAt(p.y))
    if (z !== this.zone) {
      this.zone = z
      this.emit('zone', p, zones[z].name.toUpperCase())
    }
    if (p.y > this.best) {
      this.score += (p.y - this.best) * 0.5
      this.best = p.y
    }
    if (p.y >= length && p.mode !== 'ground') {
      this.phase = 'escape'
      this.award(p, 'ESCAPED', points.escape + Math.max(0, Math.round((150 - this.time) * 30)), 'escape', true)
      return
    }
    this.movers = this.movers.filter(
      (m) => m === p.ride || (m.y > p.y - 440 && m.y < p.y + 720 && m.x > -70 && m.x < width + 70),
    )
  }
  // What is directly ahead of a road vehicle in its lane, and how far.
  private ahead(m: Mover, range: number) {
    let gap = Infinity,
      speed = 0
    for (const o of this.movers) {
      if (o === m || o.kind === 'Drone' || o.dir !== 0 || Math.abs(o.x - m.x) > (o.w + m.w) / 2) continue
      const d = o.y - m.y - (o.h + m.h) / 2
      if (d > -2 && d < range && d < gap) {
        gap = d
        speed = o.vy
      }
    }
    for (const b of this.blocks) {
      if (b.broken || Math.abs(b.x - m.x) > (b.w + m.w) / 2) continue
      const d = b.y - m.y - (b.h + m.h) / 2
      if (d > -2 && d < range && d < gap) {
        gap = d
        speed = 0
      }
    }
    return { gap, speed }
  }
  private roadOf(m: Mover) {
    const z = zoneAt(m.y)
    return z.roads.find((r) => m.x >= r.x - 2 && m.x <= r.x + r.lanes * lane + 2)
  }
  private move(m: Mover) {
    m.cool = Math.max(0, m.cool - dt)
    m.burst = Math.max(0, m.burst - dt)
    m.armed = Math.max(0, m.armed - dt)
    m.air = Math.max(0, m.air - dt)
    m.hit = Math.max(0, m.hit - dt)
    if (m.role === 'wreck') {
      m.vx *= 0.9
      m.vy *= 0.9
    } else if (m.kind === 'Train') {
      m.vy = m.speed
    } else if (m.kind === 'Drone') {
      if (m.role === 'ridden') {
        m.vy = machines.Drone.ride
        m.vx = 0
      } else {
        m.vy = m.speed
        m.vx = Math.sin(this.time * 1.3 + m.id) * 16
      }
    } else if (m.dir !== 0) {
      const v = m.role === 'ridden' ? machines[m.kind as Kind].ride : m.role === 'loose' && m.armed <= 0 ? Math.max(0, Math.abs(m.vx) - 120 * dt) : m.speed
      m.vx = m.dir * v
      if (m.role === 'ridden' && (m.x < 8 || m.x > width - 8)) this.wreck(m, 'Ran out of road at the edge of the map.')
    } else if (m.role === 'ridden') {
      const spec = machines[m.kind as Kind]
      const goal = m.jack > 0 ? 0 : m.burst > 0 ? spec.burst : spec.ride
      m.vy += Math.max(-600 * dt, Math.min(320 * dt, goal - m.vy))
      if (m.jack > 0 && m.jack - dt <= 0) this.wreck(m, 'The jackknifed truck burnt out under you.')
      m.vx = 0
    } else if (m.role === 'loose') {
      if (m.armed <= 0) m.vy = Math.max(0, m.vy - 140 * dt)
      if (m.vy === 0) m.role = 'wreck'
    } else if (m.role === 'traffic') {
      const { gap, speed } = this.ahead(m, 56)
      let goal = m.speed
      if (gap < 44) {
        goal = Math.min(goal, speed + (gap - 10) * 3)
        const road = this.roadOf(m)
        if (road && Math.abs(m.x - m.lx) < 1) {
          const options = [m.lx - lane, m.lx + lane].filter(
            (x) => x > road.x && x < road.x + road.lanes * lane && this.clearAt(x, m.y + 20, m.h),
          )
          if (options.length) m.lx = options[Math.floor(this.random() * options.length)]
        }
      }
      m.vy += Math.max(-420 * dt, Math.min(160 * dt, Math.max(0, goal) - m.vy))
      m.vx = Math.max(-50, Math.min(50, (m.lx - m.x) * 6))
    } else if (m.role === 'patrol') this.pursue(m)
    m.x += m.vx * dt
    m.y += m.vy * dt
    // Trains brake into the buffers at the end of the line and stay there.
    if (m.kind === 'Train' && m.front && m.speed > 0) {
      const end = this.blocks.find((b) => b.kind === 'bumper' && Math.abs(b.x - m.x) < 12 && b.y > m.y)
      if (end && end.y - m.y < 160) {
        const room = end.y - m.y - m.h / 2 - 8
        const speed = room < 4 ? 0 : room * 2.2
        for (const o of this.movers) if (o.train === m.train) o.speed = speed
      }
    }
  }
  private pursue(c: Mover) {
    const p = this.player
    const target = p.mode === 'ride' && p.ride ? p.ride : p
    const road = this.roadOf(c)
    let goalX = target.x
    if (road) goalX = Math.max(road.x + 9, Math.min(road.x + road.lanes * lane - 9, goalX))
    // Swerve around anything stopped ahead when there is room.
    const { gap, speed } = this.ahead(c, 80)
    if (gap < 70 && speed < c.vy - 40 && road) {
      const free = [c.x - lane, c.x + lane].find(
        (x) => x > road.x + 4 && x < road.x + road.lanes * lane - 4 && this.clearAt(x, c.y + 30, c.h),
      )
      if (free !== undefined) goalX = free
    }
    c.vx = Math.max(-threat.patrol.shift, Math.min(threat.patrol.shift, (goalX - c.x) * 5))
    const ty = target.y
    const want = c.hit > 0.4 ? Math.max(60, ('vy' in target ? target.vy : 0) - 60) : c.y < ty - 26 ? threat.patrol.speed : Math.max(60, ('vy' in target ? target.vy : 0) - 10)
    c.vy += Math.max(-500 * dt, Math.min(360 * dt, want - c.vy))
  }
  private collide() {
    const ground = (m: Mover) => m.kind !== 'Drone' && m.air <= 0
    const active = this.movers.filter(
      (m) => ground(m) && (m.role === 'ridden' || m.role === 'patrol' || (m.role === 'loose' && m.vy > 40) || (m.kind === 'Train' && m.role !== 'wreck')),
    )
    for (const a of active) {
      if (a.role === 'wreck') continue
      for (const b of this.blocks) {
        if (b.broken || !overlap(a, b)) continue
        if (a.kind === 'Train') {
          if (b.kind !== 'bumper') b.broken = true
          continue
        }
        if (a.role === 'patrol') this.destroy(a, undefined, 'CRASHED')
        else if (a.role === 'ridden') this.wreck(a, b.kind === 'barricade' ? 'Hit a roadblock. Fling before it, or wheelie over.' : 'Hit a dead end. The road stops at the zone edge.')
        else {
          a.role = 'wreck'
          a.vy = 0
        }
        break
      }
      if (a.role === 'wreck') continue
      for (const b of this.movers) {
        if (b === a || !ground(b) || !overlap(a, b) || (a.kind === 'Train' && b.train === a.train)) continue
        this.contact(a, b)
        // contact() can wreck the mover; TypeScript cannot see that.
        if ((a.role as Role) === 'wreck') break
      }
    }
  }
  private contact(a: Mover, b: Mover) {
    const p = this.player
    if (a.kind === 'Train') {
      if (b.kind !== 'Train') this.destroy(b, a, 'TRAIN')
      return
    }
    if (b.kind === 'Train' && b.role !== 'wreck') {
      this.destroy(a, b, 'TRAIN')
      return
    }
    if (a.role === 'ridden') {
      if (b.role === 'patrol') {
        if (a.burst > 0 || a.jack > 0) this.destroy(b, a, 'RAMMED')
        return
      }
      if (a.jack > 0) return
      if ((a.kind === 'Car' && a.burst > 0) || a.kind === 'Truck') {
        if (a.hit <= 0 && a.kind === 'Truck') {
          a.hit = 0.5
          a.hp -= 1
        }
        b.role = 'wreck'
        b.x += Math.sign(b.x - a.x || 1) * 8
        this.emit('wreck', b)
        if (a.hp <= 0) this.wreck(a, 'The truck took one hit too many.')
        return
      }
      if (a.hit <= 0) {
        a.hit = 0.5
        a.hp -= 1
        this.emit('wreck', b)
        a.vy = Math.min(a.vy, Math.max(0, b.vy) * 0.6)
      }
      b.role = 'wreck'
      b.x += Math.sign(b.x - a.x || 1) * 10
      if (a.hp <= 0) this.wreck(a, b.dir ? 'Side-swiped by cross traffic. Watch the cross streets.' : 'Rear-ended traffic. Fling before you catch up to it.')
      return
    }
    if (a.role === 'patrol') {
      if (b === p.ride) {
        if (b.jack > 0) {
          this.destroy(a, b, 'CRASHED')
          return
        }
        if (a.hit <= 0) {
          a.hit = threat.patrol.hitCool
          b.hp -= 1
          a.vy *= 0.5
          this.emit('wreck', b)
          if (b.hp <= 0) this.wreck(b, 'Rammed off the road by a patrol. Fling away when they close in.')
        }
        return
      }
      if (b.role === 'patrol') return
      if (b.role === 'loose' && b.vy > 60) this.destroy(a, b, 'PAYBACK')
      else if (b.role === 'wreck' || b.role === 'loose' || Math.abs(a.vy - b.vy) > 90 || b.dir !== 0) {
        this.destroy(a, b.role === 'loose' ? b : undefined, 'CRASHED')
        b.role = 'wreck'
      }
      return
    }
    if (a.role === 'loose') {
      if (b.role === 'patrol') this.destroy(b, a, 'PAYBACK')
      else {
        a.role = 'wreck'
        a.vy = 0
        if (b.role !== 'ridden') b.role = 'wreck'
      }
    }
  }
  private updateHeli() {
    const h = this.heli,
      p = this.player
    if (!h) return
    if (!zoneAt(p.y).heli) {
      this.heli = undefined
      return
    }
    const gx = Math.max(40, Math.min(width - 40, p.x + Math.sin(this.time * 0.7) * 110)),
      gy = p.y + 150
    const dx = gx - h.x,
      dy = gy - h.y,
      d = Math.hypot(dx, dy)
    const step = Math.min(d, (threat.heli.speed + Math.max(0, p.mode === 'ride' && p.ride ? p.ride.vy : 0)) * dt)
    if (d > 0) {
      h.x += (dx / d) * step
      h.y += (dy / d) * step
    }
    h.t += dt
    const lock = h.lock
    if (h.state === 'hover') {
      // A moving train is too fast to lock; one waiting at the buffers is not.
      if (h.t >= threat.heli.hover && p.mode === 'ride' && p.ride && (p.ride.kind !== 'Train' || p.ride.speed < 1)) {
        h.state = 'lock'
        h.t = 0
        h.lock = p.ride
        this.emit('lock', p.ride, 'MISSILE LOCK')
      }
    } else if (h.state === 'lock') {
      if (!lock || lock.role === 'wreck') {
        h.state = 'hover'
        h.t = 0
      } else if (h.t >= threat.heli.lock) {
        h.state = 'fire'
        h.t = 0
      }
    } else if (h.t >= threat.heli.missile) {
      if (lock && lock.role !== 'wreck') {
        const at = { x: lock.x, y: lock.y }
        this.destroy(lock, undefined, 'BLAST')
        this.blast(at, threat.heli.blast, lock)
      }
      h.state = 'hover'
      h.t = 0
      h.lock = undefined
    }
  }
}
