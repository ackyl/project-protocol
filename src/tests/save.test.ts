import { it, expect, vi, afterEach } from 'vitest'
import { persist, restore, append } from '../app/save'
import { start, step, type Action } from '../game/engine'
afterEach(() => vi.unstubAllGlobals())
it('loads a validated action journal, with previous results and a new active case', () => {
  let raw = ''
  vi.stubGlobal('localStorage', {
    setItem: (_: string, data: string) => {
      raw = data
    },
    getItem: () => raw,
  })
  const play: Action[] = [
    { type: 'inspect', id: 'door' },
    { type: 'inspect', id: 'wall' },
    { type: 'connect', a: 'wall', b: 'door' },
    { type: 'send', link: 0, option: 0 },
    { type: 'inspect', id: 'woman' },
    { type: 'connect', a: 'woman', b: 'map' },
    { type: 'send', link: 4, option: 0 },
    { type: 'connect', a: 'key', b: 'map' },
    { type: 'send', link: 7, option: 0 },
    { type: 'talk', agent: 'Billy' },
    { type: 'next' },
    { type: 'inspect', id: 'clerk' },
    { type: 'pin', id: 'clerk' },
    { type: 'pin', id: 'clerk' },
  ]
  const journal = play.reduce(append, [] as Action[])
  expect(journal.length).toBe(play.length - 2)
  expect(persist(journal, [50, 0, 23])).toBe(true)
  const restored = restore()
  expect(restored.state).toEqual(play.reduce(step, start()))
  expect(restored.state.past).toEqual(['Containment'])
  expect(restored.volume).toEqual([50, 0, 23])
  expect(append(journal, { type: 'retry' }).reduce(step, start())).toEqual(start(['Containment']))
  raw = raw.replace('clerk', 'key')
  expect(restore().state).toEqual(start())
})
it('survives inaccessible browser storage', () => {
  vi.stubGlobal('localStorage', null)
  expect(restore().state).toEqual(start())
  expect(persist([], [0, 0, 0])).toBe(false)
})
