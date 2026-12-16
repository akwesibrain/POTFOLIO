// Edge-blur marquee hero, adapted to plain JavaScript from "Edge Blur Marquee Hero" by Cycloto (https://cycloto.com).
// Three endless rows of photos drift sideways; the middle stays crisp while the edges curve into a tunnel and
// melt into blurred, rainbow-split streaks. Drawn with WebGL in one pass; without WebGL (or if an image host
// blocks cross-origin use) a flat sliding marquee is shown instead. Honours prefers-reduced-motion.
const settings={
 directions:['ltr','rtl','ltr'],speed:36,
 cardWidth:360,cardHeight:270,phoneCardWidth:170,phoneCardHeight:130,cardGap:28,rowGap:28,radius:22,
 sharp:52,curve:90,depth:70,blur:18,stretch:140,smear:55,rainbow:75,wobble:20,sideFade:4,edgeFade:6
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const mod=(n,m)=>((n%m)+m)%m
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))

const VERT='attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }'
// For every pixel: undo the warp to find where it lands on flat rows, find that row and card, and read the
// card from one texture atlas. Near the edges, take 12 samples with slightly different warp per colour.
const FRAG=`
precision highp float;
uniform vec2 uRes; uniform vec2 uCard; uniform vec2 uGrid;
uniform vec4 uPos; uniform vec4 uCnt; uniform vec4 uOff;
uniform float uRows; uniform float uPitch; uniform float uStep; uniform float uRadius;
uniform float uBlur; uniform float uStretch; uniform float uSmear; uniform float uRainbow;
uniform float uFade; uniform float uFadeY; uniform float uTime; uniform float uWobble;
uniform float uEdge; uniform float uStart; uniform float uDepth; uniform float uCurve; uniform float uRepeat;
uniform sampler2D uTex;
float pick(vec4 v, float r) { return r < 0.5 ? v.x : (r < 1.5 ? v.y : (r < 2.5 ? v.z : v.w)); }
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 card(vec2 q) {
  vec2 c = uRes * 0.5;
  float dy = q.y - c.y;
  float rr = floor(dy / uPitch + uRows * 0.5);
  if (uRepeat < 0.5 && (rr < 0.0 || rr > uRows - 1.0)) return vec4(0.0);
  float rc = (rr - (uRows - 1.0) * 0.5) * uPitch;
  float r = rr - uRows * floor((rr + 0.5) / uRows);
  float f = (q.x - c.x) / uStep + pick(uPos, r);
  float s = floor(f + 0.5);
  vec2 l = vec2((f - s) * uStep, dy - rc);
  float a = clamp(0.5 - box(l, uCard * 0.5, uRadius), 0.0, 1.0);
  if (a <= 0.0) return vec4(0.0);
  float cnt = max(pick(uCnt, r), 1.0);
  float idx = floor(mod(s + 0.5, cnt)) + pick(uOff, r);
  float col = floor(mod(idx + 0.5, uGrid.x));
  float row = floor((idx + 0.5) / uGrid.x);
  vec2 uv = clamp(l / uCard + 0.5, 0.002, 0.998);
  vec3 rgb = texture2D(uTex, (vec2(col, row) + uv) / uGrid).rgb;
  return vec4(rgb * a, a);
}
vec2 warp(vec2 d, float k, float e) {
  float e2 = e * e;
  float ny = min(abs(d.y) / max(1.0, uRes.y * 0.5), 1.2);
  float z = 1.0 + uDepth * e2 * k;
  float sy = d.y / (z * (1.0 + uStretch * e2 * k * (0.55 + 0.45 * ny)));
  float sx = d.x * (1.0 - uSmear * e2 * k * 0.35) / z;
  sx += uWobble * e * uCard.x * 0.05 * sin(d.y * 6.0 / uCard.y + uTime * 1.3);
  sy += uWobble * e * uCard.y * 0.03 * sin(d.x * 4.0 / uCard.x - uTime * 1.1);
  return uRes * 0.5 + vec2(sx, sy);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 d0 = p - uRes * 0.5;
  float xn = d0.x / uEdge;
  vec2 d = vec2(d0.x, d0.y / (1.0 + uCurve * xn * xn));
  float e = smoothstep(uStart, 1.1, abs(d.x) / uEdge);
  vec4 col;
  if (e < 0.003) {
    col = card(uRes * 0.5 + d);
  } else {
    vec3 acc = vec3(0.0); vec3 ws = vec3(0.0); float aSum = 0.0;
    float dir = d.x < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      float k = 1.0 + (t - 0.5) * uRainbow * 0.9;
      vec2 j = vec2((t - 0.5) * uBlur * e * 2.0 * dir, (fract(t * 7.13) - 0.5) * uBlur * e * 0.7);
      vec4 sm = card(warp(d + j, k, e));
      vec3 w = vec3(1.0 - smoothstep(0.0, 0.55, t), 1.0 - abs(t - 0.5) * 1.8, smoothstep(0.45, 1.0, t));
      w = mix(vec3(1.0), max(w, 0.0), clamp(uRainbow, 0.0, 1.0));
      acc += sm.rgb * w; ws += w; aSum += sm.a;
    }
    col = vec4(acc / max(ws, vec3(0.0001)), aSum / 12.0);
  }
  float fx = p.x / uRes.x;
  float fy = p.y / uRes.y;
  float fd = max(uFade, 0.0001);
  float fe = max(uFadeY, 0.0001);
  col *= smoothstep(0.0, fd, fx) * smoothstep(0.0, fd, 1.0 - fx);
  col *= smoothstep(0.0, fe, fy) * smoothstep(0.0, fe, 1.0 - fy);
  gl_FragColor = col;
}
`
const UNIFORMS=['uRes','uCard','uGrid','uPos','uCnt','uOff','uRows','uPitch','uStep','uRadius','uBlur','uStretch','uSmear',
 'uRainbow','uFade','uFadeY','uTime','uWobble','uEdge','uStart','uDepth','uCurve','uRepeat','uTex']

