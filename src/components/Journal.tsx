import { useState } from 'react'
import { finds } from '../game/journey'
import { supply } from '../game/kit'
import { people, type Person } from '../game/people'
import { atlas } from '../game/sky'
import { past, type Game } from '../game/visit'
import { visitors, type Grade, type Line } from '../game/visitors'
import { art } from '../render/Art'

export const verdicts: Record<Grade, string> = { kept: 'Everything hoped for', done: 'What they came for', part: 'Fell short', back: 'Turned back', lost: 'Out of touch' }
const Talk = ({ lines }: { lines: Line[] }) => <>{lines.map(([who, line], i) => <p key={i}><b>{who}</b> &nbsp;{line}</p>)}</>

export function Journal({ g }: { g: Game }) {
  const book = past(g.plans), now = visitors[g.visit]
  const [person, choose] = useState<Person>(now.id === 'stairs' ? 'Geo' : now.who.name)
  const trips = visitors.slice(0, g.plans.length).filter(v => v.who.name === person && v.id !== 'stairs')
  const [tab, show] = useState('Notes')
  // A page can only be opened once the news on it has arrived.
  const told = (id: string) => id !== now.id || !(g.stage === 'depart' || (g.stage === 'home' && g.line < 0))
  const trip = trips.find(v => v.title === tab), o = trip && told(trip.id) ? book.results[trip.id] : undefined
  const news = trip && o && trip.tell(o, book)
  const keepsakes = visitors.slice(0, g.plans.length).filter(v => v.id !== 'stairs' && told(v.id)).flatMap(v => v.tell(book.results[v.id]!, book).keepsake ?? [])
  const learned = Object.values(finds).filter(f => book.known.includes(f.mark))
  const drawing = book.results.stairs
  return <section className="paper journal">
    <nav>{(Object.keys(people) as Person[]).map(name => <button key={name} aria-pressed={person === name} onClick={() => { choose(name); show('Notes') }}>{name}</button>)}</nav>
    <div className="portrait"><img alt={person} src={art('people/' + person.toLowerCase() + (person === 'Geo' && !drawing ? '-alt' : ''))} /></div>
    <div className="pages">
      <h2>{person} <small>{people[person].role}</small></h2>
      <div className="tabs">{['Notes', ...(person === 'Geo' ? ['The sky', 'Keepsakes'] : trips.map(v => v.title))].map(name => <button key={name} aria-pressed={tab === name} onClick={() => show(name)}>{name}</button>)}</div>
      <article key={tab + person} tabIndex={0}>
        {tab === 'The sky' ? (learned.length ? learned.map(f => <p key={f.mark}><b>{f.title}</b><br />{f.text}</p>) : <p>Nothing anyone hasn’t already told me. That’s what travelers are for.</p>)
          : tab === 'Keepsakes' ? (keepsakes.length ? keepsakes.map(k => <p key={k}>◆ {k}</p>) : <p>An empty shelf over the till. I dusted it anyway.</p>)
          : trip ? (o && news ? <>
            <h3>{verdicts[o.grade]}</h3>
            <p>{[...new Set(o.trace.steps.map(s => atlas[s.id].name))].join(', ')}. Packed {[...new Set(o.kit)].map(id => supply(id).name.toLowerCase()).join(', ') || 'nothing at all'}.</p>
            {news.letter ? news.letter.map((p, i) => <p key={i}>{p}</p>) : <Talk lines={news.lines} />}
          </> : <p>No word yet.</p>)
          : <>
            <p>{people[person].note}</p>
            {person === now.who.name && now.id !== 'stairs' && <><h3>{now.title}</h3><p>{now.dream} {now.who.traits.join(' ')}</p></>}
            {person === 'Luna' && <img className="strip" alt="An immense horned Titan turned to stone" src={art('scenes/island')} />}
            {person === 'Geo' && drawing && <><h3>The rig under the stairs</h3><p>{drawing.route.map(s => atlas[s.id].name).filter((n, i, all) => n !== all[i - 1]).join(', ')}. No name on it yet.</p></>}
            {person === 'Geo' && drawing && <img className="strip" alt="Watching a shooting star from the shop" src={art('scenes/star')} />}
          </>}
      </article>
    </div>
  </section>
}
