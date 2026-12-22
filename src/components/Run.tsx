import {useEffect,useReducer,useRef,useState} from 'react'
import {art,Atmosphere,Logo} from '../render/Art'
import {conversation} from '../game/sky'
import {start,visit,type Action} from '../game/visit'
import {levels,read,readBook,save} from '../app/storage'
import {Sound} from '../audio/sound'
import {Chart} from './Chart'
import {Pack} from './Pack'
import {Journal} from './Journal'

const portrait=matchMedia('(orientation: portrait)')
const pause=()=>portrait.matches||document.hidden
type Panel='journal'|'letter'|'sound'
function SoundIcon({off}:{off:boolean}){
 return <svg viewBox="0 0 18 16" aria-hidden shapeRendering="crispEdges" fill="currentColor"><path d="M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1Z"/><path d={off?'M11 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2Z':'M11 5h1v1h1v4h-1v1h-1z M13 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1Z'}/></svg>
}
export function Run(){
 const [s,dispatch]=useReducer(visit,null,()=>start(readBook(read('book'))))
 const [panel,open]=useState<Panel|null>(null)
 const [audio]=useState(()=>new Sound())
 const [vol,setVol]=useState<number[]>(levels)
 const [blocked,block]=useState(pause)
 const [temporary,warn]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const stage=s.stage,title=stage==='title',meet=stage==='meet',home=stage==='return',shop=meet||home,departure=stage==='depart'
 useEffect(()=>{
 const change=()=>{block(pause());audio.pause(pause())}
 portrait.addEventListener('change',change)
 document.addEventListener('visibilitychange',change)
 return ()=>{portrait.removeEventListener('change',change);document.removeEventListener('visibilitychange',change);audio.close()}
 },[audio])
 useEffect(()=>{
 if(panel&&!blocked)dialog.current?.showModal()
 else dialog.current?.close()
 },[panel,blocked])
 useEffect(()=>{if(s.book.sil)warn(!save('book',s.book))},[s.book])
 function send(a:Action){
 if(pause()||panel)return
 const updated=visit(s,a)
 if(updated===s)return
 audio.play(updated.stage==='depart'?'call':updated.stage==='meet'&&!meet?'chime':a.type==='forecast'||updated.route.length>s.route.length?'brass':updated.stage!==stage?'paper':'tap')
 dispatch(a)
 }
 function show(p:Panel|null){if(!pause()){open(p);audio.play('paper')}}
 function adjust(values:number[]){setVol(values);audio.set(values);save('audio',values)}
 const last=s.line===conversation.length-1
 const [speaker,text]=conversation[s.line]
 return <>
 <main inert={blocked} onPointerDownCapture={()=>{if(!pause())audio.unlock(vol)}} onKeyDownCapture={e=>{
 if(pause())return
 audio.unlock(vol)
 if(!panel&&e.key==='Escape')send({type:'back'})
 if(!panel&&e.key==='ArrowRight'&&meet)send({type:'next'})
 }}>
 <div key={stage} className={'stage '+(shop?'shop':stage)}>
 {(title||shop||departure)&&<img alt="" className="background" src={art(title?'title':departure?'scenes/departure':'shop')}/>}
 {title&&<><Atmosphere sky/><div className="welcome"><Logo/><button className="primary enter" onClick={()=>send({type:'next'})}><span>✦</span> Enter shop <span>✦</span></button></div></>}
 {shop&&<>
 <div className="lamp-glow"/>
 <div className="date"><span>☀</span> Day {meet?1:7} &nbsp;·&nbsp; Fair skies</div>
 {meet&&<div className="visitor"><img src={art('people/sil'+(last?'-alt':''))} alt="Sil"/></div>}
 <Atmosphere/>
 {meet?<section className="speech frame">
 <div className="name">{speaker}</div>
 <p aria-live="polite">{text}</p>
 <div className="speak-buttons">
 {s.line>0&&<button className="previous" aria-label="Previous line" onClick={()=>send({type:'back'})}>‹</button>}
 <button className="primary" onClick={()=>send({type:'next'})}>{last?'Open chart':'Next'} ›</button></div>
 </section>:<section className="frame mail">
 <img alt="" src={art('items/letter')}/>
 <div><h2>Post from Sil</h2><p>{temporary?'Saved for this visit only.':'A new mark on the map.'}</p></div>
 <button className="primary" onClick={()=>show('letter')}>Read letter</button>
 <button className="plain" onClick={()=>send({type:'next'})}>Sky chart</button>
 <button className="plain" onClick={()=>send({type:'replay'})}>Replay</button>
 </section>}
 </>}
 {(stage==='map'||stage==='review')&&<Chart s={s} send={send}/>}
 {(stage==='pack'||stage==='confirm')&&<Pack s={s} send={send}/>}
 {departure&&<><Atmosphere sky/><button className="primary return" onClick={()=>send({type:'next'})}>Six days later  ›</button></>}
 </div>
 {(title||shop||departure)&&<div className="tools">
 {shop&&<button className="journal-link" onClick={()=>show('journal')}><img alt="" src={art('items/journal')}/>Journal</button>}
 <button className="sound" aria-label="Sound settings" onClick={()=>show('sound')}><SoundIcon off={!vol.some(Boolean)}/></button>
 </div>}
 <dialog ref={dialog} aria-label={panel==='sound'?'Sound settings':'Visitor journal'} onCancel={e=>{e.preventDefault();show(null)}}>
 {panel==='sound'?<section className="paper settings"><h2>Sound</h2>
 {['Music & wind','Effects'].map((name,i)=><label key={i}>{name} <input type="range" value={vol[i]} onChange={e=>{const next=vol.slice();next[i]=+e.target.value;adjust(next)}}/></label>)}
 <button className="primary" onClick={()=>adjust(vol.some(Boolean)?[0,0]:[50,65])}>{vol.some(Boolean)?'Mute all':'Restore sound'}</button>
 </section>:panel&&<Journal s={s} initialLetter={panel==='letter'}/>}
 <button aria-label="Close" className="close" onClick={()=>show(null)}>×</button>
 </dialog>
 </main>
 <div className="rotate"><img src={art('items/compass')} alt=""/>Turn your screen sideways</div>
 </>
}
