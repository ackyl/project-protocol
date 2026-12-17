export const seedCode = (seed: number) => seed.toString(16).padStart(6, '0').toUpperCase()
export function parseCode(text: string) {
  const code = /^#?(?:route=)?([0-9a-f]{1,6})$/i.exec(text.trim())?.[1]
  return (code && parseInt(code, 16)) || undefined
}
export const today = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
// Everyone gets the same route on the same calendar day, with no server.
export function dailySeed(day: string) {
  let hash = 2166136261
  for (const c of 'body-hop ' + day) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619)
  return 1 + (((hash ^ (hash >>> 15)) >>> 0) % 0xfffffe)
}
export const routeLink = (seed: number) => location.origin + location.pathname + '#route=' + seedCode(seed)
