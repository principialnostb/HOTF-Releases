const gallery=document.querySelector('#gallery')
const strip=gallery.querySelector('#strip')
const plate=gallery.querySelector('#plate')
let frame=0
function show(step=0){
 frame=(frame+step+plates.length)%plates.length
 const item=plates[frame]
 plate.src='gallery/'+item.key+'.png'
 const area=lang==='ru'?item.areaRu:item.areaEn
 plate.alt=item[lang]+' — '+area
 gallery.querySelector('small').textContent=String(frame+1).padStart(2,'0')+' / '+String(plates.length).padStart(2,'0')+'　 ·　 '+area
 gallery.querySelector('h2').textContent=item[lang]
 Array.from(strip.children).forEach((el,i)=>el.setAttribute('aria-current',String(i===frame)))
}
plates.forEach((item,i)=>{
 const b=document.createElement('button'),img=new Image()

 img.alt=''
 img.loading='lazy'
 img.src='gallery/'+item.key+'.png'
 b.append(img)
 b.onclick=()=>show(i-frame)
 strip.append(b)
})
gallery.querySelector('.prev').onclick=()=>show(-1)
gallery.querySelector('.next').onclick=()=>show(1)
gallery.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
  e.preventDefault()
  show(({ArrowRight:1,ArrowLeft:-1,Home:-frame,End:plates.length-1-frame})[e.key])
  if(strip.contains(e.target))strip.children[frame].focus()
 }
}
let origin
plate.onpointerdown=e=>{origin=e.clientX;plate.setPointerCapture(e.pointerId)}
plate.onpointerup=e=>{if(Math.abs(e.clientX-origin)>36)show(e.clientX<origin?1:-1);origin=undefined}
plate.ondragstart=()=>false


function galleryLabels(){
 Array.from(strip.children).forEach((b,i)=>{
  b.title=plates[i][lang]
  b.setAttribute('aria-label',b.title)
 })
 if(gallery.open)show(0)
}
document.addEventListener('languagechange',galleryLabels)
galleryLabels()
