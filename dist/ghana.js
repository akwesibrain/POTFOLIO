const features=(await fetch('/regions.json').then(r=>r.json())).features
// Longitude, latitude, label anchor and label baseline in the Ghana view.
const capitals=[
 ['Accra',-.187,5.604,130,263],
 ['Koforidua',-.26,6.09,132,188],
 ['Cape Coast',-1.25,5.105,25,344],
 ['Ho',.47,6.61,194,130],
 ['Sekondi',-1.71,4.935,-119,336],
 ['Kumasi',-1.624,6.688,-193,101],
 ['Sefwi Wiawso',-2.49,6.205,-200,211],
 ['Goaso',-2.52,6.8,-209,151],
 ['Sunyani',-2.33,7.34,-190,52],
 ['Techiman',-1.94,7.59,-144,0],
 ['Dambai',.18,8.07,168,-9],
 ['Damongo',-1.82,9.08,-132,-100],
 ['Tamale',-.84,9.4,79,-139],
 ['Wa',-2.5,10.06,-205,-201],
 ['Nalerigu',-.53,10.53,100,-240],
 ['Bolgatanga',-.85,10.79,48,-303]
]
const pos=(lon,lat)=>[(lon+1)*101,(8-lat)*101]
const order=['Greater Accra','Eastern','Central','Volta','Western','Ashanti','Western North','Ahafo','Bono','Bono East','Oti','Savannah','Northern','Upper West','North East','Upper East']
const regions=order.map(name=>{
 const feature=features.find(f=>f.properties.shapeName===name+' Region')
 const path=new Path2D()
 for(const ring of feature.geometry.coordinates){
  ring.forEach(([lon,lat],i)=>path[i?'lineTo':'moveTo'](...pos(lon,lat)))
  path.closePath()
 }
 return path
})
const [ox,oy]=pos(-.187,5.604)
const background=document.createElement('canvas')
background.width=700
background.height=860
function paintMap(ctx){
 ctx.translate(350,430)
 ctx.fillStyle='#092b5a';ctx.strokeStyle='#6eafe6';ctx.lineWidth=1.85
 for(const region of regions){ctx.fill(region);ctx.stroke(region)}
}
paintMap(background.getContext('2d'))
export function ghana(ctx,time,zoom,width){
 ctx.save()
 const mobile=width<620
 const offset=matchMedia('(max-width:767px)').matches?0:-64
 ctx.translate(offset*zoom-24*(1-zoom),-42*(1-zoom))
 ctx.scale(.15+.85*zoom,.15+.85*zoom)
 ctx.globalAlpha=zoom
 ctx.drawImage(background,-350,-430)
 function dot(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 const labels=[]
 const progress=capitals.map((_,i)=>i===0?1:Math.max(0,Math.min(1,(time-3880-(i-1)*108)/890)))
 regions.forEach((path,i)=>{
  if(progress[i]<.88)return
  ctx.fillStyle=progress[i]<1?'#ffb34799':'#1264b5bb'
  ctx.fill(path)
  ctx.strokeStyle='#99ccff';ctx.lineWidth=1.8;ctx.stroke(path)
 })
 for(const [i,[name,lon,lat,lx,ly]] of capitals.entries()){
  const [x,y]=pos(lon,lat)
  const f=progress[i]
  if(!f)continue
  if(i){
   const cx=(x+ox)/2+(x<ox?-1:1)*(20+Math.abs(y-oy)*.13)
   const cy=(y+oy)/2-24
   const k=1-f,px=k*k*ox+2*k*f*cx+f*f*x,py=k*k*oy+2*k*f*cy+f*f*y
   ctx.beginPath();ctx.moveTo(ox,oy)
   ctx.quadraticCurveTo(ox+f*(cx-ox),oy+f*(cy-oy),px,py)
   ctx.strokeStyle='#ffb347';ctx.lineWidth=3.5;ctx.stroke()
   if(f<1){dot(px,py,13,'#ff854c77');dot(px,py,6,'white');continue}
  }
  labels.push([name,x,y,lx,ly])
 }
 ctx.font='600 '+(mobile?32:25)+'px Arial';ctx.textBaseline='middle'
 for(const [name,x,y,lx,ly] of labels){
  const left=lx<x
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(lx+(left?7:-7),ly)
  ctx.lineWidth=1.7;ctx.strokeStyle='#a5ceef';ctx.stroke()
  ctx.textAlign=left?'right':'left'
  ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='#021022';ctx.strokeText(name,lx,ly)
  ctx.fillStyle='white';ctx.fillText(name,lx,ly)
  dot(x,y,9,'white');dot(x,y,6,'#ff702c')
 }
 dot(ox,oy,17,'#ff763f77');dot(ox,oy,12,'white');dot(ox,oy,8,'#ff6929')
 ctx.textAlign='center';ctx.font='bold 32px Arial';ctx.fillStyle='white'
 ctx.fillText('GHANA  /  '+labels.length+' OF 16',0,-383)
 if(labels.length===16){
  ctx.font='bold '+(mobile?34:27)+'px Arial'
  ctx.fillStyle='#ffcb79'
  ctx.fillText('16 Regions. One Distribution Network.',0,416)
 }
 ctx.restore()
}

