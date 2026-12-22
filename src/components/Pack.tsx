import { useState } from 'react'
import { count, supplies, supply, weigh, type SupplyId } from '../game/kit'
import { doubts } from '../game/notes'
import { met, needs } from '../game/route'
import { atlas } from '../game/sky'
import { chartNow, preview, stamina, visitor } from '../game/visit'
import { art } from '../render/Art'
import { Wear, type Props } from './Chart'

const strips = { note: 'ascent', cutting: 'island', fall: 'ascent', keeper: 'departure', beds: 'island', glass: 'ascent', stairs: 'star' } as const
export function Pack({ g, send }: Props) {
  const v = visitor(g), { sky } = chartNow(g), who = v.who, him = who.they === 'he' ? 'his' : 'her'
  const { cost, mass, over } = weigh(g.kit, who)
  const [look, setLook] = useState<SupplyId>()
  const list = needs(sky, who, g.route), focus = look && supply(look)
  const confirm = g.stage === 'confirm'
  const worries = doubts(sky, who, g.route, g.kit), hoped = preview(g)
  const turn = [...g.route.slice(1)].filter((s, i, all) => s.id !== all[i - 1]?.id)
  const refused = look && who.refuses?.includes(look)
  const reason = list.find(n => n.id === look)
  return <section className={'table ' + (confirm ? 'confirm' : 'pack')}>
    {!confirm ? <div className="shelves">
      {supplies.map(i => {
        const n = count(g.kit, i.id), no = who.refuses?.includes(i.id)
        return <button key={i.id} aria-pressed={n > 0} className={no ? 'refused' : ''} aria-label={`${i.name}, ${i.kg} kg, ${i.price} crowns${n ? `, ${n} packed` : ''}`}
          onMouseEnter={() => setLook(i.id)} onMouseLeave={() => setLook(undefined)} onFocus={() => setLook(i.id)} onBlur={() => setLook(undefined)}
          onClick={() => { setLook(i.id); send({ type: n >= i.max ? 'unpack' : 'pack', id: i.id }) }}>
          {n > 0 && <span className="tally">{i.max > 1 ? `×${n}` : '✓'}</span>}
          <img alt="" src={art('items/' + i.id)} /><strong>{i.name}</strong>
          <small>{i.kg} kg · {i.price} cr</small>
        </button>
      })}
    </div> : <div className="paper ticket">
      <div className="eyebrow">Travel permit &nbsp; ◆ &nbsp; Third Reach</div>
      <h2>{v.title}</h2>
      <img className="strip" src={art('scenes/' + strips[v.id])} alt="" />
      <p>{turn.map(s => `Day ${s.day} · ${atlas[s.id].name}`).join('  ›  ')}</p>
      <ul className="wishes">{v.wishes.map((w, i) => <li key={w.text} className={hoped.wishes[i] ? 'granted' : ''}><i>{hoped.wishes[i] ? '◆' : '◇'}</i>{w.text}</li>)}</ul>
      <p className="quote">{v.send}</p>
    </div>}
    <aside className="paper bag">
      <img className="bag-icon" src={art('items/bag')} alt="" />
      <h2>{who.name}’s pack</h2>
      <Wear strain={hoped.trace.strain} stamina={stamina(v, g.kit).stamina} />
      {confirm ? <div className="worries"><b>{worries.length ? 'What bothers me' : 'My reading'}</b>
        {worries.length ? worries.slice(0, 4).map(w => <p key={w}>{w}</p>) : <p>If the sky does as I’ve drawn it, this gets {who.they === 'he' ? 'him' : 'her'} there.</p>}</div>
        : <p className="traits">{who.traits.join(' ')}</p>}
      <div className="slots">{g.kit.map((id, i) => {
        const icon = <img src={art('items/' + id)} alt={supply(id).name} />
        return confirm ? <span key={i}>{icon}</span> : <button key={i} aria-label={'Remove ' + supply(id).name} onClick={() => send({ type: 'unpack', id })}>{icon}</button>
      })}{!g.kit.length && <em>{confirm ? 'Nothing packed.' : 'Pick supplies from the shelves.'}</em>}</div>
      <div className="figures"><span className={mass > who.capacity ? 'over' : ''}>{mass} / {who.capacity} kg</span><span className={cost > who.budget ? 'over' : ''}>{cost} / {who.budget} cr</span></div>
      <div className="meter"><i style={{ width: Math.min(100, (mass / who.capacity) * 100) + '%' }} className={mass > who.capacity ? 'over' : ''} /><i style={{ width: Math.min(100, (cost / who.budget) * 100) + '%' }} className={cost > who.budget ? 'over' : ''} /></div>
      {!confirm && <div className="needs"><b>The route asks for</b>{list.map(n => {
        const done = met(n, list, g.kit, who)
        return <button key={n.id} className={(done ? 'packed' : '') + (n.sure ? '' : ' perhaps')} onMouseEnter={() => setLook(n.id)} onMouseLeave={() => setLook(undefined)} onFocus={() => setLook(n.id)} onClick={() => { setLook(n.id); if (!done) send({ type: 'pack', id: n.id }) }}>{done ? '◆' : '◇'} {n.id === 'cell' && !list.some(m => m.id === 'rig') ? 'Cell or rig' : supply(n.id).name}{n.count > 1 ? ` ×${n.count}` : ''}{n.sure ? '' : '?'}</button>
      })}{!list.length && <span>Nothing much. A short hop.</span>}</div>}
    </aside>
    <div className="timeline">
      <button className="plain" onClick={() => send({ type: 'back' })}>‹ {confirm ? 'Pack' : 'Chart'}</button>
      <p>{confirm ? (v.id === 'stairs' ? 'Nobody is leaving tonight.' : `From the east deck, on the morning of Day ${g.route[1].day - 1}.`) : refused ? `${who.name} hands it back.` : reason ? `${reason.why} ${focus!.use}` : focus ? focus.use : `Pick from the shelf, or tap something in ${him} bag to take it out.`}</p>
    </div>
    <div className="guidance" aria-live="polite">{over || <button className="primary" onClick={() => send({ type: 'next' })}>{confirm ? (v.id === 'stairs' ? 'Pin it to the wall' : `Send ${who.name} off`) : 'Review journey'}  ›</button>}</div>
  </section>
}
