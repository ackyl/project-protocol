import { box, cyan, ink, orange, red, white, type Ctx } from '../render/sprites'
import { glow, gold, texture } from './light'
import type { Mover } from './sim'

// Paint, sunlit edge and shaded panel. Reserve taxi gold for the signal.
const liveries = [
  ['#ffac14', '#fff183', '#b74410'],
  ['#3585ef', '#81e6ff', '#2646a4'],
  ['#eef2ff', '#ffffff', '#8383ad'],
  ['#ff334f', '#ffaf86', '#a01843'],
  ['#1bc788', '#8dffcb', '#07676c'],
  ['#ad61ed', '#ffc6ff', '#643298'],
  ['#13bbdf', '#97fffe', '#2157a2'],
  ['#ff662e', '#ffd472', '#ae3048'],
  ['#343963', '#7883b6', '#202243'],
  ['#333049', '#5d5161', '#131022'],
]
// Half silhouettes, reflected along the chassis centre line.
const coupe = [
  '  dddd',
  ' hhhpp',
  'dWWdpp',
  'dhppsp',
  'dhpppp',
  'dpdddd',
  'dsBbbb',
  'dsbbgg',
  'dgkkkk',
  'kphhhh',
  'dppppp',
  'dspppp',
  'dspppp',
  'kpsppp',
  'dpdddd',
  'dpgkkk',
  'dpgkkk',
  'dphhhh',
  'dppppp',
  'dRRdkk',
  ' sssll',
  '  dddd',
]
const bike = [' k', ' k', ' W', 'ph', 'dd', 'gg', 'kk', 'pp', 'hh', 'sp', 'dd', ' R', ' k', ' k'].map(
  (row, i) => (i === 5 || i === 6 ? 'hp' : i > 2 && i < 11 ? ' s' : '  ') + row,
)
const cab = ['  dddddd', ' hhhhhhh', 'dWWppppp', 'dsBbbbbb', 'dsgggggg', 'dpkkkkkk', 'dphhhhhh', 'dspppppp', 'dsssssss', ' kkkkkkk']
const train = ['   ddddd', '  hhhhhh', ' pWWpppp', 'dpBBBBBB', 'dsgggggg', 'dpkkkkkk', 'dphhhhhh', 'dpssssss']

const sprites = new Map<string, HTMLCanvasElement>()
function chassis(m: Mover, live: boolean, burnt: boolean) {
  const vehicle = m.kind
  const index = burnt ? 9 : vehicle === 'Patrol' ? 2 : live ? 0 : 1 + (m.id % 8)
  const key = vehicle + index + m.front
  const cached = sprites.get(key)
  if (cached) return cached
  const [p, h, s] = liveries[index]
  const colors: Record<string, string> = {
    p,
    h,
    s,
    d: '#100d25',
    k: '#1a1c32',
    B: '#c9ffff',
    b: '#6ebde3',
    g: '#324575',
    W: '#fffeda',
    R: '#ff304b',
    l: '#b3b7d5',
  }
  const rail = vehicle === 'Train',
    truck = vehicle === 'Truck',
    small = vehicle === 'Bike'
  const w = rail || truck ? 16 : small ? 8 : 12,
    height = rail ? 40 : truck ? 36 : small ? 14 : 22
  const sprite = texture(w * 2, height * 2, (c) => {
    c.scale(2, 2)
    const rows = rail ? (m.front ? train : []) : truck ? cab : small ? bike : coupe
    rows.forEach((row, y) =>
      [...row].forEach((k, x) => {
        if (k === ' ') return
        const color = burnt ? '#292439' : colors[k]
        box(c, x, y, 1, 1, color)
        box(c, w - 1 - x, y, 1, 1, color)
      }),
    )
    if (rail || truck) {
      const top = rows.length
      box(c, 0, top, w, height - top, ink)
      box(c, 1, top + 1, w - 2, height - top - 3, rail ? '#515e7b' : p)
      box(c, 1, top + 1, 1, height - top - 3, rail ? '#9bd3e4' : h)
      box(c, w - 2, top + 1, 1, height - top - 3, rail ? '#ff7e33' : s)
      for (let i = top + 2; i < height - 3; i += 3) {
        box(c, 3, i, w - 6, 1, '#0b092e66')
        box(c, 3, i + 1, w - 6, 1, '#ffffff34')
      }
      if (rail) {
        for (const y of [top + 4, height - 12]) {
          box(c, 4, y, 8, 7, '#222341')
          box(c, 5, y + 1, 6, 5, '#818aab')
          for (let j = 0; j < 3; j++) box(c, 6, y + 1 + 2 * j, 4, 1, '#272e50')
        }
      }
      for (const x of [1, w - 4]) box(c, x, height - 2, 3, 1, red)
    }
    if (!small && !rail && !truck && !burnt) {
      c.fillStyle = '#ffffff99'
      c.fillRect(2, 6, 5, 0.5)
      c.fillRect(1, 2, 0.5, 15)
      c.fillStyle = '#1a1544ae'
      c.fillRect(10, 3, 0.75, 15)
      if (index % 2 || live) box(c, 2, 17, 8, 1, '#292343')
      if (vehicle === 'Patrol') box(c, 1, 9, 10, 6, ink)
    }
    if (burnt) box(c, 1, 1, w - 2, height - 2, '#140f1ce0')
  })
  sprites.set(key, sprite)
  return sprite
}

