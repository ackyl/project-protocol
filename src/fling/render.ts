import { cyan, ink, orange, red, white, type Ctx } from '../render/sprites'
import { fling, lane, length, threat, width, zones } from './content'
import type { Effect, Mover, Signal } from './sim'

// Top-down drawing for Signal run. The route runs up the screen; the camera
// follows the signal, keeps it in the lower part of the view and slides
// sideways across a world wider than the screen.
const paints = ['#5d7fa3', '#c8ccd2', '#9b4040', '#3f6f5a', '#d0a43c', '#6b5a8e', '#4a5664', '#b06a3b', '#2f7f8f']
const asphalt = '#1e2834',
  dash = '#a9b8c6',
  amber = '#ffcc3d'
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
const hash = (a: number, b: number) => (Math.imul(a * 73856093 ^ b * 19349663, 2654435761) >>> 0) / 4294967296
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
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(public canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d', { alpha: false })!
    this.resize()
  }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1)
    this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * dpr))
    this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * dpr))
    this.k = Math.min(this.canvas.height / view, this.canvas.width / 352)
    this.W = this.canvas.width / this.k
    this.H = this.canvas.height / this.k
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
    this.ground(c, g, cx, cy, w, h, t)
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
        this.vehicle(c, m, e.x, e.y, t, m === g.player.ride)
      }
    for (const m of visible)
      if (m.kind === 'Drone') {
        const e = ex(m)
        this.drone(c, m, e.x, e.y, t, m === g.player.ride)
      }
    if (g.heli) this.heli(c, g, sx, sy, t, ex)
    // Aim: the arc, the landing reticle and what it will catch.
    if (aim && g.player.mode !== 'air' && g.phase === 'play') this.aim(c, g, aim, sx, sy, t, ex, lead)
    this.signal(c, g, sx, sy, t, lead)
    this.effects(c, sx, sy, delta)
    // Patrols closing from below the screen.
    for (const m of g.movers) {
      if (m.role !== 'patrol' || m.y >= bottom + 4) continue
      const x = Math.max(6, Math.min(w - 6, sx(m.x))),
        flash = (t * 6) % 2 < 1
      for (let i = 0; i < 6; i++) box(c, x - 6 + i, h - 4 - i, 13 - 2 * i, 1, flash ? red : '#ff9aa8')
    }
    c.restore()
  }
  private ground(c: Ctx, g: Signal, cx: number, cy: number, w: number, h: number, t: number) {
    const bottom = cy - h
    // Base land, buildings or containers on a grid, water in the harbor.
    const cell = 40
    for (let j = Math.floor(bottom / cell); j * cell < cy + cell; j++) {
      for (let i = Math.floor(cx / cell); i * cell < cx + w + cell; i++) {
        const x = i * cell,
          y = j * cell
        const z = zones.find((o) => y < o.to) ?? zones[2]
        const X = x - cx,
          Y = cy - y - cell
        if (z.water) {
          box(c, X, Y, cell, cell, '#06202f')
          const n = hash(i, j)
          if (n < 0.5) box(c, X + Math.floor(n * 30), Y + ((Math.floor(t * 8) + j * 7) % cell), 8, 1, '#1b4a5f')
          if (n > 0.93) {
            box(c, X + 6, Y + 6, 26, 14, '#3a2a22')
            box(c, X + 8, Y + 8, 22, 10, n > 0.965 ? '#b0502e' : '#2f6f8f')
          }
          continue
        }
        box(c, X, Y, cell, cell, z.tracks.length ? '#1a2027' : '#121b25')
        const n = hash(i, j)
        if (z.tracks.length) {
          if (n > 0.55) {
            const color = ['#8a3b3b', '#2f6f8f', '#c8962c', '#3f6f5a'][Math.floor(n * 40) % 4]
            box(c, X + 4, Y + 6, 32, 12, color)
            box(c, X + 4, Y + 22, 32, 12, n > 0.8 ? '#4a5664' : color)
            for (let k = 6; k < 34; k += 4) box(c, X + k, Y + 6, 1, 28, '#00000030')
          }
        } else {
          const inset = 3 + Math.floor(n * 4)
          box(c, X + inset, Y + inset, cell - inset * 2, cell - inset * 2, n > 0.5 ? '#1a2838' : '#1e2c3d')
          box(c, X + inset, Y + inset, cell - inset * 2, 2, '#2c3f55')
          if (n > 0.3) box(c, X + 12, Y + 14, 8, 6, '#2a3b4f')
          if (n > 0.85) box(c, X + 26, Y + 10, 2, 2, (t * 2 + n * 9) % 2 < 1 ? red : '#5a1a24')
        }
      }
    }
    for (const z of zones) {
      const y0 = Math.max(z.from, bottom),
        y1 = Math.min(z.to, cy)
      if (y0 >= y1) continue
      const Y = cy - y1,
        H = y1 - y0
      for (const tx of z.tracks) {
        const X = tx - cx
        box(c, X - 10, Y, 20, H, '#2a2622')
        for (let y = Math.ceil(y0 / 8) * 8; y < y1; y += 8) box(c, X - 9, cy - y, 18, 2, '#4a3c30')
        box(c, X - 6, Y, 2, H, '#8d99a6')
        box(c, X + 4, Y, 2, H, '#8d99a6')
      }
      for (const r of z.roads) {
        const X = r.x - cx,
          W = r.lanes * lane
        if (z.water) {
          box(c, X - 6, Y, W + 12, H, '#3b4858')
          for (let y = Math.ceil(y0 / 16) * 16; y < y1; y += 16) {
            box(c, X - 6, cy - y, 3, 3, '#6b7c8f')
            box(c, X + W + 3, cy - y, 3, 3, '#6b7c8f')
          }
        }
        box(c, X, Y, W, H, asphalt)
        box(c, X, Y, 2, H, amber)
        box(c, X + W - 2, Y, 2, H, dash)
        for (let l = 1; l < r.lanes; l++)
          for (let y = Math.ceil(y0 / 24) * 24; y < y1; y += 24) box(c, X + l * lane - 1, cy - y - 12, 2, 12, dash)
      }
    }
    for (const k of g.cross) {
      if (k.y > cy || k.y + lane * 2 < bottom) continue
      const Y = cy - k.y - lane * 2
      box(c, 0, Y, w, lane * 2, asphalt)
      box(c, 0, Y, w, 1, '#3a4756')
      box(c, 0, Y + lane * 2 - 1, w, 1, '#3a4756')
      for (let x = -((cx % 24) + 24); x < w; x += 24) box(c, x, Y + lane - 1, 12, 2, amber)
      const z = zones.find((o) => k.y < o.to) ?? zones[2]
      for (const r of z.roads) {
        const X = r.x - cx
        for (let i = 0; i < r.lanes * lane; i += 4) {
          box(c, X + i, Y - 6, 2, 5, '#c9d3dc80')
          box(c, X + i, Y + lane * 2 + 1, 2, 5, '#c9d3dc80')
        }
      }
    }
    // The exit: a cyan gate across the bridge.
    if (length < cy && length > bottom) {
      const Y = cy - length
      for (let x = 0; x < w; x += 8) box(c, x, Y - 3, 6, 6, (Math.floor((x + cx) / 8) % 2 ? cyan : white))
      c.font = 'bold 12px monospace'
      c.fillStyle = cyan
      c.fillText('EXIT', 330 - cx, Y - 10)
    }
    // Zone names painted on the road where each zone starts.
    for (const z of zones) {
      if (!z.from || z.from < bottom || z.from > cy) continue
      c.font = 'bold 9px monospace'
      c.fillStyle = '#41ffff90'
      c.fillText(z.name.toUpperCase(), 300 - cx + 4, cy - z.from + 14)
    }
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
    box(c, l, tp, b.w, b.h, ink)
    for (let i = 0; i < b.w; i += 4) box(c, l + i, tp + 1, 2, b.h - 2, (i / 4) % 2 ? red : white)
    if (b.kind === 'barricade') box(c, x - 1, tp - 3, 3, 2, (t * 5) % 1 < 0.5 ? amber : orange)
  }
  private vehicle(c: Ctx, m: Mover, x: number, y: number, t: number, live: boolean) {
    const dead = m.role === 'wreck' && m.burnt
    const across = m.dir !== 0
    const l = x - Math.round(m.w / 2),
      tp = y - Math.round(m.h / 2)
    const color = m.kind === 'Patrol' ? '#e8edf2' : m.kind === 'Train' ? '#3c4a5c' : paints[m.id % paints.length]
    const lift = m.air > 0 ? 3 : 0
    box(c, l + 2, tp + 2, m.w, m.h, '#00000070')
    const body = dead ? '#2a2420' : color
    if (m.kind === 'Train') {
      box(c, l, tp, m.w, m.h, dead ? '#2a2420' : m.front ? '#2c3a4c' : color)
      box(c, l + 2, tp + 3, m.w - 4, m.h - 6, dead ? '#201a18' : '#53657c')
      for (let k = tp + 6; k < tp + m.h - 6; k += 6) box(c, l + 2, k, m.w - 4, 1, '#2c3a4c')
      if (m.front && !dead) {
        box(c, l, tp, m.w, 4, amber)
        box(c, l + 3, tp + 1, 2, 2, '#fff3c2')
        box(c, l + m.w - 5, tp + 1, 2, 2, '#fff3c2')
      }
    } else if (m.kind === 'Truck') {
      if (across) {
        const cab = 10
        const front = m.dir > 0 ? l + m.w - cab : l
        box(c, m.dir > 0 ? l : l + cab, tp, m.w - cab - 1, m.h, body)
        box(c, front, tp + 1, cab, m.h - 2, dead ? '#3b2c24' : '#d7dde3')
      } else if (m.jack > 0) {
        box(c, l, tp, m.w, m.h, body)
        box(c, l + m.w - 10, tp - 4, 10, m.h + 4, '#d7dde3')
      } else {
        box(c, l, tp + 10, m.w, m.h - 10, body)
        for (let k = tp + 13; k < tp + m.h - 2; k += 4) box(c, l + 1, k, m.w - 2, 1, '#00000035')
        box(c, l + 1, tp - lift, m.w - 2, 9, dead ? '#3b2c24' : '#d7dde3')
        box(c, l + 3, tp + 1 - lift, m.w - 6, 3, dead ? '#201a18' : '#6fb7d8')
      }
    } else if (m.kind === 'Bike') {
      box(c, l + 1, tp - lift, m.w - 2, m.h, body)
      disk(c, x, tp + m.h / 2 - lift, 2, dead ? '#201a18' : '#2c3440')
      box(c, x - 1, tp - 1 - lift, 2, 2, '#fff3c2')
    } else if (across) {
      box(c, l, tp + 1, m.w, m.h - 2, body)
      box(c, l + 1, tp, m.w - 2, m.h, body)
      const fx = m.dir > 0 ? l + m.w - 7 : l + 4
      box(c, fx, tp + 2, 3, m.h - 4, dead ? '#201a18' : '#7ec3e0')
    } else {
      box(c, l + 1, tp, m.w - 2, m.h, body)
      box(c, l, tp + 1, m.w, m.h - 2, body)
      box(c, l + 2, tp + 6, m.w - 4, m.h - 11, dead ? '#201a18' : '#00000038')
      box(c, l + 2, tp + 3, m.w - 4, 3, dead ? '#201a18' : '#7ec3e0')
      box(c, l + 2, tp + m.h - 4, m.w - 4, 2, dead ? '#201a18' : '#4f7587')
      if (!dead) {
        box(c, l + 1, tp, 2, 1, '#fff3c2')
        box(c, l + m.w - 3, tp, 2, 1, '#fff3c2')
        box(c, l + 1, tp + m.h - 1, 2, 1, red)
        box(c, l + m.w - 3, tp + m.h - 1, 2, 1, red)
      }
    }
    if (m.kind === 'Patrol' && !dead) {
      const flip = (t * 8 + m.id) % 2 < 1
      box(c, l + 2, y - 2, 4, 3, flip ? red : '#3c6dff')
      box(c, l + m.w - 6, y - 2, 4, 3, flip ? '#3c6dff' : red)
      c.globalAlpha = 0.2
      disk(c, x - 5, y, 13, flip ? red : '#3c6dff')
      disk(c, x + 5, y, 13, flip ? '#3c6dff' : red)
      c.globalAlpha = 1
    }
    if (dead && !this.reduced) {
      for (let i = 0; i < 5; i++) {
        const a = (t * 26 + i * 13 + m.id * 7) % 26
        box(c, x - 4 + i * 2 + a * 0.3, y - a, 4, 3, i % 2 ? '#3a3f46b0' : '#55595fb0')
      }
      if ((t * 10 + m.id) % 2 < 1) box(c, x - 1, y - 1, 3, 3, orange)
    }
    // Exhaust flame while boosting, orange corners while a left machine is still dangerous.
    if (m.burst > 0 && !across) {
      const f = 6 + Math.round(Math.sin(t * 50) * 2)
      box(c, x - 2, tp + m.h, 4, f, orange)
      box(c, x - 1, tp + m.h, 2, f - 2, '#ffe27a')
    }
    if (!live && m.role === 'loose' && m.armed > 0)
      for (const s of [-1, 1]) box(c, x + s * (m.w / 2 + 2) - (s > 0 ? 2 : 0), tp - 2, 2, m.h + 4, (t * 14) % 2 < 1 ? orange : white)
    if (live) this.outline(c, m, x, y, cyan)
  }
  private drone(c: Ctx, m: Mover, x: number, y: number, t: number, live: boolean) {
    box(c, x + 5, y + 9, 10, 6, '#00000060')
    const spin = Math.floor(t * 30 + m.id) % 2
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        line(c, x, y, x + s * 7, y + e * 7, '#5d6f84')
        box(c, x + s * 7 - 3, y + e * 7 - (spin ? 0 : 1), 6, 1, '#c9d3dc')
      }
    box(c, x - 3, y - 3, 6, 6, live ? '#18363d' : '#38475a')
    box(c, x - 1, y - 1, 2, 2, live ? cyan : '#bcfa5e')
    if (live) this.outline(c, m, x, y, cyan)
  }
  private heli(c: Ctx, g: Signal, sx: (x: number) => number, sy: (y: number) => number, t: number, ex: (m: Mover) => { x: number; y: number }) {
    const hl = g.heli!
    const x = sx(hl.x),
      y = sy(hl.y)
    box(c, x - 7 + 10, y - 4 + 14, 16, 8, '#00000050')
    box(c, x - 6, y - 8, 12, 18, '#2b3442')
    box(c, x - 4, y - 7, 8, 6, '#7ec3e0')
    box(c, x - 1, y + 10, 2, 12, '#2b3442')
    box(c, x - 4, y + 20, 8, 2, '#5d6f84')
    const a = t * 30
    line(c, x - Math.cos(a) * 18, y - Math.sin(a) * 18, x + Math.cos(a) * 18, y + Math.sin(a) * 18, '#c9d3dc')
    line(c, x - Math.sin(a) * 18, y + Math.cos(a) * 18, x + Math.sin(a) * 18, y - Math.cos(a) * 18, '#c9d3dc')
    box(c, x - 1, y - 1, 2, 2, (t * 4) % 1 < 0.5 ? red : white)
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
    box(c, l, tp, m.w + 4, 1, color)
    box(c, l, tp + m.h + 3, m.w + 4, 1, color)
    box(c, l, tp, 1, m.h + 4, color)
    box(c, l + m.w + 3, tp, 1, m.h + 4, color)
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
      line(c, fx, fy, x, y - lift, '#41ffff70', 1)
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
    const bob = Math.round(Math.sin(t * 6))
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
        if (a < 0.08) disk(c, x, y, big ? 22 : 12, a < 0.04 ? white : '#ffd27a')
        const r = Math.round(a * (big ? 220 : 140))
        for (let i = 0; i < 22; i++) {
          const ang = (i * Math.PI) / 11
          box(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 3, 3, i % 3 ? orange : white)
        }
      } else if (e.cue === 'land' || e.cue === 'fling') {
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
