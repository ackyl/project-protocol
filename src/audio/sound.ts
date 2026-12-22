export type Effect='chime'|'paper'|'brass'|'tap'|'call'|'tick'|'thud'|'find'
export class Sound {
 private context?:AudioContext
 private music?:GainNode
 private fx?:GainNode
 private wind?:AudioBuffer
 private bar=0
 private timer?:number
 private note(pitch:number,end:number,duration:number,volume:number,delay=0,music=false){
 const ctx=this.context
 if(!ctx)return
 const now=ctx.currentTime+delay, osc=ctx.createOscillator(),g=ctx.createGain()
 osc.frequency.setValueAtTime(pitch,now)
 osc.frequency.exponentialRampToValueAtTime(end,now+duration)
 g.gain.setValueAtTime(.0001,now)
 g.gain.exponentialRampToValueAtTime(volume,now+(music?duration*.22:.018))
 g.gain.exponentialRampToValueAtTime(.0001,now+duration)
 osc.connect(g).connect(music?this.music!:this.fx!)
 osc.start(now);osc.stop(now+duration)
 }
 private noise(wind:boolean){
 const ctx=this.context!
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
 source.buffer=this.wind!;source.loop=wind
 filter.type=wind?'lowpass':'bandpass'
 filter.frequency.value=wind?480:2400
 volume.gain.value=wind?.11:.12
 source.connect(filter).connect(volume).connect(wind?this.music!:this.fx!)
 source.start()
 if(!wind){
 volume.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.36)
 source.stop(ctx.currentTime+.4)
 }
 }
 private phrase=()=>{
 if(this.context?.state!=='running')return
 const pitches=[[146.83,220,369.99,554.37],[110,164.81,329.63,440],[98,146.83,293.66,493.88],[123.47,185,369.99,329.63]][this.bar++%4]
 pitches.forEach((p,i)=>{
 this.note(p,p,9-i,.075,i*.48,true)
 this.note(p+1,p-.4,8-i,.04,i*.48,true)
 })
 if(this.bar%5===4)this.play('call')
 }
 unlock(levels:number[]){
 if(!window.AudioContext)return
 if(!this.context){
 const ctx=this.context=new AudioContext()
 this.music=ctx.createGain();this.music.connect(ctx.destination)
 this.fx=ctx.createGain();this.fx.connect(ctx.destination)
 this.wind=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 const data=this.wind.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 this.set(levels)
 this.noise(true)
 this.timer=window.setInterval(this.phrase,6100)
 void ctx.resume().then(this.phrase)
 }else this.pause(false)
 }
 pause(stopped:boolean){
 if(stopped)void this.context?.suspend()
 else if(this.context?.state==='suspended')void this.context.resume()
 }
 set([music,effects]:number[]){
 const time=this.context?.currentTime??0
 this.music?.gain.setTargetAtTime(music/100,time,.03)
 this.fx?.gain.setTargetAtTime(effects/100,time,.03)
 }
 play(effect:Effect){
 if(!this.context)return
 switch(effect){
 case 'paper':this.noise(false);break
 case 'chime':this.note(988,986,2,.09);this.note(1318,1312,2,.08,.12);break
 case 'brass':this.note(880,874,.56,.07);this.note(1760,1750,.25,.025);break
 case 'tap':this.note(190,100,.09,.13);break
 case 'tick':this.note(1240,1180,.06,.045);this.note(620,600,.09,.04,.03);break
 case 'thud':this.note(120,70,.16,.16);break
 case 'find':[659,784,988,1318].forEach((p,i)=>this.note(p,p*.998,1.6-i*.2,.07,i*.13));break
 case 'call':this.note(226,84,5,.12);this.note(451,165,4,.035,.07);break
 }
 }
 // Each stop on a route rings a step higher than the one before.
 plot(stops:number){
 if(!this.context)return
 const p=[0,440,494,554,659,740,880,988][Math.min(7,stops)]
 this.note(p,p*.995,.7,.09);this.note(p*2,p*1.99,.3,.03,.02)
 }
 close(){clearInterval(this.timer);void this.context?.close()}
}
