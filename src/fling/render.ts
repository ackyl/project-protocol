import { cyan, ink, orange, red, white, type Ctx } from '../render/sprites'
import { fling, threat, width } from './content'
import { streets } from './streets'
import { aircraft, vehicle } from './machines'
import { glow, gold, noise, rain } from './light'
import type { Effect, Mover, Signal } from './sim'

// Top-down drawing for Signal run. The route runs up the screen; the camera
// follows the signal, keeps it in the lower part of the view and slides
// sideways across a world wider than the screen.
const amber = '#ffcc3d'
type Burst = Effect & { age: number }
type Callout = { text: string; points: number; x: number; y: number; age: number; hot: boolean }
export type Aim = { x: number; y: number } | undefined
// Drawing happens in logical pixels under a scale transform. Edges snap to
// device pixels, so pixel art stays crisp while motion moves in steps far
// smaller than a logical pixel.
let K = 1
const snap = (n: number) => Math.round(n * K) / K
function box(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  const x0 = snap(x),
    y0 = snap(y)
  c.fillStyle = color
  c.fillRect(x0, y0, snap(x + w) - x0, snap(y + h) - y0)
}
function line(c: Ctx, x: number, y: number, u: number, v: number, color: string, r = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))))
  for (let i = 0; i <= n; i++) box(c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, r, r, color)
}
function disk(c: Ctx, x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const w = Math.round(Math.sqrt(r * r - i * i))
    box(c, x - w, y + i, 2 * w + 1, 1, color)
  }
}
// The view shows this many world pixels from top to bottom.
const view = 340
export class SignalView {
  c: Ctx
  cx = 0
  cy = 0
  // Device pixels per logical pixel, and the view size in logical pixels.
  k = 1
  W = 352
  H = view
  bursts: Burst[] = []
  callouts: Callout[] = []
  shake = 0
  private slowFrames = 0
  private density = 1
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(public canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d', { alpha: false })!
    this.resize()
  }
  resize() {
    this.slowFrames = 0
    this.density = Math.min(2, devicePixelRatio || 1)
    const w = Math.max(1, this.canvas.clientWidth)
    const h = Math.max(1, this.canvas.clientHeight)
    const scale = Math.min(h / view, w / 352)
    this.W = w / scale
    this.H = h / scale
    this.sizeBuffer()
  }
  // Keep the world extents and pointer mapping independent of render cost.
  private sizeBuffer() {
    this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * this.density))
    this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * this.density))
    this.k = this.canvas.height / this.H
  }
  // World point under a screen position, in logical pixels.
  world(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect()
    return {
      x: ((clientX - r.left) / r.width) * this.W + this.cx,
      y: this.cy - ((clientY - r.top) / r.height) * this.H,
    }
  }
  // Logical pixels per CSS pixel, to turn a drag into a world distance.
  get scale() {
    return this.W / Math.max(1, this.canvas.getBoundingClientRect().width)
  }
  follow(g: Signal, delta: number, lead = 0) {
    const w = this.W,
      h = this.H,
      p = this.at(g, lead)
    const gx = width > w ? Math.max(0, Math.min(width - w, p.x - w / 2)) : (width - w) / 2
    // A fixed forward lead, so landing in a faster or slower machine does not jolt the view.
    const gy = p.y + h * 0.7 + 24
    const k = delta ? 1 - Math.exp(-delta * 7) : 1
    this.cx += (gx - this.cx) * k
    this.cy += (gy - this.cy) * (delta ? 1 - Math.exp(-delta * 10) : 1)
    if (Math.abs(this.cy - gy) > h) this.cy = gy
  }
  // Where the signal is drawn: `lead` seconds past the last step, so motion
  // stays smooth between the fixed 60 Hz steps.
  at(g: Signal, lead: number) {
    const p = g.player
    if (p.mode === 'ride' && p.ride) return { x: p.ride.x + p.ride.vx * lead, y: p.ride.y + p.ride.vy * lead }
    if (p.mode === 'air') {
      const k = Math.min(1, (p.t + lead) / p.T)
      return { x: p.from.x + (p.to.x - p.from.x) * k, y: p.from.y + (p.to.y - p.from.y) * k }
    }
    return { x: p.x, y: p.y }
  }
  add(e: Effect) {
    this.bursts.push({ ...e, age: 0 })
    // Shake only for big moments, so ordinary bumps keep the picture steady.
    if (e.cue === 'blast' || (e.cue === 'wreck' && e.text) || e.cue === 'takedown')
      this.shake = Math.max(this.shake, e.cue === 'blast' ? 0.18 : 0.1)
    if (!e.text) return
    this.callouts.push({ text: e.text, points: e.points ?? 0, x: e.x, y: e.y, age: 0, hot: !!e.hot })
    if (this.callouts.length > 5) this.callouts.shift()
  }
  draw(g: Signal, delta: number, aim?: Aim, lead = 0) {
    const c = this.c,
      w = this.W,
      h = this.H,
      t = g.time + lead
    // Only drop the extra Retina samples after sustained slow frames.
    // Keep the HUD at native resolution and retry full density on resize.
    if (this.density > 1) {
      this.slowFrames = delta > 1 / 40 ? this.slowFrames + 1 : 0
      if (this.slowFrames === 12) {
        this.density = 1
        this.sizeBuffer()
      }
    }
    K = this.k
    this.follow(g, delta, lead)
    this.shake = Math.max(0, this.shake - delta)
    c.save()
    c.setTransform(this.k, 0, 0, this.k, 0, 0)
    if (this.shake && !this.reduced) c.translate(Math.sin(t * 90) * this.shake * 14, Math.cos(t * 71) * this.shake * 14)
    const cx = this.cx,
      cy = this.cy
    const top = cy,
      bottom = cy - h
    streets(c, g, cx, cy, w, h, this.reduced ? 0 : t)
    const sx = (x: number) => x - cx,
      sy = (y: number) => cy - y
    const ex = (m: Mover) => ({ x: sx(m.x + m.vx * lead), y: sy(m.y + m.vy * lead) })
    for (const b of g.blocks) {
      if (b.y < bottom - 20 || b.y > top + 20) continue
      this.block(c, b, sx(b.x), sy(b.y), t)
    }
    const visible = g.movers.filter((m) => m.y > bottom - 50 && m.y < top + 50)
    for (const m of visible)
      if (m.kind !== 'Drone') {
        const e = ex(m)
        vehicle(c, m, snap(e.x), snap(e.y), t, m === g.player.ride, this.reduced)
        if (m === g.player.ride) this.outline(c, m, e.x, e.y, cyan)
      }
    for (const m of visible)
      if (m.kind === 'Drone') {
        const e = ex(m)
        aircraft(c, e.x, e.y, this.reduced ? 0 : t, false, m === g.player.ride)
        if (m === g.player.ride) this.outline(c, m, e.x, e.y, cyan)
      }
    if (g.heli) this.heli(c, g, sx, sy, t, ex)
    if (!this.reduced) rain(c, w, h, t, !!g.player.ride?.burst)
    // Aim: the arc, the landing reticle and what it will catch.
    if (aim && g.player.mode !== 'air' && g.phase === 'play') this.aim(c, g, aim, sx, sy, t, ex, lead)
    this.signal(c, g, sx, sy, t, lead)
    this.effects(c, sx, sy, delta)
    // Ridden cross traffic about to leave the map: flash that edge of the view.
    const edge = g.edgeAhead()
    if (edge) {
      const flash = this.reduced || (t * 8) % 2 < 1
      const x = edge < 0 ? Math.max(0, sx(0)) : Math.min(w, sx(width)) - 3
      box(c, x, 0, 3, h, flash ? red : '#ff9aa860')
      const m = g.player.ride
      if (m && flash) {
        const e = ex(m)
        const label = edge < 0 ? '< EDGE' : 'EDGE >'
        c.save()
        c.font = 'bold 9px monospace'
        c.fillStyle = red
        c.textAlign = 'center'
        c.fillText(label, snap(e.x), snap(e.y - m.h / 2 - 6))
        c.restore()
      }
    }
    // Patrols closing from below the screen.
    for (const m of g.movers) {
      if (m.role !== 'patrol' || m.y >= bottom + 4) continue
      const x = Math.max(6, Math.min(w - 6, sx(m.x))),
        flash = (t * 6) % 2 < 1
      for (let i = 0; i < 6; i++) box(c, x - 6 + i, h - 4 - i, 13 - 2 * i, 1, flash ? red : '#ff9aa8')
    }
    c.restore()
  }
  private block(c: Ctx, b: Signal['blocks'][number], x: number, y: number, t: number) {
    const l = x - Math.round(b.w / 2),
      tp = y - Math.round(b.h / 2)
    if (b.broken) {
      for (let i = 0; i < 6; i++) box(c, l + ((i * 5) % b.w), tp + ((i * 3) % 8) - 2, 3, 2, i % 2 ? '#8a96a3' : red)
      return
    }
    if (b.kind === 'bumper') {
      box(c, l, tp, b.w, b.h, '#4a5868')
      box(c, l, tp, b.w, 3, amber)
      return
    }
    glow(c, x, y, b.w, 12, red, 0.65)
    box(c, l, tp, b.w, b.h, ink)
    for (let i = 0; i < b.w; i++) for (let j = 1; j < b.h - 1; j++) box(c, l + i, tp + j, 1, 1, (i + j) % 8 < 4 ? red : white)
    box(c, l, tp + b.h - 3, b.w, 2, '#25102988')
    for (const s of [-1, 1]) {
      glow(c, x + s * 5, tp, 7, 6, red)
      box(c, x + s * 5 - 1, tp - 1, 2, 2, white)
    }
    if (b.kind === 'barricade') box(c, x - 1, tp - 3, 3, 2, (t * 5) % 1 < 0.5 ? amber : orange)
  }
  private heli(
    c: Ctx,
    g: Signal,
    sx: (x: number) => number,
    sy: (y: number) => number,
    t: number,
    ex: (m: Mover) => { x: number; y: number },
  ) {
    const hl = g.heli!
    const x = sx(hl.x),
      y = sy(hl.y)
    aircraft(c, x, y, this.reduced ? 0 : t, true, false)
    const lock = hl.lock
    if (!lock || hl.state === 'hover') return
    const { x: lx, y: ly } = ex(lock)
    if (hl.state === 'lock') {
      // Red corners close on the target as the lock completes.
      const k = 1 - hl.t / threat.heli.lock
      const r = 8 + Math.round(k * 22)
      const color = (t * 10) % 2 < 1 ? red : white
      for (const s of [-1, 1])
        for (const e of [-1, 1]) {
          box(c, lx + s * r - (s > 0 ? 1 : 0), ly + e * r - (e > 0 ? 1 : 0), -s * 6, 2, color)
          box(c, lx + s * r - (s > 0 ? 1 : 0), ly + e * r - (e > 0 ? 1 : 0), 2, -e * 6, color)
        }
      for (let i = 0; i < 20; i += 2) {
        const k2 = i / 20
        box(c, x + (lx - x) * k2, y + (ly - y) * k2, 1, 1, '#ff455680')
      }
    } else {
      const k = Math.min(1, hl.t / threat.heli.missile)
      const mx = x + (lx - x) * k,
        my = y + (ly - y) * k
      line(c, x, y, mx, my, '#ffffff60')
      disk(c, mx, my, 2, orange)
    }
  }
  private outline(c: Ctx, m: Mover, x: number, y: number, color: string) {
    const l = x - Math.round(m.w / 2) - 2,
      tp = y - Math.round(m.h / 2) - 2
    const w = m.w + 4,
      h = m.h + 4
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const X = l + a * w,
          Y = tp + b * h
        box(c, X, Y, (1 - a * 2) * 5, (1 - b * 2) * 1.25, color)
        box(c, X, Y, (1 - a * 2) * 1.25, (1 - b * 2) * 6, color)
      }
  }
  private aim(
    c: Ctx,
    g: Signal,
    aim: { x: number; y: number },
    sx: (x: number) => number,
    sy: (y: number) => number,
    t: number,
    ex: (m: Mover) => { x: number; y: number },
    lead: number,
  ) {
    const p = { ...g.player, ...this.at(g, lead) }
    const shot = g.aim(aim.x, aim.y)
    const range = p.mode === 'ground' ? fling.groundRange : fling.range
    // A faint range ring around the signal.
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24
      if (i % 2) box(c, sx(p.x + Math.cos(a) * range), sy(p.y + Math.sin(a) * range), 1, 1, '#41ffff50')
    }
    const target = shot.target
    const kind = !target ? 'miss' : 'role' in target ? (target.role === 'patrol' ? 'enemy' : 'ride') : 'enemy'
    const color = kind === 'ride' ? cyan : kind === 'enemy' ? red : '#9fb0c0'
    // The arc: dots lifted along a parabola so the throw reads as a jump.
    const x0 = sx(p.x),
      y0 = sy(p.y),
      x1 = sx(shot.to.x),
      y1 = sy(shot.to.y)
    const d = Math.hypot(x1 - x0, y1 - y0)
    for (let i = 1; i < 14; i++) {
      const k = i / 14
      const lift = Math.sin(k * Math.PI) * Math.min(26, d * 0.18)
      box(c, x0 + (x1 - x0) * k - 1, y0 + (y1 - y0) * k - lift - 1, 2, 2, (i + Math.floor(t * 12)) % 3 ? color : white)
    }
    const r = 7 + Math.round(Math.sin(t * 12))
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + t * 3
      box(c, x1 + Math.cos(a) * r, y1 + Math.sin(a) * r, 2, 2, color)
    }
    if (target && 'role' in target && kind === 'ride') {
      const { x: tx, y: ty } = ex(target)
      for (const s of [-1, 1])
        for (const e of [-1, 1]) {
          const u = tx + s * (target.w / 2 + 4) - (s > 0 ? 1 : 0),
            v = ty + e * (target.h / 2 + 4) - (e > 0 ? 1 : 0)
          box(c, u, v, -s * 5, 1, cyan)
          box(c, u, v, 1, -e * 4, cyan)
        }
    }
    c.font = 'bold 9px monospace'
    const tag = kind === 'ride' ? (target as Mover).kind.toUpperCase() : kind === 'enemy' ? 'SMASH' : 'MISS'
    const size = Math.ceil(c.measureText(tag).width) + 6
    box(c, x1 - size / 2, y1 - 22, size, 11, color)
    c.fillStyle = ink
    c.fillText(tag, Math.round(x1 - size / 2) + 3, y1 - 13)
  }
  private signal(c: Ctx, g: Signal, sx: (x: number) => number, sy: (y: number) => number, t: number, lead: number) {
    const p = g.player
    const at = this.at(g, lead)
    const x = sx(at.x),
      y = sy(at.y)
    if (p.mode === 'air') {
      const k = Math.min(1, (p.t + lead) / p.T)
      const lift = Math.sin(k * Math.PI) * Math.min(26, Math.hypot(p.to.x - p.from.x, p.to.y - p.from.y) * 0.18)
      disk(c, x + 2, y + 2, 3, '#00000080')
      const fx = sx(p.from.x),
        fy = sy(p.from.y)
      for (let i = 1; i <= 12; i++) {
        const f = i / 12
        const u = fx + (x - fx) * f,
          v = fy + (y - fy) * f - Math.sin(k * f * Math.PI) * Math.min(26, Math.hypot(p.to.x - p.from.x, p.to.y - p.from.y) * 0.18)
        glow(c, u, v, 10, 10, cyan, f * 0.65)
        box(c, u - 1, v - 1, 2, 2, cyan)
      }
      glow(c, x, y - lift, 22, 22, cyan)
      disk(c, x, y - lift, 5, ink)
      disk(c, x, y - lift, 4, cyan)
      box(c, x - 1, y - lift - 1, 2, 2, white)
      return
    }
    if (p.mode === 'ground') {
      const left = p.ground / fling.scramble
      const r = 6 + Math.round(left * 14)
      const color = left < 0.35 && (t * 10) % 2 < 1 ? red : cyan
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12
        if (i / 24 < left) box(c, x + Math.cos(a - Math.PI / 2) * r, y + Math.sin(a - Math.PI / 2) * r, 2, 2, color)
      }
      disk(c, x, y, 4, ink)
      disk(c, x, y, 3, (t * 8) % 2 < 1 ? cyan : white)
      return
    }
    const m = p.ride
    if (!m) return
    disk(c, x, y, 3, ink)
    disk(c, x, y, 2, cyan)
    box(c, x, y, 1, 1, white)
    glow(c, x, y, 9, 9, cyan, 0.42)
    const bob = this.reduced ? 0 : Math.round(Math.sin(t * 6))
    glow(c, x, y - m.h / 2 - 8 + bob, 12, 9, cyan, 0.6)
    for (let i = 0; i < 4; i++) box(c, x - 4 + i, y - m.h / 2 - 10 + i + bob, 9 - 2 * i, 1, cyan)
  }
  private effects(c: Ctx, sx: (x: number) => number, sy: (y: number) => number, delta: number) {
    for (const e of this.bursts) {
      e.age += delta
      const x = sx(e.x),
        y = sy(e.y),
        a = e.age
      if (e.cue === 'blast' || e.cue === 'takedown' || e.cue === 'wreck' || e.cue === 'smash') {
        const big = e.cue === 'blast'
        const power = 1 - Math.min(1, a * 2)
        const size = (big ? 64 : 36) * (1 + a)
        glow(c, x, y, size, size, gold, power)
        glow(c, x, y, size * 1.5, 5, '#ffd25a', power * power)
        if (a < 0.08) disk(c, x, y, big ? 22 : 12, a < 0.04 ? white : '#ffd27a')
        const r = Math.round(a * (big ? 220 : 140))
        for (let i = 0; i < 22; i++) {
          const ang = (i * Math.PI) / 11
          const d = r * (0.35 + noise(i, 3))
          const u = x + Math.cos(ang) * d,
            v = y + Math.sin(ang) * d + a * a * 35
          c.globalAlpha = power
          line(c, u, v, u - Math.cos(ang) * 6 * power, v - Math.sin(ang) * 6 * power, i % 3 ? orange : white, 1.5)
          c.globalAlpha = 1
        }
      } else if (e.cue === 'land' || e.cue === 'fling' || e.cue === 'boost' || e.cue === 'wheelie') {
        glow(c, x, y, 40, 28, cyan, Math.max(0, 0.75 - a * 3))
        const r = Math.round(4 + a * (e.cue === 'land' ? 90 : 50))
        for (let i = 0; i < 16; i++) {
          const ang = (i * Math.PI) / 8
          box(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 1, 1, cyan)
        }
      } else if (e.cue === 'miss' || e.cue === 'splash') {
        for (let i = 0; i < 10; i++)
          box(c, x + Math.cos(i * 2.4) * a * 60, y + Math.sin(i * 2.4) * a * 60, 2, 2, e.cue === 'splash' ? '#7ec3e0' : '#9fb0c0')
      } else if (e.cue === 'horn' || e.cue === 'jack' || e.cue === 'lock') {
        const r = Math.round(a * 120)
        for (let i = 0; i < 20; i++) {
          const ang = (i * Math.PI) / 10
          box(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 1, 1, e.cue === 'lock' ? red : amber)
        }
      }
    }
    this.bursts = this.bursts.filter((e) => e.age < 0.5)
    let last = Infinity
    for (const e of this.callouts.slice().reverse()) {
      e.age += delta
      if (!e.text && !e.points) continue
      c.font = `bold ${e.hot ? 11 : 9}px monospace`
      const text = e.points ? `${e.text ? e.text + ' ' : ''}+${Math.round(e.points).toLocaleString('en-US')}` : e.text
      const size = Math.ceil(c.measureText(text).width)
      const x = Math.min(this.W - size - 6, Math.max(6, sx(e.x) - size / 2))
      const y = Math.min(last - 14, Math.max(30, sy(e.y) - 22 - e.age * 26))
      last = y
      c.globalAlpha = Math.min(1, (1 - e.age) * 5)
      const warn = e.text === 'MISSILE LOCK' || e.text === 'WRECKED' || e.text === 'CAUGHT'
      box(c, x - 3, y - (e.hot ? 10 : 8), size + 6, e.hot ? 13 : 11, e.hot ? orange : warn ? red : '#03101bd0')
      c.fillStyle = e.hot ? ink : white
      c.fillText(text, x, y)
      c.globalAlpha = 1
    }
    this.callouts = this.callouts.filter((e) => e.age < 1)
  }
}
