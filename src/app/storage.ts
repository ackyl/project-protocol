import {itinerary,manifest,type RecordBook} from '../game/visit'
import {supplies} from '../game/sky'
export function read(key:string){
 try{return JSON.parse(localStorage.getItem('skydrifters.'+key)??'null')}catch{return null}
}
export function save(key:string,data:unknown){
 try{localStorage.setItem('skydrifters.'+key,JSON.stringify(data));return true}catch{return false}
}
export function readBook(data:unknown):RecordBook {
 const record=data as RecordBook|null
 const sil=record?.sil
 if(record?.version===1&&sil&&JSON.stringify(sil.route)===JSON.stringify(itinerary)
 &&Array.isArray(sil.kit)&&new Set(sil.kit).size===sil.kit.length&&sil.kit.every(id=>supplies.some(i=>i.id===id))&&!manifest(sil.kit).issue)return record
 return {version:1}
}
export function levels(){
 const data=read('audio')
 return Array.isArray(data)&&data.length===2&&data.every(n=>Number.isFinite(n)&&n>=0&&n<=100)?data:[50,65]
}
