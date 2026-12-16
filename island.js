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
let center=[.5,.5],mapReady=false,viaMap=false
function resizeMap(w,point){
 const x=point?.[0]??(frame.scrollLeft+frame.clientWidth/2)/canvas.offsetWidth
 const y=point?.[1]??(frame.scrollTop+frame.clientHeight/2)/canvas.offsetHeight
 canvas.style.width=Math.max(frame.clientWidth,Math.min(3200,w))+'px'
 frame.scrollLeft=x*canvas.offsetWidth-frame.clientWidth/2
 frame.scrollTop=y*canvas.offsetHeight-frame.clientHeight/2
}
finder.onchange=()=>{
 if(!finder.value)return
 const i=+finder.value,[x,y]=markers[i]
 resizeMap(Math.max(1440,canvas.offsetWidth),[x/1383,y/1097])
 canvas.querySelectorAll('.selected').forEach(el=>el.classList.remove('selected'))
 canvas.querySelectorAll('a')[i].classList.add('selected')
}
$('#plus').onclick=()=>resizeMap(canvas.offsetWidth*1.35)
$('#minus').onclick=()=>resizeMap(canvas.offsetWidth/1.35)
$('#fit').onclick=()=>resizeMap(frame.clientWidth,center)
function mapRoute(){
 const active=location.hash==='#map'
 panel.hidden=!active
 if(active){
  viaMap=true
  home.hidden=true
  document.title='Island map • Rust Guide'
  if(!mapReady){resizeMap(Math.max(frame.clientWidth,1150),center);mapReady=true}
  window.scrollTo(0,0)
 }else if(!current())viaMap=false
 if(current()&&viaMap)view.querySelectorAll('a[href="#"]').forEach(a=>{a.href='#map';a.textContent='‹ Back to map'})
}
window.addEventListener('hashchange',mapRoute)
window.addEventListener('resize',()=>{if(!panel.hidden&&canvas.offsetWidth<frame.clientWidth)resizeMap(frame.clientWidth,center)})
mapRoute()
let drag
frame.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a'))return
 e.preventDefault()
 drag=[e.clientX+frame.scrollLeft,e.clientY+frame.scrollTop]
 frame.setPointerCapture(e.pointerId)
})
frame.addEventListener('pointermove',e=>{
 if(!drag)return
 frame.scrollLeft=drag[0]-e.clientX
 frame.scrollTop=drag[1]-e.clientY
})
frame.addEventListener('lostpointercapture',()=>drag=null)
