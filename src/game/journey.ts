import { airLine, camp, flight, sight, strain as pain, week } from './config'
import { count, type Kit, type SupplyId } from './kit'
import type { Traveler } from './people'
import { hop, open, type Hop, type Stop } from './route'
import { atlas, called, currents, leagues, passes, places, solid, thin, truth, type Mark, type Place, type Point, type Sky } from './sky'

// One set of rules walks a plan through a sky, day by day. Run it on the forecast to preview
// a plan and on the truth to find out what happened.
export type Trouble = 'storm' | 'hawks' | 'thin' | 'hungry' | 'missed' | 'mist' | 'fault' | 'hard' | 'thrown'
export interface Entry { day: number; text: string; tone: 'good' | 'bad' | 'plain'; item?: SupplyId; trouble?: Trouble }
export interface Step extends Stop { at: Point; stay: boolean; hop?: Hop }
export interface Trace {
  steps: Step[]
  log: Entry[]
  strain: number
  left: Kit
  end: 'finished' | 'cut short' | 'turned back'
  silent: boolean // nobody knows where they are yet
  late: number
}

export function travel(sky: Sky, who: Traveler, route: Stop[], kit: Kit): Trace {
  const left = [...kit], log: Entry[] = [], steps: Step[] = []
  const use = (id: SupplyId) => { const i = left.indexOf(id); if (i >= 0) left.splice(i, 1); return i >= 0 }
  const queue = route.slice(1)
  let at = route[0].id, day = route[0].day, strain = 0, away = false, late = 0, wear = 0
  let end: Trace['end'] = 'finished', silent = false
  let water = 0, food = 0, air = who.lungs
  const note = (text: string, tone: Entry['tone'] = 'plain', item?: SupplyId, trouble?: Trouble) => log.push({ day, text, tone, item, trouble })
  const hurt = (n: number, text: string, trouble: Trouble) => {
    if (use('med')) {
      note(text, 'bad', undefined, trouble)
      note('Opened the first aid kit. Bandaged and rested.', 'plain', 'med')
      n = Math.max(0, n - camp.medicine)
    } else note(text, 'bad', undefined, trouble)
    strain += n
  }
  const name = called
  const first = (id: Place) => atlas[id].name
  const rigged = () => left.includes('rig') && (wear < flight.rigWear || left.includes('tools') || !!who.handy)
  const reach = () => who.wings + (rigged() ? flight.rig : 0)

  function thrown() {
    // The Titan has gone from underneath them. Fall to whatever solid ground is closest.
    const down = places.filter(p => p !== at && sky.marked(p) && solid(p, sky.body(p, day).phase) && open(sky, p, day))
      .map(p => hop(sky, at, p, day)).sort((a, b) => a.effort - b.effort)[0]
    hurt(pain.thrown, `${first(at)} was gone from underfoot. Fell as far as ${name(down.to)}.`, 'thrown')
    land(down)
    late++
  }
  function land(h: Hop) {
    at = h.to
    steps.push({ id: at, day, at: h.b, stay: false, hop: h })
  }
  // A second try is only worth making if nothing but bad luck stopped the first.
  function possible(goal: Place) {
    if (goal === at || !open(sky, goal, day)) return false
    const h = hop(sky, at, goal, day)
    return h.effort <= reach() + (left.includes('cell') ? flight.cell : 0) && (!h.board || !!who.grip || left.includes('hook')) && (!h.mist || left.includes('compass'))
  }
  function fly(goal: Place): boolean {
    const h = hop(sky, at, goal, day)
    if (h.effort > reach()) {
      if (h.effort <= reach() + flight.cell && use('cell')) note(`Burned a vortex cell to make ${name(goal)}.`, 'plain', 'cell')
      else {
        if (left.includes('rig') && !rigged() && h.effort <= who.wings + flight.rig)
          note('The rig’s valves had worn through. No tools to reset them.', 'bad', 'tools', 'fault')
        else note(`${first(goal)} was ${Math.round(h.effort)} leagues of work. ${Math.round(reach())} was all there was. Went back to ${name(at)}.`, 'bad', undefined, 'missed')
        return false
      }
    }
    if (h.board && !who.grip && !left.includes('hook')) {
      note(`Reached ${name(goal)} with nothing to hold on by. Had to let go.`, 'bad', 'hook', 'missed')
      return false
    }
    if (h.mist && !left.includes('compass')) {
      note('Mist over Lantern Spire. Circled until dark and never found the landing.', 'bad', 'compass', 'mist')
      return false
    }
    if (h.effort > who.wings && rigged()) {
      if (wear >= flight.rigWear) { note('Reset the rig’s valves before setting off.', 'plain', 'tools'); wear = 0 }
      wear++
    }
    const before = first(at)
    land(h)
    note(
      atlas[goal].kind === 'titan' && !solid(goal, sky.body(goal, day).phase) ? `Caught ${name(goal)} and climbed aboard.`
        : goal === 'home' ? 'Home again.' : `${before} to ${name(goal)}${h.push > 0.3 ? ', with the wind behind' : h.push < -0.3 ? ', into the wind' : ''}.`, 'good')
    if (h.mist) note('Found the landing by compass.', 'plain', 'compass')
    if (h.storm === 'yes') {
      if (left.includes('cape')) note('Straight through the storm. The oilskin held.', 'plain', 'cape')
      else hurt(pain.storm, 'Straight through the storm. Soaked, frozen and lucky.', 'storm')
    }
    if (h.hawks === 'yes') {
      if (use('flare')) note('Hawks came in close. One flare sent them home.', 'plain', 'flare')
      else hurt(pain.hawks, 'Hawks followed the whole way and got a good look at both wings.', 'hawks')
    }
    if (h.fall >= flight.hardLanding) hurt(pain.hard, `Fell ${Math.round(h.fall)} leagues and landed badly.`, 'hard')
    return true
  }
  function upkeep() {
    const here = atlas[at], p = steps[steps.length - 1].at
    if (at === 'home') return
    if (!solid(at, sky.body(at, day).phase)) {
      const s = sky.storm(day)
      if (s && !steps[steps.length - 1].hop && leagues(p, s) < s.r) {
        if (left.includes('cape')) note('Sat out the storm under the oilskin.', 'plain', 'cape')
        else hurt(pain.stormAboard, 'Sat out the storm with nothing over the top.', 'storm')
      }
    }
    if (thin(p)) {
      if (air > 0) air--
      else if (use('air')) { air = camp.days - 1; note('Opened the oxygen.', 'plain', 'air') }
      else hurt(pain.thin, 'No air up there. Counted breaths until morning.', 'thin')
    }
    let short = ''
    if (!here.spring) {
      if (water > 0) water--
      else if (use('water')) water = camp.days - 1
      else short = 'water'
    }
    if (!here.larder) {
      if (food > 0) food--
      else if (use('food')) food = camp.days - 1
      else short = short ? 'food or water' : 'food'
    }
    if (short) hurt(pain.hungry, `A night with no ${short}.`, 'hungry')
  }

  const limit = route[0].day + week + 1
  while (queue.length && day < limit) {
    day++
    const goal = queue[0]
    const gone = !open(sky, at, day)
    let moved = false
    if (goal.id === at) {
      if (gone) thrown()
      else if (away || goal.day <= day) steps.push({ id: at, day, at: sky.body(at, day), stay: true })
      if (day >= goal.day) queue.shift()
      moved = true
    } else if (day >= goal.day) {
      // On time, or catching up. Someone running late takes whichever stop they can still reach.
      const q = late ? queue.find(q => q.day <= day && possible(q.id)) : goal
      away = true
      if (q && open(sky, q.id, day) && fly(q.id)) {
        queue.splice(0, queue.indexOf(q) + 1)
        while (queue[0]?.id === at && queue[0].day <= day) queue.shift()
        moved = true
      } else late++
    }
    if (!moved && goal.id !== at) {
      if (gone) thrown()
      else if (away) steps.push({ id: at, day, at: sky.body(at, day), stay: true })
    }
    if (away) upkeep()
    if (strain >= who.stamina && queue.length) { end = 'turned back'; break }
  }
  if (end === 'finished' && queue.length) end = 'cut short'
  const last = steps[steps.length - 1]
  if (last && end !== 'finished') {
    if (!solid(last.id, sky.body(last.id, day).phase)) {
      if (use('flare')) note('Lit the flare. A ferry saw it before midnight.', 'plain', 'flare')
      else { silent = true; note(`Last seen aboard ${name(last.id)}.`, 'bad') }
    } else if (last.id === 'home') note('Hung the wings back up and stayed for supper.', 'plain')
    else if (end === 'turned back') note(`Worn out. Stopped at ${name(last.id)} and went no further.`, 'bad')
    else note(`Out of time. Stayed at ${name(last.id)}.`, 'bad')
  }
  return { steps, log, strain, left, end, silent, late }
}

