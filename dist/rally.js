// Footer mini-game: keep a cardboard box in the air above the springy monoline wordmark.
// Everything runs in the wordmark's SVG units (letters are 100 units tall, baseline at y=100).
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const root=document.querySelector('.rally')
const svg=root?.querySelector('svg')
const GRAVITY=900,RADIUS=10,STROKE=6.5,BOUNCE=.8,TAP=-500
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const store={
 get(){try{return +localStorage.getItem('bfl-rally-best')||0}catch{return 0}},
 set(v){try{localStorage.setItem('bfl-rally-best',String(v))}catch{/* private mode */}}
}

function start(){
 const view=svg.viewBox.baseVal
 const hud=root.querySelector('.rally-hud')
 const scoreEl=hud.querySelector('.score'),bestEl=hud.querySelector('.best')
 // Sample each glyph stroke once; collisions test the box against these points.
 const letters=[...svg.querySelectorAll('.glyph')].map(g=>{
  const left=+g.dataset.left,width=+g.dataset.width,path=g.querySelector('path'),points=[]
  const length=path.getTotalLength()
  for(let s=0;s<=length;s+=2.5){const p=path.getPointAtLength(s);points.push([p.x+left,p.y])}
  return {g,left,width,cx:left+width/2,points,angle:0,spin:0,press:0,push:0}
 })
 const box=document.createElementNS('http://www.w3.org/2000/svg','g')
 box.setAttribute('class','rally-box')
 box.innerHTML='<rect x="-11" y="-11" width="22" height="22" rx="2.5"/><path d="M-2.5-11h5v22h-5z"/>'
 svg.append(box)
 let ball=null,score=0,best=store.get(),frame=0,last=0,visible=false,respawnAt=0

 function show(){scoreEl.textContent=score;bestEl.textContent=best}
 function spawn(){
  ball={rest:0,x:view.x+view.width*(.2+Math.random()*.6),y:view.y+RADIUS+8,vx:(Math.random()-.5)*90,vy:0,rot:0,spin:(Math.random()-.5)*240}
  box.style.visibility=''
 }
 function lose(now){
  best=Math.max(best,score)
  store.set(best)
  score=0
  show()
  ball=null
  box.style.visibility='hidden'
  respawnAt=now+900
 }
 function bump(x){
  if(!ball)return
  ball.vy=TAP
  ball.vx=clamp((ball.x-x)*7+(Math.random()-.5)*70,-260,260)
  ball.spin=ball.vx*1.6+(Math.random()-.5)*120
  score++
  show()
 }
 function collide(){
  let hit=null,near=RADIUS+STROKE
  for(const l of letters){
   if(ball.x<l.left-near||ball.x>l.left+l.width+near||ball.y<-near)continue
   for(const [px,py] of l.points){
    const d=Math.hypot(ball.x-px,ball.y-py)
    if(d<near){near=d;hit={l,px,py,d}}
   }
  }
  if(!hit)return
  const {l,px,py,d}=hit,nx=d?(ball.x-px)/d:0,ny=d?(ball.y-py)/d:-1
  ball.x=px+nx*(RADIUS+STROKE)
  ball.y=py+ny*(RADIUS+STROKE)
  const vn=ball.vx*nx+ball.vy*ny
  if(vn>=0)return
  // Soft landings just settle; real impacts bounce and flex the letter.
  const k=-vn<40?1:1+BOUNCE
  ball.vx-=k*vn*nx
  ball.vy-=k*vn*ny
  ball.vx*=.97
  if(-vn>=40){
   l.spin-=Math.sign(ball.x-l.cx||1)*Math.min(-vn,600)*.1
   l.push+=Math.min(-vn,600)*.13
   ball.spin+=(ball.x-l.cx)*2
  }
 }
 function step(dt,now){
  for(const l of letters){
   l.spin+=(-l.angle*170-l.spin*14)*dt
   l.angle=clamp(l.angle+l.spin*dt,-10,10)
   l.push+=(-l.press*220-l.push*14)*dt
   l.press=clamp(l.press+l.push*dt,-6,12)
  }
  if(!ball){if(now>respawnAt)spawn();return}
  ball.vy+=GRAVITY*dt
  ball.x+=ball.vx*dt
  ball.y+=ball.vy*dt
  ball.rot+=ball.spin*dt
  ball.spin*=1-.6*dt
  const left=view.x+RADIUS,right=view.x+view.width-RADIUS
  if(ball.x<left){ball.x=left;ball.vx=Math.abs(ball.vx)*BOUNCE}
  if(ball.x>right){ball.x=right;ball.vx=-Math.abs(ball.vx)*BOUNCE}
  if(ball.y<view.y+RADIUS){ball.y=view.y+RADIUS;ball.vy=Math.abs(ball.vy)*.5}
  collide()
  // A box that drops off the bottom, or comes to rest on the letters, ends the round.
  ball.rest=Math.hypot(ball.vx,ball.vy)<35?ball.rest+dt:0
  if(ball.y>view.y+view.height+RADIUS||ball.rest>1.1)lose(now)
 }
 function render(){
  for(const l of letters)l.g.setAttribute('transform',`translate(0 ${l.press.toFixed(2)}) rotate(${l.angle.toFixed(2)} ${l.width/2} 100)`)
  if(ball)box.setAttribute('transform',`translate(${ball.x.toFixed(1)} ${ball.y.toFixed(1)}) rotate(${ball.rot.toFixed(1)})`)
 }
 function tick(now){
  frame=0
  const dt=Math.min(.05,last?(now-last)/1000:0)
  last=now
  for(let i=0;i<4;i++)step(dt/4,now)
  render()
  run()
 }
 function run(){
  if(visible&&!document.hidden&&!reduced.matches){if(!frame)frame=requestAnimationFrame(tick)}
  else{cancelAnimationFrame(frame);frame=0;last=0}
 }
 const toSvg=event=>new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse())
 const scale=()=>view.width/svg.getBoundingClientRect().width
 // Generous hit area: at least 26 CSS pixels around the box, so it is easy to catch on a phone.
 const near=p=>ball&&Math.hypot(p.x-ball.x,p.y-ball.y)<Math.max(30,26*scale())
 svg.addEventListener('pointerdown',event=>{const p=toSvg(event);if(near(p))bump(p.x)})
 svg.addEventListener('pointermove',event=>{svg.style.cursor=near(toSvg(event))?'pointer':''})
 root.addEventListener('keydown',event=>{
  if(event.key!==' '&&event.key!=='Enter')return
  event.preventDefault()
  bump(ball?ball.x+(Math.random()-.5)*20:0)
 })
 root.tabIndex=0
 root.setAttribute('aria-label','Mini game: keep the box in the air. Press Space or Enter to tap it.')
 hud.hidden=false
 show()
 box.style.visibility='hidden'
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(root)
 document.addEventListener('visibilitychange',run)
 reduced.addEventListener('change',()=>{
  hud.hidden=reduced.matches
  box.style.display=reduced.matches?'none':''
  if(reduced.matches)for(const l of letters)l.g.removeAttribute('transform')
  run()
 })
 if(reduced.matches){hud.hidden=true;box.style.display='none'}
}

if(svg)start()