const headlight = texture(52, 80, (c) => {
  for (let j = 0; j < 80; j++) {
    const half = 26 - j * 0.27
    const beam = c.createLinearGradient(26 - half, 0, 26 + half, 0)
    beam.addColorStop(0, 'transparent')
    beam.addColorStop(0.5, 'white')
    beam.addColorStop(1, 'transparent')
    c.fillStyle = beam
    c.fillRect(0, j, 52, 1)
  }
  // Apply the longitudinal falloff to the completed cone in one pass.
  c.globalCompositeOperation = 'source-in'
  const g = c.createLinearGradient(0, 0, 0, 80)
  g.addColorStop(0, '#69bcff00')
  g.addColorStop(0.7, '#78caff58')
  g.addColorStop(1, '#d1fbffdd')
  c.fillStyle = g
  c.fillRect(0, 0, 52, 80)
})

export function vehicle(c: Ctx, m: Mover, x: number, y: number, t: number, live: boolean, reduced: boolean) {
  const dead = m.role === 'wreck' && m.burnt
  const sprite = chassis(m, live, dead)
  const across = m.dir || (m.jack > 0 ? 1 : 0)
  const w = across ? m.h : m.w,
    h = across ? m.w : m.h
  const small = m.kind === 'Bike'
  const boost = m.burst > 0 || m.air > 0
  const lift = m.air > 0 ? 3 : 0
  const tail = h / 2,
    nose = -tail - lift
  c.save()
  c.translate(x, y)
  c.rotate((across * Math.PI) / 2)
  c.fillStyle = '#00021899'
  c.fillRect(-w / 2 + 1, nose + 2 + lift, w, h)
  if (!dead) {
    if (live) glow(c, 0, 1, w * 2.5, h * 1.6, cyan, 0.7)
    const beams = small ? [0] : [-1, 1]
    for (const side of beams) {
      const u = side * (w / 2 - 2)
      if (m.kind !== 'Train' || m.front) {
        c.drawImage(headlight, u - 9, nose - 31, 18, 33)
        glow(c, u, nose, 7, 8, '#b9edff', 0.85)
      }
      glow(c, u, tail, 6, 11, red, 0.77)
      if (!reduced && m.speed > 0) {
        c.fillStyle = boost ? cyan : '#ff265990'
        c.fillRect(u - 0.5, tail - 2, 1, boost ? 29 : live ? 11 : 5)
      }
      if (boost) {
        const size = reduced ? 14 : 20 + 4 * Math.sin(t * 42 + side)
        glow(c, u, tail + 7, 10, size, cyan)
        box(c, u - 1, tail, 3, size * 0.68, cyan)
        box(c, u - 1, tail, 2, size * 0.42, white)
        if (!reduced)
          for (let j = 0; j < 6; j++) {
            const f = (t * 3 + j * 0.37) % 1
            c.globalAlpha = 1 - f
            c.fillStyle = j % 2 ? white : cyan
            c.fillRect(u + (side || 1) * f * (j + 1), tail + 8 + f * 35, 0.65, 3)
          }
        c.globalAlpha = 1
      }
    }
  }
  c.imageSmoothingEnabled = false
  c.drawImage(sprite, -w / 2, nose, w, h)
  c.imageSmoothingEnabled = true
  if (m.kind === 'Patrol' && !dead) {
    const flip = !reduced && (t * 8 + m.id) % 2 < 1
    for (const side of [-1, 1]) {
      const color = side > 0 === flip ? red : '#305aff'
      glow(c, side * 6, 0, 23, 18, color, 0.84)
      glow(c, side * 4, 0, 21, 3, color)
      box(c, side * 3 - 2, -1, 4, 2, color)
      box(c, side * 3 - 1, -1, 2, 1, white)
    }
  }
  if (dead && !reduced) {
    glow(c, 0, 0, 10, 13, gold)
    for (let i = 0; i < 6; i++) {
      const a = (t * 26 + i * 5 + m.id * 7) % 26
      box(c, -4 + i + a * 0.25, -a, 4, 4, i % 2 ? '#38304e90' : '#4a4a5a90')
      box(c, i - 3, -a * 0.3, 1, 2, i % 2 ? orange : '#fffba4')
    }
  }
  if (!live && m.role === 'loose' && m.armed > 0)
    for (const side of [-1, 1]) box(c, side * (w / 2 + 2), -h / 2 - 2, -side * 2, h + 4, !reduced && (t * 14) % 2 < 1 ? white : orange)
  c.restore()
}

