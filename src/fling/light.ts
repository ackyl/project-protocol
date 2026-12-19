import type { Ctx } from '../render/sprites'

// Reuse small, soft light maps instead of blurring the whole device-sized canvas.
export function texture(w: number, h: number, paint: (c: Ctx) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  return canvas
}

const lights = new Map<string, HTMLCanvasElement>()
export function glow(c: Ctx, x: number, y: number, rx: number, ry: number, color: string, strength = 1) {
  let lamp = lights.get(color)
  if (!lamp) {
    lamp = texture(80, 80, (ctx) => {
      const g = ctx.createRadialGradient(40, 40, 0, 40, 40, 40)
      for (const [stop, alpha] of [
        [0, 'ff'],
        [0.14, 'a0'],
        [0.38, '42'],
        [0.72, '0e'],
        [1, '00'],
      ] as const)
        g.addColorStop(stop, color + alpha)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 80, 80)
    })
    lights.set(color, lamp)
  }
  const old = c.globalAlpha
  c.globalAlpha *= strength
  c.drawImage(lamp, x - rx, y - ry, rx * 2, ry * 2)
  c.globalAlpha = old
}

export const pink = '#ff159d',
  blue = '#2aafff',
  gold = '#ff8025'
export function noise(i: number, j: number) {
  let a = Math.imul(i, 73856093) ^ Math.imul(j, 19349663)
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b)
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296
}

export function rain(c: Ctx, w: number, h: number, t: number, boost: boolean) {
  c.save()
  c.lineWidth = 0.38
  for (let layer = 0; layer < 2; layer++) {
    c.beginPath()
    c.strokeStyle = layer ? '#b0deff50' : '#a0baff30'
    const speed = layer ? 340 : 205
    const len = (layer ? 6 : 3) + (boost ? 8 : 0)
    for (let i = 0; i < w * (layer ? 0.16 : 0.34); i++) {
      const x = ((noise(i, layer) * w + t * 58) % (w + 6)) - 3
      const y = ((noise(i, 4 + layer) * (h + 20) + t * speed) % (h + 20)) - 20
      c.moveTo(x, y)
      c.lineTo(x + 1, y + len)
    }
    c.stroke()
  }
  c.restore()
}
