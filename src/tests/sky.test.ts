import { describe, expect, it } from 'vitest'
import { habitKnown, driftLimit } from '../game/config'
import { charted, effort, forecast, leagues, places, starDay, stoneDay, stormAt, truth, type Mark } from '../game/sky'

const days = Array.from({ length: 55 }, (_, i) => i + 1)

describe('the living sky', () => {
  it('gives the same forecast every time the same morning is asked about', () => {
    for (const id of places) for (const ahead of [0, 2, 6]) expect(forecast(16, charted).body(id, 16 + ahead)).toEqual(forecast(16, charted).body(id, 16 + ahead))
  })
  it('keeps everything on the chart', () => {
    for (const day of days) for (const id of places) {
      const p = truth.body(id, day)
      if (p.phase === 'gone') continue
      expect(p.x, `${id} day ${day}`).toBeGreaterThan(2); expect(p.x).toBeLessThan(98)
      expect(p.y).toBeGreaterThan(5); expect(p.y).toBeLessThan(92)
    }
  })
  it('always hides the real thing somewhere inside the drawn ring', () => {
    for (const today of days) for (let day = today; day < today + 7; day++) {
      const sky = forecast(today, charted)
      for (const id of ['whale', 'ray', 'horn', 'calf', 'shelf'] as const) {
        const seen = sky.body(id, day)
        expect(leagues(seen, truth.body(id, day))).toBeLessThanOrEqual(seen.spread + 1e-6)
        expect(seen.spread).toBeLessThanOrEqual(driftLimit)
      }
      const s = sky.storm(day), real = stormAt(day)
      expect(!!s).toBe(!!real)
      if (s && real) expect(leagues(s, real)).toBeLessThanOrEqual(s.spread + 1e-6)
    }
  })
  it('is exact today and vaguer further out', () => {
    const sky = forecast(9, charted)
    expect(sky.body('ray', 9).spread).toBe(0)
    expect(sky.body('ray', 12).spread).toBeGreaterThan(sky.body('ray', 10).spread)
  })
  it('tightens once a habit has been reported', () => {
    const wise: Mark[] = [...charted, 'way-ray']
    expect(forecast(9, wise).body('ray', 12).spread).toBeCloseTo(forecast(9, charted).body('ray', 12).spread * habitKnown)
  })
  it('only guesses at the wind until somebody reports the turn', () => {
    expect(forecast(4, charted).wind(8)).toEqual({ dir: 1, guess: true })
    expect(forecast(4, [...charted, 'way-wind']).wind(8)).toEqual({ dir: -1, guess: false })
  })
  it('turns Bellwether into a star and Old Briar into an island', () => {
    expect(truth.body('whale', starDay).phase).toBe('star')
    expect(truth.body('whale', starDay + 1).phase).toBe('gone')
    expect(truth.body('horn', stoneDay).phase).toBe('stone')
    const walked = (d: number) => leagues(truth.body('horn', d), truth.body('horn', d + 1))
    expect(walked(20)).toBeLessThan(walked(2))
    expect(walked(stoneDay)).toBe(0)
  })
  it('makes climbing dearer than falling, and helps or hinders with the wind', () => {
    const a = { x: 50, y: 80 }, b = { x: 50, y: 50 }
    expect(effort(truth, a, b, 1).effort).toBeGreaterThan(2 * effort(truth, b, a, 1).effort)
    const w = { x: 2, y: 50 }, e = { x: 24, y: 45 }
    expect(truth.wind(1).dir).toBe(1); expect(truth.wind(8).dir).toBe(-1)
    expect(effort(truth, w, e, 1).effort).toBeLessThan(effort(truth, w, e, 8).effort)
  })
})
