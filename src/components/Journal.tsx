import {useState} from 'react'
import {conversation,letter,people,type Person,supplies} from '../game/sky'
import type {Visit} from '../game/visit'
import {art} from '../render/Art'

export function Journal({s,initialLetter}:{s:Visit;initialLetter:boolean}){
 const [person,choose]=useState<Person>('Sil')
 const [tab,show]=useState(initialLetter?'Letter':'Notes')
 const profile=people[person],log=s.book.sil
 const isSil=person==='Sil'
 return <section className="paper journal">
 <nav>{(Object.keys(people) as Person[]).map(name=><button key={name} aria-pressed={person===name} onClick={()=>{choose(name);show('Notes')}}>{name}</button>)}</nav>
 <div className="portrait"><img alt={person} src={art('people/'+person.toLowerCase()+(isSil&&!log?'':'-alt'))}/></div>
 <div className="pages">
 <h2>{person} <small>{profile.role}</small></h2>
 {isSil&&<div className="tabs">{['Notes','Talk',...(log?['Letter']:[])].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>show(name)}>{name}</button>)}</div>}
 <article key={tab+person} tabIndex={0}>
 {tab==='Talk'?conversation.slice(0,log?undefined:s.line+1).map(([who,line],i)=><p key={i}><b>{who}</b> &nbsp;{line}</p>):tab==='Letter'?<><p>{letter}</p><h3>— Sil</h3></>:<>
 <p>{profile.note}</p>
 {isSil&&log&&<><h3>Reached Lantern Spire</h3><p>Discovered Echo Steps. Packed {log.kit.map(id=>supplies.find(i=>i.id===id)!.name.toLowerCase()).join(', ')}.</p></>}
 {person==='Luna'&&<img className="strip" alt="An immense horned Titan turned to stone" src={art('scenes/island')}/>}
 {person==='Geo'&&<img className="strip" alt="Watching a shooting star from the shop" src={art('scenes/star')}/>}
 </>}
 </article>
 </div>
 </section>
}
