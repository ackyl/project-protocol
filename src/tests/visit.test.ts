import {describe,expect,it} from 'vitest'
import {start,manifest,visit,itinerary,type Visit,type Action} from '../game/visit'
import {conversation,position,supplies} from '../game/sky'
import {readBook} from '../app/storage'

const next={type:'next'} as const
const fresh=start({version:1})
function run(s:Visit,...actions:Action[]){return actions.reduce(visit,s)}
const chart=run(fresh,...Array(conversation.length+1).fill(next))
const board=run(chart,{type:'forecast',day:1},{type:'select',id:'whale'})
const landing=run(board,{type:'forecast',day:2},{type:'select',id:'lamp'})
const pack=visit(landing,next)
const load=(...ids:string[])=>ids.reduce((s,id)=>visit(s,{type:'toggle',id}),pack)
const kit=['water','hook','rig']
const ready=load(...kit)

describe('Sil at the counter',()=>{
 it('keeps dialogue bounded and opens the chart after Geo finishes',()=>{
 expect(visit(fresh,{type:'back'})).toBe(fresh)
 expect(run(fresh,next,next,{type:'back'}).line).toBe(0)
 expect(chart.stage).toBe('map')
 expect(visit(chart,{type:'back'}).line).toBe(conversation.length-1)
 })
 it('previews all days without advancing the visit',()=>{
 for(let day=0;day<4;day++){
 const state=visit(chart,{type:'forecast',day})
 expect(state.day).toBe(day)
 expect(state.route).toBe(chart.route)
 expect(state.book).toEqual(fresh.book)
 }
 expect(visit(chart,{type:'forecast',day:4})).toBe(chart)
 expect(visit(chart,{type:'select',id:'echo'})).toBe(chart)
 })
 it('only plots a stop on its own day, in order',()=>{
 expect(visit(chart,{type:'select',id:'whale'}).route).toHaveLength(1)
 expect(run(chart,{type:'forecast',day:2},{type:'select',id:'lamp'}).route).toHaveLength(1)
 expect(visit(board,next)).toBe(board)
 expect(landing.route).toEqual(itinerary)
 expect(visit(landing,{type:'undo'}).route).toEqual(board.route)
 expect(position('whale',landing.route[1].day)).not.toEqual(position('whale',landing.day))
 expect(pack.stage).toBe('pack')
 })
 it('allows unloading, respects the demo limits and rejects absent gear',()=>{
 expect(visit(pack,next)).toBe(pack)
 expect(visit(pack,{type:'toggle',id:'money'})).toBe(pack)
 expect(load('water','water')).toEqual(pack)
 expect(manifest(kit)).toEqual({cost:40,mass:7,issue:''})
 expect(manifest([...kit,'cell','compass']).issue).toBe('Over budget')
 const heavy=load(...supplies.map(i=>i.id))
 expect(visit(heavy,next)).toBe(heavy)
 expect(visit(ready,{type:'back'}).kit).toEqual(kit)
 })
 it('records only a confirmed departure and preserves knowledge on replay',()=>{
 const confirm=visit(ready,next)
 expect(confirm.book.sil).toBeUndefined()
 expect(visit(confirm,{type:'back'})).toEqual(ready)
 const sent=visit(confirm,next)
 expect(sent.stage).toBe('depart')
 expect(sent.book.sil?.kit).toEqual(kit)
 const home=visit(sent,next)
 expect(home.stage).toBe('return')
 expect(visit(home,next).selected).toBe('echo')
 const replay=visit(home,{type:'replay'})
 expect(replay.route).toHaveLength(1)
 expect(replay.book).toEqual(home.book)
 expect(visit(start(readBook(JSON.parse(JSON.stringify(home.book)))),next).stage).toBe('return')
 })
 it('discards incompatible or damaged saves',()=>{
 for(const data of [null,{}, {version:2}, {version:1,sil:{route:itinerary,kit:['bad']}},{version:1,sil:{route:itinerary,kit:[...kit,'rig']}}])expect(readBook(data)).toEqual(fresh.book)
 })
})
