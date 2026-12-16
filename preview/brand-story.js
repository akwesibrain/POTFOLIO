(() => {
  const showcase = document.querySelector('.route-showcase');
  if (!showcase || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...showcase.querySelectorAll('.route-ribbon figure')];
  const played = new WeakSet();
  let observer;
  function setup() {
    observer?.disconnect();
    for (const scene of scenes) scene.getAnimations().forEach(effect => effect.cancel());
    if (reduced.matches) return;
    observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || played.has(target)) continue;
        played.add(target);
        observer.unobserve(target);
        const stagger = matchMedia('(min-width:791px)').matches ? scenes.indexOf(target) * 115 : 0;
        target.animate([
          {clipPath:'inset(0 0 28% 0)',opacity:.68,transform:'translateY(13px)'},
          {clipPath:'inset(0)',opacity:1,transform:'translateY(0)'}
        ],{duration:680,delay:stagger,fill:'backwards',easing:'cubic-bezier(.22,.76,.25,1)'});
      }
    },{threshold:.16});
    for (const scene of scenes) if (!played.has(scene)) observer.observe(scene);
  }
  reduced.addEventListener('change', setup);
  setup();
})();

(async () => {
  const globe = document.querySelector('.route-globe');
  const canvas = globe?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !('ResizeObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const radians = Math.PI / 180;
  const full = Math.PI * 2;
  const [cx, cy, radius] = [375, 294, 235];
  const coord = (longitude,latitude) => {
    const a = longitude * radians, b = latitude * radians;
    return [Math.cos(b) * Math.sin(a),Math.sin(b),Math.cos(b) * Math.cos(a)];
  };

  const earth = new Image();
  earth.src='/globe-blue-marble.webp';
  try { await earth.decode(); } catch { return; }
  const input=document.createElement('canvas');
  const texWidth=input.width=earth.naturalWidth,texHeight=input.height=earth.naturalHeight;
  const inputCtx=input.getContext('2d',{willReadFrequently:true});
  if(!inputCtx)return;
  inputCtx.drawImage(earth,0,0);
  const texture=inputCtx.getImageData(0,0,texWidth,texHeight).data;
  const surface=document.createElement('canvas');
  const N=surface.width=surface.height=matchMedia('(max-width:790px)').matches?272:432;
  const surfaceCtx=surface.getContext('2d');
  if(!surfaceCtx)return;
  const surfaceImage=surfaceCtx.createImageData(N,N), pixels=surfaceImage.data;
  const entries=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=(i+.5)*2/N-1,y=1-(j+.5)*2/N, q=x*x+y*y;
    if(q>=1)continue;
    const z=Math.sqrt(1-q),out=(j*N+i)*4;
    const light=Math.max(0,-.43*x+.45*y+.78*z);
    const shade=.54+.56*light;
    entries.push(out,x,y,z,shade);
    pixels[out+3]=Math.min(255,Math.max(0,(1-Math.sqrt(q))*N*.55*255));
  }
  const map=new Float32Array(entries),row=new Uint32Array(entries.length/5),column=new Float32Array(entries.length/5);
  let mapPitch=NaN,lastYaw=NaN,lastPitch=NaN;
  const markers = [[35.5,33.9,'LEBANON',1],[-.20,5.56,'GHANA',-1]].map(([lng,lat,label,side])=>({
    vector:coord(lng,lat),label,side
  }));
  const [from,to] = markers.map(marker=>marker.vector);
  const arc = Math.acos(from.reduce((value,part,i)=>value+part*to[i],0));
  const track = Array.from({length:33},(_,i)=>{
    const t=i/32, a=Math.sin((1-t)*arc)/Math.sin(arc), b=Math.sin(t*arc)/Math.sin(arc);
    return {v:from.map((x,index)=>x*a+to[index]*b),r:1+.21*Math.sin(Math.PI*t)};
  });
  const startYaw = 16 * radians, startPitch = 13 * radians;
  const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
  let yaw=startYaw,visible=true;
  const pitch=startPitch;
  let frame=0,last=0,scaleX=1,scaleY=1,routeStarted=performance.now();
  let inner,atmosphere;

  function size(){
    const box=canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr=Math.min(2,devicePixelRatio || 1);
    const w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
    if(canvas.width===w && canvas.height===h && inner)return;
    canvas.width=w; canvas.height=h;
    scaleX=w/730;scaleY=h/590;
    ctx.setTransform(scaleX,0,0,scaleY,0,0);
    inner=ctx.createRadialGradient(cx-54,cy-75,8,cx,cy,radius);
    inner.addColorStop(0,'#183852');inner.addColorStop(1,'#0b182c');
    atmosphere=ctx.createRadialGradient(cx,cy,radius*.9,cx,cy,270);
    atmosphere.addColorStop(0,'rgba(78,119,189,0)');
    atmosphere.addColorStop(.48,'rgba(78,119,189,.19)');
    atmosphere.addColorStop(1,'rgba(78,119,189,0)');
    queue();
  }
  function draw(now){
    ctx.setTransform(scaleX,0,0,scaleY,0,0);
    ctx.clearRect(0,0,730,590);
    const circle=(x,y,r)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,full);
    };
    circle(cx,cy,270);ctx.fillStyle=atmosphere;ctx.fill();
    circle(cx,cy,radius);ctx.fillStyle=inner;ctx.fill();
    ctx.strokeStyle='rgba(109,162,210,.37)';ctx.lineWidth=1;ctx.stroke();

    const sy=Math.sin(yaw),cyaw=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
    function project([x,y,z],r=1){
      const a=cyaw*x-sy*z, b=sy*x+cyaw*z;
      return [cx+radius*a*r,cy-radius*(cp*y-sp*b)*r,sp*y+cp*b];
    }

    // Keep projection coordinates cached while the axis is steady. Only the
    // longitude offset changes during automatic rotation.
    if (pitch !== mapPitch) {
      mapPitch=pitch;
      for(let i=0;i<map.length;i+=5){
        const x=map[i+1],y=map[i+2],z=map[i+3];
        const lat=clamp(cp*y+sp*z,-1,1);
        const back=cp*z-sp*y;
        row[i/5]=Math.min(texHeight-1,Math.max(0,Math.floor((.5-Math.asin(lat)/Math.PI)*texHeight)))*texWidth;
        column[i/5]=(.5+Math.atan2(x,back)/full)*texWidth;
      }
    }
    if (yaw !== lastYaw || pitch !== lastPitch) {
      const uOffset=(yaw/full)*texWidth;
      for(let i=0;i<map.length;i+=5){
        let u=Math.floor(column[i/5]+uOffset);
        if(u>=texWidth)u-=texWidth;
        if(u<0)u+=texWidth;
        const off=(row[i/5]+u)*4, out=map[i], shade=map[i+4];
        const horizon=Math.pow(1-map[i+3],5);
        pixels[out]=texture[off]*shade+9*horizon;
        pixels[out+1]=texture[off+1]*shade+27*horizon;
        pixels[out+2]=texture[off+2]*shade+55*horizon;
      }
      surfaceCtx.putImageData(surfaceImage,0,0);
      lastYaw=yaw;lastPitch=pitch;
    }
    ctx.drawImage(surface,cx-radius,cy-radius,radius*2,radius*2);
    const route= reduced.matches?1:clamp((now-routeStarted)/1380,0,1);
    ctx.beginPath();
    let front=false;
    track.forEach(({v,r},i)=>{
      if(i/(track.length-1)>route)return;
      const [x,y,z]=project(v,r);
      if(z<.018){front=false;return;}
      if(front)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      front=true;
    });
    ctx.strokeStyle='#f9c75426';ctx.lineWidth=10;ctx.stroke();
    ctx.strokeStyle='#f9c754';ctx.lineWidth=2.4;ctx.stroke();
    for(const {vector,label,side} of markers){
      const [x,y,z]=project(vector);
      if(z<.075 || (side===-1 && route<.8))continue;
      ctx.globalAlpha=clamp((z-.075)/.16,0,1);
      circle(x,y,13);ctx.fillStyle='#f9c75436';ctx.fill();
      circle(x,y,5);ctx.fillStyle='#f9c754';ctx.fill();
      ctx.font='bold 14px Consolas, monospace';
      const w=ctx.measureText(label).width+18, x0=x+(side===1?15:-w-15);
      ctx.fillStyle='#0c1830';ctx.fillRect(x0,y-12,w,25);
      ctx.strokeStyle='#f9c75475';ctx.lineWidth=1;ctx.strokeRect(x0,y-12,w,25);
      ctx.fillStyle='#f9c754';ctx.fillText(label,x0+9,y+5);
      ctx.globalAlpha=1;
    }
  }
  function paint(now){
    frame=0;
    if(!inner || !visible || document.hidden)return;
    const elapsed=now-routeStarted;
    const turning=!reduced.matches && elapsed<4710;
    if(last && now-last<28 && turning){queue();return;}
    // One brief turn, then rest on the route. No continuous motion or controls.
    const phase=clamp((elapsed-850)/3860,0,1);
    yaw=startYaw+(turning?-.43*Math.sin(Math.PI*phase)**2:0);
    last=now;
    draw(now);
    if(turning)queue();
  }
  function queue(){if(!frame && visible && !document.hidden)frame=requestAnimationFrame(paint);}
  reduced.addEventListener('change',queue);
  document.addEventListener('visibilitychange',queue);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      last=0;
      queue();
    }).observe(canvas);
  }
  globe.classList.add('is-interactive');
  size();
  new ResizeObserver(size).observe(canvas);
})();
