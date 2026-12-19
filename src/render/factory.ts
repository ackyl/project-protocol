import { box, cyan, disk, ink, line, orange, red, steel, white, type Ctx } from './sprites'
import { height, pieces, type Obstacle } from '../game/content'
const city = new Image()
const backdrop = document.createElement('canvas')
let cachedStage = -1
city.src = '/foundry.webp'
const steel2 = '#233445',
  dark = '#0a1523',
  lamp = '#ffe897'
function girder(c: Ctx, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, ink)
  box(c, x + 1, y + 1, w - 2, 2, steel)
  box(c, x + 2, y + 4, w - 4, h - 7, steel2)
  for (let i = 6; i < w - 2; i += 10) box(c, x + i, y + 4, 2, 1, steel)
}
function fan(c: Ctx, x: number, y: number, t: number) {
  disk(c, x, y, 17, dark)
  disk(c, x, y, 15, steel2)
  disk(c, x, y, 13, ink)
  for (let n = 0; n < 6; n++) {
    const a = n * 1.047 + t
    line(c, x, y, x + Math.cos(a) * 10, y + Math.sin(a) * 10, '#334253', 3)
  }
  disk(c, x, y, 4, dark)
  disk(c, x, y, 2, steel)
}
function stripes(c: Ctx, x: number, y: number, w: number, color: string) {
  box(c, x, y, w, 5, ink)
  for (let j = 0; j < w - 6; j += 8) line(c, x + j, y + 3, x + j + 3, y, color, 2)
}
function foundry(c: Ctx, x: number, ground: number, accent: string) {
  const y = ground - 106
  box(c, x, y, 111, 145, dark)
  for (let i = 0; i < 3; i++) {
    const u = x + 5 + i * 35
    girder(c, u, y - 16 - 12 * i, 30, 120)
    for (let j = 0; j < 7; j++) box(c, u + 4, y + 4 * j, 22, 2, ink)
    box(c, u + 13, y - 20 - i * 12, 3, 3, red)
    box(c, u + 5, y + 39, 18, 2, accent)
    for (let j = 0; j < 5; j++) {
      box(c, u + 5 + j * 4, y + 26, 2, 4, (i + j) % 3 ? steel : accent)
      box(c, u + 4 + j * 4, y - 11, 2, 3, ink)
    }
    box(c, u + 1, y - 15 - i * 12, 2, 104, steel)
    for (let j = 0; j < 3; j++) box(c, u + 6, y + 46 + j * 6, 18, 2, ink)
  }
  for (let i = 0; i < 260; i += 3) {
    const sag = Math.round(42 * Math.sin((i * Math.PI) / 260))
    box(c, x + i, ground - 215 + sag, 4, 2, ink)
  }
}
function pillar(c: Ctx, x: number, ground: number, stage: number, accent: string) {
  girder(c, x, 0, 44, ground)
  for (let y = ground - 38; y > 0; y -= 48) {
    box(c, x + 3, y, 38, 42, ink)
    line(c, x + 2, y, x + 36, y + 37, steel2, 4)
    line(c, x + 38, y, x + 3, y + 37, steel2, 4)
  }
  girder(c, x - 6, ground - 182, 56, 68)
  for (let i = 0; i < 3; i++) {
    box(c, x + 48 + i * 6, 0, 5, ground, ink)
    box(c, x + 49 + i * 6, 0, 1, ground, steel)
  }
  box(c, x - 2, ground - 182, 49, 2, accent)
  for (let y = ground - 236; y > 0; y -= 42) {
    girder(c, x - 2, y, 48, 9)
    stripes(c, x + 4, y + 3, 32, steel)
    box(c, x + 40, y + 3, 3, 2, accent)
  }
  for (const u of [x + 1, x + 40]) {
    box(c, u, 0, 2, ground, steel2)
    box(c, u, ground - 170, 2, 44, accent)
  }
  box(c, x + 5, ground - 113, 34, 21, ink)
  c.font = '900 14px monospace'
  c.fillStyle = accent
  c.fillText('0' + (stage + 1), x + 13, ground - 98)
  for (let i = 0; i < 3; i++) box(c, x + 49 + i * 6, ground - 157, 4, 5, steel)
}
function plate(c: Ctx, x: number, ground: number, accent: string) {
  girder(c, x, ground, 103, 12)
  box(c, x, ground, 102, 1, '#afc6c9')
  box(c, x + 5, ground + 3, 54, 2, accent)
  box(c, x + 5, ground + 3, 42, 1, lamp)
  for (let j = 0; j < 3; j++) {
    line(c, x + 71 + j * 7, ground + 3, x + 74 + j * 7, ground + 6, orange)
    line(c, x + 74 + j * 7, ground + 6, x + 71 + j * 7, ground + 9, orange)
  }
  for (let j = 0; j < 6; j++) box(c, x + 5, ground + 16 + j * 4, 57, 2, steel2)
  girder(c, x + 66, ground + 12, 33, 38)
  stripes(c, x + 69, ground + 17, 29, steel)
  box(c, x + 74, ground + 30, 15, 3, ink)
  box(c, x + 76, ground + 30, 6, 2, red)
  girder(c, x, ground + 44, 104, 9)
  for (let j = 0; j < 5; j++) box(c, x, ground + 66 + j * 11, 104, 6, dark)
  box(c, x + 45, ground + 53, 14, 120, dark)
}
// The same result as the CSS hue-rotate and saturate filters, which Safari does not offer on a canvas.
export function tint(data: Uint8ClampedArray, degrees: number, amount: number) {
  const c = Math.cos((degrees * Math.PI) / 180),
    s = Math.sin((degrees * Math.PI) / 180),
    a = amount
  const matrices = [
    [
      [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
      [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283],
      [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072],
    ],
    [
      [0.213 + 0.787 * a, 0.715 - 0.715 * a, 0.072 - 0.072 * a],
      [0.213 - 0.213 * a, 0.715 + 0.285 * a, 0.072 - 0.072 * a],
      [0.213 - 0.213 * a, 0.715 - 0.715 * a, 0.072 + 0.928 * a],
    ],
  ]
  for (const [red, green, blue] of matrices)
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2]
      data[i] = red[0] * r + red[1] * g + red[2] * b
      data[i + 1] = green[0] * r + green[1] * g + green[2] * b
      data[i + 2] = blue[0] * r + blue[1] * g + blue[2] * b
    }
}
// Repeating scenery is painted once per sector, then copied. `rise` is how far it reaches above the floor.
const tiles = new Map<string, HTMLCanvasElement>()
function stamp(
  c: Ctx,
  name: string,
  x: number,
  ground: number,
  [left, width, rise, drop]: readonly [number, number, number, number],
  paint: (c: Ctx, x: number, ground: number) => void,
) {
  let tile = tiles.get(name)
  if (!tile) {
    tile = document.createElement('canvas')
    tile.width = width
    tile.height = rise + drop
    paint(tile.getContext('2d')!, left, rise)
    tiles.set(name, tile)
  }
  c.drawImage(tile, x - left, ground - rise)
}
export function factory(c: Ctx, cam: number, ground: number, stage: number, t: number) {
  const { width: w, height: h } = c.canvas
  box(c, 0, 0, w, h, dark)
  const bgHeight = Math.max(310, Math.round(Math.min(h * 0.79, h * 0.51 + 90)) + 32)
  const tile = bgHeight * 2
  if (city.naturalWidth) {
    if (backdrop.height !== bgHeight || cachedStage !== stage) {
      cachedStage = stage
      backdrop.width = tile
      backdrop.height = bgHeight
      const layer = backdrop.getContext('2d')!
      layer.imageSmoothingEnabled = false
      layer.drawImage(city, 0, 0, tile, bgHeight)
      if (stage) {
        const pixels = layer.getImageData(0, 0, tile, bgHeight)
        tint(pixels.data, stage === 1 ? 201 : 132, stage === 1 ? 1.28 : 1.55)
        layer.putImageData(pixels, 0, 0)
      }
    }
    const shift = Math.round(cam * 0.105)
    for (let i = Math.floor(shift / tile); i <= (shift + w) / tile; i++) {
      c.save()
      c.translate(i * tile - shift, 0)
      if (Math.abs(i) % 2) {
        c.translate(tile, 0)
        c.scale(-1, 1)
      }
      c.drawImage(backdrop, 0, 0)
      c.restore()
    }
  }
  box(c, 0, 0, w, h, ['#03172452', '#441a1770', '#36092974'][stage])
  const accent = [orange, '#ffb649', red][stage]
  for (let x = (-Math.round(cam * 0.34) % 260) - 100; x < w; x += 260)
    stamp(c, 'foundry' + stage, x, ground, [0, 264, 220, 40], (c, x, ground) => foundry(c, x, ground, accent))
  if (stage === 1) {
    const y = ground - 171
    for (let x = -Math.round(cam * 0.45 + t * 148) % 360; x < w; x += 360) {
      for (let n = 0; n < 3; n++) {
        const u = x + n * 100
        girder(c, u, y, 98, 22)
        box(c, u + 2, y + 4, 93, 2, orange)
        for (let j = 0; j < 7; j++) {
          box(c, u + 6 + j * 12, y + 8, 9, 6, ink)
          box(c, u + 6 + j * 12, y + 8, 8, 3, j % 3 ? lamp : steel)
        }
      }
    }
    box(c, 0, y + 22, w, 4, ink)
  } else if (stage === 2) {
    for (let x = -Math.round(cam * 0.49) % 170; x < w; x += 170) {
      const y = ground - 183
      girder(c, x, y, 19, 14)
      box(c, x + 4, y + 6, 11, 3, red)
      const sweep = Math.sin(t * 2 + x * 0.006) * 34
      for (let j = 0; j < 90; j += 2)
        box(c, x + 8 + (j * sweep) / 90 - j * 0.35, y + 14 + j, 1 + j * 0.7, 2, '#ff25501c')
    }
  }
  for (let x = (-Math.round(cam * 0.67) % 318) - 90; x < w; x += 318) {
    stamp(c, 'pillar' + stage, x, ground, [6, 72, 640, 0], (c, x, ground) =>
      pillar(c, x, ground, stage, accent),
    )
    fan(c, x + 22, ground - 147, t * 1.5)
  }
}
// The near fog, guard rail and service deck sit in front of the set pieces.
export function deck(c: Ctx, cam: number, ground: number, stage: number) {
  const { width: w, height: h } = c.canvas
  const accent = [orange, '#ffb649', red][stage]
  const fog = c.createLinearGradient(0, ground - 199, 0, ground)
  fog.addColorStop(0, '#08142424')
  fog.addColorStop(1, '#040916ed')
  c.fillStyle = fog
  c.fillRect(0, ground - 199, w, 199)
  for (let x = (-Math.round(cam * 0.83) % 76) - 76; x < w; x += 76) {
    box(c, x, ground - 38, 3, 38, ink)
    box(c, x, ground - 38, 76, 2, steel2)
    box(c, x, ground - 27, 76, 2, ink)
    box(c, x, ground - 39, 12, 1, orange)
  }
  // Service deck with exposed drainage, inlaid directional lighting and cable trunks.
  box(c, 0, ground, w, h - ground, ink)
  for (let x = (-Math.round(cam) % 104) - 104; x < w; x += 104)
    stamp(c, 'plate' + stage, x, ground, [0, 104, 0, 173], (c, x, ground) => plate(c, x, ground, accent))
}
function hazard(c: Ctx, x: number, y: number, color: string) {
  for (let i = 0; i < 9; i++) box(c, x - i, y + i, 1 + i * 2, 1, color)
  box(c, x - 1, y + 3, 2, 3, ink)
  box(c, x - 1, y + 7, 2, 1, ink)
}
function press(c: Ctx, x: number, l: number, w: number, bottom: number, teeth: string, band: string) {
  girder(c, l + 9, 0, w - 18, bottom - 27)
  for (let i = 0; i < bottom - 30; i += 8) box(c, l + 13, i, w - 26, 3, ink)
  girder(c, l, bottom - 29, w, 25)
  stripes(c, l + 1, bottom - 13, w - 2, band)
  hazard(c, x, bottom - 26, band)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 7; j++) box(c, l + i * 8 + 2 + j / 2, bottom - 7 + j, 8 - j, 1, j > 4 ? teeth : steel)
}
// Teeth height of a wired press: open while held, a slam to the deck when
// dropped, then back up and spent.
function wiredHeight(o: Obstacle, t: number) {
  const { open } = pieces.press
  if (o.dropped < 0) return o.held ? open : height(o, t)
  const age = t - o.dropped
  if (age < 0.07) return open * (1 - age / 0.07)
  if (age < 0.22) return 0
  return Math.min(open, ((age - 0.22) / 0.2) * open)
}
// A wired press carries cyan cable down its column and a socket on the head.
// `lit` means the signal could enter it now; `inside` means it is there.
function wired(c: Ctx, o: Obstacle, x: number, l: number, w: number, floor: number, t: number, lit: boolean) {
  const bottom = floor - Math.round(wiredHeight(o, t))
  const spent = o.broken
  press(c, x, l, w, bottom, spent ? steel : red, spent ? steel : o.held ? cyan : red)
  const pulse = lit || o.held ? ((t * 6) % 1 < 0.5 ? white : cyan) : spent ? '#1f4650' : '#1d8f99'
  for (const side of [-1, 1]) {
    const u = x + side * 10 - (side > 0 ? 1 : 0)
    box(c, u, 0, 2, bottom - 29, spent ? '#1f4650' : '#17707a')
    for (let j = Math.round(t * 90) % 18; j < bottom - 31; j += 18) box(c, u, j, 2, 5, pulse)
  }
  disk(c, x, bottom - 19, 4, ink)
  disk(c, x, bottom - 19, 3, pulse)
  if (o.dropped >= 0 && t - o.dropped < 0.22) {
    // Dust and sparks under the teeth while the press is down.
    for (let i = 0; i < 10; i++) {
      const a = t - o.dropped
      box(c, x - w / 2 - 6 - ((i * 7 + a * 300) % 26), floor - 3 - ((i * 5) % 9), 3, 2, i % 3 ? orange : white)
      box(c, x + w / 2 + 3 + ((i * 7 + a * 300) % 26), floor - 3 - ((i * 3) % 9), 3, 2, i % 3 ? orange : white)
    }
  }
}
export function obstacle(c: Ctx, o: Obstacle, cam: number, floor: number, t: number, lit = false) {
  const x = Math.round(o.x - cam),
    w = o.w,
    l = x - w / 2
  if (l > c.canvas.width || l + w < 0) return
  if (o.wired) {
    wired(c, o, x, l, w, floor, t, lit)
    return
  }
  if (o.broken) {
    stripes(c, l, floor - 4, w, steel)
    return
  }
  const h = Math.round(height(o, t)),
    y = floor - h
  switch (o.type) {
    case 'belt':
      girder(c, l, y, w, 10)
      for (let i = 0; i < w - 5; i += 10) disk(c, l + i + 5, y + 5, 3, steel)
      for (let i = Math.round(t * 68) % 14; i < w - 9; i += 14) box(c, l + i, y, 8, 2, '#ffe567')
      break
    case 'rail':
      girder(c, l, y - 10, w, 10)
      box(c, l, y - 2, w, 2, '#ff6de9')
      for (let j = 0; j < w - 10; j += 14) box(c, l + j, y - 6, 6, 2, '#ffb6ff')
      break
    case 'ramp':
      for (let i = 0; i < w; i += 2) {
        const rise = Math.round((o.h * i) / w)
        box(c, l + i, floor - rise - 1, 2, rise + 2, i % 8 ? steel2 : ink)
        box(c, l + i, floor - rise - 1, 2, 2, '#61ffb0')
      }
      for (let i = 0; i < 3; i++) {
        const u = l + ((i * 20 + Math.round(t * 70)) % 60),
          v = floor - Math.round((o.h * (u - l)) / w) - 8
        for (let j = 0; j < 4; j++) {
          box(c, u + j, v + j, 2, 1, '#b8ffd9')
          box(c, u + j, v + 6 - j, 2, 1, '#b8ffd9')
        }
      }
      box(c, l + w - 3, y, 3, h, ink)
      break
    case 'tank': {
      box(c, l, y, w, h, ink)
      box(c, l + 1, y + 2, w - 2, h - 3, '#a3361c')
      box(c, l + 3, y + 2, 4, h - 3, '#ff8b45')
      box(c, l + w - 7, y + 2, 5, h - 3, '#6a1f16')
      for (const band of [y, y + 12, y + h - 5]) {
        box(c, l - 1, band, w + 2, 4, ink)
        box(c, l, band + 1, w, 2, steel)
      }
      box(c, x - 4, y - 5, 8, 5, steel2)
      // The fuse light blinks so tanks read differently from red blocks.
      box(c, x - 2, y - 8, 4, 3, (t * 5) % 1 < 0.5 ? lamp : orange)
      for (let i = 0; i < 4; i++) box(c, x - i, y + 18 + i, 1 + i * 2, 1, lamp)
      for (let i = 0; i < 4; i++) box(c, x - 3 + i, y + 22 + i, 7 - i * 2, 1, lamp)
      break
    }
    case 'lift':
      girder(c, l, y, w, 11)
      box(c, l, y, w, 2, '#61b4ff')
      stripes(c, l + 7, y + 5, w - 14, steel)
      for (const side of [-1, 1]) box(c, x + side * 30, y + 12, 5, 3 + Math.sin(t * 23) * 2, '#61b4ff')
      break
    case 'crusher':
      press(c, x, l, w, floor - h, red, red)
      break
    case 'gate':
      box(c, l, y, w, h, '#ff194c40')
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < h; i += 4) {
          box(c, l + j * 7 + 2 + Math.sin(i + t * 40) * 2, y + i, 2, 4, j === 1 ? white : red)
        }
      }
      girder(c, l - 3, y - 6, w + 6, 10)
      box(c, l, y, w, 2, red)
      hazard(c, x, y - 18, red)
      break
    default: {
      const color = o.type === 'shutter' ? orange : red
      girder(c, l, y, w, h)
      for (let i = 0; i < h - 9; i += 10) {
        box(c, l + 3, y + i + 3, w - 6, 7, ink)
        box(c, l + 5, y + i + 4, w - 10, 2, color)
      }
      for (const edge of [l, l + w - 2]) box(c, edge, y, 2, h, color)
      stripes(c, l, y, w, color)
      if (o.type === 'armor') {
        for (let i = 15; i < h - 10; i += 23) {
          line(c, l + 3, y + i, l + w - 6, y + i + 16, steel, 3)
          line(c, l + w - 6, y + i, l + 3, y + i + 16, steel, 3)
        }
      }
      hazard(c, x, y - 14, color)
    }
  }
}
