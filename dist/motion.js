const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const lanes=[...document.querySelectorAll('.truck-lane')].map(lane=>({
 lane,truck:lane.querySelector('.truck'),returning:lane.classList.contains('truck-lane-return'),last:null,
})).filter(pass=>pass.truck)
const gauge=lanes.length?document.createElement('span'):null
if(gauge){
 gauge.className='truck-viewport-gauge'
 gauge.setAttribute('aria-hidden','true')
 document.body.append(gauge)
}
const vessel=document.querySelector('.vessel')
const regions=document.querySelectorAll('.distribution .names li')
const names=document.querySelector('.brands .names')
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const progress=el=>{
 const box=el.getBoundingClientRect()
 return clamp((innerHeight-box.top)/(innerHeight+box.height))
}
let queued=false
function paint(){
 queued=false

 const sail=vessel?progress(vessel.parentElement):0
 const showcase=names?progress(names):0
 const height=gauge?.offsetHeight||innerHeight
 const positions=lanes.map(pass=>{
  if(reduced.matches)return 0
  const {lane,truck,returning}=pass
  const box=lane.getBoundingClientRect()
  const edge=(box.width+truck.offsetWidth)*.5+12
  const centre=box.top+box.height*.5
  // Start and end with zero acceleration from the stationary layout.
  const t=returning?(centre-height*.48)/(height*.52+box.height*.5):
   (height*.71-centre)/(height*.71+box.height*.5)
  return (returning?-1:1)*edge*smooth(t)
 })
 lanes.forEach((pass,index)=>{
  const x=Math.round(positions[index]*100)/100
  if(pass.last!==x){
   pass.truck.style.setProperty('--truck-x',x+'px')
   pass.last=x
  }
  if(pass.returning&&pass.lane.hasAttribute('data-truck-active')===reduced.matches)
   pass.lane.toggleAttribute('data-truck-active',!reduced.matches)
 })
 if(vessel){
  regions.forEach((item,i)=>item.classList.toggle('lit',!reduced.matches&&sail>.27+i*.019))
  const y=(.5-sail)*(innerWidth<768?33:67)
  vessel.style.transform=reduced.matches?'':'translate3d(0,'+y+'%,0)'
 }
 for(const [i,item] of Array.from(names?.children||[]).entries()){
  const f=reduced.matches?1:smooth((showcase-.025*(i%4)-.018*Math.floor(i/4))/.25)
  item.style.transform='translate3d('+((1-f)*Math.min(48,innerWidth*.045))+'px,0,0)'
  item.style.opacity=1
 }
}
function schedule(){
 if(!queued){queued=true;requestAnimationFrame(paint)}
}
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',schedule)
window.addEventListener('load',schedule)
reduced.addEventListener('change',schedule)
new ResizeObserver(schedule).observe(document.body)
paint()



