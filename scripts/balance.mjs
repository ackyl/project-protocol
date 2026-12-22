// Prints how many different ways each visitor's journey can be solved, and which supplies the answers lean on.
import { createServer } from 'vite'
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { visitors } = await server.ssrLoadModule('/src/game/visitors.ts')
const { solve, path, share, allSupplies } = await server.ssrLoadModule('/src/tests/solver.ts')
const only = process.argv[2] === 'all' ? '' : process.argv[2]
const known = []
for (const v of visitors) {
  known.push(...(v.reveals ?? []))
  if (v.id === 'cutting') known.push('echo') // Sil's letter
  if (process.argv[3] === 'wise' && v.id !== 'note') known.push('way-wind', 'way-ray', 'way-storm', 'way-horn')
  if (only && v.id !== only) continue
  const t = Date.now(), r = solve(v, known, 4)
  const ways = new Map()
  for (const s of r.found) {
    const p = path(s.route), cost = s.wishes.filter(Boolean).length
    if (!ways.has(p) || ways.get(p).n < cost) ways.set(p, { n: cost, s })
  }
  const all = r.found.filter(s => s.wishes.every(Boolean))
  console.log(`\n${v.id}: ${r.plans} routes, ${r.promised} promise the dream, ${r.slipped} slip in the real sky, ${ways.size} different paths succeed, ${new Set(all.map(s => path(s.route))).size} paths grant every wish  (${Date.now() - t} ms)`)
  console.log('  used in answers: ' + allSupplies.map(id => `${id} ${Math.round(share(r.found, id) * 100)}%`).join('  '))
  for (const [p, { n, s }] of [...ways].sort((a, b) => b[1].n - a[1].n || a[0].length - b[0].length).slice(0, 9))
    console.log(`  ${n}/3 ${p}  ${s.route.map(x => x.day - v.start + 1).join(',')}  [${s.kit.join(' ')}] strain ${s.trace.strain}`)
}
await server.close()
