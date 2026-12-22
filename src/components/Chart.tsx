import {useState,useRef,useEffect} from 'react'
import {atlas,position,weather,days,type Place} from '../game/sky'
import {itinerary,type Visit,type Action} from '../game/visit'
import {art} from '../render/Art'

export type Props={s:Visit; send:(a:Action)=>void}
function Currents({route}:Pick<Visit,'route'>){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
 const c=ref.current!.getContext('2d')!
 let t=0
 function draw(){
 if(document.hidden||matchMedia('(orientation:portrait)').matches)return
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches
 c.clearRect(0,0,480,300)
 c.strokeStyle='#457e7988';c.lineWidth=1
 for(let i=0;i<3;i++){
 const y=150+i*5
 c.beginPath()
 c.moveTo(0,y);c.bezierCurveTo(136,y-50,200,y+100,324,y+9);c.quadraticCurveTo(404,y-55,480,y+3);c.stroke()
 c.beginPath()
 c.moveTo(145,0+i*5);c.quadraticCurveTo(220,96+i*5,352,35+i*5);c.stroke()
 }
 for(let j=0;j<6;j++){
 let a=(t*.055+j/6)%1,b=1-a
 const x=408*a*b*b+600*a*a*b+324*a**3,y=155-150*a*b*b+300*a*a*b+9*a**3
 c.fillStyle='#437572'
 for(let k=-3;k<=3;k++)c.fillRect(Math.round(x-Math.abs(k)),Math.round(y+k-(150*b*b-900*b*a+273*a*a)/380*Math.abs(k)),2,1)
 }
 for(let i=1;i<route.length;i++){
 const point=(n:number)=>{const [x,y]=position(route[n].id,route[n].day);return [4.8*x,3*y]}
 const [x,y]=point(i-1),[x2,y2]=point(i)
 const progress=i===route.length-1&&!still?Math.min(1,t*2.5):1
 c.beginPath();c.moveTo(x,y);c.lineTo(x+(x2-x)*progress,y+(y2-y)*progress)
 c.lineWidth=4;c.strokeStyle='#fff1c1';c.stroke()
 c.setLineDash([6,3]);c.lineWidth=2.5;c.strokeStyle='#a63423';c.stroke();c.setLineDash([])
 }
 if(!still)t+=.05
 }
 draw()
 const timer=setInterval(draw,50);return ()=>clearInterval(timer)
 },[route])
 return <canvas className="currents" ref={ref} width={480} height={300}/>
}
const coords=(id:Place,day:number)=>{
 const [x,y]=position(id,day)
 return {left:x+'%',top:y+'%'}
}
export function Chart({s,send}:Props){
 const [hover,setHover]=useState<Place|null>(null)
 const next=itinerary[s.route.length]
 const review=s.stage==='review'
 const focus=hover??s.selected
 const star=s.day===3
 return <section className="table chart">
 <div className="paper atlas">
 <img className="rose" alt="" src={art("chart/rose")}/>
 <span className="unexplored">· · · &nbsp; ? &nbsp; · · ·</span>
 <img className="storm" alt={star?"Clear skies":"Storm front"} src={art(star?"chart/clouds":"chart/storm")} style={{left:[57,65,71,69][s.day]+"%"}}/>
<img className="flock" src={art("chart/hawks")} alt="Predator territory"/>
 <Currents route={s.route}/>
 {(Object.keys(atlas) as Place[]).map(id=>{
 if(id==='echo'&&!s.book.sil)return null
 const place=atlas[id],shooting=id==='whale'&&star
 return <button key={id} style={{...coords(id,s.day),width:place.size+'%'}} className={'site '+(s.selected===id?'chosen ':'')+(next?.id===id&&s.day===next.day?'target':'')}
 onMouseEnter={()=>setHover(id)} onMouseLeave={()=>setHover(null)} onFocus={()=>setHover(id)} onBlur={()=>setHover(null)}
 onClick={()=>send({type:'select',id})}>
 <img src={art("chart/"+(shooting?"star":id))} alt=""/>
 <strong>{shooting?'Shooting star':place.name}</strong></button>
 })}
 {s.route.map(({id,day},i)=><span key={id} className="pin" style={coords(id,day)}>{i+1}</span>)}
 </div>
 <aside className="paper plan">
 <div className="eyebrow">{review?'Expedition log':'Sil’s journey'}</div>
 <h2>Lantern Spire</h2>
 <p>Hear Bellwether’s final song from the beacon.</p>
 <ol>{itinerary.map(({id,day},i)=><li key={id} className={s.route[i]?'done':next?.id===id?'current':''}><b>{i+1}</b><span>{atlas[id].name}<small>{days[day]}</small></span></li>)}</ol>
 <div className="observation" aria-live="polite">{focus?<><b>{focus==='whale'&&star?'Shooting star':atlas[focus].name}</b>{atlas[focus].notes[s.day]??atlas[focus].notes[0]}</>:<><b>{weather[s.day]}</b>{['A storm is gathering in the east.','A steady current runs towards the beacon.','Thunder below the Spire. Stay above it.','Clear air. Watch for falling stars.'][s.day]}</>}</div>
 </aside>
 <div className="timeline">
 <button className="plain" onClick={()=>send({type:'back'})}>‹ Shop</button>
 <div className="dates" aria-label="Forecast">{days.map((label,day)=><button key={day} aria-pressed={day===s.day} onClick={()=>send({type:'forecast',day})}>{label}</button>)}</div>
 {!review&&<button disabled={s.route.length===1} className="plain" onClick={()=>send({type:'undo'})}>Undo</button>}
 </div>
 <div className="guidance" aria-live="polite">{next?<>{s.day!==next.day?'Preview '+days[next.day].toLowerCase():'Plot '+atlas[next.id].name} <span>◆</span></>:<button className="primary" onClick={()=>send({type:'next'})}>{review?'Return to shop':'Pack supplies'}  ›</button>}</div>
 </section>
}
