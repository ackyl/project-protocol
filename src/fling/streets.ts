import { cyan, white, type Ctx } from '../render/sprites'
import { lane, length, width, zones, zoneAt, type Zone } from './content'
import { blue, glow, gold, noise, pink, texture } from './light'
import type { Signal } from './sim'

// Preserve fractional camera motion. Rounding to whole world units would
// cause the lane markings to judder relative to the moving traffic.
function box(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

const port = new Image()
port.src = '/port.webp'
const roofs = new Image()
roofs.src = '/rooftops.webp'

// Wet pavement, choppy water and reflected neon are static, world-anchored
// textures. The brighter glints move separately from the surface.
function surface(water: boolean) {
  return texture(256, 256, (c) => {
    box(c, 0, 0, 256, 256, water ? '#051631' : '#101930')
    for (let i = 0; i < 6500; i++) {
      const x = noise(i, 1) * 256,
        y = noise(i, 2) * 256
      const tint = i % 2 ? '#01031b' : water ? '#278fb8' : '#7179ae'
      c.globalAlpha = noise(i, 3) * (water ? 0.2 : 0.12)
      const len = noise(i, 4) * (water ? 19 : 6) + 1
      box(c, x, y, len, 1, tint)
      if (x + len > 256) box(c, x - 256, y, len, 1, tint)
    }
  })
}

function reflection(color: string) {
  return texture(72, 144, (c) => {
    glow(c, 36, 72, 36, 72, color, 0.65)
    for (let i = 0; i < 170; i++) {
      const y = noise(i, 7) * 144,
        a = 1 - Math.abs(y - 72) / 72
      const x = 36 + (noise(i, 8) - 0.5) * (10 + 18 * a)
      c.globalAlpha = noise(i, 9) * a * a
      box(c, x - 6, y, 4 + noise(i, 10) * 12, 1 + (i % 2), i % 6 ? color : white)
    }
  })
}

// Feather the dark margin around each boat into the sea. Cache once per
// tile so the waves and navigation lights can animate independently.
const fleet = new Map<number, HTMLCanvasElement>()
function ship(index: number) {
  let boat = fleet.get(index)
  if (!boat) {
    boat = texture(160, 304, (c) => {
      const cell = port.naturalWidth / 4
      c.drawImage(port, ((index % 4) + 0.5) * cell - 80, (2 + Math.floor(index / 4)) * cell + 5, 160, 304, 0, 0, 160, 304)
      c.globalCompositeOperation = 'destination-in'
      for (const [x, y] of [
        [160, 0],
        [0, 304],
      ]) {
        const mask = c.createLinearGradient(0, 0, x, y)
        mask.addColorStop(0, 'transparent')
        mask.addColorStop(x ? 0.14 : 0.03, 'black')
        mask.addColorStop(x ? 0.86 : 0.97, 'black')
        mask.addColorStop(1, 'transparent')
        c.fillStyle = mask
        c.fillRect(0, 0, 160, 304)
      }
    })
    fleet.set(index, boat)
  }
  return boat
}

const asphalt = surface(false),
  sea = surface(true)
const reflections = new Map([pink, blue, gold].map((color) => [color, reflection(color)]))
const signs = [0, 2, 4, 6, 9, 11, 12],
  plant = [1, 3, 5, 7, 8, 10, 13, 14, 15]

function lightPool(c: Ctx, x: number, y: number, color: string, t: number) {
  const f = 0.84 + 0.14 * Math.sin(t * 6 + x)
  c.globalAlpha = f
  c.drawImage(reflections.get(color)!, x - 16, y - 30, 32, 60)
  c.globalAlpha = 1
  glow(c, x, y, 33, 24, color, 0.6)
  box(c, x - 1, y - 3, 2, 6, color)
  box(c, x, y - 2, 1, 4, white)
}

// Fit whole roofs between junctions. Offset the rows in adjacent alleys
// and vary their heights so that a crossroads never bisects a building.
function district(c: Ctx, z: Zone, left: number, right: number, low: number, high: number, cy: number, h: number, t: number) {
  const yard = z.tracks.length > 0
  const count = Math.max(1, Math.round((right - left) / 77))
  const w = (right - left) / count
  for (let i = 0; i < count; i++) {
    const x = left + i * w
    const rows = Math.max(1, Math.round((high - low) / (w * (0.84 + 0.32 * noise(x, high)))))
    const step = (high - low) / rows
    for (let j = 0; j < rows; j++) {
      const y = cy - high + j * step
      if (y > h + 20 || y + step < -20) continue
      const seed = Math.floor(high - j * step)
      const n = noise(x, seed)
      const isSign = !yard && (i + j + Math.floor(high / 400)) % 3 === 1
      // A different starting tile for each column and a coprime stride
      // prevent identical signs clustering around the same junction.
      const options = isSign ? signs : plant
      const column = Math.round(x / 77)
      const order = Math.floor(high / 128) + column * 2 + j * 5
      const index = ((order % options.length) + options.length) % options.length
      const tile = yard ? order & 7 : options[index]
      const inset = 1 + Math.floor(noise(seed, x) * 4)
      const X = x + inset,
        Y = y + 2,
        W = w - inset * 2,
        H = step - 4
      box(c, X - 1, Y - 1, W + 2, H + 3, '#000214')
      const atlas = yard ? port : roofs
      if (atlas.naturalWidth) {
        const size = atlas.naturalWidth / 4
        c.drawImage(atlas, (tile % 4) * size + 2, Math.floor(tile / 4) * size + 2, size - 4, size - 4, X, Y, W, H)
      }
      box(c, X, Y, W, H, yard ? '#09082b62' : isSign ? '#03051e35' : '#03051e65')
      if (yard) glow(c, X + W * 0.25, Y + H * 0.72, 46, 35, gold, 0.18)
      if (isSign)
        glow(c, X + W / 2, Y + H * 0.4, W * 0.8, H * 0.72, [2, 6, 11].includes(tile) ? blue : pink, 0.18 + 0.06 * Math.sin(t * 3 + seed))
      if (n > 0.6) {
        const a = X + W * 0.87,
          b = Y + H * 0.1
        glow(c, a, b, 8, 8, pink, (t * 1.4 + n) % 1 < 0.6 ? 0.85 : 0.24)
        box(c, a, b, 1, 1, '#ffa4d4')
      }
    }
  }
}

function yardTracks(c: Ctx, X: number, y: number, height: number, cy: number, t: number) {
  c.fillStyle = '#17182b'
  c.fillRect(X - 12, y, 24, height)
  for (let v = Math.ceil((cy - y - height) / 6) * 6; v < cy - y; v += 6) {
    box(c, X - 10, cy - v, 20, 3, '#4d3845')
    box(c, X - 10, cy - v, 20, 1, '#79534c')
    if (v % 96 === 0) lightPool(c, X - 11, cy - v, gold, t)
  }
  for (const s of [-1, 1]) {
    const x = X + s * 5
    box(c, x - 2, y, 4, height, '#050617')
    box(c, x - 1, y, 2, height, '#62749a')
    box(c, x - 1, y, 1, height, '#b1bbe1')
  }
}

function harbor(c: Ctx, left: number, w: number, cy: number, bottom: number, t: number) {
  for (let i = Math.floor(left / 94); i <= (left + w) / 94; i++) {
    for (let j = Math.floor(bottom / 162) - 1; j <= cy / 162 + 1; j++) {
      const n = noise(i, j)
      const x = i * 94 + 22 + noise(j, i) * 45,
        y = cy - j * 162 - 60 - noise(i, j + 20) * 72
      if ((x < 395 && x > 279) || y < -150 || y > cy - bottom + 100) continue
      const moored = n < 0.44
      const color = moored ? gold : n > 0.7 ? pink : blue
      const size = 68 + noise(j, 8 + i) * 38
      if (moored && port.naturalWidth) {
        c.save()
        c.translate(x, y)
        c.rotate((noise(i + 9, j) - 0.5) * 0.5)
        c.globalAlpha = 0.78
        c.drawImage(ship((i * 3 + j) & 7), -size * 0.26, -size * 0.5, size * 0.52, size)
        glow(c, 0, -size * 0.47, 12, 12, pink, 0.75)
        c.restore()
      }
      const base = y + (moored ? size * 0.5 : 0)
      glow(c, x, base + 23, 43, 80, color, 0.33)
      for (let k = 0; k < 20; k++) {
        const b = base + 4 + k * 2.5
        const d = Math.sin(k + j + t * 3) * 6
        box(c, x + d - noise(i, k) * 15, b, 4 + noise(j, k) * 17, 1, color + '60')
      }
      if (!moored) {
        box(c, x - 2, y - 3, 5, 6, '#1e213d')
        box(c, x - 1, y - 6, 2, 5, '#708299')
        box(c, x - 1, y - 6, 2, 2, white)
      }
      glow(c, x, base - 4, 14, 14, color)
    }
  }
}

export function streets(c: Ctx, g: Signal, cx: number, cy: number, w: number, h: number, t: number) {
  const bottom = cy - h
  c.save()
  c.translate(-cx, 0)
  c.fillStyle = '#070a20'
  c.fillRect(cx - 5, -5, w + 10, h + 10)
  for (const z of zones) {
    const low = Math.max(bottom - 5, z === zones[0] ? -Infinity : z.from)
    const high = Math.min(cy + 5, z.water ? Infinity : z.to)
    if (low >= high) continue
    const y = cy - high,
      height = high - low
    c.save()
    c.beginPath()
    c.rect(cx - 5, y, w + 10, height)
    c.clip()
    if (z.water) {
      for (let i = Math.floor((cx - 5) / 128); i * 128 < cx + w + 5; i++)
        for (let j = Math.floor(low / 128); j * 128 < high; j++) c.drawImage(sea, i * 128, cy - (j + 1) * 128, 128.5, 128.5)
      harbor(c, cx, w, cy, low, t)
    } else {
      const spans: number[][] = []
      let left = z.tracks.length ? -76 : -6
      if (z.tracks.length) {
        spans.push([left, z.tracks[0] - 17])
        left = z.tracks[z.tracks.length - 1] + 14
      }
      for (const road of z.roads) {
        if (road.x - 6 - left > 20) spans.push([left, road.x - 6])
        left = road.x + road.lanes * lane + 6
      }
      spans.push([left, width + 6])
      while (cx < spans[0][0]) spans.unshift([spans[0][0] - 80, spans[0][0]])
      while (cx + w > spans[spans.length - 1][1]) {
        const a = spans[spans.length - 1][1]
        spans.push([a, a + 80])
      }
      let start = z.from || -100
      for (const end of [...g.cross.filter((k) => zoneAt(k.y) === z).map((k) => k.y), z.to]) {
        if (end >= low && start <= high) for (const [a, b] of spans) if (a < cx + w && b > cx) district(c, z, a, b, start, end, cy, h, t)
        start = end + lane * 2
      }
    }
    for (const x of z.tracks) yardTracks(c, x, y, height, cy, t)
    for (const road of z.roads) {
      const X = road.x,
        W = road.lanes * lane
      if (z.water) {
        for (const sign of [-1, 1]) {
          const edge = sign < 0 ? X : X + W
          box(c, edge, y, sign * 12, height, '#01082099')
          for (let v = Math.floor(low / 96) * 96; v < high + 96; v += 96) {
            const Y = cy - v
            glow(c, edge + sign * 12, Y, 28, 68, blue, 0.5)
            box(c, edge, Y - 12, sign * 13, 24, '#101633')
            box(c, edge, Y - 11, sign * 12, 21, '#425078')
            box(c, edge, Y - 9, sign * 11, 17, '#202947')
            box(c, edge + sign * 10, Y - 8, sign, 15, '#59f1ff')
          }
        }
      }
      box(c, X - 6, y, W + 12, height, z.water ? '#37476a' : '#22233e')
      for (let j = Math.floor(low / 128); j * 128 < high; j++) c.drawImage(asphalt, 0, 0, W * 2, 256, X, cy - (j + 1) * 128, W, 128.5)
      for (let i = 0; i < road.lanes; i++) for (const a of [4, 12]) box(c, X + i * lane + a, y, 3, height, '#02051a44')
      for (const s of [-1, 1]) {
        const edge = s < 0 ? X : X + W
        box(c, edge, y, s * 5, height, '#0c1029')
        box(c, edge + s * 3, y, s, height, '#444560')
        box(c, edge, y, -s * 1.5, height, s < 0 ? '#ffbf39' : '#c4cde8')
        for (let v = Math.floor(low / 16) * 16; v <= high + 32; v += 16) {
          const a = edge + s * 3
          box(c, edge, cy - v, s * 6, 1, '#03061c')
          if (z.water) box(c, a - 1, cy - v, 3, 4, '#8da1bb')
          if ((v / 16 + (s < 0 ? 2 : 0)) % 6 === 0) {
            const color = z.water ? blue : z.tracks.length ? gold : noise(v, X) > 0.42 ? pink : blue
            lightPool(c, a, cy - v, color, t)
          }
        }
      }
      for (let v = Math.floor(low / 24) * 24; v < high + 12; v += 24)
        for (let l = 1; l < road.lanes; l++) box(c, X + l * lane - 1, cy - v - 12, 1.5, 12, '#c4cbe1')
    }
    c.restore()
  }
  for (const k of g.cross) {
    if (k.y > cy + 30 || k.y + lane * 2 < bottom - 30) continue
    const Y = cy - k.y - lane * 2
    box(c, cx - 5, Y - 1, w + 10, 38, '#494469')
    for (let i = Math.floor((cx - 5) / 128); i * 128 < cx + w + 5; i++) c.drawImage(asphalt, 0, 0, 256, 72, i * 128, Y, 128.5, 36)
    for (let x = Math.floor(cx / 24) * 24; x < cx + w; x += 24) box(c, x, Y + 17, 12, 2, '#ffc43f')
    const z = zoneAt(k.y)
    for (const r of z.roads)
      for (let i = 0; i < r.lanes * lane; i += 4) {
        box(c, r.x + i, Y - 6, 2, 5, '#d3d9ffad')
        box(c, r.x + i, Y + 37, 2, 5, '#d3d9ffad')
      }
    for (let x = Math.floor(cx / 48) * 48; x < cx + w + 20; x += 48) {
      if (z.roads.some((r) => x > r.x - 8 && x < r.x + r.lanes * lane + 8)) continue
      const color = z.tracks.length ? gold : noise(x, k.y) > 0.5 ? pink : blue
      lightPool(c, x, Y + (x % 96 ? 0 : 36), color, t)
    }
  }
  // Slow pools of coloured haze between the near rain and the roofs.
  for (let j = Math.floor((bottom - 100) / 160); j * 160 < cy + 100; j++) {
    const x = width * noise(j, 31) + Math.sin(t * 0.6 + j) * 36
    glow(c, x, cy - j * 160, 210, 100, j % 2 ? pink : blue, 0.13)
  }
  for (const zone of zones) {
    if (!zone.from || zone.from < bottom || zone.from > cy) continue
    c.font = 'bold 9px monospace'
    c.fillStyle = '#41ffff90'
    c.fillText(zone.name.toUpperCase(), 304, cy - zone.from + 14)
  }
  if (length < cy + 30 && length > bottom - 10) {
    const Y = cy - length
    glow(c, 336, Y, 110, 52, cyan, 0.7)
    for (let x = Math.floor(cx / 8) * 8; x < cx + w; x += 8) box(c, x, Y - 3, 6, 6, x % 16 ? cyan : white)
    c.font = 'italic 900 15px sans-serif'
    c.fillStyle = white
    c.fillText('EXIT', 317, Y - 8)
  }
  c.restore()
}
