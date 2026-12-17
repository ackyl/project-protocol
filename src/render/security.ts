import { box, disk, ink, red, line, white, type Ctx } from './sprites'
import type { Lock } from '../game/security'
export function securityArt(
  c: Ctx,
  x: number,
  y: number,
  lock: Lock,
  active: boolean,
  worldX: number,
  worldY: number,
) {
  const { type, age, duration } = lock
  const t = age / duration
  const light = (age * 10) % 2 < 1 ? white : red
  if (type === 'Hunter') {
    disk(c, x, y - 10, 14, ink)
    for (let j = 0; j < 4; j++) {
      const a = age * 6 + (j * Math.PI) / 2
      line(c, x, y - 10, x + Math.cos(a) * 17, y - 10 + Math.sin(a) * 17, red, 3)
    }
    disk(c, x, y - 10, 8, '#781634')
    disk(c, x, y - 10, 4, white)
  } else if (type === 'Jammer') {
    for (let i = 1; i < 5; i++) box(c, x - i * 3, y - 24 - i * 3, i * 6, 1, red)
    for (let i = -1; i <= 1; i++) line(c, x + i * 8, y - 8, x + i * 26, y + 40, '#ff367686')
  } else if (type === 'Enforcer') {
    for (let i = 0; i < 3; i++) line(c, x + 12, y - 8 - i * 9, x + 25, y - 6 - i * 9, red, 4)
  } else if (type === 'Pursuit') {
    for (const side of [-1, 1]) line(c, x + side * 6, y - 10, x + side * 19, y - 20, red, 3)
  } else {
    box(c, x - 35, y - 8, 20, 3, red)
    box(c, x - 6, y - 24, 12, 5, ink)
  }
  box(c, x - 6, y - 23, 12, 3, light)
  if (!active) return
  const u = x + Math.round(lock.victim.x - worldX),
    v = y + Math.round(worldY - lock.victim.y) - 15
  for (let i = 0; i < 1; i += 0.09) box(c, x + (u - x) * i, y - 16 + (v - y + 16) * i, 3, 1, red)
  const r = Math.round(32 - 18 * t)
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      box(c, u + s * r, v + e * r, -s * 6, 2, red)
      box(c, u + s * r, v + e * r, 2, -e * 6, red)
    }
}
