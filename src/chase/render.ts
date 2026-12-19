import { box, cyan, disk, ink, line, orange, red, white, type Ctx } from '../render/sprites'
import { chase, laneY, layout, road } from './content'
import { bands, inCover, type Chase, type Effect, type Vehicle } from './sim'

// Top-down drawing for the highway chase. One logical pixel is one canvas
// pixel; the road runs left to right and the camera leads the player.
const asphalt = '#1d2733',
  asphalt2 = '#222d3a',
  paint = '#a9b8c6',
  concrete = '#2b3745',
  yard = '#121c27',
  amber = '#ffcc3d'
const paints = ['#5d7fa3', '#c8ccd2', '#8a3b3b', '#3f6f5a', '#d0a43c', '#6b5a8e', '#33404f', '#a8613b']
type Burst = Effect & { age: number }
type Callout = { text: string; points: number; x: number; y: number; age: number; hot: boolean }
export class ChaseView {
  c: Ctx
  cam = 0
  bursts: Burst[] = []
  callouts: Callout[] = []
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(public canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d', { alpha: false })!
    this.resize()
  }
  resize() {
    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight)
    this.canvas.width = Math.max(352, Math.round(326 * aspect))
    this.canvas.height = Math.round(this.canvas.width / aspect)
    this.c.imageSmoothingEnabled = false
  }
  // Vertical offset that centres the 326-pixel road picture in taller canvases.
  get top() {
    return Math.round((this.canvas.height - 326) / 2)
  }
  pick(g: Chase, e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * this.canvas.width + this.cam
    const y = ((e.clientY - r.top) / r.height) * this.canvas.height - this.top
    return g.targets
      .map((v) => ({ v, d: Math.hypot(v.x - x, v.y - y) }))
      .filter((o) => o.d < (e.pointerType === 'touch' ? 34 : 24))
      .sort((a, b) => a.d - b.d)[0]?.v
  }
  add(e: Effect) {
    this.bursts.push({ ...e, age: 0 })
    if (!e.text) return
    const hot = e.cue === 'payback' || e.cue === 'ghost' || e.cue === 'takedown' || e.cue === 'escape'
    this.callouts.push({ text: e.text, points: e.points ?? 0, x: e.x, y: e.y, age: 0, hot })
    if (this.callouts.length > 4) this.callouts.shift()
  }
  draw(g: Chase, delta: number) {
    const c = this.c,
      w = this.canvas.width,
      h = this.canvas.height,
      p = g.player,
      t = g.time
    const aim = p.x - w * 0.3 - Math.max(0, Math.min(90, (p.v - 150) * 0.45))
    this.cam = delta ? this.cam + (aim - this.cam) * (1 - Math.exp(-delta * 6)) : aim
    if (Math.abs(this.cam - aim) > w) this.cam = aim
    const cam = Math.round(this.cam)
    const shock = this.bursts.find((e) => e.age < 0.12 && (e.cue === 'crash' || e.cue === 'takedown' || e.cue === 'wreck'))
    c.save()
    box(c, 0, 0, w, h, '#080f17')
    c.translate(0, this.top)
    if (shock && !this.reduced) c.translate(Math.round(Math.sin(shock.age * 90) * 2), Math.round(Math.cos(shock.age * 70) * 2))
    this.ground(c, g, cam, w, t)
    for (const o of g.obstacles) this.obstacle(c, o, cam, t)
    this.drone(c, g, cam, t, false)
    const targets = g.targets,
      focus = g.target
    for (const v of g.vehicles) {
      if (v.x < cam - 50 || v.x > cam + w + 50) continue
      this.vehicle(c, v, cam, t, v === p)
    }
    this.covers(c, cam, w, t)
    // The signal stays visible under cover as a cyan outline; patrols as a red glow.
    for (const v of g.vehicles) {
      if (v.x < cam - 50 || v.x > cam + w + 50 || !inCover(v)) continue
      if (v === p) this.outline(c, v, cam, cyan)
      else if (v.role === 'chaser') this.lights(c, v, cam, t)
    }
    for (const v of targets) this.brackets(c, v, cam, v === focus, w)
    if (p.role !== 'wreck') this.marker(c, p, cam, t)
    // Patrols closing from off screen show as red chevrons on the left edge.
    for (const v of g.chasers) {
      if (v.x >= cam - 6) continue
      const y = Math.round(v.y),
        near = Math.max(0, 1 - (cam - v.x) / 300)
      const color = v.target === p ? ((t * 6) % 2 < 1 ? red : '#ff9aa8') : '#ffb13b'
      for (let i = 0; i < 6; i++) {
        box(c, 3 + i, y - 6 + i, 2, 1, color)
        box(c, 3 + i, y + 6 - i, 2, 1, color)
      }
      box(c, 2, y - 1 - Math.round(near * 4), 2, 2 + Math.round(near * 8), color)
    }
    this.drone(c, g, cam, t, true)
    this.effects(c, cam, delta)
    c.restore()
    if (!this.reduced && p.v > 200 && p.role === 'player')
      for (let i = 0; i < (p.v - 200) * 0.12; i++) {
        const x = w - ((i * 131.7 + t * p.v * 2.4) % w)
        box(c, x, this.top + 20 + ((i * 53) % 300), 10 + (p.v - 200) * 0.1, 1, i % 3 ? '#b6d9fa40' : '#41ffff60')
      }
  }
  private ground(c: Ctx, g: Chase, cam: number, w: number, t: number) {
    // Rooftops above the service road.
    box(c, 0, 0, w, 326, yard)
    for (let x = Math.floor(cam / 96) * 96 - 96; x < cam + w + 96; x += 96) {
      const sx = x - cam,
        n = Math.abs(Math.floor(x / 96)) % 5
      box(c, sx + 4, 2 + n * 3, 84 - n * 6, 50 - n * 4, n % 2 ? '#172433' : '#1b2938')
      box(c, sx + 4, 2 + n * 3, 84 - n * 6, 2, '#2a3c50')
      for (let i = 0; i < 3; i++) box(c, sx + 12 + i * 22, 14 + n * 3, 10, 8, '#253649')
      if (n === 2) box(c, sx + 70, 10, 3, 3, (t * 2 + x) % 2 < 1 ? red : '#5a1a24')
    }
    // Service road where it exists, a yard of pipes where it does not.
    for (let x = Math.floor(cam / 8) * 8; x < cam + w + 8; x += 8) {
      const sx = x - cam
      const side = bands(x).length > 1 || bands(x)[0][0] < road.verge[0]
      if (side) {
        box(c, sx, road.side[0], 8, road.side[1] - road.side[0], asphalt2)
        if (x % 32 < 16) box(c, sx, 83, 8, 2, paint)
        box(c, sx, road.side[0], 8, 2, amber)
        box(c, sx, road.side[1] - 2, 8, 2, paint)
      } else {
        box(c, sx, road.side[0], 8, road.side[1] - road.side[0], yard)
        if (x % 64 < 8) box(c, sx, road.side[0] + 6, 4, 40, '#1f2e3d')
        box(c, sx, 70, 8, 4, '#24364a')
        box(c, sx, 92, 8, 3, '#1e2d3d')
      }
      // The verge is a wall except at ramps.
      const ramp = layout.ramps.some((r) => x >= r.from && x <= r.to)
      if (ramp) {
        box(c, sx, road.verge[0], 8, road.verge[1] - road.verge[0], asphalt)
      } else {
        box(c, sx, road.verge[0], 8, road.verge[1] - road.verge[0], concrete)
        box(c, sx, road.verge[0] + 3, 8, 2, (x / 8) % 2 ? amber : ink)
        box(c, sx, road.verge[1] - 5, 8, 2, (x / 8) % 2 ? amber : ink)
        if (x % 48 === 0) box(c, sx, road.verge[0] + 9, 6, 14, '#223040')
      }
      // Highway asphalt, edge lines and lane dashes.
      box(c, sx, road.highway[0], 8, road.highway[1] - road.highway[0], asphalt)
      if (x % 40 === 0) box(c, sx + 3, road.highway[0] + 30 + ((x / 40) % 3) * 23, 2, 1, '#26323f')
      box(c, sx, road.highway[0], 8, 2, amber)
      box(c, sx, road.highway[1] - 2, 8, 2, paint)
      if (x % 26 < 14) for (let l = 1; l < road.lanes; l++) box(c, sx, road.highway[0] + l * road.lane - 1, 8, 2, paint)
      // Barrier, then the canal below the highway.
      box(c, sx, road.highway[1], 8, 8, '#3a4756')
      if (x % 24 === 0) box(c, sx, road.highway[1], 3, 8, '#526375')
      box(c, sx, road.highway[1] + 8, 8, 326 - road.highway[1] - 8, '#06141f')
      if ((x * 7 + Math.floor(t * 3)) % 56 === 0) box(c, sx, road.highway[1] + 22 + (x % 40), 6, 1, '#1d4a5c')
    }
    // Ramps carry chevrons pointing along them.
    for (const r of layout.ramps) {
      if (r.to < cam - 20 || r.from > cam + w + 20) continue
      const up = layout.side.some((s) => Math.abs(s.from - r.from) < 5)
      for (let i = 0; i < 4; i++) {
        const x = r.from + 16 + i * 26 - cam,
          y = up ? 132 - i * 5 : 112 + i * 5
        for (let j = 0; j < 5; j++) {
          box(c, x + j, y + (up ? -j : j), 2, 2, cyan)
          box(c, x + j, y + (up ? 10 - j : j - 10) + (up ? -10 : 10), 2, 2, cyan)
        }
      }
      // Paint the lane before the ramp so it can be read at speed.
      if (up)
        for (let k = 0; k < 3; k++) {
          const x = r.from - 150 + k * 40 - cam
          for (let j = 0; j < 6; j++) box(c, x + j * 2, laneY(0) + 4 - j, 2, 2, '#41ffff90')
        }
    }
    // Warnings on the road before each roadblock.
    for (const b of layout.blocks) {
      if (b.kind === 'cones') continue
      for (let k = 1; k <= 3; k++) {
        const x = b.x - 60 - k * 70 - cam
        if (x < -20 || x > w + 20) continue
        for (const lane of b.lanes) {
          const y = laneY(lane)
          for (let j = 0; j < 5; j++) {
            box(c, x + j, y - 5 + j, 2, 1, (t * 4) % 2 < 1 ? amber : '#7a5a10')
            box(c, x + j, y + 5 - j, 2, 1, (t * 4) % 2 < 1 ? amber : '#7a5a10')
          }
        }
      }
    }
    // The exit: a cyan gate across every lane.
    const gx = layout.exit - cam
    if (gx > -60 && gx < w + 60) {
      for (let y = road.side[0]; y < road.highway[1]; y += 8) box(c, gx, y, 6, 6, (y / 8) % 2 ? cyan : white)
      box(c, gx - 4, road.highway[0] - 6, 14, road.highway[1] - road.highway[0] + 12, '#41ffff30')
      c.font = 'bold 12px monospace'
      c.fillStyle = cyan
      c.fillText('EXIT', gx + 12, road.highway[0] + 56)
    }
  }
  private obstacle(c: Ctx, o: Chase['obstacles'][number], cam: number, t: number) {
    const x = Math.round(o.x - cam),
      y = Math.round(o.y)
    if (x < -30 || x > this.canvas.width + 30) return
    const l = x - o.w / 2,
      top = y - o.h / 2
    if (o.broken) {
      for (let i = 0; i < 6; i++) box(c, l + ((i * 7) % 18), top + ((i * 5) % 20), 3, 2, o.kind === 'cones' ? orange : '#8a96a3')
      return
    }
    switch (o.kind) {
      case 'cones':
        for (let i = 0; i < 3; i++) {
          disk(c, x, top + 4 + i * 7, 3, orange)
          box(c, x - 1, top + 3 + i * 7, 2, 2, white)
        }
        break
      case 'wreck':
        box(c, l - 6, top + 2, o.w + 12, o.h - 4, '#24201e')
        box(c, l - 2, top + 5, o.w + 4, o.h - 10, '#3b2c24')
        for (let i = 0; i < 4; i++) box(c, l + i * 4 - 2, top + 4 + ((i * 7 + Math.floor(t * 8)) % 12), 2, 2, i % 2 ? orange : '#ffd27a')
        break
      case 'wall':
        box(c, l, top, o.w, o.h, '#4a5868')
        for (let j = 0; j < o.h; j += 8) box(c, l, top + j, o.w, 4, (j / 8) % 2 ? red : white)
        break
      default:
        box(c, l, top, o.w, o.h, ink)
        for (let j = 1; j < o.h - 1; j += 6) box(c, l + 1, top + j, o.w - 2, 3, (j / 6) % 2 ? red : white)
        box(c, x - 1, top - 3, 3, 3, (t * 5) % 1 < 0.5 ? amber : orange)
    }
  }
  private vehicle(c: Ctx, v: Vehicle, cam: number, t: number, live: boolean) {
    const x = Math.round(v.x - cam),
      y = Math.round(v.y),
      l = x - Math.round(v.w / 2),
      top = y - Math.round(v.h / 2)
    const dead = v.role === 'wreck'
    const color = v.ride === 'Patrol' ? '#e8edf2' : paints[v.id % paints.length]
    // Shadow, then the body.
    box(c, l + 1, top + 2, v.w, v.h, '#00000070')
    if (v.ride === 'Bike') {
      box(c, l, y - 1, v.w, 3, dead ? '#2b2522' : ink)
      box(c, l + 2, y - 2, v.w - 4, 5, dead ? '#3b2c24' : color)
      disk(c, x - 1, y, 2, dead ? '#2b2522' : '#2c3440')
      box(c, l + v.w - 2, y - 1, 2, 2, live ? cyan : '#fff3c2')
    } else if (v.ride === 'Truck') {
      const cab = Math.round(v.w * 0.28)
      box(c, l, top, v.w - cab - 1, v.h, dead ? '#2b2522' : color)
      for (let i = 3; i < v.w - cab - 3; i += 4) box(c, l + i, top + 1, 1, v.h - 2, dead ? '#201a18' : '#00000040')
      box(c, l + v.w - cab, top + 1, cab, v.h - 2, dead ? '#3b2c24' : '#d7dde3')
      box(c, l + v.w - 4, top + 2, 2, v.h - 4, dead ? '#201a18' : '#6fb7d8')
    } else {
      box(c, l, top + 1, v.w, v.h - 2, dead ? '#2b2522' : color)
      box(c, l + 1, top, v.w - 2, v.h, dead ? '#2b2522' : color)
      box(c, l + 5, top + 2, v.w - 11, v.h - 4, dead ? '#201a18' : '#00000038')
      box(c, l + v.w - 7, top + 2, 3, v.h - 4, dead ? '#201a18' : '#7ec3e0')
      box(c, l + 3, top + 2, 2, v.h - 4, dead ? '#201a18' : '#4f7587')
      if (!dead) {
        box(c, l + v.w - 1, top + 1, 1, 2, '#fff3c2')
        box(c, l + v.w - 1, top + v.h - 3, 1, 2, '#fff3c2')
        box(c, l, top + 1, 1, 2, red)
        box(c, l, top + v.h - 3, 1, 2, red)
      }
    }
    if (v.ride === 'Patrol' && !dead) {
      box(c, l + 7, top + 1, v.w - 13, v.h - 2, ink)
      const flip = (t * 8 + v.id) % 2 < 1
      box(c, x - 3, top + 2, 3, v.h - 4, flip ? red : '#3c6dff')
      box(c, x, top + 2, 3, v.h - 4, flip ? '#3c6dff' : red)
      if (!inCover(v)) this.lights(c, v, cam, t)
    }
    if (dead && !this.reduced) {
      for (let i = 0; i < 4; i++) {
        const a = (t * 30 + i * 17 + v.id * 5) % 24
        box(c, x - 4 + i * 3 - a * 0.4, y - a, 4, 3, i % 2 ? '#3a3f46a0' : '#55595fa0')
      }
    }
    if (v.burst > 0 || v.armed > 0) {
      const flame = 6 + Math.round(Math.sin(t * 50) * 2)
      box(c, l - flame, y - 1, flame, 3, orange)
      box(c, l - flame + 2, y, flame - 2, 1, '#ffe27a')
    }
    if (!live && v.armed > 0) {
      // A vehicle left mid-ability: orange corners while it is still dangerous.
      for (const s of [-1, 1]) box(c, x + s * (v.w / 2 + 2) - (s > 0 ? 2 : 0), top - 2, 2, v.h + 4, (t * 14) % 2 < 1 ? orange : white)
    }
    if (!live && v.role === 'empty' && !dead) box(c, x - 1, y - 1, 2, 2, '#5d6b78')
  }
  private lights(c: Ctx, v: Vehicle, cam: number, t: number) {
    const x = Math.round(v.x - cam),
      y = Math.round(v.y)
    const flip = (t * 8 + v.id) % 2 < 1
    c.globalAlpha = 0.22
    disk(c, x - 4, y, 12, flip ? red : '#3c6dff')
    disk(c, x + 4, y, 12, flip ? '#3c6dff' : red)
    c.globalAlpha = 1
  }
  private outline(c: Ctx, v: Vehicle, cam: number, color: string) {
    const x = Math.round(v.x - cam),
      l = x - Math.round(v.w / 2) - 1,
      top = Math.round(v.y - v.h / 2) - 1
    box(c, l, top, v.w + 2, 1, color)
    box(c, l, top + v.h + 1, v.w + 2, 1, color)
    box(c, l, top, 1, v.h + 2, color)
    box(c, l + v.w + 1, top, 1, v.h + 2, color)
  }
  private marker(c: Ctx, v: Vehicle, cam: number, t: number) {
    const x = Math.round(v.x - cam),
      y = Math.round(v.y)
    this.outline(c, v, cam, cyan)
    disk(c, x, y, 3, ink)
    disk(c, x, y, 2, cyan)
    box(c, x, y, 1, 1, white)
    const lift = Math.round(Math.sin(t * 6))
    for (let i = 0; i < 4; i++) box(c, x - 4 + i, y - v.h / 2 - 9 + i + lift, 9 - 2 * i, 1, cyan)
  }
  private brackets(c: Ctx, v: Vehicle, cam: number, selected: boolean, w: number) {
    const x = Math.round(v.x - cam),
      y = Math.round(v.y)
    const color = selected ? cyan : white,
      rx = v.w / 2 + 4,
      ry = v.h / 2 + 4
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        box(c, x + s * rx - (s > 0 ? 1 : 0), y + e * ry - (e > 0 ? 1 : 0), -s * 5, 1, color)
        box(c, x + s * rx - (s > 0 ? 1 : 0), y + e * ry - (e > 0 ? 1 : 0), 1, -e * 4, color)
      }
    if (!selected) return
    const tag = v.ride.toUpperCase()
    c.font = 'bold 9px monospace'
    const size = Math.ceil(c.measureText(tag).width) + 6
    const lx = Math.min(w - size - 1, Math.max(1, x - size / 2)),
      ly = y - ry - 14
    box(c, lx, ly, size, 11, cyan)
    c.fillStyle = ink
    c.fillText(tag, Math.round(lx) + 3, ly + 9)
  }
  // Overpasses, tunnels and the warehouse roof hide what is beneath them.
  private covers(c: Ctx, cam: number, w: number, t: number) {
    for (const k of layout.cover) {
      if (k.to < cam - 10 || k.from > cam + w + 10) continue
      const [a, b] = k.band === 'side' ? [road.side[0] - 6, road.side[1] + 4] : [road.highway[0] - 6, road.highway[1] + 6]
      const x = k.from - cam,
        span = k.to - k.from
      c.globalAlpha = 0.93
      if (k.kind === 'overpass') {
        box(c, x + 4, 0, span, 326, '#00000050')
        box(c, x, 0, span, 326, '#3b4858')
        box(c, x, 0, 3, 326, '#58697c')
        box(c, x + span - 3, 0, 3, 326, '#232d39')
        for (let y = 0; y < 326; y += 10) box(c, x + span / 2 - 1, y, 2, 5, '#a9b8c6')
      } else {
        box(c, x, a, span, b - a, k.kind === 'warehouse' ? '#202b38' : '#121a24')
        box(c, x, a, span, 2, '#3a4a5c')
        box(c, x, b - 2, span, 2, '#0a0f15')
        for (let i = 20; i < span - 10; i += k.kind === 'warehouse' ? 60 : 40) {
          if (k.kind === 'warehouse') box(c, x + i, a + 8, 30, b - a - 16, '#2b3a4c')
          else box(c, x + i, (a + b) / 2 - 1, 8, 2, (t * 3 + i) % 4 < 3 ? '#ffe9a0' : '#7a6a40')
        }
        box(c, x, a, 4, b - a, '#41ffff30')
      }
      c.globalAlpha = 1
    }
  }
  private drone(c: Ctx, g: Chase, cam: number, t: number, body: boolean) {
    const d = g.drone
    if (!d) return
    const x = Math.round(d.x - cam),
      y = Math.round(d.y),
      r = chase.drone.radius
    if (!body) {
      c.globalAlpha = 0.13 + Math.min(0.25, d.on)
      disk(c, x, y, r, d.on > 0 ? '#ffb0b0' : '#e8f4ff')
      c.globalAlpha = 1
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16 + t
        if (i % 2) box(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 1, d.on > 0 ? red : white)
      }
      return
    }
    const hx = x - 16,
      hy = y - 26
    box(c, hx - 5, hy - 2, 10, 5, '#0b1219')
    box(c, hx - 3, hy - 1, 6, 3, '#38475a')
    for (const s of [-1, 1])
      for (const e of [-1, 1]) line(c, hx, hy, hx + s * 8, hy + e * 5, '#5d6f84')
    const spin = Math.floor(t * 30) % 2
    for (const s of [-1, 1]) for (const e of [-1, 1]) box(c, hx + s * 8 - 3, hy + e * 5 - (spin ? 0 : 1), 6, 1, '#a9b8c6')
    box(c, hx - 1, hy + 2, 2, 2, d.on > 0 ? red : '#ffe9a0')
  }
  private effects(c: Ctx, cam: number, delta: number) {
    for (const e of this.bursts) {
      e.age += delta
      const x = e.x - cam,
        y = e.y,
        a = e.age
      if (e.from && a < 0.22) {
        const fx = e.from.x - cam,
          fy = e.from.y
        for (let k = 0; k < 2; k++) {
          let u = fx,
            v = fy
          for (let i = 1; i <= 10; i++) {
            const nx = fx + ((x - fx) * i) / 10,
              ny = fy + ((y - fy) * i) / 10 + (i < 10 ? Math.sin(i * 13 + k * 7 + Math.floor(a * 30) * 5) * (k + 1) * 3 : 0)
            line(c, u, v, nx, ny, k ? cyan : white)
            u = nx
            v = ny
          }
        }
      }
      if (e.cue === 'takedown' || e.cue === 'payback' || e.cue === 'wreck' || e.cue === 'smash') {
        if (a < 0.08) disk(c, x, y, 12, a < 0.04 ? white : '#ffd27a')
        const r = Math.round(a * 140)
        for (let i = 0; i < 20; i++) {
          const ang = (i * Math.PI) / 10
          box(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.7, 3, 3, i % 3 ? orange : white)
        }
      } else if (e.cue === 'crash' || e.cue === 'cones') {
        for (let i = 0; i < 10; i++)
          box(c, x + Math.cos(i * 2.3) * a * 90, y + Math.sin(i * 2.3) * a * 60, 2, 1, i % 2 ? orange : '#ffe27a')
      } else if (e.cue === 'ghost' || e.cue === 'spotted' || e.cue === 'lost' || e.cue === 'empty') {
        const r = Math.round(6 + a * 70)
        const color = e.cue === 'spotted' ? red : cyan
        for (let i = 0; i < 24; i++) {
          const ang = (i * Math.PI) / 12
          box(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 1, 1, color)
        }
      } else if (e.cue === 'near') {
        box(c, x - a * 60, y, 14, 1, white)
      }
    }
    this.bursts = this.bursts.filter((e) => e.age < 0.5)
    let last = Infinity
    for (const e of this.callouts.slice().reverse()) {
      e.age += delta
      c.font = `bold ${e.hot ? 11 : 9}px monospace`
      const text = e.points ? `${e.text} +${Math.round(e.points).toLocaleString('en-US')}` : e.text
      const size = Math.ceil(c.measureText(text).width)
      const x = Math.round(Math.min(this.canvas.width - size - 6, Math.max(6, e.x - cam - size / 2)))
      const y = Math.round(Math.min(last - 14, Math.max(14, e.y - 18 - e.age * 22)))
      last = y
      c.globalAlpha = Math.min(1, (1.1 - e.age) * 5)
      box(c, x - 3, y - (e.hot ? 10 : 8), size + 6, e.hot ? 13 : 11, e.hot ? orange : e.text === 'SPOTTED' || e.text === 'SCANNED' || e.text === 'SPEEDING' ? red : '#03101bd0')
      c.fillStyle = e.hot ? ink : white
      c.fillText(text, x, y)
      c.globalAlpha = 1
    }
    this.callouts = this.callouts.filter((e) => e.age < 1.1)
  }
}