// --- What a journey teaches ----------------------------------------------
export interface Find { mark: Mark; title: string; text: string }
export const finds: Record<string, Find> = {
  echo: { mark: 'echo', title: 'Echo Steps', text: 'Stone stairs in the low cloud, south of the shop. Dry ground, and something humming underneath.' },
  reef: { mark: 'reef', title: 'Splinter Reef', text: 'Skyglass, growing above the air line where the chart used to be blank.' },
  upper: { mark: 'upper', title: 'The upper current', text: 'A river of air under the reef. It always runs east.' },
  calf: { mark: 'calf', title: 'The calf', text: 'A young whale circling Echo Steps. Four days to a lap.' },
  'way-ray': { mark: 'way-ray', title: 'Kitefin’s habits', text: 'Seven days to a round, highest on the fifth. Storms push him off it.' },
  'way-horn': { mark: 'way-horn', title: 'Briar’s pace', text: 'Each day’s walk is shorter than the last. His front feet are already stone.' },
  'way-calf': { mark: 'way-calf', title: 'The calf’s lap', text: 'She always climbs on the same day of the lap, then loses her nerve.' },
  'way-storm': { mark: 'way-storm', title: 'How storms walk', text: 'Fronts come in from the east every nine days, then leave a firm shelf of cloud behind them.' },
  'way-wind': { mark: 'way-wind', title: 'The turn of the wind', text: 'The trade wind blows east for seven days, then west for five.' },
}
export function discoveries(trace: Trace, kit: Kit, known: readonly Mark[]): Find[] {
  const far = count(kit, 'scope') ? sight.glass : sight.eye
  const out = new Set<string>()
  for (const s of trace.steps) {
    if (s.id === 'home' && s.stay) continue
    const a = s.hop ? s.hop.a : s.at, b = s.at
    const near = (p: Point, r = far) => passes(a, b, p) < r
    for (const id of ['echo', 'reef', 'calf'] as const) {
      const body = truth.body(id, s.day)
      if (body.phase !== 'gone' && near(body) && (id !== 'echo' || s.day > 6)) out.add(id)
    }
    if (currents.upper.some(p => near(p, far * 0.7))) out.add('upper')
    if (s.id === 'ray' || (count(kit, 'scope') && near(truth.body('ray', s.day)))) out.add('way-ray')
    if (s.id === 'calf') out.add('way-calf')
    if (s.id === 'horn') out.add('way-horn')
    const storm = truth.storm(s.day)
    if (storm && near(storm, storm.r + far * 0.5)) out.add('way-storm')
    if (s.hop && Math.abs(s.hop.push) > 0.25 && s.hop.b.y > airLine) out.add('way-wind')
  }
  return [...out].filter(k => !known.includes(finds[k].mark)).map(k => finds[k])
}

