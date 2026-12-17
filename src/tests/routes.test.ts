import { expect, it } from 'vitest'
import { dailySeed, parseCode, seedCode, today } from '../app/routes'
import { empty, finish } from '../app/storage'
import { Run } from '../game/simulation'
it('round trips route codes and rejects junk', () => {
  for (const seed of [1, 255, 404142, 0xffffff]) expect(parseCode('#route=' + seedCode(seed))).toBe(seed)
  for (const bad of ['', '#', '#route=', '#route=0', '#route=1234567', '#route=zz', '#about']) {
    expect(parseCode(bad)).toBeUndefined()
  }
})
it('gives every day its own valid route', () => {
  const seeds = new Set<number>()
  for (let i = 0; i < 366; i++) {
    const seed = dailySeed(today(new Date(2028, 0, 1 + i)))
    expect(seed).toBeGreaterThan(0)
    expect(seed).toBeLessThanOrEqual(0xffffff)
    seeds.add(seed)
  }
  expect(seeds.size).toBe(366)
  expect(today(new Date(2028, 1, 9))).toBe('2028-02-09')
})
it('keeps slowed runs out of the records but counts the escape', () => {
  const book = { ...empty }
  const g = new Run(5)
  g.score = 900
  g.time = 60
  g.phase = 'escape'
  finish(book, g, '2028-01-01', true)
  expect([book.best, book.daily, book.fastest, book.day]).toEqual([0, 0, 0, ''])
  expect([book.wins, book.runs]).toEqual([1, 1])
  finish(book, g, '2028-01-01')
  expect([book.best, book.daily, book.fastest]).toEqual([900, 900, 60])
})
it('keeps a daily best that resets on a new day', () => {
  const book = { ...empty }
  const settle = (score: number, day?: string) => {
    const g = new Run(5)
    g.score = score
    finish(book, g, day)
  }
  settle(900, '2028-01-01')
  settle(400, '2028-01-01')
  settle(5000)
  expect([book.day, book.daily, book.best]).toEqual(['2028-01-01', 900, 5000])
  settle(300, '2028-01-02')
  expect([book.day, book.daily]).toEqual(['2028-01-02', 300])
})