function compile(gl,type,src){
 const sh=gl.createShader(type)
 if(!sh)return null
 gl.shaderSource(sh,src)
 gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null}
 return sh
}
function initGL(canvas){
 const gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false,alpha:true})
 if(!gl)return null
 const vs=compile(gl,gl.VERTEX_SHADER,VERT),fs=compile(gl,gl.FRAGMENT_SHADER,FRAG)
 const prog=vs&&fs?gl.createProgram():null
 if(!prog)return null
 gl.attachShader(prog,vs)
 gl.attachShader(prog,fs)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null
 gl.useProgram(prog)
 const buf=gl.createBuffer(),tex=gl.createTexture()
 if(!buf||!tex)return null
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 const loc=gl.getAttribLocation(prog,'aPos')
 gl.enableVertexAttribArray(loc)
 gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 const u={}
 for(const name of UNIFORMS)u[name]=gl.getUniformLocation(prog,name)
 return {gl,tex,u,maxTex:Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE)||2048)}
}
function loadImage(src){
 return new Promise(resolve=>{
  const img=new Image()
  img.crossOrigin='anonymous'
  img.decoding='async'
  img.onload=()=>resolve(img)
  img.onerror=()=>resolve(null)
  img.src=src
 })
}
// Packs every photo, cover-cropped to the card shape, into one canvas. Cards start as plain pale-blue tiles and
// each photo is painted in as soon as it arrives (onTile), so the hero never sits empty on a slow connection.
function buildAtlas(srcs,ratio,maxTex,packed,onTile){
 const n=Math.max(1,srcs.length),cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols)
 let cw=Math.min(540,Math.floor(maxTex/cols)),ch=Math.round(cw/ratio)
 if(ch*rows>maxTex){ch=Math.floor(maxTex/rows);cw=Math.round(ch*ratio)}
 const canvas=document.createElement('canvas')
 canvas.width=cols*cw
 canvas.height=rows*ch
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#dce7f1'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 const fallback=()=>srcs.forEach((src,i)=>loadImage(src).then(img=>{
  if(!img?.naturalWidth)return
  const x=(i%cols)*cw,y=Math.floor(i/cols)*ch
  const s=Math.max(cw/img.naturalWidth,ch/img.naturalHeight),w=img.naturalWidth*s,h=img.naturalHeight*s
  ctx.save()
  ctx.beginPath()
  ctx.rect(x,y,cw,ch)
  ctx.clip()
  ctx.drawImage(img,x+(cw-w)/2,y+(ch-h)/2,w,h)
  ctx.restore()
  onTile()
 }))
 packed.then(image=>{
  if(!image?.naturalWidth||cols!==4||rows!==4){fallback();return}
  ctx.drawImage(image,0,0,canvas.width,canvas.height)
  onTile()
 })
 return {canvas,cols,rows}
}

