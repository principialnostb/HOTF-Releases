const repo='https://github.com/principialnostb/HOTF-Releases/releases'
const reader=document.querySelector('#historyNews')
const archive=reader.querySelector('#archive')
const page=reader.querySelector('.page')
const labels={'v0.3.11':'Последний приют','v0.3.8':'Зал павших','v0.3.7':'Две новые комнаты'}
const dateOf=r=>new Date(r.published_at).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})
const art=r=>r.tag_name==='v0.3.8'?'hall.png':r.tag_name==='v0.3.7'?'desk.png':'altar.png'
function add(parent,type,text,cls){
 const node=document.createElement(type)
 node.textContent=text
 if(cls)node.className=cls
 parent.append(node)
 return node
}
function heading(parent,r){
 add(parent,'small',r.tag_name+'　·　'+dateOf(r),'stamp')
 add(parent,'span',labels[r.tag_name]||r.name||'Обновление '+r.tag_name,'headline')
 parent.style.setProperty('--photo','url('+art(r)+')')
}
function articleFor(r){
 if(r.tag_name==='v0.3.8')return [...document.querySelector('#patch').content.querySelectorAll('h2,p')].slice(1)
 const body=r.tag_name==='v0.3.11'?snapshot.find(x=>x.tag_name===r.tag_name).body.split('\n').slice(1).join('\n'):r.tag_name==='v0.3.7'?'В крипте появились две новые комнаты и новые элементы декора. Тестовую комнату убрали.\n## Меню и запуск\nОбновили интерфейс. Лаунчер теперь получает обновления из нового публичного репозитория.':r.body
 const box=document.createElement('div')
 for(let line of (body||'').split('\n').map(s=>s.trim()).filter(Boolean)){
  add(box,/^#+ /.test(line)?'h2':'p',line.replace(/^#+ /,'').replace(/^[-*] /,'• ').replaceAll('**',''))
 }
 return [...box.children]
}
function selectRelease(r){
 for(const b of archive.children)b.setAttribute('aria-current',String(b.dataset.version===r.tag_name))
 page.replaceChildren()
 heading(add(page,'div','','panorama'),r)
 const copy=add(page,'div','','copy')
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
 const link=add(copy,'a','Открыть релиз на GitHub ↗')
 link.href=repo+'/tag/'+encodeURIComponent(r.tag_name)
 page.scrollTop=0
}
function render(rows){
 const list=rows.filter(r=>!r.draft&&!r.prerelease&&r.tag_name&&r.published_at).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at))
 if(!list.length)return
 document.querySelector('#version').textContent=list[0].tag_name
 const recent=document.querySelector('#recent')
 recent.replaceChildren()
 archive.replaceChildren()
 for(const [i,r] of list.entries()){
  const b=add(archive,'button','')
  b.dataset.version=r.tag_name
  heading(b,r)
  if(matchMedia('(max-width:740px)').matches)b.firstChild.textContent=r.tag_name
  b.onclick=()=>selectRelease(r)
  if(i<2){
   const teaser=add(recent,'button','',i?'older':'feature')
   heading(teaser,r)
   if(i===0){
    add(teaser,'em','Новый патч')
    const summary=r.tag_name==='v0.3.8'
     ? 'Откройте второй путь в усыпальницу через Зал павших. Теперь в игре есть чат и список серверов.'
     : articleFor(r).find(el=>el.tagName==='P')?.textContent.replace(/^• /,'')
    if(summary)add(teaser,'span',summary,'summary')
    if(r.tag_name==='v0.3.11')add(teaser,'span','Таверна, мост и три скелета в крипте.','brief')
    if(r.tag_name==='v0.3.8')add(teaser,'span','Новый путь в усыпальницу, чат и список серверов.','brief')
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
render(snapshot)

// Read public static data only. Keep the bundled snapshot for offline use.
const feedUrl='https://raw.githubusercontent.com/principialnostb/HOTF-Releases/site-news/news.json'
const cacheKey='hotf.static.news'
function applyFeed(rows){
 if(!Array.isArray(rows)||!rows.length)return
 if(reader.open)reader.addEventListener('close',()=>render(rows),{once:true})
 else render(rows)
}
try{applyFeed(JSON.parse(localStorage.getItem(cacheKey)))}catch{}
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
