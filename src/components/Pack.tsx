import {useState} from 'react'
import {order,supplies,atlas,days} from '../game/sky'
import {manifest} from '../game/visit'
import {art} from '../render/Art'
import type {Props} from './Chart'
export function Pack({s,send}:Props){
 const {cost,mass,issue}=manifest(s.kit)
 const [look,setLook]=useState<string>()
 const focus=supplies.find(i=>i.id===look)
 const confirm=s.stage==='confirm'
 return <section className={'table '+(confirm?'confirm':'pack')}>
 {!confirm?<div className="shelves">
 {supplies.map(i=><button key={i.id} aria-pressed={s.kit.includes(i.id)}
 onMouseEnter={()=>setLook(i.id)} onMouseLeave={()=>setLook(undefined)} onFocus={()=>setLook(i.id)} onBlur={()=>setLook(undefined)}
 onClick={()=>{setLook(i.id);send({type:'toggle',id:i.id})}}>
 <img alt="" src={art('items/'+i.id)}/><strong>{i.name}</strong>
 <small>{i.kg} kg · {i.price} cr</small>
 </button>)}
 </div>:<div className="paper ticket">
 <div className="eyebrow">Travel permit &nbsp; ◆ &nbsp; Third Reach</div>
 <h2>Passage to Lantern Spire</h2>
 <img className="strip" src={art('scenes/ascent')} alt="Bellwether ascending into the clouds"/>
 <p>{s.route.map(p=>days[p.day]+' · '+atlas[p.id].name).join('  ›  ')}</p>
 <p>“If she sings, Geo, I’ll write down the tune.”</p>
 </div>}
 <aside className="paper bag">
 <img className="bag-icon" src={art('items/bag')} alt=""/>
 <h2>Sil’s pack</h2>
 <p>Bellwether to Lantern Spire</p>
 <div className="slots">{s.kit.map(id=>{
 const item=supplies.find(i=>i.id===id)!
 const icon=<img src={art('items/'+id)} alt={item.name}/>
 return confirm?<span key={id}>{icon}</span>:<button key={id} aria-label={'Remove '+item.name} onClick={()=>send({type:'toggle',id})}>{icon}</button>
 })}{!s.kit.length&&<em>Pick supplies from the shelves.</em>}</div>
 <div className="figures"><span className={mass>order.capacity?'over':''}>{mass} / {order.capacity} kg</span><span className={cost>order.budget?'over':''}>{cost} / {order.budget} cr</span></div>
 <div className="needs"><b>Route essentials</b>{supplies.filter(i=>order.needs.includes(i.id)).map(i=><span key={i.id} className={s.kit.includes(i.id)?'packed':''}>{s.kit.includes(i.id)?'◆':'◇'} {i.name}</span>)}</div>
 </aside>
 <div className="timeline">
 <button className="plain" onClick={()=>send({type:'back'})}>‹ {confirm?'Pack':'Chart'}</button>
 <p>{confirm?'Departure today from the east deck':focus?focus.use:'Select an item to pack or unpack it.'}</p>
 </div>
 <div className="guidance" aria-live="polite">{issue||<button className="primary" onClick={()=>send({type:'next'})}>{confirm?'Send Sil off':'Review journey'}  ›</button>}</div>
 </section>
}
