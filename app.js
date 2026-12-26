const $=s=>document.querySelector(s),home=$('#home'),view=$('#detail'),modal=$('#modal'),q=$('#search'),sort=$('#sort')
let stars=[],group='',fav=false,pos=0
try{stars=JSON.parse(localStorage.getItem('rust-guide-v1'))?.stars||[]}catch{}
function save(){try{localStorage.setItem('rust-guide-v1',JSON.stringify({stars}))}catch{}}
const star=m=>stars.includes(m.id),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const color=m=>({'Green puzzles':'green','Blue puzzles':'blue','Red puzzles':'red'}[m.group]||'')
const tags=m=>'<span class="pill">Difficulty '+m.level+'/5</span><span class="pill '+(m.rad[0]=='50%'?'red':'yellow')+'">RAD '+m.rad[0]+'</span>'
const alias={card:'keycard',gas:'oxums',hazzy:'hazmat',waterplant:'watertreatment',dome:'thedome',labo:'underwater',hqm:'highqualitymetal'}
const rows=data.map(m=>norm([m.id,m.title,m.group,m.req,m.gain,m.danger,m.tip,m.route,m.steps.map(s=>s[0]),'rad'+m.rad[0],m.rad[1]].join(' ')))
function draw(){
 const words=q.value.trim().split(/\s+/).map(norm)
 let list=data.filter((m,i)=>(!group||m.group==group)&&(!fav||star(m))&&words.every(w=>rows[i].includes(w)||(Object.hasOwn(alias,w)&&rows[i].includes(alias[w]))))
 if(!sort.value&&q.value.trim())list.sort((a,b)=>Number(norm(b.title).includes(norm(q.value)))-Number(norm(a.title).includes(norm(q.value))))
 if(sort.value=='az')list.sort((a,b)=>a.title.localeCompare(b.title))
 if(sort.value=='level')list.sort((a,b)=>a.level-b.level)
 if(sort.value=='rad')list.sort((a,b)=>(parseInt(a.rad[0])||0)-(parseInt(b.rad[0])||0))
 $('#count').textContent=list.length+' of '+data.length+' guides'
 $('#stars').classList.toggle('on',fav)
 $('#filters').innerHTML=['',...new Set(data.map(m=>m.group))].map(g=>'<button data-g="'+g+'" class="'+(group==g?'on':'')+'">'+(g||'All')+'</button>').join('')
 $('#grid').innerHTML=list.map(m=>'<div class="tile"><a href="#'+m.id+'"><img loading="lazy" alt="" src="img/'+m.pic[0]+'.webp"><small class="'+color(m)+'">'+m.group+'</small><strong class="name">'+m.title+'</strong><div class="flex">'+tags(m)+'</div></a><button class="star" aria-label="Favorite '+m.title+'" aria-pressed="'+star(m)+'" data-star="'+m.id+'">'+(star(m)?'★':'☆')+'</button></div>').join('')||'<div class="empty">No results. <button id="clear">Clear filters</button></div>'
}
function picture([id,author,url,caption,markers],name){
 const image='<img class="'+(caption?'':'cover')+'" alt="'+(caption||name)+'" src="img/'+id+'.webp">'
 const frame=markers?'<span class="photoFrame">'+image+markers.map(([x,y])=>'<span class="photoMarker" aria-hidden="true" style="left:'+x+'%;top:'+y+'%"></span>').join('')+'</span>':image
 return '<figure><button class="photo" data-zoom="'+id+'">'+frame+'</button><figcaption>'+(caption?caption+' · ':'')+(url?'<a target="_blank" rel="noopener" href="'+url+'">'+author+' ↗</a>':author)+'</figcaption></figure>'
}
const icons=[
 [/boat|dock|pier|sea|shore|berth|ship|stern|hull|port|beach|pool/i,'M3 19H37L30 28H10ZM12 19V10H25L30 19M17 10V5M3 33Q8 29 13 33T23 33T33 33'],
 [/stairs|ladder|steps|upper|climb|terrace|tower|floor/i,'M4 33H13V24H22V15H31V6H37M4 20L17 7M7 7H17V17'],
 [/switch|motor|timer|fuse|tank|panel|lift|pump|wheel/i,'M6 4H34V36H6ZM9 8H16M23 8H30M22 11L13 23H21L18 31L28 18H20Z'],
 [/exit|door|room|office|reader|entrance|hut|garage|reception|gate|shed|shop|shack|cabin|lab/i,'M6 35V5H29V35M2 35H36M11 35V10L24 13V35M19 24H21M32 13H37V22H32Z'],
 [/bin|crate|storage|output|ore|barrel|shelf|vendor|trader|cart|cargo|desk/i,'M4 13L20 5L36 13V29L20 36L4 29ZM4 13L20 21L36 13M20 21V36M12 9L28 17V23'],
 [/.*/,'M20 36Q6 21 6 16A14 14 0 1 1 34 16Q34 21 20 36ZM25 16A5 5 0 1 1 15 16A5 5 0 1 1 25 16Z']
]
function diagram(m,i){
 return '<div class="route" aria-label="Route diagram">'+m.route.map((s,j)=>'<a href="#'+m.id+'" data-jump="'+j+'" class="'+(i===j?'here':'')+'"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+icons.find(([re])=>re.test(s))[1]+'"/></svg><span>'+s+'</span></a>').join('')+'</div>'
}
function detail(m){
 view.innerHTML='<div class="row"><a class="btn" href="#">‹ All guides</a><button data-star="'+m.id+'">'+(star(m)?'★ Saved':'☆ Add to favorites')+'</button></div><small class="'+color(m)+'">'+m.group+' · Difficulty '+m.level+'/5</small><h1>'+m.title+'</h1><div class="facts">'+[['Bring',m.req],['RAD · '+m.rad[0],m.rad[1]],['What to expect',m.danger],['Loot & services',m.gain]].map(([k,v])=>'<div class="box"><small>'+k+'</small>'+v+'</div>').join('')+'</div>'+picture(m.pic,m.title)+'<h2>Walkthrough</h2>'+m.steps.map(([s,photos],i)=>'<section class="step" id="step'+i+'"><h3><strong>0'+(i+1)+'</strong> '+m.route[i]+'</h3><p>'+s+'</p>'+diagram(m,i)+(photos.length?'<div class="shots">'+photos.map(p=>picture(p,m.title)).join('')+'</div>':'')+'</section>').join('')+'<aside><small>Team tip</small><br>'+m.tip+'</aside><div class="row"><a href="#" class="btn">‹ All guides</a><a class="btn" href="#'+data[(data.indexOf(m)+1)%data.length].id+'">Next guide ›</a></div>'
}
const current=()=>data.find(m=>m.id===location.hash.slice(1))
function route(){
 if(typeof extraRoute==='function' && extraRoute())return
 if(modal.open)modal.close()
 const m=current()
 if(!home.hidden&&m)pos=scrollY
 home.hidden=!!m;view.hidden=!m;document.title=(m?m.title:'Monuments')+' • Rust Guide'
 if(m)detail(m);else draw()
 if(location.hash==='#guides')$('#guides').scrollIntoView();else window.scrollTo(0,m||location.hash==='#map'?0:pos)
}
history.scrollRestoration='manual';window.onhashchange=route
q.oninput=sort.onchange=draw
function popup(html,z=false){modal.classList.toggle('zoom',z);$('#body').innerHTML=html;modal.showModal();modal.scrollTop=0}
document.onclick=e=>{
 const jump=e.target.closest('[data-jump]')
 if(jump){e.preventDefault();$('#step'+jump.dataset.jump).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
 const b=e.target.closest('button')
 if(e.target==modal||e.target.closest('.close'))return modal.close()
 if(!b)return
 if(b.dataset.zoom)return popup(b.querySelector('.photoFrame')?.outerHTML||'<img alt="Enlarged screenshot" src="img/'+b.dataset.zoom+'.webp">',true)
 if(b.dataset.star){let id=b.dataset.star;stars=stars.includes(id)?stars.filter(x=>x!=id):stars.concat(id);save();if(current()){detail(current());mapRoute();return}}
 if(b.hasAttribute('data-g'))group=b.dataset.g
 if(b.id=='stars'){fav=!fav;group='';q.value='';if(location.hash!=='#guides'){location.hash='guides';return}$('#guides').scrollIntoView()}
 if(b.id=='clear'){fav=false;group=q.value=sort.value=''}
 if(b.id=='info')return popup('<h2>Keycards & radiation</h2><p>First run: <a href="#oxums-gas-station">Oxum’s</a> → <a href="#sewer-branch">Sewer Branch</a> → <a href="#water-treatment-plant">Water Treatment</a>.</p><p class="green">Green Keycard</p>Check the desk at Oxum’s or Lighthouse. Bring an Electric Fuse to a green puzzle. Look for a Blue Keycard inside.<p class="blue">Blue Keycard</p>Look for a Red Keycard and Blueprint Pages in blue rooms. Airfield also requires a Green Keycard and two Electric Fuses.<p class="red">Red Keycard</p>Check the requirements first. Military Tunnels needs all three colors. Heavy Fuses power the separate island grid.<h2>Radiation protection</h2>Check total protection in your inventory. 11% and 26% include one extra point. At 50% you can still take radiation in hotspots. Leave if your dose rises.'+['11%','26%','50%'].map(v=>'<p><b>'+v+'</b><br>'+data.filter(m=>m.rad[0]==v).map(m=>'<a href="#'+m.id+'">'+m.title+'</a>').join(' · ')+'</p>').join('')+'<h2>Blueprints</h2>Upgrade 10 Blueprint Fragments to one Blueprint Page for Tier 2. Find Tier 3 Blueprint Books in advanced rooms and Locked Crates.')
 if(b.id=='refs')return popup('<h2>Sources & notes</h2><p>Item art and game screenshots: <a href="https://wiki.facepunch.com/rust/">Facepunch</a>. Blueprint icons: <a href="https://rustlite.com/wiki/components/blueprint-page">RustLite</a>. Recycler estimates: <a href="https://rustkit.gg/charts/recycle">Rustkit</a>. Item uses: <a href="https://rusthelp.com/items">RustHelp</a>. PvE stock targets are editorial suggestions.</p><p>Favorites stay in this browser. Share the URL of an open guide to send it to your team.</p><p>Route diagrams show the order of landmarks, not their geographic position. Area reference images show the surroundings. Older Rustafied screenshots may look different today. Difficulty is an estimate. NPCs and loot can vary.</p><a href="https://rusthelp.com/monuments">RustHelp</a> · <a href="https://rustlite.com/wiki/radiation">RustLite – Radiation</a> · <a href="https://rust.facepunch.com/news/printed_and_polished">Facepunch – Blueprints</a> · <a href="https://rust.facepunch.com/news/power-trip">Power grid</a> · <a href="https://rusttoolhub.com/en/guides/monuments">Rust Tool Hub</a> · <a href="https://spawnpass.com/rust/guides/missile-silo">SpawnPass</a>')
 draw()
}
modal.addEventListener('click',e=>{if(e.target.closest('a'))modal.close()})
route()


document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-copy]')
 if(!button)return
 const value=document.getElementById(button.dataset.copy)
 const status=document.getElementById('join-status')
 try{
  await navigator.clipboard.writeText(value.textContent)
  status.textContent='Copied.'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(value)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  status.textContent='Text selected. Copy it manually.'
 }
})
