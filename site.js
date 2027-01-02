const languageLink=document.getElementById('locale')
const $=s=>document.querySelector(s)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const home=!!$('.wall')
const arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const external=(url,name)=>'<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+name+arrow+'</a>'
const projects=[
 [
  "PGA TOUR 2K25",
  "Challenge & Quest Design",
  "golf pga-quail pga-rings tiger-moments pga-arches",
  "pga.html"
 ],
 [
  "FIFA Mobile",
  "Live Event Design",
  "fifa adventurePath neonPad matchday neonRewards",
  "fifa.html"
 ],
 [
  "Catacomb",
  "Level Design & Scripting",
  "cat",
  "catacomb.html"
 ],
 [
  "The Church",
  "Mission & Level Design",
  "church",
  "church.html"
 ],
 [
  "Plexus",
  "Level Design & Blueprints",
  "px135",
  "plexus.html"
 ],
 [
  "MoSphere AI",
  "Systems & Interface Design",
  "sphere mo-deck mo-watch mo-ipad",
  "https://rauhodo.github.io/MoSphere-Demo/"
 ]
]
$('header').innerHTML=`<a class="logo" href="index.html" aria-label="Alexander Luo home"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor"><path d="M21 6A27 27 0 1 0 43 6M14 15Q1 31 14 48M50 15Q63 31 50 48" stroke-width=".9"/><path fill="currentColor" stroke="none" d="M9 46L15 44 29 10 42 44 46 46H31L35 44 31 34H21L17 44 22 46ZM22 31H30L26 20ZM36 10H48L44 12V39H52L56 32 54 41H40V12ZM32 0L34 5 32 10 30 5ZM32 51L35 56 32 64 29 56Z" fill-rule="evenodd"/></svg></a>
<nav><a class="active" href="${home?'#work':'index.html#work'}">Work</a><button id="resume">Resume</button>${external('https://www.linkedin.com/in/alexander-luo-2b1b72165/','LinkedIn')}<button id="contact">Contact ${arrow}</button></nav>`
$('footer').innerHTML='<span>© '+new Date().getFullYear()+' Alexander Luo</span><button id="top">Back to top '+arrow+'</button>'
if(home||document.body.classList.contains('case-fifa'))$('footer').insertAdjacentHTML('beforeend','<small class="notice">This website is not endorsed by or affiliated with EA or its licensors.</small>')
if(home){
 const nav=$('header nav')
 nav.setAttribute('aria-label','Map navigation')
 $('.atlas').append(nav)
 ;['village','chapel','watch','keep'].forEach((id,i)=>{
   const node=nav.children[i]
   node.className='node '+id
   const label=document.createElement('span')
   label.textContent=node.textContent.trim()
   node.replaceChildren(label)
 })
 $('footer').prepend($('.logo'))
 $('header').remove()
 // A full-height grid has no scroll distance to signal the jump.
 $('.village').addEventListener('click',()=>{
  if(motion.matches)return
  const work=$('#work')
  work.classList.remove('arriving')
  void work.offsetWidth
  work.classList.add('arriving')
 })
}
$('#top').onclick=()=>scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
document.body.insertAdjacentHTML('beforeend','<dialog aria-labelledby="modalTitle"><button class="close" aria-label="Close">×</button><div id="inside"></div></dialog>')
const dialog=$('dialog')
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function modal(title,body,kind=''){
 dialog.className=kind
 $('#inside').innerHTML='<h2 id="modalTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('#contact').onclick=()=>modal('Get in touch','<p>Alexander Luo · Game &amp; Level Designer</p><a href="mailto:rauhodo@gmail.com">rauhodo@gmail.com '+arrow+'</a>')
$('#resume').onclick=()=>modal('Resume',"<p>Alexander Luo · Game &amp; Level Designer<br>6+ years in the games industry</p><h3>Mar 2024 – Sep 2026 · HB Studios / 2K</h3><p>Game Designer · PGA TOUR 2K Series<br>I designed 75+ challenge missions across the series, recreated moments from Tiger Woods’ career and built the quest framework for PGA TOUR 2K25.</p><h3>Apr 2020 – Mar 2023 · EA Vancouver</h3><p>Content Designer · FIFA Mobile<br>I shipped 30+ live events and limited-time modes, designed store rotations and tuned the game economy.</p>"+external('https://www.linkedin.com/in/alexander-luo-2b1b72165/','LinkedIn'))
const previews={"fifa":"https://www.fifamobileguide.com/wp-content/uploads/2022/09/fifa-mobile-22-neon-nights-main-chapter.jpg","adventurePath":"https://i.ytimg.com/vi/5jWw0PpoUQU/maxres1.jpg","neonPad":"https://i.ytimg.com/vi/mRMk2Al0ges/sddefault.jpg","matchday":"https://www.fifamobileguide.com/wp-content/uploads/2021/07/fifa-mobile-21-national-heroes-matchday.jpg","neonRewards":"https://www.fifamobileguide.com/wp-content/uploads/2022/09/fifa-mobile-22-neon-nights-rewards.jpg","church":"media/axis-woa.webp","golf":"https://i.ytimg.com/vi/orq1ndOuNBQ/maxres3.jpg","pga-rings":"https://i.ytimg.com/vi/orq1ndOuNBQ/maxres2.jpg"}
function picture(id){if(previews[id])return '<img alt="" referrerpolicy="no-referrer" src="'+previews[id]+'">';return '<img alt="" src="media/card-'+id+'.webp'+(id==='cat'?'?v=split1':id==='sphere'?'?v=stocks1':'')+'">'}
if(home){
 const clips={px135:'media/plexus.mp4',cat:'media/cat-compare-hover.mp4',church:'media/church-hover.mp4'}
 const script=document.createElement('script');script.src='terrain.js';document.body.append(script)
 projects.forEach(([name,role,media,url],i)=>{
  const id=media.split(' ')[0]
  const card=document.createElement('a')
  card.href=url
  if(id==='sphere'){card.rel='noopener noreferrer';card.target='_blank'}
  card.className='card '+id
  const clip=clips[id]?'<video muted loop playsinline preload="metadata" src="'+clips[id]+'"></video>':''
  card.innerHTML='<div class="visual">'+picture(id)+clip+'</div><div class="caption"><strong>'+name+'</strong><small>'+role+'</small></div>'+arrow
  if(id==='fifa'||id==='golf'){
    const cover=card.querySelector('img')
    cover.onerror=()=>{cover.onerror=null;cover.src=id==='golf'?'media/card-golf.webp?v=rings1':previews.adventurePath}
    if(cover.complete&&!cover.naturalWidth)cover.onerror()
  }
  $('.wall').append(card)
  let timer,playing=false
  const v=card.querySelector('video'), ids=media.split(' ')
  function play(){
    if(playing||motion.matches||$('.rows')||dialog.open)return
    playing=true;card.classList.add('playing')
    if(v){v.muted=true;v.play().then(()=>{if(playing)v.classList.add('ready')}).catch(()=>{})}
    else if(ids.length>1){
      if(!card.querySelector('.extra'))ids.slice(1).forEach(key=>{
        const frame=document.createElement(key==='mo-watch'?'div':'img')
        frame.className='extra'
        if(key==='mo-watch'){
          frame.classList.add('pair')
          frame.innerHTML='<img alt="" src="media/mo-phone.webp"><img alt="" src="media/mo-watch.webp">'
        }else{
          frame.alt=''
          if(key==='neonPad')frame.classList.add('drum-slide')
          if(key==='pga-quail'||key==='tiger-moments')frame.classList.add('map-slide')
          if(previews[key]){
            frame.referrerPolicy='no-referrer'
            frame.onerror=()=>{
              frame.onerror=null
              if(key==='pga-rings')frame.src='media/pga-rings.webp'
              else frame.style.visibility='hidden'
            }
          }
          frame.src=previews[key]||'media/'+key+'.webp'
        }
        card.querySelector('.visual').append(frame)
      })

      let n=0;const imgs=card.querySelectorAll('.extra')
      const cycle=()=>{n=(n+1)%ids.length;imgs.forEach((im,j)=>im.classList.toggle('shown',j===n-1))}
      cycle();timer=setInterval(()=>{card.classList.add('cycling');cycle()},1550)
    }
  }
  function stop(){playing=false;clearInterval(timer);card.classList.remove('playing','cycling');card.querySelectorAll('.shown').forEach(el=>el.classList.remove('shown'));if(v){v.pause();v.classList.remove('ready')}}
  card.onpointerenter=e=>{if(e.pointerType==='mouse')play()}
  card.onpointerleave=stop;card.onblur=stop
  card.onfocus=()=>{if(card.matches(':focus-visible'))play()}
  if(matchMedia('(hover:none)').matches){
    function setCenter(){
      const r=card.getBoundingClientRect()
      const active=r.top<=innerHeight/2 && r.bottom>innerHeight/2
      if(active===card.classList.contains('in-view'))return
      card.classList.toggle('in-view',active)
      if(active)play();else stop()
    }
    window.addEventListener('scroll',setCenter,{passive:true})
    window.addEventListener('resize',setCenter)
    new ResizeObserver(setCenter).observe(card)
  }
  motion.addEventListener('change',stop)
 })
 for(const id of ['grid','list'])$('#'+id).onclick=()=>{
  $('.wall').classList.toggle('rows',id==='list')
  $('#grid').setAttribute('aria-pressed',id==='grid')
  $('#list').setAttribute('aria-pressed',id==='list')
 }
}

// Both languages are static pages. Relative links also work from a local folder.
if(!home)$('header nav').append(languageLink)
const otherEdition=languageLink.getAttribute('href')
function syncEdition(){
 const list=home&&$('.wall').classList.contains('rows')
 languageLink.href=otherEdition+(list?'?view=list':'')+location.hash
}
if(home){
 if(new URLSearchParams(location.search).get('view')==='list')$('#list').click()
 $('.toggle').addEventListener('click',syncEdition)
}
addEventListener('hashchange',syncEdition)
syncEdition()