export function aircraft(c: Ctx, x: number, y: number, t: number, heli: boolean, live: boolean) {
  const color = heli ? red : live ? cyan : '#bcfa5e'
  c.save()
  c.translate(x, y)
  const size = heli ? 1 : 0.6
  c.scale(size, size)
  glow(c, 8, 16, 24, 18, '#000012', 0.9)
  if (heli) {
    box(c, -2, 7, 4, 16, '#171932')
    box(c, -6, 20, 12, 2, '#7983a5')
    box(c, -12, -3, 24, 7, ink)
    for (const s of [-1, 1]) {
      box(c, s * 9 - 2, -6, 4, 13, '#606d87')
      box(c, s * 9 - 2, 4, 4, 2, red)
    }
  } else {
    c.save()
    c.rotate(Math.PI / 4)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      box(c, 0, -2, 15, 4, '#8796c4')
      box(c, 12, -4, 5, 8, ink)
      box(c, 13, -3, 3, 6, color)
    }
    c.restore()
  }
  box(c, -6, -9, 12, 20, '#111632')
  box(c, -5, -10, 10, 19, '#737e9d')
  box(c, -4, -8, 8, 6, '#1c3152')
  box(c, -4, -8, 8, 2, '#8addff')
  box(c, -3, 1, 6, 7, ink)
  glow(c, 0, 3, 17, 17, color, 0.8)
  box(c, -2, 1, 4, 4, color)
  box(c, -1, 2, 2, 2, white)
  for (let i = 0; i < (heli ? 1 : 4); i++) {
    c.save()
    if (!heli) c.translate(i % 2 ? 10 : -10, i < 2 ? -10 : 10)
    const r = heli ? 20 : 6
    c.rotate(t * 32 + i)
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2)
      box(c, 0, 0, r, 1, '#cfdeffbb')
      box(c, r - 3, 0, 3, 1, white)
      c.fillStyle = '#bddcff33'
      c.beginPath()
      c.moveTo(0, 0)
      c.arc(0, 0, r, -0.35, 0)
      c.fill()
    }
    c.restore()
  }
  c.restore()
}
