const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const truck=document.querySelector('.truck')
const vessel=document.querySelector('.vessel')
const regions=document.querySelectorAll('.distribution .names li')
const names=document.querySelector('.brands .names')
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const progress=el=>{
 const box=el.getBoundingClientRect()
 return clamp((innerHeight-box.top)/(innerHeight+box.height))
}
const truckSpeed=.5
let queued=false
function paint(){
 queued=false
 const journey=truck?.closest(".truck-journey")
 const sail=vessel?progress(vessel.parentElement):0
 const showcase=names?progress(names):0
 if(journey){
  const box=journey.getBoundingClientRect()
  const lane=truck.parentElement.offsetHeight
  // Shift rows only when the entire truck has passed the viewport edge.
  const distance=box.height-lane
  const edge=(document.documentElement.clientWidth+truck.offsetWidth)/2+2
  const run=Math.min(distance*.5,innerHeight*.56+lane*.5)
  // Extend each pass without changing the truck's size or endpoints.
  const extra=reduced.matches?0:run*(1/truckSpeed-1)
  const raw=innerHeight*.5-journey.parentElement.getBoundingClientRect().top-lane*.5
  const shift=extra*(clamp(raw/(run+extra))+clamp((raw-distance+run-extra)/(run+extra)))
  const position=raw-shift
  journey.parentElement.style.paddingBottom=2*extra+'px'
  journey.style.transform='translateY('+shift+'px)'
  const track=journey.parentElement
  for(const el of track.parentElement.querySelectorAll(':scope > small, :scope > h1, :scope > h2, :scope > p')){
   el.style.transform=journey.style.transform
  }
  track.nextElementSibling.style.transform='translateY('+(shift-2*extra)+'px)'
  
  const bottom=position>=distance*.5
  const t=clamp((bottom?distance-position:position)/run)
  const x=(bottom?-1:1)*edge*t*t*(2-t)
  truck.style.top=bottom&&!reduced.matches?distance+'px':'0px'
  truck.style.transform=reduced.matches?'':'translateX('+x+'px)'
 }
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



