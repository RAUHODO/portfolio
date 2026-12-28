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
 let index=0
 function go(i){
  index=(len+i)%len
  slides.forEach((s,k)=>{s.hidden=k!==index;dots[k].setAttribute('aria-pressed',k===index)})
  syncPage()
 }
 const step=d=>go(index+d)
 album.querySelector('.pager>button:first-child').onclick=()=>step(-1)
 album.querySelector('.pager>button:last-child').onclick=()=>step(1)
 dots.forEach((b,i)=>b.onclick=()=>go(i))
 swipe(album.querySelector('.frames'),step)
 album.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);dots[index].focus({preventScroll:true})}}
 function show(){
  const src=slides[index].querySelector('img,video')
  const label=src.alt||src.getAttribute('aria-label')
  const media=src.cloneNode();const oldFocus=document.activeElement
  if(media.tagName==='VIDEO'){media.controls=true;media.muted=true;media.preload='metadata';media.autoplay=!motion.matches}
  else{
   media.loading='eager'
   media.onclick=()=>{
    media.style.setProperty('--intrinsic',media.naturalWidth+'px')
    media.classList.toggle('full')
   }
  }
  modal(label,'<div class="enlarged"></div><div class="pager"><button aria-label="Previous image">←</button><span aria-live="polite">'+(index+1)+' / '+len+'</span><button aria-label="Next image">→</button></div>','lightbox')
  $('.enlarged').append(media)
  function move(d){step(d);show()}
  const buttons=all('.pager button',dialog)
  buttons.forEach((b,i)=>b.onclick=()=>{move(i?1:-1);all('.pager button',dialog)[i].focus()})
  swipe($('.enlarged'),move)
  dialog.onkeydown=e=>{
   if(dialog.className!=='lightbox'||e.target.tagName==='VIDEO')return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
  }
 }
 all('.zoom',album).forEach(b=>b.onclick=show)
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

