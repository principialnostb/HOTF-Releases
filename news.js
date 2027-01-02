const repo='https://github.com/principialnostb/HOTF-Releases/releases'
const reader=document.querySelector('#historyNews')
const archive=reader.querySelector('#archive')
const page=reader.querySelector('.page')
let catalog=[],activeTag
const local=new Map(snapshot.map(r=>[r.tag_name,r]))
function copyFor(r){return r['body_'+lang]||local.get(r.tag_name)?.['body_'+lang]||r.body_en||r.body||''}
function titleFor(r){return copyFor(r).match(/^#+ (.+)/m)?.[1]?.trim()||r.name||r.tag_name}
const dateOf=r=>new Date(r.published_at).toLocaleDateString(lang==='ru'?'ru-RU':'en-GB',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})
const art=r=>r.tag_name==='v0.3.18'?'gallery/sentries.png':r.tag_name==='v0.3.17'?'gallery/watch.png':r.tag_name==='v0.3.16'?'gallery/lich.png':r.tag_name==='v0.3.15'?'gallery/refuge.png':r.tag_name==='v0.3.14'?'gallery/choir.png':r.tag_name==='v0.3.13'?'gallery/king.png':r.tag_name==='v0.3.12'?'gallery/bell.png':r.tag_name==='v0.3.11'?'gallery/refuge.png':r.tag_name==='v0.3.8'?'hall.png':r.tag_name==='v0.3.7'?'desk.png':'altar.png'
function add(parent,type,text,cls){
 const node=document.createElement(type)
 node.textContent=text
 if(cls)node.className=cls
 parent.append(node)
 return node
}
function heading(parent,r){
 add(parent,'small',r.tag_name+'　·　'+dateOf(r),'stamp')
 add(parent,'span',titleFor(r),'headline')
 parent.style.setProperty('--photo','url('+art(r)+')')
 if(r.tag_name==='v0.3.17'){
  if(parent.classList.contains('feature') && matchMedia('(min-width:741px) and (min-height:650px)').matches){
   parent.style.background='linear-gradient(transparent calc(100% - 205 * var(--u)),#070504 calc(100% - 178 * var(--u))),var(--photo) left bottom calc(178 * var(--u)) / cover no-repeat'
  }
  if(parent.classList.contains('panorama')){
   parent.style.background='linear-gradient(90deg,transparent 15%,#070504de 52%),var(--photo) left bottom / cover'
   parent.style.alignItems='end'
   parent.style.textAlign='right'
  }
 }
}
function articleFor(r){
 const body=copyFor(r).replace(/^#+ .+\r?\n/,'')
 const box=document.createElement('div')
 for(let line of (body||'').split('\n').map(s=>s.trim()).filter(Boolean)){
  add(box,/^#+ /.test(line)?'h2':'p',line.replace(/^#+ /,'').replace(/^[-*] /,'• ').replaceAll('**',''))
 }
 return [...box.children]
}
function selectRelease(r){
 activeTag=r.tag_name
 page.lang=lang
 for(const b of archive.children)b.setAttribute('aria-current',String(b.dataset.version===r.tag_name))
 page.replaceChildren()
 heading(add(page,'div','','panorama'),r)
 const copy=add(page,'div','','copy')
 if(lang==='ru'&&r.translation==='machine'&&r.body_ru)add(copy,'small','Машинный перевод с английского')
 let group=copy
 for(const el of articleFor(r)){
  if(el.tagName==='H2'){
   group=add(copy,'details','')
   add(group,'summary',el.textContent)
  }else{
   const p=el.cloneNode(true)
   if(p.textContent.startsWith('• ')){
    p.firstChild.textContent=p.firstChild.textContent.slice(2)
    p.className='point'
   }
   group.append(p)
  }
 }
 const link=add(copy,'a',lang==='ru'?'Открыть релиз на GitHub ↗':'View on GitHub ↗')
 link.href=repo+'/tag/'+encodeURIComponent(r.tag_name)
 page.scrollTop=0
}
function render(rows,fromCache=false){
 const list=rows.filter(r=>!r.draft&&!r.prerelease&&r.tag_name&&r.published_at).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at))
 if(!list.length)return
 if(fromCache&&catalog.length&&Date.parse(list[0].published_at)<Date.parse(catalog[0].published_at))return
 catalog=list
 document.querySelector('#version').textContent=list[0].tag_name
 const recent=document.querySelector('#recent')
 recent.replaceChildren()
 archive.replaceChildren()
 for(const [i,r] of list.entries()){
  const b=add(archive,'button','')
  b.dataset.version=r.tag_name
  heading(b,r)
  b.setAttribute('aria-label',r.tag_name+' '+titleFor(r))
  if(matchMedia('(max-width:740px), (max-height:520px)').matches)b.firstChild.textContent=r.tag_name
  b.onclick=()=>selectRelease(r)
  if(i<2){
   const teaser=add(recent,'button','',i?'older':'feature')
   heading(teaser,r)
   if(i===0){
    add(teaser,'em',lang==='ru'?'Новый патч':'Latest update')
    const summary=r.tag_name==='v0.3.17'?(lang==='ru'?'Рыцарь и стальная шкала здоровья теперь во всех профилях.':'The knight and steel health bar now appear in every HUD profile.'):articleFor(r).find(el=>el.tagName==='P')?.textContent.replace(/^• /,'')
    if(summary)add(teaser,'span',summary,'summary')
    if(lang==='ru'&&r.tag_name==='v0.3.11')add(teaser,'span','Поход начинается в таверне.','brief')
    if(lang==='ru'&&r.tag_name==='v0.3.8')add(teaser,'span','В усыпальницу ведут два пути.','brief')
   }
   teaser.onclick=()=>openReader(r)
  }
 }
 function openReader(r){
  selectRelease(r)
  reader.showModal()
  archive.querySelector('[aria-current=true]').scrollIntoView({block:'nearest',inline:'nearest'})
 }
 document.querySelectorAll('[data-show=historyNews]').forEach(b=>b.onclick=()=>openReader(list[0]))
}
document.addEventListener('languagechange',()=>{
 render(catalog)
 if(reader.open&&catalog.length)selectRelease(catalog.find(x=>x.tag_name===activeTag)||catalog[0])
})
render(snapshot)

// Read public static data only. Keep the bundled snapshot for offline use.
const feedUrl='https://raw.githubusercontent.com/principialnostb/HOTF-Releases/site-news/news.json'
const cacheKey='hotf.static.news'
function applyFeed(rows){
 if(!Array.isArray(rows)||!rows.length)return
 if(reader.open)reader.addEventListener('close',()=>render(rows),{once:true})
 else render(rows)
}
try{
 const cached=JSON.parse(localStorage.getItem(cacheKey))
 if(Array.isArray(cached))render(cached,true)
}catch{}
async function refreshReleases(){
 try{
  const res=await fetch(feedUrl,{cache:'no-cache'})
  if(!res.ok)return
  const rows=await res.json()
  applyFeed(rows)
  if(rows.length)localStorage.setItem(cacheKey,JSON.stringify(rows))
 }catch{}
}
refreshReleases()
setInterval(()=>{if(!document.hidden)refreshReleases()},600000)
if(location.hash==='#gallery')document.querySelector('nav [data-show=gallery]').click()