function marquee(root){
 const canvas=root.querySelector('canvas')
 const rows=JSON.parse(root.querySelector('.marquee-data').textContent)
 const rowCount=rows.length,counts=rows.map(r=>r.length),offsets=[]
 let total=0
 for(const r of rows){offsets.push(total);total+=r.length}
 const srcs=rows.flat().map(p=>p.src)
 const packed=loadImage('/hero-atlas.webp')
 // pos[r] = which card of row r sits in the middle; vel[r] in cards per second.
 const pos=[.15,.55,.35,0],vel=[0,0,0,0]
 const drag={active:false,rows:[],x:0,starts:[],lastX:0,lastT:0,v:0}
 let size={w:0,h:0},state=initGL(canvas),atlas=null,atlasRatio=0,flat=null,raf=0,last=0,visible=false,dirty=true

 const dims=()=>{
  const small=size.w<810,s=settings
  const cardW=small?s.phoneCardWidth:s.cardWidth,cardH=small?s.phoneCardHeight:s.cardHeight
  const gapX=small?Math.round(s.cardGap*.6):s.cardGap,gapY=small?Math.round(s.rowGap*.6):s.rowGap
  // On phones the three rows are shorter than the hero, so they repeat to fill it from top to bottom.
  return {cardW,cardH,step:cardW+gapX,pitch:cardH+gapY,edgeSpan:Math.max(size.w/2,300),repeat:small,ratio:Math.round(clamp(cardW/cardH,.2,5)*50)/50}
 }

 // Flat fallback: plain image rows slid with CSS transforms.
 function goFlat(){
  if(flat)return
  state=null
  canvas.hidden=true
  flat=document.createElement('div')
  flat.className='marquee-flat'
  flat.setAttribute('aria-hidden','true')
  canvas.after(flat)
  flat.rows=rows.map(()=>{const el=document.createElement('div');flat.append(el);return el})
  layoutFlat()
 }
 function layoutFlat(){
  const {cardW,cardH,step,pitch}=dims()
  rows.forEach((list,r)=>{
   const el=flat.rows[r],n=list.length,copies=(Math.ceil(size.w/(2*n*step))+1)*2+1
   el.style.cssText=`top:${size.h/2+(r-(rowCount-1)/2)*pitch-cardH/2}px;height:${cardH}px`
   el.replaceChildren(...Array.from({length:copies*n},(_,j)=>{
    const tile=document.createElement('span')
    const index=offsets[r]+j%n
    const position=(index%4)*100/3+'% '+Math.floor(index/4)*100/3+'%'
    tile.style.cssText=`position:absolute;display:block;left:${j*step}px;width:${cardW}px;height:${cardH}px;border-radius:${settings.radius}px;background:#dce7f1 url('/hero-atlas.webp') ${position}/400% 400% no-repeat`
    packed.then(img=>{if(!img?.naturalWidth){tile.style.backgroundImage=`url('${list[j%n].src}')`;tile.style.backgroundSize='cover';tile.style.backgroundPosition='center'}})
    return tile
   }))
  })
 }

 function loadAtlas(){
  const {ratio}=dims()
  if(!state||ratio===atlasRatio)return
  atlasRatio=ratio
  let queued=false
  const upload=()=>{
   if(!state||ratio!==atlasRatio)return
   const {gl}=state
   gl.bindTexture(gl.TEXTURE_2D,state.tex)
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
   // A photo from a host without CORS taints the canvas and makes the upload throw: fall back to flat rows.
   try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,built.canvas)}
   catch{goFlat();run();return}
   atlas={cols:built.cols,rows:built.rows}
   dirty=true
   run()
  }
  // Photos arriving close together share one texture upload.
  const built=buildAtlas(srcs,ratio,state.maxTex,packed,()=>{
   if(queued)return
   queued=true
   requestAnimationFrame(()=>{queued=false;upload()})
  })
  upload()
 }

 function draw(time){
  const d=dims(),s=settings
  if(flat){
   rows.forEach((list,r)=>{
    const n=list.length,c0=Math.ceil(size.w/(2*n*d.step))+1
    flat.rows[r].style.transform=`translateX(${(size.w/2-d.cardW/2-(mod(pos[r],n)+c0*n)*d.step).toFixed(2)}px)`
   })
   return
  }
  if(!state||!atlas)return
  const dpr=Math.min(devicePixelRatio||1,size.w<=767?1:1.5),W=Math.max(1,Math.round(size.w*dpr)),H=Math.max(1,Math.round(size.h*dpr))
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const {gl,u}=state
  gl.viewport(0,0,W,H)
  gl.clearColor(0,0,0,0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform2f(u.uRes,W,H)
  gl.uniform2f(u.uCard,d.cardW*dpr,d.cardH*dpr)
  gl.uniform2f(u.uGrid,atlas.cols,atlas.rows)
  gl.uniform4f(u.uPos,pos[0],pos[1],pos[2],pos[3])
  gl.uniform4f(u.uCnt,counts[0]||1,counts[1]||1,counts[2]||1,1)
  gl.uniform4f(u.uOff,offsets[0]||0,offsets[1]||0,offsets[2]||0,0)
  gl.uniform1f(u.uRows,rowCount)
  gl.uniform1f(u.uPitch,d.pitch*dpr)
  gl.uniform1f(u.uStep,d.step*dpr)
  gl.uniform1f(u.uRadius,Math.min(s.radius,d.cardW/2,d.cardH/2)*dpr)
  gl.uniform1f(u.uBlur,s.blur*dpr)
  gl.uniform1f(u.uStretch,s.stretch/100)
  gl.uniform1f(u.uDepth,s.depth/100)
  gl.uniform1f(u.uCurve,s.curve/100)
  gl.uniform1f(u.uRepeat,d.repeat?1:0)
  gl.uniform1f(u.uSmear,s.smear/100)
  gl.uniform1f(u.uRainbow,s.rainbow/100)
  gl.uniform1f(u.uFade,s.sideFade/100)
  gl.uniform1f(u.uFadeY,s.edgeFade/100)
  gl.uniform1f(u.uTime,time/1000)
  gl.uniform1f(u.uWobble,reduced.matches?0:s.wobble/100)
  gl.uniform1f(u.uEdge,d.edgeSpan*dpr)
  gl.uniform1f(u.uStart,clamp(s.sharp/100,0,.95))
  gl.uniform1i(u.uTex,0)
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  dirty=false
 }

 function advance(time){
  const dt=last?Math.min(.05,(time-last)/1000):0
  last=time
  const {step}=dims(),ease=1-Math.exp(-dt*2.5),speed=reduced.matches?0:settings.speed
  let moved=false
  for(let r=0;r<rowCount;r++){
   if(drag.active&&drag.rows.includes(r))continue
   const target=(settings.directions[r]==='rtl'?1:-1)*speed/Math.max(1,step)
   vel[r]+=(target-vel[r])*ease
   if(Math.abs(vel[r])>.00001){pos[r]+=vel[r]*dt;moved=true}
  }
  return moved||drag.active
 }
 let lastPaint=-Infinity
 function tick(time){
  raf=0
  const moved=advance(time)
  // With reduced motion nothing drifts or ripples, so stop drawing once the rows settle.
  if(reduced.matches&&!moved&&!dirty){last=0;return}
  // Keep interactions immediate while limiting GPU work on phones.
  if(size.w>767||drag.active||dirty||time-lastPaint>=32){draw(time);lastPaint=time}
  run()
 }
 // Animate only while the hero is on screen and the tab is visible; otherwise draw once when something changes.
 function run(){
  if(visible&&!document.hidden){if(!raf)raf=requestAnimationFrame(tick);return}
  cancelAnimationFrame(raf)
  raf=0
  last=0
  if(dirty)requestAnimationFrame(draw)
 }

 new ResizeObserver(()=>{
  const r=root.getBoundingClientRect()
  if(!r.width||!r.height)return
  size={w:r.width,h:r.height}
  dirty=true
  if(flat)layoutFlat()
  else loadAtlas()
  run()
 }).observe(root)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()},{threshold:.05}).observe(root)
 document.addEventListener('visibilitychange',run)
 reduced.addEventListener('change',()=>{dirty=true;run()})
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();goFlat();run()})
 if(!state)goFlat()

 // Drag or swipe a row (vertical page scrolling still works on phones); a flick keeps going, then eases back.
 const rowAt=clientY=>{
  const rect=root.getBoundingClientRect(),d=dims(),r=Math.floor((clientY-rect.top-rect.height/2)/d.pitch+rowCount/2)
  return flat||!d.repeat?clamp(r,0,rowCount-1):mod(r,rowCount)
 }
 root.addEventListener('pointerdown',event=>{
  if(event.button!==0||event.target.closest('a,button,input,textarea,select'))return
  Object.assign(drag,{active:true,rows:[rowAt(event.clientY)],x:event.clientX,starts:pos.slice(),lastX:event.clientX,lastT:performance.now(),v:0})
  root.classList.add('dragging')
  root.setPointerCapture(event.pointerId)
  run()
 })
 root.addEventListener('pointermove',event=>{
  if(!drag.active)return
  const now=performance.now()
  drag.v=drag.v*.4+(event.clientX-drag.lastX)/Math.max(1,now-drag.lastT)*.6
  drag.lastX=event.clientX
  drag.lastT=now
  for(const r of drag.rows)pos[r]=drag.starts[r]-(event.clientX-drag.x)/dims().step
  dirty=true
 })
 const release=()=>{
  if(!drag.active)return
  const fling=clamp(-drag.v*1000/dims().step,-25,25),stale=performance.now()-drag.lastT>80
  for(const r of drag.rows)vel[r]=stale?0:fling
  drag.active=false
  root.classList.remove('dragging')
 }
 root.addEventListener('pointerup',release)
 root.addEventListener('pointercancel',release)
 root.addEventListener('keydown',event=>{
  if(event.target!==root||(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'))return
  event.preventDefault()
  for(let r=0;r<rowCount;r++)vel[r]+=event.key==='ArrowRight'?4:-4
  run()
 })
}

document.querySelectorAll('.marquee-hero').forEach(marquee)
