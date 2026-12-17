import type { Run } from '../game/simulation'
import { box, cyan, disk, ink, line, orange, red, steel, white, type Ctx } from './sprites'
const shade = '#0a1523',
  plate = '#233445',
  lamp = '#ffe897'
// A repeatable 0 to 1 value, so scenery stays put without touching the run seed.
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
// Working machinery between the pillars and the play surface.
export function props(c: Ctx, cam: number, floor: number, stage: number, t: number) {
  const w = c.canvas.width,
    step = 412,
    shift = cam * 0.67
  for (let n = Math.floor(shift / step) - 1; n <= (shift + w) / step + 1; n++) {
    const x = Math.round(n * step - shift + 150)
    if (x < -130 || x > w + 130) continue
    if (stage === 0) welder(c, x, floor, t + n * 1.7)
    else if (stage === 1) containers(c, x, floor, n)
    else sentry(c, x, floor, t + n, n)
  }
}
function welder(c: Ctx, x: number, floor: number, t: number) {
  const reach = Math.sin(t * 1.3),
    elbow = [x + 22 + reach * 9, floor - 92 + reach * 5],
    tip = [x + 58 + reach * 6, floor - 60 + Math.sin(t * 2.1) * 9]
  box(c, x - 12, floor - 45, 26, 9, shade)
  box(c, x - 9, floor - 44, 20, 2, steel)
  for (const [a, b, d, e] of [
    [x, floor - 48, elbow[0], elbow[1]],
    [elbow[0], elbow[1], tip[0], tip[1]],
  ]) {
    line(c, a - 3, b, d - 3, e, shade, 8)
    line(c, a - 1, b + 1, d - 1, e + 1, '#8a5a24', 4)
    line(c, a - 1, b + 1, d - 1, e + 1, '#d08a34', 1)
  }
  disk(c, elbow[0], elbow[1] + 3, 5, shade)
  disk(c, elbow[0], elbow[1] + 3, 2, orange)
  box(c, x + 40, floor - 44, 42, 6, shade)
  box(c, x + 41, floor - 44, 40, 2, plate)
  if (Math.sin(t * 3.1) < -0.1) return
  box(c, tip[0] - 2, tip[1] + 6, 4, 4, white)
  for (let i = 0; i < 9; i++) {
    const age = (t * 2.2 + noise(i)) % 1
    const u = tip[0] + (noise(i + 4) - 0.5) * 44 * age,
      v = tip[1] + 8 + age * age * 34 - age * 10
    box(c, u, v, 2, 1, i % 3 ? orange : lamp)
  }
}
function containers(c: Ctx, x: number, floor: number, n: number) {
  const colors = ['#7d3524', '#2c5b63', '#6b5626', '#3d4663']
  for (let i = 0; i < 3 + (n & 1); i++) {
    const u = x + (i % 2) * 58 - (i > 1 ? 14 : 0),
      v = floor - 60 - (i > 1 ? 23 : 0)
    box(c, u, v, 56, 22, shade)
    box(c, u + 1, v + 1, 54, 20, colors[Math.floor(noise(n * 5 + i) * 4)])
    for (let j = 4; j < 52; j += 5) box(c, u + j, v + 3, 1, 16, '#0005')
    box(c, u + 1, v + 1, 54, 1, '#ffffff40')
    if (noise(n + i * 3) > 0.45) box(c, u + 8, v + 7, 15, 6, '#e6d3a180')
  }
}
function sentry(c: Ctx, x: number, floor: number, t: number, n: number) {
  const y = floor - 128
  box(c, x - 2, 0, 5, y, shade)
  box(c, x - 1, 0, 1, y, steel)
  box(c, x - 13, y, 27, 12, shade)
  box(c, x - 12, y + 1, 25, 3, plate)
  disk(c, x, y + 12, 6, shade)
  const aim = Math.sin(t * 1.4) * 0.8
  line(c, x, y + 12, x + Math.sin(aim) * 15, y + 12 + Math.cos(aim) * 15, steel, 3)
  disk(c, x, y + 12, 2, red)
  // A wall of monitors cycling alerts.
  for (let i = 0; i < 3; i++) {
    const u = x + 62 + i * 25
    box(c, u, floor - 88, 23, 17, shade)
    const on = (Math.floor(t * 2) + i + n) % 4
    box(c, u + 2, floor - 86, 19, 13, on ? '#3b1020' : '#8c1931')
    if (on)
      for (let j = 0; j < 3; j++)
        box(c, u + 4, floor - 84 + j * 4, 5 + ((i * 7 + j * 5 + on * 3) % 10), 1, red)
    else box(c, u + 10, floor - 84, 3, 6, white)
  }
}
// The closing stretch of each sector. k eases from 0 to 1 on entry.
export function finale(c: Ctx, g: Run, cam: number, floor: number, t: number, k: number, reduced: boolean) {
  const w = c.canvas.width
  if (g.stage === 0) {
    // Line collapse: molten metal and loose girders coming down behind the deck.
    for (let i = 0; i < 4; i++) {
      const x = Math.round((((i * 213 - cam * 0.5) % 852) + 852) % 852) - 60
      const pour = (floor - 30) * Math.min(1, k * 1.4)
      box(c, x - 13, 0, 34, pour, '#ff5a1c22')
      box(c, x - 6, 0, 20, pour, '#ff6a2450')
      box(c, x, 0, 8, pour, '#ff9a3c')
      box(c, x + 2, 0, 3, pour, '#fff0b8')
      box(c, x - 14, 0, 36, 13, shade)
      box(c, x - 12, 10, 32, 2, orange)
      for (let j = 0; j < 14; j++) {
        const age = (t * 1.8 + noise(i * 9 + j)) % 1
        box(
          c,
          x + 3 + (noise(j + i) - 0.5) * 110 * age,
          pour - Math.sin(age * 3.1) * 34,
          3,
          2,
          j % 3 ? orange : lamp,
        )
      }
    }
    for (let i = 0; i < 5; i++) {
      const age = (t * 0.7 + noise(i * 3)) % 1.5
      const x = Math.round((((i * 171 - cam * 0.6) % 855) + 855) % 855) - 80
      const y = age * age * 340 - 60
      if (y > floor - 8) continue
      for (let j = -1; j <= 1; j += 2)
        line(c, x, y + j * 4, x + 46, y + Math.sin(i * 4 + t * 2) * 20 + j * 4, j < 0 ? steel : shade, 3)
    }
    box(c, 0, 0, w, floor, `rgba(255,80,20,${(0.09 * k).toFixed(3)})`)
  } else if (g.stage === 1) {
    // Convoy raid: armored haulers keep pace while a gunship sweeps the deck.
    for (let i = 0; i < 3; i++) {
      const x = Math.round((((i * 300 + t * 46 - cam * 0.12) % 900) + 900) % 900) - 170
      const y = floor - 46 + Math.round(Math.sin(t * 17 + i) * 0.7)
      box(c, x, y - 28, 92, 27, shade)
      box(c, x + 2, y - 26, 88, 7, '#54303a')
      box(c, x + 2, y - 19, 88, 14, '#33242f')
      box(c, x + 94, y - 22, 30, 21, shade)
      box(c, x + 96, y - 20, 20, 8, '#9fdcec')
      box(c, x + 96, y - 10, 26, 6, '#54303a')
      for (let j = 0; j < 6; j++)
        box(c, x + 8 + j * 14, y - 16, 8, 2, (j + Math.floor(t * 9)) % 6 ? '#70404a' : red)
      for (const u of [12, 30, 76, 108]) {
        disk(c, x + u, y, 6, shade)
        disk(c, x + u, y, 3, steel)
      }
      for (let j = 0; j < 66; j += 3) box(c, x + 124 + j, y - 8 - j * 0.12, 3, 3 + j * 0.24, '#ffe89720')
    }
    const x = w * 0.55 + Math.sin(t * 0.8) * w * 0.26,
      y = 62 + Math.sin(t * 1.9) * 5 - (1 - k) * 110,
      aim = Math.sin(t * 1.1) * 90
    for (let j = 0; j < floor - y; j += 3)
      box(c, x + (aim * j) / (floor - y) - j * 0.13, y + 9 + j, 4 + j * 0.26, 3, '#ffe8971a')
    box(c, x - 24, y - 4, 48, 13, shade)
    box(c, x - 22, y - 3, 42, 4, '#5a3a44')
    box(c, x - 46, y - 2, 24, 4, shade)
    box(c, x + 8, y - 1, 11, 5, '#9fdcec')
    const spin = Math.abs(Math.sin(t * 31)) * 34
    box(c, x - spin, y - 9, spin * 2, 2, steel)
    box(c, x - 1, y - 8, 3, 5, shade)
    disk(c, x, y + 9, 3, lamp)
  } else {
    // Full lockdown: blast shutters drop in sequence under red strobes.
    for (let i = 0; i < 6; i++) {
      const x = Math.round((((i * 148 - cam * 0.42) % 888) + 888) % 888) - 120
      const drop = Math.min(1, Math.max(0, k * 2.4 - i * 0.22)) * (floor - 46)
      box(c, x, 0, 92, drop, shade)
      for (let y = drop % 13; y < drop; y += 13) {
        box(c, x + 2, y, 88, 9, '#2a2636')
        box(c, x + 2, y, 88, 1, '#5b4658')
      }
      box(c, x, drop - 7, 92, 7, shade)
      for (let j = 0; j < 86; j += 12) box(c, x + 2 + j, drop - 5, 7, 3, red)
    }
    const strobe = reduced ? 0.35 : Math.max(0, Math.sin(t * 5.2))
    box(c, 0, 0, w, floor, `rgba(255,20,60,${(0.13 * k * strobe).toFixed(3)})`)
    for (let i = 0; i < 3; i++) {
      const x = Math.round((((i * 296 - cam * 0.67) % 888) + 888) % 888) - 60
      box(c, x - 8, 0, 16, 9, shade)
      disk(c, x, 11, 5, strobe > 0.5 ? white : red)
      const a = t * 4 + i
      for (let j = 8; j < 74; j += 3)
        for (const s of [0, Math.PI])
          box(c, x + Math.cos(a + s) * j, 11 + Math.abs(Math.sin(a + s)) * j * 0.5, 3, 3, '#ff285528')
    }
  }
}
// Out-of-focus pipework in front of the play surface, kept clear of the lanes.
export function foreground(c: Ctx, cam: number, floor: number) {
  const { width: w, height: h } = c.canvas,
    step = 620,
    shift = cam * 1.45
  for (let n = Math.floor(shift / step); n <= (shift + w) / step; n++) {
    const x = Math.round(n * step - shift)
    box(c, x, 0, 118, 11, '#03080fe8')
    box(c, x + 16, 11, 9, 13, '#03080fe8')
    box(c, x + 90, 11, 9, 8, '#03080fe8')
    const y = floor + 33
    box(c, x + 240, y, 150, h - y, '#03080fd0')
    box(c, x + 240, y, 150, 2, '#1c3242')
    for (let i = 0; i < 4; i++) box(c, x + 254 + i * 34, y - 6, 10, 6, '#03080fd0')
  }
}
export function banner(c: Ctx, age: number, title: string, label: string, color: string) {
  const w = c.canvas.width,
    h = c.canvas.height
  const open = Math.min(1, age * 7, (2 - age) * 6)
  if (open <= 0) return
  // Between the HUD and the highest flight lane, so it never covers a target.
  const y = Math.min(86, Math.round(h * 0.27)),
    tall = Math.round(13 * open)
  box(c, 0, y - tall, w, tall * 2, '#020912c8')
  box(c, 0, y - tall, w, 2, color)
  box(c, 0, y + tall - 2, w, 2, color)
  if (open < 0.8) return
  const slide = Math.round(Math.max(0, 0.3 - age) * 220 + age * 7)
  c.textBaseline = 'middle'
  c.font = 'bold 9px monospace'
  const lead = c.measureText(label).width + 12
  c.font = 'italic 900 21px "Barlow Condensed", sans-serif'
  const name = title.toUpperCase()
  const x = Math.round((w - c.measureText(name).width - lead) / 2) - 8 + slide
  c.fillStyle = white
  c.fillText(name, x + lead, y + 1)
  c.font = 'bold 9px monospace'
  c.fillStyle = color
  c.fillText(label, x, y)
  c.textBaseline = 'alphabetic'
  for (let i = 0; i < 9; i++) {
    const u = ((i * 92 - age * 260) % (w + 40)) + (i * 92 - age * 260 < 0 ? w + 40 : 0)
    box(c, u, y - tall - 3, 18, 1, i % 2 ? color : cyan)
    box(c, w - u, y + tall + 2, 18, 1, color)
  }
  box(c, 0, y + tall, w, 1, ink)
}
