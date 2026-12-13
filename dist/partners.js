const viewport=document.querySelector('.partner-window')
const list=viewport.querySelector('.partner-grid')
const toggle=document.querySelector('.partner-play')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const copy=list.cloneNode(true)
copy.className='partner-grid duplicate'
copy.setAttribute('aria-hidden','true')
viewport.append(copy)
viewport.classList.add('ready')
let paused=reduced.matches,visible=false,drag=null
let span=0,offset=0,frame=0,last=0,resumeAt=0
function position(value){
 if(!span)return
 offset=((value%span)+span)%span
 const shift='translate3d('+(-offset)+'px,0,0)'
 list.style.transform=copy.style.transform=shift
}
new ResizeObserver(()=>{
 const fraction=span?offset/span:0
 span=copy.getBoundingClientRect().left-list.getBoundingClientRect().left
 position(fraction*span)
}).observe(viewport)
function tick(now){
 if(last && now>resumeAt)position(offset+Math.min(80,now-last)*.042)
 last=now
 frame=requestAnimationFrame(tick)
}
function update(){
 toggle.hidden=false
 toggle.textContent=paused?'Play':'Pause'
 toggle.setAttribute('aria-label',toggle.textContent+' partner logos')
 cancelAnimationFrame(frame)
 last=0
 if(visible&&!paused&&!drag&&!document.hidden)frame=requestAnimationFrame(tick)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(viewport)
toggle.onclick=()=>{paused=!paused;resumeAt=0;update()}
reduced.onchange=()=>{paused=reduced.matches;update()}
document.addEventListener('visibilitychange',update)
viewport.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 viewport.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,start:offset}
 update()
}
viewport.onpointermove=e=>{
 if(drag?.id===e.pointerId)position(drag.start+drag.x-e.clientX)
}
viewport.onlostpointercapture=()=>{
 drag=null
 resumeAt=performance.now()+1400
 update()
}
viewport.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 position(offset+(e.key==='ArrowRight'?1:-1)*span/list.children.length)
 resumeAt=performance.now()+2000
}
