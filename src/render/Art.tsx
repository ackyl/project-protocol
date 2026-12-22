import {useEffect,useRef} from 'react'
export const art=(id:string)=>'/art/'+id+'.webp'

export function Logo(){
 const ref=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
 const c=ref.current!.getContext('2d')!
 document.fonts.load('italic 800 66px Alegreya').then(()=>{
 c.clearRect(0,0,320,143)
 c.font='italic 800 66px Alegreya'
 c.textAlign='center'
 c.letterSpacing='-2px'
 const title='Skydrifters'
 c.fillText(title,157,101,290)
 const pixels=c.getImageData(0,0,320,143).data
 c.clearRect(0,0,320,143)
 const ink='#10375a'
 function line(x:number,y:number,u:number,v:number,color:string){
 c.fillStyle=color
 const steps=Math.max(Math.abs(u-x),Math.abs(v-y))
 for(let i=0;i<=steps;i++)c.fillRect(Math.round(x+(u-x)*i/steps),Math.round(y+(v-y)*i/steps),1,1)
 }
 // A winged compass, worked in enamel and brass.
 for(const s of [-1,1]){
 for(let i=0;i<3;i++){
 let y=18+i*6,x=160+s*(64-i*13)
 for(let k=0;k<6;k++){
 line(160+s*14,y+k+4,x-s*k*1.6,y+k,k===5?ink:k===4?'#d68739':'#fff5c9')
 }
 }
 }
 for(let i=0;i<8;i++){
 let a=i*Math.PI/4
 line(160+Math.round(Math.cos(a)*12),27+Math.round(Math.sin(a)*12),160+Math.round(Math.cos(a)*23),27+Math.round(Math.sin(a)*23),'#fff4ce')
 }
 for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){
 const r=Math.hypot(x,y)
 if(r<18){c.fillStyle=r>16?ink:r>14?'#ffdc80':r>12?'#994e2c':'#175d75';c.fillRect(160+x,27+y,1,1)}
 }
 for(let y=-25;y<=25;y++)for(let x=-25;x<=25;x++){
 const a=Math.abs(x),b=Math.abs(y)
 const m=Math.max(a,b)+Math.min(a,b)*3.5
 if(m<=25){c.fillStyle=m>21?ink:x*y>0?'#ffb348':'#ffffde';c.fillRect(160+x,27+y,1,1)}
 }
 const dots:number[][]=[]
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>116)dots.push([(i>>2)%320,Math.floor(i/1280)])
 for(const [offset,radius,color] of [[5,3,ink],[2,3,ink],[3,1,'#945236'],[2,0,'#f5ad48']] as const){
 c.fillStyle=color
 for(const [x,y] of dots)c.fillRect(x-radius,y-radius+offset,1+radius*2,1+radius*2)
 }
 for(const [x,y] of dots){c.fillStyle=y>94?'#ffdf90':y>86?'#ffefb6':'#fffce0';c.fillRect(x,y,1,1)}
 })
 },[])
 return <h1 aria-label="Skydrifters"><canvas ref={ref} width={320} height={143}/></h1>
}

export function Atmosphere({sky=false}:{sky?:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
 const c=canvas.current!.getContext('2d')!
 let t=0
 const timer=setInterval(()=>{
 if(document.hidden||matchMedia('(orientation:portrait)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 t+=.05;c.clearRect(0,0,640,360)
 for(let i=0;i<(sky?16:80);i++){
 const x=(i*197+t*(sky?3:2))%640,y=(540+i*87-t*2%360)%360
 const k=Math.sin(i*98+t*1.6)
 c.fillStyle=sky?'#ffffed':'#ffeb90'
 c.globalAlpha=Math.max(0,k)*.85
 c.fillRect(~~x,~~y,2,2)
 if(sky&&k>.94){c.fillRect(~~x-2,~~y,6,1);c.fillRect(~~x,~~y-2,1,6)}
 }
 c.globalAlpha=.85
 if(sky){
 c.fillStyle='#fffde8'
 for(let i=0;i<5;i++){
 let x=650-~~((t*13+i*13)%750),y=257+~~(i*5+8*Math.sin(t*.5+i))
 for(let j=-4;j<=4;j++)c.fillRect(x+j,y-Math.round(Math.abs(j)*Math.sin(4*t+i)*.7),1,2)
 }
 }else{
 c.globalAlpha=.5;c.fillStyle='#fffae0'
 for(let j=0;j<3;j++)for(let i=0;i<20;i++){
 c.globalAlpha=(1-i/20)*.5
 c.fillRect(~~(559+j*6+Math.sin(i/4+t*2+j)*2),275-i,2,1)
 }
 }
 },50)
 return ()=>clearInterval(timer)
 },[sky])
 return <canvas className="air" aria-hidden ref={canvas} width={640} height={360}/>
}
