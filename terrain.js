// The landscape is drawn once per size. Animation runs on a transparent overlay.
const terrain = document.querySelector('#terrain')
const sky = terrain.getContext('2d')
const lights = document.createElement('canvas')
lights.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
lights.setAttribute('aria-hidden','true')
terrain.after(lights)
const glint=lights.getContext('2d')
const narrow=matchMedia('(max-width:720px)')
let seed, W, pathPoints, visible=false, frame
const {sin,cos,PI,floor,pow}=Math
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const mix=(a,b,t)=>a+(b-a)*t
const clamp=x=>Math.max(0,Math.min(1,x))
function gradient(g,...colors){
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 return g
}
const vertical=(a,b,...stops)=>gradient(sky.createLinearGradient(0,a,0,b),...stops)
function rect(x,y,w,h,color){sky.fillStyle=color;sky.fillRect(x,y,w,h)}
function poly(points,fill,stroke,width=1){
 sky.beginPath()
 for(const p of points) sky.lineTo(p[0],p[1])
 if(fill){sky.fillStyle=fill;sky.fill()}
 if(stroke){sky.strokeStyle=stroke;sky.lineWidth=width;sky.stroke()}
}
function disc(x,y,r,fill,line,w=.8){
 sky.beginPath();sky.arc(x,y,r,0,PI*2)
 if(fill){sky.fillStyle=fill;sky.fill()}
 if(line){sky.strokeStyle=line;sky.lineWidth=w;sky.stroke()}
}
function haze(x,y,w,h,...colors){
 sky.save();sky.translate(x,y);sky.scale(w,h)
 rect(-1,-1,2,2,gradient(sky.createRadialGradient(0,0,0,0,0,1),...colors))
 sky.restore()
}
function star(x,y,s,color){
 poly([[x,y-s],[x+s*.15,y-s*.14],[x+s*.74,y],[x+s*.15,y+s*.14],[x,y+s],[x-s*.15,y+s*.14],[x-s*.74,y],[x-s*.15,y-s*.14]],color)
}
function firmament(cx,cy,r){
 rect(0,0,W,320,vertical(0,260,'#071724','#153745','#4e8184','#e6bc80'))
 haze(cx,cy+12,W*.47,245,'#f7c574','#bca8777a','#578f9100')
 haze(cx,cy,2.4*r,2.4*r,'#ffd78b','#ffbd5e47','#efbe7400')
 for(let n=0;n<W*.32;n++){
  const x=rand()*W,y=rand()*155
  disc(x,y,.18+rand()**4*1.12,rand()<.6?'#fff4c69c':'#bed8d997')
  if(rand()<.05)star(x,y,1.4+rand()*3.6,'#ffdf9a')
 }
 // Thread-fine arcs, brass index marks and a lightly mottled moon.
 for(const k of [1.12,1.51,1.57,2.28])disc(cx,cy,r*k,null,k===1.51?'#ffcf7889':'#ffd68b59',.72)
 for(let i=0;i<120;i++){
  const a=i*PI/60,d=1.51*r
  const point=s=>[cx+s*cos(a),cy+s*sin(a)]
  poly([point(d-1),point(d+(i%5?2:6))],null,'#ffe4a1a1',.8)
  if(i%15===0)star(...point(d),6,'#ffe6a6')
 }
 disc(cx,cy,r,vertical(cy-r,cy+r,'#fff6ce','#ffe3a1','#edb658'),'#fff1bf',1.4)
 sky.save();sky.clip()
 for(let i=0;i<420;i++){
  const a=rand()*PI*2,d=Math.sqrt(rand())*r
  disc(cx+d*cos(a),cy+d*sin(a),rand()**4*6+.3,'#c2934918')
 }
 sky.restore()
 // Thin cross-lit clouds, broken up like ink on rough paper.
 for(let i=0;i<63;i++){
  const x=rand()*W,y=36+rand()*116,w=rand()**2*W*.12+10
  for(let j=0;j<16;j++){
   const t=rand(),u=x+t*w,h=rand()*5
   rect(u,y-h,w*rand()*.52,.4+rand()*.9,rand()>.38?'#ffe7a423':'#061d2c1f')
  }
 }
 for(const [dx,dy,s] of [[-1.91,-.19,5],[-1.73,-.06,6],[-1.56,-.22,4],[-2.15,.05,3],[1.38,-.24,4],[1.64,-.36,3]]){
  const x=cx+dx*r,y=cy+dy*r
  poly([[x-s,y-2],[x-s*.32,y-.98],[x,y+1],[x+s*.43,y-1.7],[x+s,y-2.7]],null,'#102a35',1.45)
 }
}
// Midpoint displacement keeps the silhouette craggy at every zoom.
function ridge(anchors,roughness){
 const pts=[anchors[0]]
 function half([a,b],[c,d],s){
  if(c-a<2.4){pts.push([c,d]);return}
  const m=[(a+c)/2,(b+d)/2+(rand()-.5)*s]
  half([a,b],m,s*.61);half(m,[c,d],s*.61)
 }
 for(let i=1;i<anchors.length;i++)half(anchors[i-1],anchors[i],roughness)
 return pts
}
function land(points,fill){poly([...points,[W+2,322],[-2,322]],fill)}
function pine(x,y,h,color){
 const w=h*(.1+rand()*.12),drift=(rand()-.5)*h*.1
 const branch=(s,t)=>[x+drift*(1-t)+s*w*t,y-h+h*t]
 const pts=[branch(0,0)]
 const n=h>22?12:6
 for(let j=1;j<=n;j++){
  const t=j/n
  pts.push(branch(.24,t-.8/n),branch(.65+rand()*.48,t),branch(.5,t-.22/n))
 }
 pts.push([x,y+h*.08])
 for(let j=n;j>0;j--){
  const t=j/n
  pts.push(branch(-.56,t-.23/n),branch(-.68-rand()*.45,t),branch(-.25,t-.8/n))
 }
 poly(pts,color)
}
function mountains(cx,phone){
 for(let j=0;j<3;j++){
  const step=phone?49:77, anchors=[]
  for(let x=-3;x<W+step;x+=step){
   const edge=Math.abs((x-cx)/W)
   const height=30+rand()*65+26*sin(x/step*2.3+j)
   const y=163+j*23-height*clamp(edge*10+.2)
   anchors.push([x,y])
  }
  const p=ridge(anchors,32-j*4)
  const top=['#4b7075','#254e5b','#153643'][j]
  land(p,vertical(75+j*33,200+j*28,top,['#a9b8a0','#75a1a0','#598688'][j]))
  for(let i=1;i<p.length;i++){
   const [x,y]=p[i],dx=Math.sign(cx-x)
   if(x>W)continue
   if(j<2&&dx*(y-p[i-1][1])>.3){
    const h=rand()*rand()*62
    poly([[x,y],[x-dx*(5+rand()*8),y+h],[x+dx*rand()*5,y+5]],j?'#a6c7bb32':'#f7dfae48')
   }else if(j===2&&rand()>.27)pine(x,y+1,3+rand()*10,'#183e49')
  }
  haze(cx,180+j*18,W*.49,57,'#ffe4a1a6','#b3d6cb55','#88acb400')
 }
 rect(0,205,W,95,vertical(205,300,'#75a1a1','#1f505d','#0e2935'))
 for(let i=0;i<W*.88;i++){
  const x=rand()*W,y=205+rand()*80
  rect(x,y,rand()*31,.4+rand(),Math.abs(x-cx)<rand()*68?'#ffda8285':'#c2e4d836')
 }
}
function bridge(x,y,u,v,n,color){
 const dx=(u-x)/n, slope=(v-y)/(u-x)
 sky.save();sky.transform(1,slope,0,1,x,y)
 for(let j=0;j<n;j++){
  const a=j*dx,b=a+dx,m=(a+b)/2
  sky.beginPath();sky.moveTo(a,145);sky.lineTo(a,-4);sky.lineTo(b+.2,-4);sky.lineTo(b+.2,145)
  sky.lineTo(b-dx*.12,145);sky.lineTo(b-dx*.12,29)
  sky.quadraticCurveTo(b-dx*.12,12,m,6);sky.quadraticCurveTo(a+dx*.12,12,a+dx*.12,29)
  sky.lineTo(a+dx*.12,145);sky.fillStyle=color;sky.fill()
  rect(a,-5,dx,.95,'#dbbc79b3');rect(a,0,dx,.75,'#d3c39761')
  for(let k=0;k<4;k++)rect(a+k*dx*.25,-7,dx*.13,2,color)
  rect(b-dx*.11,26,1,92,'#ffd6854f')
 }
 sky.restore()
}
// Each settlement has its own skyline.
function landmark(x,y,k,s){
 sky.save();sky.translate(x,y);sky.scale(s,s)
 const lit='#fccc76',ink='#0a1b26',shade='#122939'
 function windowAt(x,y,w,h){
  rect(x,y,w,h,rand()>.34?lit:'#9e8157')
  if(rand()>.65)haze(x,y,5,6,'#ffab3baa','#ffbf5d00')
 }
 function tower(x,b,w,h,r,flag=false){
  const t=b-h,l=x-w/2
  rect(l,t,w,h,shade);rect(l+w*.4,t,w*.6,h,ink);rect(l,t,1,h,'#baa97788')
  if(r){
   poly([[l-2,t],[l+w*.18,t-r*.32],[x,t-r],[l+w*.8,t-r*.25],[l+w+2,t]],ink)
   poly([[l-2,t],[l+w*.18,t-r*.32],[x,t-r],[x-1,t-2]],'#254253')
   rect(x-.5,t-r-5,1,9,ink)
   if(flag)poly([[x,t-r-5],[x+7,t-r-6],[x+17,t-r-4],[x+9,t-r-3],[x,t-r]],'#ac4f25')
  }else for(let i=0;i<3;i++)rect(l+i*w*.4,t-3,w*.2,3,ink)
  rect(l-1,t,w+2,2,ink);rect(l-1,t+2,w+2,.8,'#ccad708c')
  for(let a=t+6;a<b-4;a+=10){
   windowAt(x-1,a,1.6,3.6)
   if(w>12)windowAt(x+3,a,1.3,3)
  }
 }
 function home(x,b,w,h){
  rect(x,b-h,w,h,ink)
  poly([[x-2,b-h],[x+w*.25,b-h-w*.55],[x+w*.82,b-h-w*.55],[x+w+2,b-h]],'#102332')
  poly([[x-2,b-h],[x+w*.25,b-h-w*.55],[x+w*.57,b-h]],'#27404a')
  rect(x+w*.73,b-h-w*.71,2,7,ink);rect(x-1,b-h,w+2,.8,'#bf9a6288')
  for(let u=x+2;u<x+w-2;u+=4)windowAt(u,b-h+2,1.8,2.8)
 }
 if(k===3){
  tower(-32,0,11,47,24);tower(26,-3,11,59,21)
  tower(12,0,14,68,27);tower(-6,0,16,83,35,true)
  tower(-18,0,9,61,24);tower(38,0,8,42,20);tower(-45,1,8,33,16)
  home(-25,-10,35,21);home(7,-10,21,28)
  tower(-18,-6,12,34,16);tower(5,-7,9,44,22)
  for(let i=-3;i<=3;i++)home(i*16-8,2,15,9+rand()*7)
  for(const i of [-53,-32,29,51])tower(i,3,9,19,0)
  tower(-11,0,9,22,14);tower(11,0,9,22,14)
  poly([[-8,1],[-8,-13],[0,-21],[8,-13],[8,1]],ink)
  for(let i=-5;i<=5;i++)rect(i,-13+Math.abs(i)*1.2,1,14,lit)
 }else if(k===2){
  tower(-3,1,14,33,0,true);tower(9,1,7,20,14);home(-16,2,13,9)
 }else if(k===1){
  tower(-6,2,11,31,26);home(-2,0,23,16);tower(15,0,6,15,10)
  home(-23,1,14,10)
 }else{
  home(-8,-4,17,17);home(-23,0,15,11);home(8,1,19,13);home(-3,2,13,10)
 }
 sky.restore()
}
function panorama(){
 const phone=narrow.matches
 const ratio=Math.min(2,Math.max(1.5,devicePixelRatio))
 const w=terrain.clientWidth,h=terrain.clientHeight
 if(!w||!h)return
 for(const plane of [terrain,lights]){
  plane.width=Math.round(w*ratio);plane.height=Math.round(h*ratio)
 }
 W=w*320/h;seed=33487
 sky.setTransform(terrain.width/W,0,0,terrain.height/320,0,0)
 glint.setTransform(lights.width/W,0,0,lights.height/320,0,0)
 const spacing=W*Math.min(1,1877/w)
 const anchors=(phone?[[.128,222],[.361,164],[.602,204],[.826,143]]:
  [[.475,225],[.604,166],[.717,219],[.836,158]]).map(([x,y])=>[W*.5+(x-.5)*spacing,y])
 document.querySelectorAll('.node').forEach((node,i)=>{
  node.style.left=anchors[i][0]/W*100+'%'
  node.style.top=anchors[i][1]/3.2+'%'
 })
 const [[a,b],[c,d],[e,f],[g,j]]=anchors
 const scale=phone ? .78 : Math.min(1.05,W/1080)
 firmament(g-5,j-59,phone?54:66)
 mountains(g,phone)
 bridge(c-215,149,c,155,8,'#214551')
 bridge(e-6,f-2,g,j+5,Math.max(4,Math.round((g-e)/27)),vertical(0,100,'#132e39','#33606a'))
 // Spires, distant roofs and conifer forest.
 const far=ridge([[-1,166],[a*.68,142],[a+30,223],[c-50,d+15],[e,f+66],[g-30,231],[W-4,109],[W+1,119]],26)
 land(far,vertical(143,289,'#102d39','#28606a'))
 for(const [x,y] of far)if(rand()<.63)pine(x,y+2,6+rand()**2*27,'#133844')
 const ledge=[[a-118,254],[a-30,b-1],[a+25,b-3],[c-35,d+1],[c+21,d-3],[e-28,f],[e+13,f-4],[e+(g-e)*.39,f+35],[g-(g-e)*.32,j+18],[g-36*scale,j-3],[g+43*scale,j-4],[g+75*scale,j+34],[W+2,193]]
 const rock=ridge([[-3,223],...ledge.filter(([x])=>x>=0)],17)
 land(rock,vertical(149,315,'#091e2b','#102b37','#194250'))
 for(const [x,y] of rock){
  const len=rand()**2*108
  poly([[x,y],[x+rand()*10,y+7],[x+len*.23,y+len]],rand()<.5?'#4868733b':'#010f1c68')
  if(rand()<.15)poly([[x,y],[x+2,y+rand()*28]],null,'#b7c69338',.85)
  if(anchors.some(([u])=>Math.abs(u-x)<(u===g?54*scale:23)))continue
  if(rand()<.5)pine(x,y+2,6+rand()**2*31,'#0c2430')
 }
 anchors.forEach(([x,y],i)=>{
  haze(x,y-4,58,20,'#ffaa3a80','#ffbe5600')
  landmark(x,y-(i===3?4:9),i,i===3?scale:Math.min(1.16,scale*1.23))
  haze(x,y,52,13,'#0c1e29','#0c1e2900')
 })
 haze(g+135,220,213,37,'#35717b99','#1a4a5900')
 // The trail is sampled once, for both the ink line and the moving light.
 pathPoints=[]
 function curve(x,y,u,v,p,q,r,t){
  for(let n=0;n<=90;n++){
   const i=n/90,l=1-i
   pathPoints.push([l**3*x+3*i*l*l*u+3*l*i*i*p+i**3*r,l**3*y+3*i*l*l*v+3*l*i*i*q+i**3*t])
  }
 }
 const bend=(a+c)*.5
 curve(a-175,310,a-35,249,a-146,248,a,b)
 curve(a,b,bend-4,b-27,bend+33,b-4,bend,b-28)
 curve(bend,b-28,bend-25,b-46,c-(c-a)*.35,d+5,c,d)
 curve(c,d,c+(e-c)*.52,d-8,e-(e-c)*.65,f+27,e,f)
 curve(e,f,e+(g-e)*.45,f-18,g-(g-e)*.33,j+19,g,j)
 poly(pathPoints,null,'#ffc45f29',6);poly(pathPoints,null,'#ffbf5938',3)
 poly(pathPoints,null,'#ffdc8c',1.15)
 for(let i=4;i<pathPoints.length;i+=7)disc(...pathPoints[i],1.14,'#ffe5a4')
 // Foreground silhouettes frame the route.
 for(let i=0;i<2;i++){
  const front=ridge([[-1,145],[a*.62,232],[a,304],[c,278],[e,312],[g,262],[g+(W-g)*.48,233],[W+1,162]],32)
  const shade=i?'#07151e':'#0b212c'
  const p=front.map(([x,y])=>[x,y+28*i])
  land(p,shade)
  for(const [x,y] of p){
   if(rand()>.68)continue
   const edge=clamp((x-g)/(W-g))**2+clamp(1-x/a)*.64
   pine(x,y+4,7+rand()**2*(23+edge*130),shade)
  }
 }
 if(!phone){
  rect(0,0,W,320,gradient(sky.createLinearGradient(a-spacing*.38,0,a+spacing*.083,0),'#08141c','#091720ff','#091721fc','#091720ea','#0a18224d','#08151d00'))
  for(let n=0;n<68;n++){
   const u=rand()*a, v=rand()*220
   disc(u,v,.35+rand()*.7,'#cadfdc43')
  }
  star(a-.052*spacing,57,4,'#fff0b299')
  star(a+.027*spacing,81,3,'#fff0b2bb')
 }else rect(0,0,W,75,vertical(0,75,'#08141c','#08141c80','#08141c00'))
 rect(0,247,W,73,vertical(247,320,'#09121800','#0912188c','#091218'))
 // Fine grain is fixed between frames.
 const grain=document.createElement('canvas')
 grain.width=grain.height=180
 const gc=grain.getContext('2d'), layer=gc.createImageData(180,180)
 for(let i=0;i<layer.data.length;i+=4){
  layer.data[i]=layer.data[i+1]=layer.data[i+2]=rand()<.5?255:0
  layer.data[i+3]=rand()*11
 }
 gc.putImageData(layer,0,0)
 sky.resetTransform()
 rect(0,0,terrain.width,terrain.height,sky.createPattern(grain,'repeat'))
 sky.setTransform(terrain.width/W,0,0,terrain.height/320,0,0)
 rect(0,283,W,37,vertical(283,320,'#09121800','#091218'))
 if(phone)rect(0,0,W,55,vertical(0,55,'#08141c','#08141c00'))
}
function animate(time){
 glint.clearRect(0,0,W,320)
 if(!visible||motion.matches||document.hidden||!pathPoints)return
 glint.save()
 glint.fillStyle='#fff2b5';glint.shadowColor='#ffbb41';glint.shadowBlur=9
 const progress=(time%14500)/14500
 const pos=progress*(pathPoints.length-1),i=floor(pos),[x,y]=pathPoints[i],[u,v]=pathPoints[i+1]
 glint.globalAlpha=Math.min(1,progress*15,(1-progress)*18)
 glint.beginPath();glint.arc(mix(x,u,pos-i),mix(y,v,pos-i),2.7,0,PI*2);glint.fill()
 for(let j=1;j<=35;j++){
  const t=time/2700+j*39
  glint.globalAlpha=.38+.36*sin(t)
  glint.beginPath();glint.arc(W*(narrow.matches?0:.38)+((j*291)%(W*(narrow.matches?1:.6)))+sin(t)*11,60+(j*117)%202+cos(t*.6)*14,j%3?.9:1.7,0,PI*2);glint.fill()
 }
 glint.restore()
 frame=requestAnimationFrame(animate)
}
function start(){cancelAnimationFrame(frame);animate(performance.now())}
new ResizeObserver(()=>{panorama();start()}).observe(terrain)
new IntersectionObserver(([item])=>{visible=item.isIntersecting;start()}).observe(terrain)
motion.addEventListener('change',start)
document.addEventListener('visibilitychange',start)
