import { flight } from './config'
import { count, supply, type Kit } from './kit'
import type { Traveler } from './people'
import { hops, needs, met, reachWith, type Hop, type Verdict } from './route'
import type { Stop } from './route'
import { atlas, called, starDay, stoneDay, type Place, type Sky } from './sky'

// Geo's pencil notes on the chart.
export function note(id: Place, sky: Sky, day: number): string {
  const phase = sky.body(id, day).phase
  switch (id) {
    case 'home': return 'The shop. The launch deck faces east.'
    case 'lamp': return sky.mist(day) ? 'Wren’s beacon, lost in mist today. Nobody lands without a compass.' : 'Wren’s beacon. A larder, a spring and a clear landing.'
    case 'crystal': return 'A Titan who turned to stone. Fresh water under the quartz, nothing to eat.'
    case 'echo': return 'Stone stairs in the low cloud. Dry, bare, and humming.'
    case 'reef': return 'Skyglass above the air line. No food, no water, no air.'
    case 'whale':
      if (phase === 'star') return 'A shooting star. One long note, and then she’s gone.'
      return phase === 'singing' ? 'Low, slow and singing. There’s a spring on her back.' : starDay - day === 1 ? 'Above the air line and climbing. Tomorrow she turns.' : 'She’s begun her climb. Higher every day.'
    case 'horn': return phase === 'stone' ? 'He’s stone now. Gardens, a spring, and the pear tree.' : `Slow enough to step onto. A garden and a spring.${stoneDay - day < 6 ? ' His back legs have stopped.' : ''}`
    case 'ray': return sky.marked('way-ray') ? 'Seven days to a round, highest on the fifth. Storms push him off it.' : 'Shy. Goes up past the air line once a week and won’t say when.'
    case 'calf': return 'Round and round the Echo Steps. Four days to a lap.'
    case 'shelf': return 'Cloud packed hard by the storm. It’ll hold today. Don’t count on the week.'
  }
}
export function weather(sky: Sky, day: number): { name: string; text: string; sign: string } {
  const storm = sky.storm(day), wind = sky.wind(day), way = wind.dir > 0 ? 'east' : 'west'
  const blow = `The trade wind runs ${way}${wind.guess ? ', if it hasn’t turned by then' : ''}.`
  const sign = wind.dir > 0 ? '›››' : '‹‹‹'
  if (storm) return { name: storm.r > 7 ? 'Storm front' : 'Squalls', text: `${blow} A front is crossing from the east.`, sign: sign + (wind.guess ? '?' : '') }
  if (sky.mist(day)) return { name: 'Mist', text: `${blow} Mist at Lantern Spire until morning.`, sign: sign + (wind.guess ? '?' : '') }
  return { name: 'Fair skies', text: blow, sign: sign + (wind.guess ? '?' : '') }
}

const round = Math.round
export function howFar(h: Hop, who: Traveler): string {
  const n = round(h.effort)
  const gear = h.effort <= who.wings ? 'Wings will do it.' : h.effort <= who.wings + flight.cell ? 'Needs a rig or a cell.' : h.effort <= who.wings + flight.rig ? 'Needs a rig.' : h.effort <= who.wings + flight.rig + flight.cell ? 'Needs a rig and a cell.' : 'Out of reach.'
  const wind = h.push > 0.25 ? ' Wind behind.' : h.push < -0.25 ? ' Into the wind.' : ''
  return `${n} leagues of work. ${gear}${wind}`
}
export function warnings(h: Hop): string[] {
  const out: string[] = []
  if (h.storm !== 'no') out.push(h.storm === 'yes' ? 'Through the storm' : 'Storm close by')
  if (h.hawks !== 'no') out.push(h.hawks === 'yes' ? 'Past the hawks' : 'Hawks close by')
  if (h.mist) out.push('Mist')
  if (h.fall >= flight.hardLanding) out.push(`${round(h.fall)} league drop`)
  if (h.thin) out.push('Thin air')
  return out
}
export const refusal = (v: Verdict) => (v.ok ? '' : v.why)

// What Geo would say at the door, worst first.
export function doubts(sky: Sky, who: Traveler, route: Stop[], kit: Kit): string[] {
  const list = needs(sky, who, route), out: string[] = []
  const reach = reachWith(who, kit)
  let cells = count(kit, 'cell')
  for (const h of hops(sky, route)) {
    if (h.effort > reach) {
      if (h.effort <= reach + flight.cell && cells > 0) cells--
      else out.push(`Day ${h.day}: ${atlas[h.to].name} is out of reach with this bag.`)
    } else if (h.worst > reach + (cells > 0 ? flight.cell : 0)) out.push(`Day ${h.day}: tight. If ${called(h.to)} drifts, that hop could fall short.`)
  }
  for (const n of list)
    if (!met(n, list, kit, who) && n.id !== 'rig' && !(n.id === 'cell' && out.length))
      out.push(`${n.sure ? 'No' : 'Maybe short of'} ${supply(n.id).name.toLowerCase()}${n.count > 1 ? ` ×${n.count}` : ''}. ${n.why}`)
  return out
}
