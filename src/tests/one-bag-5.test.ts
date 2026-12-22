import { expect, it } from 'vitest'
import { suits } from './balance'
it('this bag does not suit most visitors', () => expect(suits(['cell', 'cell', 'food', 'water']).length).toBeLessThan(4), 60000)
