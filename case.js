const all=(sel,el=document)=>Array.from(el.querySelectorAll(sel))
const reels=all('.reel video')
function syncClip(v){
 const visible=(!document.documentElement.classList.contains('watching')||v.closest('.expanded'))&&v.dataset.visible==='true'&&!v.closest('[hidden]')&&!dialog.open&&!document.hidden
 if(visible&&v.dataset.paused!=='true')v.play().catch(()=>{})
 else v.pause()
}
function syncPage(){reels.forEach(syncClip)}
for(const v of reels){
 const btn=v.nextElementSibling
 v.muted=true
 v.dataset.paused=String(motion.matches)
 function label(){
  btn.textContent=v.paused?'▶':'Ⅱ'
  btn.setAttribute('aria-label',v.paused?'Play clip':'Pause clip')
 }
 btn.onclick=()=>{v.dataset.paused=String(!v.paused);syncClip(v)}
 v.onplay=v.onpause=label
 new IntersectionObserver(([e])=>{v.dataset.visible=String(e.isIntersecting);syncClip(v)},{threshold:.1}).observe(v)
}
motion.addEventListener('change',()=>{for(const v of reels)v.dataset.paused=String(motion.matches);syncPage()})
document.addEventListener('visibilitychange',syncPage)
new MutationObserver(syncPage).observe(dialog,{attributes:true,attributeFilter:['open']})
dialog.addEventListener('close',()=>{$('#inside').replaceChildren();syncPage()})
all('.tabs button').forEach((b,i)=>b.onclick=()=>{
 all('.tabs button').forEach((x,n)=>x.setAttribute('aria-pressed',i===n))
 all('.comp').forEach((x,n)=>x.hidden=n!==i)
})
function enhance(img){
 const size=()=>img.classList.toggle('panorama',img.naturalWidth>2.7*img.naturalHeight)
 img.addEventListener('load',size);if(img.complete)size()
}
all('.slide>img').forEach(enhance)
const entrance=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue
  e.target.classList.add('in-sight')
  entrance.unobserve(e.target)
 }
},{threshold:.12})
for(const article of all('article'))entrance.observe(article)
for(const plan of all('.plan-build')){
 Promise.all(all('img',plan).map(layer=>layer.decode()))
  .then(()=>plan.classList.add('ready')).catch(()=>{}) // The original plan stays underneath.
}
function sketchPages(media,side){
 const picker=document.createElement('div')
 picker.className='sheets'
 picker.setAttribute('role','group')
 picker.setAttribute('aria-label','Sketch pages')
 const pages=['both','left','right']
 function select(page){
  media.classList.remove('full')
  media.dataset.sheet=page
  all('button',picker).forEach((button,i)=>button.setAttribute('aria-pressed',page===pages[i]))
 }
 for(const [i,label] of ['Both pages','1F + 3F','2F + 4F'].entries()){
  const btn=document.createElement('button')
  btn.textContent=label
  btn.onclick=()=>select(pages[i])
  picker.append(btn)
 }
 media.parentElement.before(picker)
 select(side)
}
function zoomAtPoint(media,e){
 if(media.classList.contains('full')){media.classList.remove('full');return}
 if(!media.naturalWidth)return
 const box=media.getBoundingClientRect(),pane=media.parentElement
 const scale=Math.min(box.width/media.naturalWidth,box.height/media.naturalHeight)
 // Account for the letterboxing from object-fit: contain.
 let x=.5+(e.clientX-box.left-box.width/2)/(media.naturalWidth*scale)
 if(media.dataset.sheet==='left'||media.dataset.sheet==='right'){
  x=(media.dataset.sheet==='right' ? .5 : 0)+(e.clientX-box.left)/box.width*.5
 }
 const y=.5+(e.clientY-box.top-box.height/2)/(media.naturalHeight*scale)
 media.style.setProperty('--intrinsic',media.naturalWidth+'px')
 media.classList.add('full')
 pane.scrollLeft=x*media.clientWidth-pane.clientWidth/2
 pane.scrollTop=y*media.clientHeight-pane.clientHeight/2
}
function swipe(surface,step){
 let start
 surface.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 surface.addEventListener('touchend',e=>{
  if(!start||surface.querySelector('.full'))return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(dy))step(dx<0?1:-1)
  start=null
 },{passive:true})
}
for(const album of all('.album')){
 const slides=all('.slide',album),dots=all('.dots button',album),len=slides.length
 const credit=album.querySelector('.credit')
 const note=album.querySelector('.process-note')
 function describe(){
  if(!note)return
  note.querySelector('b').textContent=[index+1,len].map(n=>String(n).padStart(2,'0')).join(' / ')
  note.querySelector('span').textContent=dots[index].getAttribute('aria-label')
 }
 let index=0
 describe()
 for(const [i,slide] of slides.entries()){
  const ring=slide.querySelector('img[src*="orq1ndOuNBQ"],img[src$="pga-rings.webp"]')
  if(!ring)continue
  const updateRing=()=>{
   slide.dataset.credit='Image · 2K'
   if(credit&&index===i)credit.textContent=slide.dataset.credit
   slide.querySelector('.zoom').setAttribute('aria-label','Enlarge — '+ring.alt)
   dots[i].setAttribute('aria-label',ring.alt)
  }
  if(ring.src.endsWith('pga-rings.webp'))updateRing()
  else ring.addEventListener('ringfallback',updateRing,{once:true})
 }
 function go(i){
  album.dataset.turn=i<index?'back':'next'
  index=(len+i)%len
  slides.forEach((s,k)=>{s.hidden=k!==index;dots[k].setAttribute('aria-pressed',k===index)})
  describe()
  if(credit)credit.textContent=slides[index].dataset.credit||''
  syncPage()
 }
 const step=d=>go(index+d)
 album.querySelector('.pager>button:first-child').onclick=()=>step(-1)
 album.querySelector('.pager>button:last-child').onclick=()=>step(1)
 dots.forEach((b,i)=>b.onclick=()=>go(i))
 swipe(album.querySelector('.frames'),step)
 album.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);dots[index].focus({preventScroll:true})}}
 function show(side='both'){
  const src=slides[index].querySelector('img,video')
  const label=src.alt||src.getAttribute('aria-label')
  const media=src.cloneNode()
  if(media.tagName==='VIDEO'){media.controls=true;media.muted=true;media.preload='metadata';media.autoplay=!motion.matches}
  else{
   media.removeAttribute('onerror')
   media.onerror=()=>{
    if(src.hidden||!src.complete){dialog.close();return}
    media.onerror=null
    if(media.src!==src.src){media.src=src.src;$('#modalTitle').textContent=src.alt}
    else dialog.close()
   }
   media.loading='eager'
   media.onclick=e=>zoomAtPoint(media,e)
  }
  modal(label,'<div class="enlarged"></div><div class="pager"><button aria-label="Previous image">←</button><span aria-live="polite">'+(index+1)+' / '+len+'</span><button aria-label="Next image">→</button></div>','lightbox')
  $('.enlarged').append(media)
  if(slides[index].querySelector('.pencil-marks'))sketchPages(media,side)
  function move(d){step(d);show()}
  const buttons=all('.pager button',dialog)
  buttons.forEach((b,i)=>b.onclick=()=>{move(i?1:-1);all('.pager button',dialog)[i].focus()})
  swipe($('.enlarged'),move)
  dialog.onkeydown=e=>{
   if(dialog.className!=='lightbox'||e.target.tagName==='VIDEO')return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
  }
 }
 all('.zoom',album).forEach(b=>b.onclick=e=>{
  dialog.addEventListener('close',()=>slides[index].querySelector('.zoom')?.focus({preventScroll:true}),{once:true})
  const box=b.getBoundingClientRect()
  show(e.detail===0?'both':e.clientX<box.left+box.width/2?'left':'right')
 })
}
if($('.screen')){
 const root=$('.lead'),button=$('.screen'),v=root.querySelector('video')
 const expand=()=>{
  const active=root.classList.toggle('expanded')
  document.documentElement.classList.toggle('watching',active)
  button.setAttribute('aria-label',active?'Exit full screen':'Expand video')
  button.setAttribute('aria-expanded',String(active))
  for(const el of all('header,footer,main > :not(.lead)'))el.inert=active
  syncPage();if(!active)button.focus({preventScroll:true})
 }
 button.onclick=async()=>{
  if(root.classList.contains('expanded'))return expand()
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else if(document.fullscreenEnabled&&root.requestFullscreen)await root.requestFullscreen()
   else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()
   else expand()
  }catch{expand()}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('expanded'))expand()})
 document.addEventListener('fullscreenchange',()=>button.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Expand video'))
}


