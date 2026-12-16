// Coordinates from Content/Brand/Menu/Backgrounds/altar-candles.csv.
// Same painting, wick deformation and lights as Native/Atmosphere.cs.
(() => {
 const image=document.querySelector('#altar img'), canvas=document.querySelector('#altar canvas')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const wicks=[
  [55,287,13],[88,299,16],[116,326,12],[122,627,17],[154,660,14],[179,681,11],
  [519,505,9],[567,548,10],[665,604,10],[726,517,11],[748,493,9],[780,437,12],
  [813,428,11],[863,368,10],[880,358,11],[911,345,11],[748,679,12],[772,653,16],
  [798,676,14],[897,566,14],[933,537,16],[978,544,13],[1003,560,12],[1421,295,11],
  [1442,277,17],[1474,293,13],[1563,262,17],[1577,270,15],[1578,411,17],[1608,426,12],
  [1635,405,17],[1561,746,23],[1604,713,31],[1645,742,24],[796,446,8],[830,445,9],
  [952,561,10],[1459,291,10],[554,553,8],[864,605,9],[879,602,9],[817,694,8],
  [275,541,8],[261,546,7],[350,631,7]
 ]
 const pools=[[160,805,4],[770,837,17],[551,791,7],[1160,853,-1]]
 const {sin,PI,abs,ceil,floor}=Math
 const phase=([x,y])=>x*1.72+y
 const pulse=(t,p)=>.5+.19*sin(3.1*t+p)+.12*sin(5.3*t+2*p)+.055*sin(8*t+p)
 const flicker=(t,p)=>.09+.04*sin(8*t+p)+.03*sin(13.7*t+2*p)+.016*sin(21*t+p)
 function ease(x){x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}
 function glow(rgb,stops=[[0,230],[.39,76],[1,0]]){
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=256
  const g=sprite.getContext('2d'), brush=g.createRadialGradient(128,128,0,128,128,128)
  for(const [offset,a] of stops)brush.addColorStop(offset,'rgba('+rgb+','+a/255+')')
  g.fillStyle=brush
  g.fillRect(0,0,256,256)
  return sprite
 }
 const gold=glow('255,136,42'), blue=glow('154,205,255'), ash=glow('255,219,152')
 const halo=glow('255,142,49',[[.12,0],[.28,124],[.57,54],[1,0]])
 function light(sprite,x,y,rx,ry,opacity){
  ctx.globalAlpha=opacity
  ctx.drawImage(sprite,x-rx,y-ry,2*rx,2*ry)
 }
 // Read the painting once. Resample only the small patches above each fixed wick.
 function patch(wick){
  const [x,y,h]=wick,p=phase(wick),radius=ceil(h*.56)+2,height=ceil(h*1.55)
  const width=radius*2, left=x-radius, top=y-height
  const pixels=ctx.createImageData(width,height),data=pixels.data
  const taper=Array.from({length:height},(_,j)=>{
   const z=(height-j-.5)/h
   return ease(z*2.35)*ease((1.5-z)*2)
  })
  const edge=Array.from({length:width},(_,i)=>ease((1-abs((i+.5-radius)/radius))*1.85))
  return (src,t)=>{
   const draft=.036*sin(1.46*t+x*.007)+.028*sin(2.78*t+p)+.012*sin(4.65*t+p)
   const stretch=(pulse(t,p)-.5)*.23, curl=.016*sin(3.4*t+2*p)
   for(let j=0,k=0;j<height;j++){
    const z=(height-j-.5)/h, bend=h*z*(draft+curl*(1-z)*3)
    for(let i=0;i<width;i++){
     const a=taper[j]*edge[i], u=left+i-a*bend, v=top+j+a*z*h*stretch
     const fx=u-floor(u), fy=v-floor(v), stride=canvas.width*4
     let q=floor(v)*stride+floor(u)*4
     for(let c=0;c<3;c++,q++){
      const lo=src[q]+fx*(src[q+4]-src[q])
      const hi=src[q+stride]+fx*(src[q+stride+4]-src[q+stride])
      data[k++]=lo+fy*(hi-lo)
     }
     data[k++]=255
    }
   }
   ctx.putImageData(pixels,left,top)
  }
 }
 const patches=wicks.map(patch)
 let source, ready=false, request=0, last, time=0
 function paint(t){
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(source)for(const flame of patches)flame(source,t)
  const moon=.15+.06*sin(.78*t)
  light(blue,1268,95,242,198,moon)
  ctx.save()
  ctx.translate(1050,205)
  ctx.rotate(-42*PI/180)
  light(blue,0,0,370,52,moon*.8)
  light(blue,-20,67,330,22,moon*.52)
  ctx.restore()
  for(const wick of wicks){
   const [x,y,h]=wick, p=phase(wick)
   light(gold,x,y-h*.45,h*3.9,h*3.9,.04+.27*pulse(t,p))
   light(halo,x,y-h*.45,h*5.2,h*5.2,flicker(t,p))
  }
  for(const [x,y,id] of pools){
   const shine=id<0?moon*3:pulse(t,phase(wicks[id]))
   for(let j=0;j<8;j++){
    const f=sin(t*2.15+j*8.21+x)
    light(id<0?blue:gold,x+12*f,y+9*j,30+17*f,2.4+.8*f,(.08+.17*shine)*(.7+.28*f))
   }
  }
  for(let i=0;i<48;i++){
   const [x,y,h]=wicks[i*13%wicks.length], age=(i*.618+t/(4.8+i%6))%1
   const px=x+age*(37*sin(i*23.4)+12*sin(t*1.05+i)+30), py=y-h*1.3-age*(85+i%8*21)
   const strength=.76*sin(PI*age)
   light(gold,px,py,4.7,4.7,strength*.52)
   light(ash,px,py,1.05+i%3*.4,1.85,strength)
  }
  for(let i=0;i<32;i++){
   const age=(i*.379+t/(11+i%8))%1
   light(blue,1160+i*79%263-age*312+9*sin(i+t*.9),48+age*265,1.6,1.6,.47*sin(PI*age))
  }
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function tick(now){
  if(last===undefined||now-last>=32){
   if(last!==undefined)time+=(now-last)/1000
   last=now
   paint(time)
  }
  request=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(request)
  last=undefined
  canvas.hidden=reduced.matches
  if(!ready||document.hidden||reduced.matches)return
  if(!source){
   ctx.globalAlpha=1
   ctx.drawImage(image,0,0)
   try{source=ctx.getImageData(0,0,canvas.width,canvas.height).data}
   catch(e){if(e.name!=='SecurityError')throw e} // file: preview may allow only the lights
  }
  request=requestAnimationFrame(tick)
 }
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 image.decode().then(()=>{ready=image.naturalWidth===canvas.width&&image.naturalHeight===canvas.height;sync()}).catch(()=>{})
})()
