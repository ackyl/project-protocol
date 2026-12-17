import { kinds, machines, type Kind } from '../game/content'
export const cyan = '#41ffff',
  ink = '#03101b',
  steel = '#597080',
  white = '#f3fbff',
  red = '#ff3651',
  orange = '#ff842b'
export type Ctx = CanvasRenderingContext2D
export function box(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function line(c: Ctx, x: number, y: number, u: number, v: number, color: string, r = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))))
  for (let i = 0; i <= n; i++) box(c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, r, r, color)
}
export function disk(c: Ctx, x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const w = Math.round(Math.sqrt(r * r - i * i))
    box(c, x - w, y + i, 2 * w + 1, 1, color)
  }
}
const plates: Record<Kind, string[]> = {
  Runner: [
    '          ##       ',
    '          #ww##    ',
    '          #asww### ',
    '       ## #wwoowww#',
    '     ##ww###aaaiii#',
    '    #swwoo##s#icc# ',
    '   #wwoawwsss#ii#  ',
    '  #swaaaasswa###   ',
    ' #sswwas##aw#      ',
    ' #iass##is##       ',
    '  #iiiis##         ',
    '  #sss##           ',
    ' #aaw#             ',
    ' #ss#              ',
  ],
  Drone: [
    '    ####             ####    ',
    '   #aaai#  #######  #iaaa#   ',
    '  #waaas###swwwwws###saaaw#  ',
    '  #ssiiis#wwaaaaoaw#siiiss#  ',
    '  #aawwasi#aaaas###iccisaa#  ',
    '  #aaaaas#isass#icciccciss#  ',
    '   #sssi# #siisi###iii##s#   ',
    '   #iii#   ##swwwwwss# #i#   ',
    '   #ccc#    #iiiiiii#  #c#   ',
    '    ###      ##ss##     #    ',
  ],
  Racer: [
    '                       ######           ',
    '                      #cccccis#         ',
    '           ####     ##cciiiiswa#        ',
    ' ##########saaa#####isswaaaaaaww##      ',
    ' #aawwwoaaassssswwwwaaaaaaassiiaaw##    ',
    '  #sssiiiiiis#aaaaooaaaass###ssaaass#   ',
    '   ##s#sssi##swwaaaooss###iii###sssi#   ',
    '     ##iiii#issssssss##sisss##  ####    ',
    '       #####siiiiiiiisiss##             ',
    '            #aaaaaaaass##               ',
    '             ##########                 ',
  ],
  Demolisher: [
    '     ######         ######         ',
    '    #owwwwa#  ######wwaaaa#        ',
    '   #aassaas###wwwaassssssa#        ',
    '  #waaaasii#swaaaass#iccic#   ###  ',
    '  #aassisi#saaaaawwss#####   #waw# ',
    '  #si#iii#siis###sssaas###  #waaa# ',
    ' #ss##www#isi#ooo#iiiiisii##waaos# ',
    ' #ww#aaaa#siis###sswwwasss##aaoas# ',
    ' #aa#assa#sssaawwaaaaaaassi#aoaas# ',
    ' #aa#siis#iiisssssaassiiii##oaaas# ',
    ' #ss#siss#s#iiisssiii##### #aaais# ',
    ' #is#iss#ii#wwaaawss#     #waaais# ',
    '  ###### #s#aaaaasss#     #aaais#  ',
    '         #i#ssssiiii#     ######   ',
    '          ##########               ',
  ],
  Magnet: [
    '   ####              ####    ',
    '  #waa#              #aaw#   ',
    '  #wss#              #ssw#   ',
    '  #iaa#    #######   #aai#   ',
    '  #waa#   #wwwaaaa#  #aaw#   ',
    '  #waa#  #sss#####i# #aaw#   ',
    '  #iaas##saa#icccci##saai#   ',
    '   #iaawwwaa#iiiiii#waai#    ',
    '    #issaaasswwwwwaaasi#     ',
    '     ###iiissssssiii###      ',
    '       #aawaaawwaaaa#        ',
    '       #ssiiiiiiiiss#        ',
    '        ############         ',
  ],
}
function wheel(c: Ctx, x: number, y: number, r: number, angle: number, color: string) {
  disk(c, x, y, r, ink)
  disk(c, x, y, r - 2, steel)
  disk(c, x, y, r - 3, ink)
  for (let j = 0; j < 3; j++) {
    const a = angle + (j * Math.PI * 2) / 3
    line(c, x, y, x + (r - 3) * Math.cos(a), y + (r - 3) * Math.sin(a), color)
  }
  disk(c, x, y, 1, white)
}
function limb(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  l: number,
  u: number,
  v: number,
  color: string,
  w: number,
) {
  for (const [a, b, d, e] of [
    [x, y, k, l],
    [k, l, u, v],
  ]) {
    line(c, a - w / 2, b - w / 2, d - w / 2, e - w / 2, ink, w + 2)
    line(c, a - w / 2 + 1, b - w / 2 + 1, d - w / 2 + 1, e - w / 2 + 1, color, w)
    line(c, a - 1, b - 1, d - 1, e - 1, color === steel ? '#334555' : white)
  }
  disk(c, k, l, 1, ink)
}
function paint(c: Ctx, kind: Kind, frame: number) {
  const tint = machines[kind].color
  const colors: Record<string, string> = {
    '#': ink,
    i: '#233647',
    s: steel,
    w: white,
    a: tint,
    o: orange,
    c: cyan,
  }
  const t = (frame * Math.PI) / 4
  const stride = Math.sin(t)
  const bob = Math.round(Math.abs(stride) * 2)
  const droid = kind === 'Runner',
    heavy = kind === 'Demolisher'
  let top = -19,
    left = -14
  if (droid || heavy) {
    top = heavy ? -34 + bob : -32 + bob
    left = heavy ? -17 : -6
    for (const side of [-1, 1]) {
      const stretch = side * stride
      const hip = heavy ? side * 6 : -2
      const foot = hip + stretch * (heavy ? 6 : 12) - 2
      const y = -3 - Math.max(0, side * Math.cos(t)) * (heavy ? 3 : 8)
      const shade = side === 1 ? tint : steel
      limb(c, hip, top + 13, hip + stretch * 6 + 4, -11 + bob, foot, y, shade, heavy ? 7 : 3)
      box(c, foot - 2, y, heavy ? 11 : 8, 3, ink)
      box(c, foot - 1, y, heavy ? 9 : 6, 1, orange)
    }
    if (droid) limb(c, 5, top + 6, 8 + stride * 5, top + 11, 10 + stride * 7, top + 7, steel, 3)
  } else if (kind === 'Racer') {
    left = -20
    top = -21 + bob * 0.5
    wheel(c, -13, -8, 8, t, tint)
    wheel(c, 14, -8, 8, t, tint)
    line(c, 6, -11, 14, -9, steel, 2)
    line(c, -14, -9, -1, -8, steel, 2)
  } else if (kind === 'Drone') {
    top = -14
    left = -14
    for (const x of [-9, 9]) {
      box(c, x - 1, top - 2, 2, 4, ink)
      const r = 3 + Math.abs(stride) * 6
      box(c, x - r, top - 3, 2 * r, 1, white)
      box(c, x - 1, -5, 2, 2 + bob, cyan)
    }
  } else {
    top = -23
    wheel(c, -6, -6, 6, t, tint)
    wheel(c, 6, -6, 6, t, tint)
  }
  plates[kind].forEach((row, y) =>
    [...row].forEach((key, x) => {
      if (colors[key]) box(c, x + left, y + top, 1, 1, colors[key])
    }),
  )
  if (droid)
    limb(
      c,
      1,
      top + 6,
      -3 - stride * 7,
      top + 10,
      1 - stride * 9,
      top + 12 - 5 * Math.max(0, -stride),
      white,
      3,
    )
  if (heavy) {
    box(c, 12, top + 13, 7, 4, ink)
    box(c, 13, top + 13, 6, 2, tint)
  }
}
export const sheet = document.createElement('canvas')
sheet.width = 8 * 52
sheet.height = kinds.length * 40
const brush = sheet.getContext('2d')!
kinds.forEach((kind, row) => {
  for (let frame = 0; frame < 8; frame++) {
    brush.save()
    brush.translate(frame * 52 + 26, row * 40 + 39)
    paint(brush, kind, frame)
    brush.restore()
  }
})
// A checkerboard silhouette of every frame, for the recorded best run.
const shadow = document.createElement('canvas')
shadow.width = sheet.width
shadow.height = sheet.height
const pen = shadow.getContext('2d')!
pen.fillStyle = '#c3a6ff'
for (let y = 0; y < shadow.height; y++) for (let x = y % 2; x < shadow.width; x += 2) pen.fillRect(x, y, 1, 1)
pen.globalCompositeOperation = 'destination-in'
pen.drawImage(sheet, 0, 0)
// Throw a machine's own pixels outward as rigid 7 px pieces.
export function shards(c: Ctx, k: Kind, x: number, y: number, age: number, floor: number) {
  const row = kinds.indexOf(k) * 40
  for (let i = 0; i < 30; i++) {
    const u = (i % 6) * 8 + 2,
      v = Math.floor(i / 6) * 8
    const side = u - 23 + ((i * 13) % 11)
    const px = x + u - 26 + side * age * 5 + age * 90
    const py = y + v - 26 - age * (90 + ((i * 29) % 110)) + age * age * 420
    c.drawImage(sheet, u, row + v, 7, 7, Math.round(px), Math.round(Math.min(py, floor - 6)), 7, 7)
  }
}
export function sprite(c: Ctx, k: Kind, x: number, y: number, frame: number, ghost = false) {
  c.drawImage(
    ghost ? shadow : sheet,
    Math.floor(frame % 8) * 52,
    kinds.indexOf(k) * 40,
    52,
    40,
    Math.round(x) - 26,
    Math.round(y) - 39,
    52,
    40,
  )
}
