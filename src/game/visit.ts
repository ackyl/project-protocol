import {conversation, order, supplies, type Place} from './sky'
export type Waypoint={id:Place; day:number}
export const itinerary:Waypoint[]=[{id:'home',day:0},{id:'whale',day:1},{id:'lamp',day:2}]
export type Expedition={route:Waypoint[]; kit:string[]}
export type RecordBook={version:1; sil?:Expedition}
export type Stage='title'|'meet'|'map'|'pack'|'confirm'|'depart'|'return'|'review'
export interface Visit extends Expedition{
  stage:Stage; line:number; day:number; selected:Place|null; book:RecordBook
}
export function start(book:RecordBook):Visit{
  return {stage:'title',line:0,route:itinerary.slice(0,1),kit:[],day:0,selected:null,book}
}
export function manifest(kit:string[]){
  const contents=supplies.filter(i=>kit.includes(i.id))
  const missing=supplies.filter(i=>order.needs.includes(i.id)&&!kit.includes(i.id))
  const cost=contents.reduce((n,i)=>n+i.price,0),mass=contents.reduce((n,i)=>n+i.kg,0)
  const issue=mass>order.capacity?'Over weight limit':cost>order.budget?'Over budget':missing.length?'Add '+missing.map(i=>i.name.toLowerCase()).join(', '):''
  return {cost,mass,issue}
}
export type Action={type:'next'|'back'|'undo'|'replay'}|{type:'forecast';day:number}|{type:'select';id:Place}|{type:'toggle';id:string}
export function visit(s:Visit,a:Action):Visit {
  const go=(stage:Stage)=>({...s,stage})
  switch(a.type){
    case 'next':
      switch(s.stage){
        case 'title':return s.book.sil?{...go('return'),...s.book.sil,line:conversation.length-1}:go('meet')
        case 'meet':return s.line<conversation.length-1?{...s,line:s.line+1}:go('map')
        case 'map':return s.route.length===itinerary.length?go('pack'):s
        case 'pack':return !manifest(s.kit).issue?go('confirm'):s
        case 'confirm':return {...go('depart'),book:{version:1,sil:{route:s.route,kit:s.kit}}}
        case 'depart':return go('return')
        case 'return':return {...go('review'),day:3,selected:'echo'}
        case 'review':return go('return')
      }
      break
    case 'back':
      if(s.stage==='meet'&&s.line)return {...s,line:s.line-1}
      if(s.stage==='map')return go('meet')
      if(s.stage==='pack')return go('map')
      if(s.stage==='confirm')return go('pack')
      if(s.stage==='review')return go('return')
      break
    case 'forecast':
      if(['map','review'].includes(s.stage)&&Number.isInteger(a.day)&&a.day>=0&&a.day<=3)
        return {...s,day:a.day,selected:null}
      break
    case 'select':{
      if(!['map','review'].includes(s.stage)||(!s.book.sil&&a.id==='echo'))return s
      const expected=itinerary[s.route.length]
      const plot=s.stage==='map'&&expected?.id===a.id&&expected.day===s.day
      return {...s,selected:a.id,route:plot?[...s.route,expected]:s.route}
    }
    case 'undo':
      if(s.stage==='map'&&s.route.length>1)return {...s,route:s.route.slice(0,-1),selected:null}
      break
    case 'toggle':
      if(s.stage==='pack'&&supplies.some(i=>i.id===a.id))
        return {...s,kit:s.kit.includes(a.id)?s.kit.filter(id=>id!==a.id):[...s.kit,a.id]}
      break
    case 'replay':if(s.stage==='return')return {...start(s.book),stage:'meet'}
  }
  return s
}
