export const people = {
  Sil: {role:'First updrift', note:'He watched the window for ten minutes before he spoke. Wants to hear a Titan sing at the very end of its climb.'},
  Ernie: {role:'Neighbour', note:'Brings two buns over every morning and eats the bigger one. She likes knowing exactly which window the sun will come through tomorrow.'},
  Luna: {role:'Ninth updrift', note:'Knows the Vortex better than anyone I’ve met. Says the best part of the climb is the moment she lets go.'},
  Geo: {role:'Shopkeeper', note:'My old rig still hangs under the stairs. I oil the hinges every spring. I tell Ernie it’s for the next person who needs one.'},
}
export type Person = keyof typeof people
export const conversation: [Person,string][] = [
  ['Sil','That whale outside. Has she started to sing yet?'],
  ['Geo','Bellwether? A low note this morning. Rattled every bottle on that shelf.'],
  ['Sil','My sister used to press an ear to our floorboards to hear her. I promised I’d find out how the song ends.'],
  ['Geo','Then you’ll want Lantern Spire. I got as far as the lamp once. Left before the last note.'],
  ['Sil','I’ve got 60 crowns. If I ride with her tomorrow, can I reach the lamp the day after?'],
  ['Geo','Yes. Take a latch, a wind rig and some water. Here, let me draw it for you.'],
]
export const days = ['Today','Tomorrow','Day 3','Day 4']
export const weather = ['Fair skies','West wind','Squalls','Clear dusk']
type Point = [number,number]
interface Landmark {name:string; size:number; track:Point[]; notes:string[]}
export const atlas = {
  home:{name:'Third Reach',size:19,track:[[14,73]],notes:['Geo’s shop. The launch deck faces east.']},
  whale:{name:'Bellwether',size:25,track:[[37,50],[45,44],[61,19],[60,19]],notes:['Her song rattles the shop windows.','Low enough to latch on. She’s turning east.','Already above the air line. Too late to board.','A shooting star. Only the echo remains.']},
  lamp:{name:'Lantern Spire',size:15,track:[[85,32]],notes:['Old beacon. A clear view of the ascent.','The lamp is still lost in mist.','A clear landing just ahead of the storm.','The keeper puts out the light.']},
  ray:{name:'Kitefin',size:14,track:[[60,70],[60,75],[55,71],[53,66]],notes:['A shy Titan. Dives whenever the wind turns.']},
  horn:{name:'Old Briar',size:17,track:[[23,21],[20,25],[23,30],[25,33]],notes:['The gardens on his back are turning to stone.']},
  crystal:{name:'Glassfall',size:14,track:[[86,77]],notes:['A crystallized Titan. Fresh water under the quartz.']},
  echo:{name:'Echo Steps',size:12,track:[[34,77]],notes:['Sil heard Bellwether here, three days after her ascent.']},
} satisfies Record<string,Landmark>
export type Place = keyof typeof atlas
export function position(id:Place,day:number):Point{
  const site:Landmark=atlas[id]
  return site.track[day]??site.track[0]
}
export interface Supply {id:string; name:string; kg:number; price:number; use:string}
export const supplies:Supply[]=[
  {id:'food',name:'Rations',kg:1,price:4,use:'Hard cheese and yesterday’s loaf.'},
  {id:'water',name:'Water',kg:1,price:3,use:'One litre from the shop cistern.'},
  {id:'air',name:'Oxygen',kg:3,price:15,use:'Breathing air for the second Horizon.'},
  {id:'hook',name:'Latch',kg:2,price:12,use:'Catch hold of a Titan’s harness.'},
  {id:'rig',name:'Wind rig',kg:4,price:25,use:'Ride the Vortex between islands.'},
  {id:'compass',name:'Compass',kg:1,price:8,use:'Keeps a bearing in heavy cloud.'},
  {id:'cape',name:'Oilskin',kg:1,price:6,use:'Waxed against horizontal rain.'},
  {id:'tools',name:'Tools',kg:2,price:9,use:'Mend torn wings and broken valves.'},
  {id:'flare',name:'Flare',kg:1,price:5,use:'Signal the beacon keeper.'},
  {id:'med',name:'First aid',kg:1,price:6,use:'Clean linen and a jar of salve.'},
  {id:'scope',name:'Spyglass',kg:2,price:10,use:'Read the lamp from a league off.'},
  {id:'cell',name:'Vortex cell',kg:2,price:13,use:'A spare charge for the rig.'},
]
export const order={budget:60,capacity:10,needs:['hook','rig','water']}
export const letter='Geo, I stayed for the last note. It went on long after she became a star. Three mornings later I heard it again, under a flight of stone steps in the clouds. I’ve marked them on your chart. When you come, put your ear to the stone.'
