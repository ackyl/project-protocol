import { describe, it, expect } from 'vitest'
import { cases, feeds, step, start, match, type State } from '../game/engine'
function driver(index = 0) {
  let s: State = start(Array(index).fill('Containment'))
  const scan = () => {
    for (const [, , points] of feeds(s)) for (const [id] of points) s = step(s, { type: 'inspect', id })
    s = step(s, { type: 'inspect', id: 'record' })
  }
  const issue = (a: string, b: string, choice = 0) => {
    scan()
    const i = match(cases[index], a, b)[0]
    s = step(s, { type: 'connect', a, b })
    const next = step(s, { type: 'send', link: i, option: choice })
    expect(next, a + ' + ' + b).not.toBe(s)
    s = next
  }
  return { issue, get: () => s }
}
describe('Meridian', () => {
  it('protects against invented commands and premature discoveries', () => {
    const s = start()
    expect(step(s, { type: 'inspect', id: 'cup' })).toBe(s)
    expect(step(s, { type: 'send', link: 0, option: 0 })).toBe(s)
    expect(step(s, { type: 'connect', a: 'door', b: 'wall' })).toBe(s)
  })
  it('allows a detour, recovery, rescue and a return', () => {
    const { issue, get } = driver()
    issue('window', 'door')
    issue('plan', 'door')
    issue('boots', 'map')
    issue('cup', 'map')
    issue('boots', 'letter')
    issue('record', 'past')
    issue('key', 'ready')
    expect(get().ending).toBe('Pacifist')
  })
  it.each([
    ['map', 'Containment'],
    ['door', 'Destruction'],
  ])('alternative using %s', (a, end) => {
    const { issue, get } = driver()
    issue('door', 'wall')
    issue('map', 'woman')
    if (end === 'Destruction') {
      issue('window', 'wall')
      issue('boots', 'door')
      issue('letter', 'boots')
      issue('record', 'past')
    }
    issue('key', a)
    expect(get().ending).toBe(end)
  })
})
describe('Cairn Mutual', () => {
  it('uses a controlled comparison and evacuation before release', () => {
    const { issue, get } = driver(1)
    issue('clerk', 'load')
    issue('load', 'glass')
    issue('nib', 'june')
    issue('clerk', 'record')
    issue('test', 'june')
    issue('key', 'release')
    expect(get().ending).toBe('Pacifist')
  })
  it.each([
    ['trace', 'Containment'],
    ['load', 'Destruction'],
  ])('alternative using %s', (a, end) => {
    const { issue, get } = driver(1)
    issue('load', 'glass')
    issue('nib', 'trace')
    if (end === 'Destruction') {
      issue('clerk', 'load')
      issue('clerk', 'record')
      issue('clock', 'load')
    }
    issue('key', a)
    expect(get().ending).toBe(end)
  })
  it('locks the choir experiment until Billy braces the floor', () => {
    let s = start(['Containment'])
    for (const id of ['clerk', 'record']) s = step(s, { type: 'inspect', id })
    s = step(s, { type: 'connect', a: 'clerk', b: 'record' })
    expect(step(s, { type: 'send', link: s.theories[0], option: 0 })).toBe(s)
  })
})
describe('Crown Street', () => {
  it('reaches a real game with players and spectators', () => {
    const { issue, get } = driver(2)
    issue('hand', 'knights')
    issue('model', 'castle')
    issue('chairs', 'model')
    issue('blade', 'record')
    issue('role', 'past')
    issue('ending', 'role')
    expect(get().ending).toBe('Pacifist')
  })
  it('requires mapping after finding Excalibur for extraction', () => {
    const { issue, get } = driver(2)
    issue('castle', 'gate')
    issue('model', 'key')
    issue('blade', 'map')
    expect(get().ending).toBe('Containment')
  })
  it('can seize the sword as a last resort', () => {
    const { issue, get } = driver(2)
    issue('hand', 'knights', 1)
    issue('model', 'castle')
    issue('hand', 'knights')
    issue('chairs', 'hand')
    issue('record', 'blade')
    issue('past', 'role')
    issue('key', 'knights')
    expect(get().ending).toBe('Destruction')
  })
  it('allows a costly overcommitment to collapse', () => {
    const { issue, get } = driver(2)
    issue('hand', 'knights', 1)
    issue('hand', 'knights')
    issue('chairs', 'model')
    issue('model', 'castle')
    issue('blade', 'record')
    issue('role', 'past')
    issue('model', 'key')
    issue('ending', 'role')
    expect(get().ending).toBe('Collapse')
    expect(step(get(), { type: 'retry' })).toEqual(start(get().past))
  })
})
import { orders, restriction, stage } from '../game/engine'
import { archive } from '../game/archive'
const artwork = import.meta.glob('../../public/art/*.webp', { query: '?url' })

describe.each(cases.map((c, index) => ({ c, index })))('$c.title', ({ c, index }) => {
  it('has valid evidence, assets and a single available archive precedent', () => {
    const files = archive.filter((f) => f[5] === index)
    expect(files).toHaveLength(1)
    expect(files[0][2]).toBeLessThanOrEqual(index)
    const assets = [
      ...Object.values(c.clues).map((e) => e[3]),
      ...c.feeds.map((f) => f[1]),
      ...archive.map((f) => f[4]),
      ...Object.values(c.aftermath).map((e) => e[0]),
      c.footage[1],
    ]
    for (const { a, b, orders } of c.links) {
      for (const id of [...a, ...b]) expect(c.clues[id]).toBeDefined()
      for (const o of orders) {
        for (const id of o.needs ?? []) expect(c.clues[id]).toBeDefined()
        if (o.scene) assets.push(o.scene)
        if (o.gain) expect(c.clues[o.gain]).toBeDefined()
      }
    }
    for (const id of assets) expect(!!artwork['../../public/art/' + id + '.webp'], id).toBe(true)
  })
  it('makes all commands reachable and always offers a way to end after free actions', () => {
    const visited = new Set<string>(),
      results = new Set<string>(),
      reached = new Set<string>()
    const initial = start(Array(index).fill('Pacifist'))
    function search(s: State) {
      if (s.ending) {
        results.add(s.ending)
        return
      }
      const key = [s.progress, s.strain.join(','), [...s.found].sort().join(',')].join('|')
      if (visited.has(key)) return
      visited.add(key)
      const before = s.progress
      for (const id of ['record', ...feeds(s).flatMap((f) => f[2].map((p) => p[0]))])
        s = step(s, { type: 'inspect', id })
      for (const { a, b } of c.links) {
        const x = a.find((id) => s.found.includes(id)),
          y = b.find((id) => s.found.includes(id) && id !== x)
        if (x && y) s = step(s, { type: 'connect', a: x, b: y })
      }
      if (before !== s.progress) throw Error('free action advanced expansion')
      const available = orders(s).filter(({ o }) => !restriction(s, o))
      if (!available.length) throw Error('no continuation at ' + key)
      for (const { i, j, o } of available) {
        reached.add(o.label)
        const next = step(s, { type: 'send', link: i, option: j })
        if (next === s || stage(next) < stage(s)) throw Error('invalid transition')
        search(next)
      }
    }
    search(initial)
    expect(reached.size).toBe(c.links.flatMap((l) => l.orders).length)
    expect(results).toEqual(new Set(['Pacifist', 'Containment', 'Destruction', 'Collapse']))
  })
})
