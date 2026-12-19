import { dt, limit, sectors, surge, type Body, type Mod, type Kind } from './content'
import { contracts, deal, judge, tally, type Contract } from './contracts'
import { course, choices } from './course'
import { action, move, collisions } from './physics'
import { targets, hop } from './possession'
import { drop, isPiece, leave, rigs, seize, type Host, type Inside } from './pieces'
import { deploy, intercept } from './security'
export type Cue =
  | 'alarm'
  | 'hijack'
  | Kind
  | 'hop'
  | 'near'
  | 'smash'
  | 'wreck'
  | 'sync'
  | 'escape'
  | 'sector'
  | 'fail'
  | 'slam'
  | 'ramp'
  | 'pulse'
  | 'blast'
  | 'payback'
  | 'contract'
  | 'surge'
  | 'seize'
  | 'crush'
export type Effect = {
  cue: Cue
  x: number
  y: number
  from?: { x: number; y: number }
  text?: string
  points?: number
  kind?: Kind
}
export class Run {
  phase: 'play' | 'select' | 'escape' | 'fail' = 'play'
  stage = 0
  mods: Mod[] = []
  map: ReturnType<typeof course>
  player: Body
  selected?: Host
  // A banked full charge, spent on possessing a factory piece.
  surge = false
  // Set while the signal is inside a factory piece.
  inside?: Inside
  seized = 0
  held = false
  time = 0
  emergency = 0
  crash = ''
  hijacks = 0
  kills = 0
  traps = 0
  paybacks = 0
  streak = 0
  bestStreak = 0
  private streakUntil = 0
  private get window() {
    return this.mods.includes('Kickback') ? 3.6 : 1.8
  }
  // 0 to 1 time left before the chain or payback streak lapses.
  get chainLeft() {
    return this.chain ? Math.max(0, 1 - (this.time - this.lastHop) / 4.4) : 0
  }
  get streakLeft() {
    return Math.max(0, (this.streakUntil - this.time) / this.window)
  }
  jammed = false
  contract: Contract
  deal: 'open' | 'done' | 'lost' = 'open'
  fulfilled = 0
  // Mods still to pick at this exit. A fulfilled contract adds a second.
  picks = 0
  tally = tally()
  swapped = -1
  // Phase: the end of the current pass, and when the next one is available.
  phaseUntil = 0
  phaseReady = 0
  rescues = 0
  hops = 0
  lastHop = -10
  heat = 0
  peak = 0
  chain = 0
  longest = 0
  score = 0
  completed = 0
  frontier = 0
  seen = new Set<Kind>(['Runner'])
  events: Effect[] = []
  constructor(public seed: number) {
    this.contract = deal(seed, 0)[0]
    this.map = course(seed, 0)
    this.player = this.map.bodies[0]
  }
  get sector() {
    return sectors[this.stage]
  }
  get offers() {
    return choices(this.seed, this.stage, this.mods)
  }
  // The contract that comes with each card on the first pick of an exit.
  terms(mod: Mod) {
    const next = deal(this.seed, this.stage + 1).filter((c) => c !== this.contract)
    const contract = contracts[next[this.offers.indexOf(mod)]]
    return { name: next[this.offers.indexOf(mod)], text: contract.text(contract.goals[this.stage + 1]) }
  }
  fulfil() {
    this.deal = 'done'
    this.fulfilled++
    const bonus = this.stage === 2 ? Math.round(this.score * 0.1) : 2500 * (this.stage + 1)
    this.score += bonus
    this.award('contract', this.player, 'CONTRACT', bonus)
  }
  get targets() {
    return targets(this)
  }
  get target() {
    const list = this.targets
    return this.selected && !isPiece(this.selected) && list.includes(this.selected) ? this.selected : list[0]
  }
  // Everything the possess command can reach: wired pieces first, then machines.
  get hosts(): Host[] {
    return [...rigs(this), ...this.targets]
  }
  get focus() {
    const list = this.hosts
    return this.selected && list.includes(this.selected) ? this.selected : list[0]
  }
  get distance() {
    return Math.round((this.completed + this.frontier) / 10)
  }
  emit(cue: Cue, b: Body, from?: Body) {
    this.events.push({ cue, x: b.x, y: b.y + 13, from: from && { x: from.x, y: from.y + 13 }, kind: b.kind })
  }
  // Emit a cue with a labelled award for the renderer to print in the world.
  award(cue: Cue, b: Body, text: string, points: number) {
    this.events.push({ cue, x: b.x, y: b.y + 13, text, points })
  }
  cycle() {
    const list = this.hosts
    const focus = this.focus
    if (this.phase === 'play' && focus && list.length > 1)
      this.selected = list[(list.indexOf(focus) + 1) % list.length]
  }
  hop(b = this.target) {
    hop(this, b)
  }
  // The possess command: enter a piece, leave one, or transfer to a machine.
  possess(h = this.focus) {
    if (!h) return
    if (this.inside) {
      if (!isPiece(h)) leave(this, h)
    } else if (isPiece(h)) seize(this, h)
    else hop(this, h)
  }
  action() {
    if (this.inside) drop(this)
    else action(this)
  }
  reward(heat: number, points: number) {
    const previous = this.heat
    // Each step toward the top costs more, so peaks come from bursts of play.
    this.heat = Math.min(100, this.heat + heat * (1.15 - this.heat / 180))
    if (previous < 75 && this.heat >= 75) this.emit('sync', this.player)
    if (this.heat >= surge && !this.surge) {
      this.surge = true
      this.emit('surge', this.player)
    }
    this.peak = Math.max(this.peak, this.heat)
    const gain = points * (1 + Math.floor(this.heat / 25))
    this.score += gain
    return gain
  }
  // Damage done by a discarded body. Quick repeats escalate, the chain stays
  // alive and the live body gets a shove.
  payback(b: Body, points: number) {
    this.streak = this.time < this.streakUntil ? this.streak + 1 : 1
    this.streakUntil = this.time + this.window
    this.bestStreak = Math.max(this.bestStreak, this.streak)
    this.paybacks++
    this.tally.paybacks++
    this.tally.streak = Math.max(this.tally.streak, this.streak)
    const rate = (1 + Math.min(5, this.streak)) * (this.mods.includes('Salvage') ? 1.25 : 1)
    const gain = this.reward(16 + 2 * Math.min(5, this.streak), Math.round(points * rate))
    if (this.chain) this.lastHop = Math.max(this.lastHop, this.time - 0.6)
    if (!this.player.dead) {
      this.player.v = Math.min(limit, this.player.v + (this.mods.includes('Kickback') ? 66 : 22))
      if (this.mods.includes('Salvage')) {
        this.player.cool = 0
        this.player.fuel = 1
      }
    }
    this.award('payback', b, this.streak > 1 ? 'PAYBACK x' + this.streak : 'PAYBACK', gain)
  }
  pending?: Contract
  choose(mod: Mod) {
    if (this.phase !== 'select' || !this.offers.includes(mod)) return
    if (this.pending === undefined) this.pending = this.terms(mod).name
    this.mods.push(mod)
    if (--this.picks > 0) return
    this.contract = this.pending
    this.pending = undefined
    this.deal = 'open'
    this.tally = tally()
    this.completed += this.map.end
    this.jammed = false
    this.frontier = 0
    this.map = course(this.seed, ++this.stage)
    this.player = this.map.bodies[0]
    this.selected = undefined
    this.held = false
    this.phase = 'play'
  }
  tick() {
    if (this.phase !== 'play') return
    this.time += dt
    if (this.inside && this.time + 1e-9 >= this.inside.until) leave(this)
    const p = this.player
    if (p.dead) {
      this.emergency = Math.max(0, this.emergency - dt)
      if (!this.emergency) {
        this.phase = 'fail'
        this.emit('fail', p)
      }
      return
    }
    if (this.time - this.lastHop > 4.4) this.chain = 0
    const decay = 6 + this.heat * 0.3 + (this.time - this.lastHop > 2.3 ? 8 : 0)
    const pacePenalty = p.v < 170 ? 6 : 0
    this.heat = Math.max(
      0,
      this.heat - (decay + pacePenalty) * dt * (this.mods.includes('Feedback') ? 0.5 : 1),
    )
    const next = this.map.deployments[0]
    // Patrols wait while the signal is inside a piece.
    if (next && p.x >= next.at && !this.inside) {
      deploy(this, next.type)
      this.map.deployments.shift()
    }
    this.jammed = false
    for (const b of this.map.bodies) {
      if (b.lock) {
        if (!b.dead) intercept(this, b, b.lock)
        continue
      }
      if (b.dead) continue
      if (!b.used) {
        if (b.traffic && b.x - p.x < 310 && b.x > p.x - 65) {
          b.v = 63
          b.x += b.v * dt
          if (
            this.map.walls.some((o) => o.x > b.x && o.x - b.x < 42 && o.type !== 'belt' && o.type !== 'rail')
          )
            b.traffic = false
        }
        continue
      }
      if (b !== p) {
        b.life -= dt
        b.spent -= dt
        b.armed = Math.max(0, b.armed - dt)
        if (b.life <= 0) {
          b.dead = true
          continue
        }
      }
      move(this, b)
      collisions(this, b)
      if (b !== p && !b.dead && (b.drive > 0 || b.armed > 0)) {
        for (const other of this.map.bodies) {
          if (other === p || other === b || other.lock || other.dead || other.used) continue
          if (Math.abs(other.x - b.x) < 22 && Math.abs(other.y - b.y) < 16) {
            other.used = true
            other.life = 2
            other.v = b.v * 0.84
            other.vy = 156
            other.armed = 1
            this.emit('smash', other)
          }
        }
      }
    }
    // Retain a trailing window for decoys and security. Static geometry
    // behind that window cannot be reached through backward hops.
    while (this.map.walls.length && this.map.walls[0].x < p.x - 610) this.map.walls.shift()
    this.map.bodies = this.map.bodies.filter((b) => b === p || (!b.dead && b.x > p.x - 380))
    if (this.selected && !this.hosts.includes(this.selected)) this.selected = undefined
    const sprint = p.v >= 300 && this.mods.includes('Inertia') ? 3 : 1
    this.score += Math.max(0, p.x - this.frontier) * (1 + this.heat / 50) * sprint
    this.frontier = Math.min(this.map.end, Math.max(this.frontier, p.x))
    if (!p.dead) {
      if (p.v >= 300) this.tally.fast += dt
      if (p.y > 30) this.tally.air += dt
    }
    judge(this, p.x >= this.map.end && !p.dead)
    if (p.x >= this.map.end && !p.dead) {
      this.picks = this.deal === 'done' ? 2 : 1
      this.phase = this.stage === sectors.length - 1 ? 'escape' : 'select'
      this.emit(this.phase === 'escape' ? 'escape' : 'sector', p)
      this.score += 1000
    }
  }
}