// Leave the original watch links usable for file previews, modified clicks and no JS.
if (location.protocol === 'https:' || location.protocol === 'http:') {
 const chinese = document.documentElement.lang.startsWith('zh')
 const clean = text => text.replace(/^▶\s*/, '').replace(/\s*·\s*\d+:\d+\s*$/, '').trim()
 const clock = seconds => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
 for (const link of all('main a[href^="https://www.youtube.com/watch?"]')) {
  const watch = new URL(link.href)
  const id = watch.searchParams.get('v')
  const cue = watch.searchParams.get('t') || '0'
  if (!/^[\w-]{11}$/.test(id) || !/^\d+s?$/.test(cue)) continue
  const start = parseInt(cue, 10)
  const heading = link.querySelector('.watchtext strong') || link.querySelector('.watchtext small')
  const name = clean((heading || link).textContent)
  const credit = clean(link.querySelector('.watchtext small:last-of-type')?.textContent || $('main h1').textContent)
  const caption = [credit, start && clock(start)].filter(Boolean).join(' · ')
  link.setAttribute('aria-haspopup', 'dialog')
  link.classList.add('film-link')
  const arrowIcon = link.querySelector('.arrow')
  if (link.classList.contains('watch')) arrowIcon?.remove()
  else if (arrowIcon) arrowIcon.innerHTML = '<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>'
  link.addEventListener('click', event => {
   if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
   event.preventDefault()
   const url = new URL('https://www.youtube-nocookie.com/embed/' + id)
   url.searchParams.set('autoplay', '1')
   url.searchParams.set('playsinline', '1')
   url.searchParams.set('hl', chinese ? 'zh-CN' : 'en')
   if (start) url.searchParams.set('start', start)

   const title = document.createElement('h2')
   title.id = 'modalTitle'
   title.textContent = name
   const frame = document.createElement('iframe')
   frame.title = name + ' · ' + caption
   frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
   frame.allowFullscreen = true
   frame.referrerPolicy = 'strict-origin-when-cross-origin'
   frame.src = url.href
   const info = document.createElement('div')
   info.className = 'film-info'
   const source = document.createElement('span')
   source.textContent = caption
   const direct = document.createElement('a')
   direct.href = watch.href
   direct.target = '_blank'
   direct.rel = 'noopener noreferrer'
   direct.innerHTML = 'Watch on YouTube' + arrow
   info.append(source, direct)
   dialog.className = 'film-view'
   $('#inside').replaceChildren(title, frame, info)
   dialog.addEventListener('close', () => link.focus({preventScroll:true}), {once:true})
   // The shared dialog pauses local clips while open and removes the iframe on close.
   dialog.showModal()
   dialog.scrollTop = 0
  })
 }
}
