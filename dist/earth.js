import {ghana} from './ghana.js'
import {planet} from './planet.js'
const canvas=document.querySelector('#earth'),ctx=canvas.getContext('2d')
canvas.setAttribute('role','img')
const render=await planet(canvas.clientWidth<620?480:768)
const ports=[[35.5018,33.8938],[-.187,5.604]]
const rad=Math.PI/180
ctx.translate(550,550)
const halo=ctx.createRadialGradient(0,0,430,0,0,533)
halo.addColorStop(0,'#9bddff')
halo.addColorStop(.09,'#268fffaa')
halo.addColorStop(1,'#1254c400')
const dawn=ctx.createRadialGradient(-237,-367,0,-237,-367,179)
dawn.addColorStop(0,'#ffffe9')
dawn.addColorStop(.09,'#ffe8a6ee')
dawn.addColorStop(.36,'#ff9e3d75')
dawn.addColorStop(1,'#ff752000')
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
let elapsed=0,last=0,active=true,held=false
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;last=0}).observe(canvas)
new ResizeObserver(()=>{held=false}).observe(canvas)
function draw(time){
 requestAnimationFrame(draw)
 if(!active||document.hidden||time-last<16)return
 if(last)elapsed+=Math.min(200,time-last)
 last=time
 const cycle=reduce.matches?7200:elapsed%9400
 const settled=cycle>=6400&&cycle<8500
 if(held&&settled)return
 held=settled
 const zoom=smooth((cycle-2980)/930)*smooth((9400-cycle)/900)
 ctx.clearRect(-550,-550,1100,1100)
 if(zoom===1){ghana(ctx,cycle,zoom,canvas.clientWidth);return}
 const longitude=42-19*smooth(cycle/1250)-20*smooth((cycle-1100)/2280)+39*smooth((cycle-8200)/1200)
 const [[x,y],[u,v]]=ports.map(([lon,lat])=>[435*Math.cos(lat*rad)*Math.sin((lon-longitude)*rad),-435*Math.sin(lat*rad)])
 ctx.save()
 ctx.globalAlpha=1-zoom
 ctx.translate(-u*zoom,-v*zoom)
 ctx.scale(1+1.85*zoom,1+1.85*zoom)
 ctx.fillStyle=halo;ctx.fillRect(-550,-550,1100,1100)
 render(ctx,longitude,cycle/1000)
 ctx.fillStyle=dawn;ctx.fillRect(-430,-550,380,380)
 const size=canvas.clientWidth<620?34:24
 const t=smooth((cycle-650)/2100)
 const cx=(x+u)/2-68,cy=(y+v)/2-86
 function point(f){
  const k=1-f
  return [k*k*x+2*k*f*cx+f*f*u,k*k*y+2*k*f*cy+f*f*v]
 }
 function route(f,color,width){
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo(x+(cx-x)*f,y+(cy-y)*f,...point(f))
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 function dot(a,b,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);ctx.fill()
 }
 route(1,'#041328',10)
 route(1,'#ffb347',3)
 route(t,'#ffb347',6)
 ctx.font='bold '+size+'px Arial'
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [a,b,label,side] of [[x,y,'LEBANON',-1],[u,v,'GHANA',1]]){
  const w=ctx.measureText(label).width+size,h=size*1.55
  const top=b+side*(h/2+21)
  ctx.fillStyle='#04132bf5';ctx.beginPath();ctx.roundRect(a-w/2,top-h/2,w,h,9);ctx.fill()
  ctx.fillStyle='white';ctx.fillText(label,a,top+1)
  dot(a,b,13,'#fff');dot(a,b,9,'#ff681e')
 }
 const [px,py]=point(t)
 dot(px,py,30,'#ffb34755');dot(px,py,10,'#fff')
 if(t>.1 && t<.94){
  const [ax,ay]=point(t-.03)
  ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(py-ay,px-ax))
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(-10,-13);ctx.lineTo(-10,13);ctx.fill();ctx.restore()
 }
 ctx.restore()
 if(zoom>0)ghana(ctx,cycle,zoom,canvas.clientWidth)
}
draw(performance.now())



