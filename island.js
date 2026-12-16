const markers=[
[1126,65,88,'fishing-village'],[374,135,88,'fishing-village'],[455,151,52,'ranch'],[1146,156,66,'junkyard'],[366,215,72,'lighthouse'],
[1274,300,58,'harbor'],[1095,355,56,'the-dome'],[1195,355,83,'abandoned-supermarket'],[1216,413,75,'lighthouse'],
[449,435,148,'water-treatment-plant'],[789,461,100,'jungle-ziggurat'],[1004,503,103,'military-tunnels'],
[644,570,85,'stone-quarry'],[825,570,73,'missile-silo'],[1098,596,121,'arctic-research-base'],[1197,597,86,'sewer-branch',true],
[1296,636,56,'harbor'],[359,630,74,'mining-outpost'],[302,666,87,'ferry-terminal'],[396,696,75,'abandoned-military-base'],
[522,653,70,'train-yard'],[736,698,78,'launch-site'],[969,695,60,'airfield'],[922,787,87,'satellite-dish'],[1062,780,61,'radtown'],
[576,836,139,'apartment-complex'],[761,840,74,'mining-outpost'],[710,859,68,'large-barn'],[1103,852,88,'power-plant'],
[91,903,86,'oil-rig'],[213,960,104,'underwater-lab'],[445,928,113,'giant-excavator-pit'],[565,951,77,'oxums-gas-station'],
[532,986,88,'sulfur-quarry'],[710,953,57,'outpost'],[889,944,83,'bandit-camp'],[1148,1008,88,'hq-m-quarry'],[569,1048,95,'fishing-village']]
const panel=$('#island'),frame=$('#viewport'),canvas=$('#islandMap'),finder=$('#locate')
const label=id=>id==='harbor'?'Harbor':data.find(m=>m.id===id).title
markers.forEach(([x,y,w,id,below],i)=>{
 const title=label(id),a=document.createElement('a')
 a.className='pin'+(below?' below':'')
 a.href='#'+(id==='harbor'?'map':id)
 a.title=title
 a.setAttribute('aria-label',title)
 a.style.cssText='left:'+x/13.83+'%;top:'+y/10.97+'%;width:'+w/13.83+'%'
 if(id==='harbor')a.onclick=e=>{
  e.preventDefault()
  popup('<h2>Which Harbor layout?</h2><p>Choose the location of the green door.</p>'+['harbor-small','harbor-large'].map(k=>'<a href="#'+k+'">'+label(k)+' ›</a>').join('<br>'))
 }
 canvas.append(a)
})
markers.map(([x,y,w,id],i)=>[label(id)+(markers.filter(t=>t[3]===id).length>1?' · '+(y<510?'North':y>900?'South':'Central')+(x<500?'west':x>900?'east':''):''),i]).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([name,i])=>finder.add(new Option(name,i)))
let zoom=1,dx=0,dy=0,viaMap=false
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
function paint(){
 dx=clamp(dx,frame.clientWidth*(1-zoom),0)
 dy=clamp(dy,frame.clientHeight*(1-zoom),0)
 canvas.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
 frame.classList.toggle('zoomed',zoom>1)
 $('#minus').disabled=zoom===1
 $('#plus').disabled=zoom===7
}
function scaleTo(z,x=frame.clientWidth/2,y=frame.clientHeight/2,px=x,py=y){
 const next=clamp(z,1,7)
 dx=x-(px-dx)*next/zoom
 dy=y-(py-dy)*next/zoom
 zoom=next
 paint()
}
finder.onchange=()=>{
 canvas.querySelector('.selected')?.classList.remove('selected')
 if(!finder.value){scaleTo(1);return}
 const i=+finder.value,[x,y]=markers[i]
 zoom=clamp(1540/frame.clientWidth,1.5,7)
 dx=frame.clientWidth*(.5-zoom*x/1383)
 dy=frame.clientHeight*(.5-zoom*y/1097)
 canvas.querySelectorAll('a')[i].classList.add('selected')
 paint()
}
$('#plus').onclick=()=>scaleTo(zoom*1.4)
$('#minus').onclick=()=>scaleTo(zoom/1.4)
$('#fit').onclick=()=>{finder.value='';finder.onchange()}
frame.addEventListener('wheel',e=>{
 if(!e.deltaY||(!e.ctrlKey&&zoom===1&&e.deltaY>0))return
 e.preventDefault()
 const r=frame.getBoundingClientRect()
 scaleTo(zoom*Math.exp(clamp(-e.deltaY*(e.deltaMode?0.065:0.0025),-.55,.55)),e.clientX-r.left,e.clientY-r.top)
},{passive:false})
let drag=null,moved=false
frame.addEventListener('mousedown',e=>{
 if(e.button!==0)return
 moved=false
 if(zoom===1)return
 e.preventDefault()
 drag=[e.clientX,e.clientY,dx,dy]
})
window.addEventListener('mousemove',e=>{
 if(!drag)return
 const x=e.clientX-drag[0],y=e.clientY-drag[1]
 if(!moved&&Math.hypot(x,y)<4)return
 moved=true
 frame.classList.add('moving')
 dx=drag[2]+x;dy=drag[3]+y;paint()
})
window.addEventListener('mouseup',()=>{drag=null;frame.classList.remove('moving')})
window.addEventListener('blur',()=>{drag=null})
let last=null
function fingers(e){
 const [a,b=a]=e.touches,r=frame.getBoundingClientRect()
 return a?{x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}:null
}
frame.addEventListener('touchstart',e=>{
 moved=e.touches.length>1
 last=fingers(e)
 if(moved&&e.cancelable)e.preventDefault()
},{passive:false})
frame.addEventListener('touchmove',e=>{
 if(!last||(!last.d&&zoom===1))return
 if(e.cancelable)e.preventDefault()
 const f=fingers(e)
 moved=true
 scaleTo(last.d?zoom*f.d/last.d:zoom,f.x,f.y,last.x,last.y)
 last=f
},{passive:false})
for(const type of ['touchend','touchcancel'])frame.addEventListener(type,e=>{last=fingers(e)})
frame.addEventListener('click',e=>{
 if(moved&&e.detail){e.preventDefault();e.stopPropagation();return}
 viaMap=!!e.target.closest('.pin')
},true)
function mapRoute(){
 if(!current()){viaMap=false;paint();return}
 if(viaMap)view.querySelectorAll('a[href="#"]').forEach(a=>{a.href='#map';a.textContent='‹ Back to map'})
}
window.addEventListener('hashchange',mapRoute)
new ResizeObserver(()=>{if(frame.clientWidth)paint()}).observe(frame)
mapRoute()
