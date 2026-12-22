import type { Traveler } from './people'

export type SupplyId = 'food' | 'water' | 'air' | 'hook' | 'rig' | 'compass' | 'cape' | 'tools' | 'flare' | 'med' | 'scope' | 'cell'
export interface Supply { id: SupplyId; name: string; kg: number; price: number; max: number; use: string }
export const supplies: Supply[] = [
  { id: 'food', name: 'Rations', kg: 1, price: 4, max: 3, use: 'Two days of bread and hard cheese. Not needed anywhere with a larder.' },
  { id: 'water', name: 'Water', kg: 1, price: 3, max: 3, use: 'Two days from the shop cistern. Some islands have a spring.' },
  { id: 'air', name: 'Oxygen', kg: 3, price: 15, max: 2, use: 'Two days of breathing above the air line.' },
  { id: 'hook', name: 'Latch', kg: 2, price: 12, max: 1, use: 'Catches a Titan’s harness. Boarding a moving Titan without one is a leap of faith.' },
  { id: 'rig', name: 'Wind rig', kg: 4, price: 25, max: 1, use: 'Ten more leagues on every hop. Two long hops wear the valves out.' },
  { id: 'compass', name: 'Compass', kg: 1, price: 8, max: 1, use: 'Finds the landing at Lantern Spire when the mist is in.' },
  { id: 'cape', name: 'Oilskin', kg: 1, price: 6, max: 1, use: 'Keeps a storm on the outside.' },
  { id: 'tools', name: 'Tools', kg: 2, price: 9, max: 1, use: 'Resets a worn wind rig on the road.' },
  { id: 'flare', name: 'Flare', kg: 1, price: 5, max: 2, use: 'Scares off hawks once, or calls a ferry when it all goes wrong.' },
  { id: 'med', name: 'First aid', kg: 1, price: 6, max: 1, use: 'Puts right a hard landing, or one bad day.' },
  { id: 'scope', name: 'Spyglass', kg: 2, price: 10, max: 1, use: 'Doubles how far a traveler can see. More to report when the post comes.' },
  { id: 'cell', name: 'Vortex cell', kg: 2, price: 13, max: 2, use: 'Eight more leagues on a single hop. Works with or without a rig.' },
]
export type Kit = SupplyId[] // one entry per unit packed, in the order it went in the bag
export const supply = (id: SupplyId) => supplies.find(s => s.id === id)!
export const isSupply = (id: unknown): id is SupplyId => supplies.some(s => s.id === id)
export const count = (kit: Kit, id: SupplyId) => kit.filter(k => k === id).length

export function weigh(kit: Kit, who: Traveler) {
  const cost = kit.reduce((n, id) => n + supply(id).price, 0)
  const mass = kit.reduce((n, id) => n + supply(id).kg, 0) + (who.cargo?.kg ?? 0)
  return { cost, mass, over: mass > who.capacity ? 'Too heavy' : cost > who.budget ? 'Over budget' : '' }
}
export const validKit = (kit: Kit, who: Traveler) =>
  kit.every(id => isSupply(id) && count(kit, id) <= supply(id).max && !who.refuses?.includes(id))
