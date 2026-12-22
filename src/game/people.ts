import type { SupplyId } from './kit'

export type Person = 'Sil' | 'Ernie' | 'Luna' | 'Geo'
export interface Traveler {
  name: Person
  they: 'he' | 'she'
  capacity: number // kg
  budget: number // crowns
  wings: number // leagues of effort in a day without help
  stamina: number // strain they can take before stopping
  lungs: number // days above the air line before they need oxygen
  grip?: boolean // boards a Titan without a latch
  handy?: boolean // carries their own tools
  refuses?: SupplyId[]
  fond: SupplyId // packing it earns a word of thanks and a little more stamina
  cargo?: { name: string; kg: number }
  traits: string[]
}

const sil: Traveler = {
  name: 'Sil', they: 'he', capacity: 10, budget: 60, wings: 15, stamina: 3, lungs: 0, fond: 'scope',
  traits: ['New to the sky. Boards nothing without a latch.', 'Would like a spyglass.'],
}
const ernie: Traveler = {
  name: 'Ernie', they: 'she', capacity: 12, budget: 45, wings: 15, stamina: 3, lungs: 0, handy: true, fond: 'food',
  traits: ['Strong, and never without a wrench.', 'Happier with something to eat.'],
}
const luna: Traveler = {
  name: 'Luna', they: 'she', capacity: 9, budget: 48, wings: 15, stamina: 4, lungs: 1, grip: true, refuses: ['cape'], fond: 'cell',
  traits: ['Boards Titans with her bare hands.', 'Good for a day without air.', 'Won’t wear a raincoat.'],
}
const geo: Traveler = {
  name: 'Geo', they: 'he', capacity: 10, budget: 99, wings: 15, stamina: 3, lungs: 0, fond: 'compass',
  traits: ['Knows every hop on this chart. Has flown four of them.'],
}
export const travelers = { sil, ernie, luna, geo }

export const people: Record<Person, { role: string; note: string }> = {
  Sil: { role: 'First updrift', note: 'He watched the window for ten minutes before he spoke. Wants to hear a Titan sing at the very end of its climb.' },
  Ernie: { role: 'Neighbour', note: 'Brings two buns over every morning and eats the bigger one. She likes knowing exactly which window the sun will come through tomorrow.' },
  Luna: { role: 'Ninth updrift', note: 'Knows the Vortex better than anyone I’ve met. Says the best part of the climb is the moment she lets go.' },
  Geo: { role: 'Shopkeeper', note: 'My old rig still hangs under the stairs. I oil the hinges every spring. I tell Ernie it’s for the next person who needs one.' },
}
