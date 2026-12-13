// Orthographic projection. Cache the screen-to-longitude lookup and illumination
// so each frame only shifts texture samples along the rotating sphere.
async function texture(url){
 const img=new Image()
 img.src=url
 await img.decode()
 const layer=document.createElement('canvas')
 layer.width=2048;layer.height=1024
 const c=layer.getContext('2d')
 c.drawImage(img,0,0,2048,1024)
 return c.getImageData(0,0,2048,1024).data
}
export async function planet(size){
 const [land,lights,cloud]=await Promise.all(['/world.jpg','/lights.png','/clouds.png'].map(texture))
 const surface=document.createElement('canvas')
 surface.width=surface.height=size
 const pen=surface.getContext('2d')
 const frame=pen.createImageData(size,size),pixels=frame.data
 const n=size*size
 const uv=new Int32Array(n),day=new Float32Array(n),rim=new Float32Array(n),sun=new Float32Array(n)
 const bounds=[]
 for(let row=0;row<size;row++){
  const y=(row+.5)*2/size-1
  const left=Math.ceil((1-Math.sqrt(1-y*y))*size/2-.5)
  bounds.push([row*size+left,(row+1)*size-left])
  const lat=Math.floor((.5+Math.asin(y)/Math.PI)*1024)
  for(let col=left;col<size-left;col++){
   const i=row*size+col,x=(col+.5)*2/size-1,z=Math.sqrt(Math.max(0,1-x*x-y*y))
   uv[i]=lat*2048+Math.round(1024+Math.atan2(x,z)*1024/Math.PI)
   const light=Math.max(0,-.55*x-.82*y-.63*z)
   day[i]=.09+.64*light
   rim[i]=(1-z)**3
   sun[i]=Math.max(0,-.55*x-.84*y)**22*(1-z)**2
   pixels[i*4+3]=255
  }
 }
 let previous=''
 return function render(ctx,longitude,seconds){
  const offset=Math.round(longitude*2048/360)
  const drift=Math.round(seconds*3)
  const key=offset+':'+drift
  if(previous!==key){
   previous=key
   for(const [start,end] of bounds)for(let i=start;i<end;i++){
    const j=i*4,k=(uv[i]+offset)*4
    const d=day[i],h=rim[i],g=sun[i]
    const city=Math.max(0,lights[k]-22)*1.85*(1-d)
    const vapor=cloud[k+drift*4+3]*(.17+d*.5)
    pixels[j]=land[k]*d+city+vapor+48*h+240*g
    pixels[j+1]=10+land[k]*(d+.085)+city*.72+vapor+120*h+142*g
    pixels[j+2]=32+land[k]*(d+.28)+city*.28+vapor+192*h+22*g
   }
   pen.putImageData(frame,0,0)
  }
  ctx.drawImage(surface,-435,-435,870,870)
 }
}
