import { height, machines, pieces, type Body } from '../game/content'
import { isPiece, type Host } from '../game/pieces'
import type { Effect, Run } from '../game/simulation'
import type { Shade } from '../app/ghost'
import { box, cyan, disk, ink, line, orange, red, shards, sprite, white, type Ctx } from './sprites'
import { banner, finale, foreground, props } from './setpieces'
import { deck, factory, obstacle } from './factory'
import { securityArt } from './security'
type Burst = Effect & { age: number }
type Callout = { text: string; points: number; x: number; y: number; age: number; hot: boolean }
export class Renderer {
  c: Ctx
  cam = -110
  floor = 0
  bursts: Burst[] = []
  callouts: Callout[] = []
  trail: { b: Body; x: number; y: number; frame: number }[] = []
  stage = -1
  // Seconds since the last sector or finale title, and the ease into a finale.
  private title = 9
  private closing = 0
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  constructor(public canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d', { alpha: false })!
    this.resize()
  }
  resize() {
    const aspect = this.canvas.clientWidth / this.canvas.clientHeight
    this.canvas.width = Math.max(352, Math.round(326 * aspect))
    this.canvas.height = Math.round(this.canvas.width / aspect)
    this.c.imageSmoothingEnabled = false
  }
  pick(g: Run, e: PointerEvent) {
    const bounds = this.canvas.getBoundingClientRect()
    const sx = bounds.width / this.canvas.width
    const sy = bounds.height / this.canvas.height
    const focus = g.focus
    const distance = (b: Host) => {
      const x = (b.x - this.cam) * sx + bounds.left - e.clientX
      // A press is picked by its head, which hangs above the deck.
      const base = isPiece(b) ? height(b, g.time) + 14 : b.y
      const y = (this.floor - base) * sy + bounds.top - e.clientY
      const h = isPiece(b) ? 0 : machines[b.kind].height
      const center = Math.hypot(x, y - h * 0.6 * sy)
      return b === focus ? Math.min(center, Math.hypot(x, y - (h + 15) * sy)) : center
    }
    return g.hosts
      .filter((b) => distance(b) < Math.max(e.pointerType === 'touch' ? 46 : 26, 30 * sx))
      .sort((a, b) => distance(a) - distance(b))[0]
  }
  add(e: Effect) {
    // Explosions set off together are drawn one after another, so a chain reads as a chain.
    const queued = e.cue === 'blast' ? this.bursts.filter((o) => o.cue === 'blast' && o.age <= 0).length : 0
    this.bursts.push({ ...e, age: queued * -0.07 })
    if (!e.text) return
    const hot = e.cue === 'payback' || e.cue === 'contract'
    const points = e.points ?? 0
    // One blast can pay several times. Fold those into a single readable total.
    const recent = this.callouts.find((o) => o.hot === hot && o.age < 0.25 && Math.abs(o.x - e.x) < 130)
    if (recent) {
      recent.text = e.text
      recent.points += points
      recent.age = 0
      return
    }
    this.callouts.push({ text: e.text, points, x: e.x, y: e.y, age: 0, hot })
    if (this.callouts.length > 4) this.callouts.shift()
  }
  // The cyan name tag over the selected destination.
  private tag(c: Ctx, text: string, x: number, top: number, w: number) {
    c.font = 'bold 10px monospace'
    const size = Math.ceil(c.measureText(text).width) + 8
    const labelX = Math.min(w - size - 1, Math.max(1, x - size / 2))
    const labelY = Math.max(34, top - 22)
    box(c, labelX, labelY, size, 13, cyan)
    c.fillStyle = ink
    c.fillText(text, Math.round(labelX) + 4, labelY + 10)
  }
  // A banked surge: a white ring that breathes around the core.
  private ring(c: Ctx, x: number, y: number, t: number) {
    const r = 6 + Math.round(1 + Math.sin(t * 9))
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + t * 2
      box(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, i % 2 ? white : cyan)
    }
  }
  draw(g: Run, delta: number, shade?: Shade) {
    const c = this.c,
      w = this.canvas.width,
      h = this.canvas.height,
      p = g.player,
      t = g.time
    const aim = p.x - Math.min(156, w * 0.255) + Math.max(0, p.v - 160) * 0.17
    if (this.stage !== g.stage) {
      this.cam = aim
      this.stage = g.stage
      this.bursts = []
      this.callouts = []
      this.trail = []
      this.title = 0
      this.closing = 0
    }
    this.cam = Math.max(p.x - w * 0.58, this.cam + (aim - this.cam) * (1 - Math.exp(-delta * 27)))
    this.floor = Math.round(
      Math.min(h * (matchMedia('(pointer: coarse)').matches ? 0.74 : 0.79), h * 0.51 + 90) +
        Math.max(0, (g.inside ? 0 : p.y) - 60) * 0.07,
    )
    if (g.inside) this.trail = []
    const cam = Math.round(this.cam),
      floor = this.floor
    const shock = this.bursts.find(
      (e) =>
        e.age >= 0 &&
        e.age < 0.14 &&
        (e.cue === 'smash' || e.cue === 'wreck' || e.cue === 'blast' || e.cue === 'crush'),
    )
    c.save()
    if (shock && !this.reduced)
      c.translate(Math.round(Math.sin(shock.age * 87) * 2), Math.round(Math.cos(shock.age * 63) * 2))
    factory(c, cam, floor, g.stage, t)
    const ending = g.frontier >= g.map.finale
    if (ending && !this.closing) this.title = 0
    if (ending) this.closing = Math.min(1, this.closing + delta * 0.9 + 0.0001)
    props(c, cam, floor, g.stage, t)
    // The convoy drives on the near side of the fog. The other two stay behind it.
    if (ending && g.stage !== 1) finale(c, g, cam, floor, t, this.closing, this.reduced)
    deck(c, cam, floor, g.stage)
    if (ending && g.stage === 1) finale(c, g, cam, floor, t, this.closing, this.reduced)
    const available = g.hosts,
      focus = g.focus
    for (const o of g.map.walls) obstacle(c, o, cam, floor, t, available.includes(o))
    const goal = Math.round(g.map.end - cam)
    if (goal < w) {
      box(c, goal, 0, 4, floor, cyan)
      for (let j = 0; j < floor; j += 12) box(c, goal + 6, j, 4, 6, white)
    }
    if (!this.reduced) {
      if (g.heat >= 75) {
        box(c, 0, floor - 3, w, 2, '#5bffffb0')
        box(c, 0, 0, w, h, '#39ffff0b')
      }
      // Inside a press the signal is still, so the streaks stop.
      for (let i = 0; i < (g.inside ? 0 : (p.v - 145) * 0.14) + g.heat * 0.12; i++) {
        const x = w - ((i * 127.5 + t * (p.v * 2.3 + i)) % w)
        box(c, x, floor - 6 - ((i * 47) % 172), 6 + g.heat * 0.26, 1, i % 4 ? '#b6d9fa63' : '#31ffffa0')
      }
      c.save()
      this.trail.forEach(({ b, x, y, frame }, i) => {
        c.globalAlpha = (i + 1) * 0.045
        sprite(c, b.kind, x - cam, floor - y, frame)
        box(c, x - cam - 13, floor - y - 15, 24, 6, cyan)
      })
      c.restore()
    }
    if (shade) {
      const x = Math.round(shade.x - cam),
        y = Math.round(floor - shade.y)
      sprite(c, shade.kind, x, y, t * 24, true)
      c.font = 'bold 8px monospace'
      c.fillStyle = '#c3a6ff'
      c.fillText('BEST', x - 10, y - machines[shade.kind].height - 5)
    }
    for (const b of [...g.map.bodies.filter((b) => b !== p), ...(g.inside ? [] : [p])]) {
      if (b.x < cam - 38 || b.x > cam + w + 38) continue
      const x = Math.round(b.x - cam),
        y = Math.round(floor - b.y)
      const spec = machines[b.kind],
        top = y - spec.height
      const live = b === p
      if (b.dead) {
        disk(c, x, y - 13, 7, cyan)
        disk(c, x, y - 13, 5, ink)
        disk(c, x, y - 13, 3, white)
        continue
      }
      const frame = b.kind === 'Runner' && !b.ground ? 2 : t * (b.v ? b.v / 8 : b.kind === 'Drone' ? 18 : 0)
      if (live && delta) {
        this.trail.push({ x: b.x, y: b.y, b, frame })
        if (this.trail.length > (g.heat >= 75 ? 9 : 5)) this.trail.shift()
      }
      if (live || b.drive) {
        const color = live ? cyan : orange
        const length = 13 + Math.floor((b.v - 140) * 0.28)
        for (let i = 0; i < 4; i++) {
          box(c, x - length - 4 - i * 3, y - 10 - i * 3, length, 1, i % 2 ? color : color + '88')
        }
        if (b.drive) box(c, x - 29, y - 9, 18, 3, orange)
        if (b.latched)
          for (const offset of [-10, 10]) line(c, x + offset, top, x + offset, floor - 127, '#ff8df9')
        if (b.kind === 'Drone' && g.held && b.fuel > 0) {
          for (const side of [-1, 1]) box(c, x + side * 9 - 1, y - 4, 3, 9 + Math.sin(50 * t) * 4, cyan)
        }
      }
      if (!live && b.armed > 0) {
        // A live, abandoned chassis: orange outline and a shrinking fuse.
        c.globalAlpha = 1
        for (const s of [-1, 1]) box(c, x + s * 18, y - 22, 2, 20, (t * 14) % 2 < 1 ? orange : white)
        box(c, x - 14, top - 6, Math.min(28, b.armed * 20), 2, orange)
      } else if (!live && !b.lock && !available.includes(b)) c.globalAlpha = b.used ? 0.56 : 0.76
      sprite(c, b.kind, x, y, frame)
      c.globalAlpha = 1
      if (b.lock) securityArt(c, x, y, b.lock, b.lock.victim === p, b.x, b.y)
      if (live) {
        if (b.kind === 'Racer' || b.kind === 'Demolisher') {
          for (let i = 0; i < (b.drive ? 11 : 3); i++)
            box(
              c,
              x - 12 - ((i * 13 + t * 220) % 32),
              y - ((i * 7 + t * 36) % 6),
              3,
              1,
              i % 3 ? orange : white,
            )
        }
        if (g.surge) this.ring(c, x, y - Math.round(spec.height * 0.56), t)
        disk(c, x, y - Math.round(spec.height * 0.56), 4, ink)
        disk(c, x, y - Math.round(spec.height * 0.56), 3, cyan)
        box(c, x - 1, y - Math.round(spec.height * 0.56) - 1, 3, 3, white)
        for (let i = 0; i < 5; i++) box(c, x - 5 + i, top - 11 + i, 11 - 2 * i, 1, cyan)
        // Phase: four violet ticks while a pass is ready, a solid frame while it is in use.
        if (g.mods.includes('Phase') && (g.time >= g.phaseReady || g.time < g.phaseUntil)) {
          const mid = y - Math.round(spec.height * 0.56)
          const size = g.time < g.phaseUntil ? 9 : 2
          for (const a of [-1, 1]) {
            box(c, x + a * 8 - (a > 0 ? 1 : 0), mid - Math.floor(size / 2), 2, size, '#c3a6ff')
            box(c, x - Math.floor(size / 2), mid + a * 8 - (a > 0 ? 1 : 0), size, 2, '#c3a6ff')
          }
        }
      } else if (available.includes(b)) {
        const selected = focus === b
        const color = selected ? cyan : white
        const radius = b.kind === 'Racer' ? 23 : 19
        for (const s of [-1, 1])
          for (const end of [-1, 1]) {
            const u = x + s * radius,
              v = end < 0 ? top - 4 : y + 2
            box(c, u, v, -s * 7, 2, color)
            box(c, u, v, 2, -end * 6, color)
          }
        if (selected) this.tag(c, b.lock ? 'HIJACK' : b.kind.toUpperCase(), x, top, w)
      }
    }
    for (const o of g.map.walls) {
      if (!o.wired || o.x < cam - 40 || o.x > cam + w + 40) continue
      const x = Math.round(o.x - cam),
        head = floor - Math.round(height(o, t)) - 29
      if (g.inside?.piece === o) {
        // The signal sits in the press head with its window shrinking above.
        const mid = head + 10
        disk(c, x, mid, 6, ink)
        disk(c, x, mid, 4, cyan)
        box(c, x - 1, mid - 1, 3, 3, white)
        for (let i = 0; i < 5; i++) box(c, x - 5 + i, head - 12 + i, 11 - 2 * i, 1, cyan)
        const left = g.inside.dropped ? 0 : (g.inside.until - g.time) / pieces.press.window
        box(c, x - 20, head - 18, 40, 3, ink)
        box(c, x - 19, head - 17, Math.max(0, 38 * left), 1, cyan)
      } else if (available.includes(o)) {
        const selected = focus === o
        const color = selected ? cyan : white
        for (const s of [-1, 1])
          for (const end of [-1, 1]) {
            const u = x + s * (o.w / 2 + 5),
              v = end < 0 ? head - 4 : head + 31
            box(c, u, v, -s * 7, 2, color)
            box(c, u, v, 2, -end * 6, color)
          }
        if (selected) this.tag(c, 'PRESS', x, head, w)
      }
    }
    for (const e of this.bursts) {
      e.age += delta
      if (e.age < 0) continue
      const x = e.x - cam,
        y = floor - e.y
      if (e.from && e.age < 0.2) {
        if (e.age < 0.115) box(c, 0, floor - 3, w, 3, '#57ffff')

        const a = e.from.x - cam,
          b = floor - e.from.y
        const front = Math.min(1, e.age * 12)
        if (!this.reduced) {
          const head = a + (x - a) * front,
            up = b + (y - b) * front
          line(c, head - 24, up, head, up, cyan, 3)
          disk(c, head, up, 5, white)
        }
        for (let k = 0; k < 3; k++) {
          let u = a,
            v = b
          for (let i = 1; i <= 14; i++) {
            const next = a + ((x - a) * i) / 14
            const jolt = Math.sin(i * 19 + k * 11 + Math.floor(e.age * 30) * 7) * (k + 1) * 4
            const up = b + ((y - b) * i) / 14 + (i === 14 ? 0 : jolt)
            line(c, u, v, next, up, k === 0 ? white : cyan, k === 0 ? 2 : 1)
            u = next
            v = up
          }
        }
      }
      if (e.cue === 'payback' || e.cue === 'contract') continue
      if (e.cue === 'slam' || e.cue === 'pulse' || e.cue === 'blast' || e.cue === 'crush') {
        const big = e.cue === 'blast' || e.cue === 'crush'
        const r = Math.round(e.age * (e.cue === 'pulse' ? 420 : big ? 330 : 200))
        const tone = big ? orange : e.cue === 'pulse' ? '#f59bff' : white
        if (big && e.age < 0.1) disk(c, x, y, 34, e.age < 0.05 ? white : '#ffd27a')
        for (let i = 0; i < 40; i++) {
          const a = (i * Math.PI) / 20
          box(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (big ? 1 : 0.6), big ? 5 : 3, big ? 5 : 2, tone)
        }
      }
      if (e.cue === 'wreck' && e.kind) shards(c, e.kind, x, y, e.age, floor)
      const impact = e.cue === 'smash' || e.cue === 'wreck' || e.cue === 'blast' || e.cue === 'crush'
      const color = impact ? orange : cyan
      const age = e.age
      if (age < 0.065) disk(c, x, y, impact ? 14 : 7, white)
      for (let i = 0; i < (impact ? 38 : 16); i++) {
        const speed = 28 + ((i * 37) % 152)
        const px = x + Math.cos(i * 2.4) * age * speed
        const py = y + Math.sin(i * 2.4) * age * speed + age * age * 156
        if (py < floor) box(c, px, py, age < 0.22 ? 4 : 2, impact ? 2 : 1, i % 4 ? color : white)
      }
    }
    this.bursts = this.bursts.filter((e) => e.age < 0.46)
    let last = Infinity
    for (const e of this.callouts.slice().reverse()) {
      e.age += delta
      c.font = `bold ${e.hot ? 13 : 10}px monospace`
      const text = `${e.text} +${e.points.toLocaleString('en-US')}`
      const size = Math.ceil(c.measureText(text).width)
      const x = Math.round(Math.min(w - size - 6, Math.max(6, e.x - cam - size / 2)))
      const y = Math.round(Math.min(last - 17, Math.max(72, floor - e.y - 34 - e.age * 26)))
      last = y
      c.globalAlpha = Math.min(1, (0.95 - e.age) * 5)
      box(c, x - 3, y - (e.hot ? 11 : 9), size + 6, e.hot ? 15 : 12, e.hot ? orange : '#03101bd0')
      c.fillStyle = e.hot ? ink : white
      c.fillText(text, x, y)
      c.globalAlpha = 1
    }
    this.callouts = this.callouts.filter((e) => e.age < 0.93)
    foreground(c, cam, floor)
    this.title += delta
    if (this.title < 2)
      banner(
        c,
        this.title,
        ending ? g.sector.finale : g.sector.name,
        ending ? 'FINAL STRETCH' : 'SECTOR 0' + (g.stage + 1),
        g.sector.color,
      )
    c.restore()
  }
}
