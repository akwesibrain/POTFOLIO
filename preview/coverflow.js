// Coverflow carousel: a ring of 3D-raked cards that you drag, flick, click or step with the arrow keys.
// Positions are painted straight to the DOM from one fractional index, so looping needs no cloned cards.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

function coverflow(root,{rotate=44,depth=.6,falloff=.56,fade=.1,gap=.05,loop=true}={}){
 const frame=root.querySelector('.coverflow-frame')
 const cards=[...root.querySelectorAll('.coverflow-card')]
 const caption=root.querySelector('.coverflow-caption')
 const dots=[...root.querySelectorAll('.coverflow-dots button')]
 const count=cards.length
 if(!count)return
 // pos is the fractional card index at the centre; target is where the current settle is headed.
 let pos=0,target=0,width=0,raf=0,drag=null,selected=-1

 const indexAt=p=>((Math.round(p)%count)+count)%count
 const clamp=p=>loop?p:Math.max(0,Math.min(count-1,p))

 function paint(){
  if(!width)return
  const pitch=width*(1+gap)
  cards.forEach((card,index)=>{
   // Fold the distance the shorter way round the ring.
   let offset=index-pos
   if(loop){
    offset=((offset%count)+count)%count
    if(offset>count/2)offset-=count
   }
   const distance=Math.abs(offset)
   // Tilt and recession ease off with distance so the second card stays readable.
   const ramp=Math.pow(distance,falloff)
   const tilt=Math.min(rotate*ramp,82)*Math.sign(offset)
   card.style.transform=`translateX(calc(-50% + ${offset*pitch}px)) translateZ(${-depth*width*ramp}px) rotateY(${-tilt}deg)`
   // A card jumps across the ring at half a turn out, so it must be invisible by then.
   const edge=loop?Math.min(1,Math.max(0,count/2-distance)):1
   card.style.opacity=String(Math.max(0,1-fade*distance)*edge)
   card.style.zIndex=String(100-Math.round(distance))
  })
 }

 function select(index){
  if(index===selected)return
  selected=index
  cards.forEach((card,i)=>card.setAttribute('aria-hidden',String(i!==index)))
  dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===index)))
  caption.innerHTML=cards[index].querySelector('figcaption').innerHTML
  if(!reduced.matches)caption.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'})
 }

 function settle(to){
  cancelAnimationFrame(raf)
  raf=0
  target=to
  select(indexAt(to))
  if(reduced.matches){pos=to;paint();return}
  const step=()=>{
   const remaining=target-pos
   if(Math.abs(remaining)<.0004){pos=target;paint();raf=0;return}
   pos+=remaining*.16
   paint()
   raf=requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
 }
 // Take the shorter way round rather than unwinding the whole ring.
 const goTo=index=>settle(clamp(loop?index+Math.round((target-index)/count)*count:index))
 const nudge=by=>settle(clamp(Math.round(target)+by))

 frame.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return
  cancelAnimationFrame(raf)
  raf=0
  frame.setPointerCapture(event.pointerId)
  target=pos
  drag={id:event.pointerId,x:event.clientX,start:event.clientX,pos,v:0,t:performance.now()}
 })
 frame.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return
  const pitch=width*(1+gap)
  if(!pitch)return
  const now=performance.now(),previous=pos
  pos=clamp(drag.pos-(event.clientX-drag.x)/pitch)
  // Cards per second, for the throw.
  drag.v=(pos-previous)/Math.max(now-drag.t,1)*1000
  drag.t=now
  select(indexAt(pos))
  paint()
 })
 const end=event=>{
  if(drag?.id!==event.pointerId)return
  const {start,v}=drag
  drag=null
  // A tap on a side card brings it to the centre.
  if(event.type==='pointerup'&&Math.abs(event.clientX-start)<6){
   const card=document.elementFromPoint(event.clientX,event.clientY)?.closest('.coverflow-card')
   if(card&&cards.includes(card))return goTo(cards.indexOf(card))
  }
  // Let a flick carry, but never more than two cards.
  settle(clamp(Math.round(pos+Math.max(-2,Math.min(2,v*.18)))))
 }
 frame.addEventListener('pointerup',end)
 frame.addEventListener('pointercancel',end)
 frame.addEventListener('keydown',event=>{
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
  event.preventDefault()
  nudge(event.key==='ArrowLeft'?-1:1)
 })
 root.querySelector('.coverflow-nav.prev').onclick=()=>nudge(-1)
 root.querySelector('.coverflow-nav.next').onclick=()=>nudge(1)
 dots.forEach((dot,i)=>{dot.onclick=()=>goTo(i)})

 // Card width drives pitch and depth, so it is the only thing worth measuring.
 new ResizeObserver(()=>{width=cards[0].offsetWidth;paint()}).observe(frame)
 root.classList.add('ready')
 for(const el of root.querySelectorAll('[hidden]'))el.hidden=false
 width=cards[0].offsetWidth
 select(0)
 paint()
}

document.querySelectorAll('.coverflow').forEach(root=>coverflow(root))
