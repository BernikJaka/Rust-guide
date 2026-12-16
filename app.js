const $=s=>document.querySelector(s),home=$('#home'),view=$('#detail'),modal=$('#modal'),q=$('#search'),sort=$('#sort')
let state={stars:[],checks:{}},group='',fav=false,incomplete=false,pos=0
try{state=JSON.parse(localStorage.getItem('rust-guide-v1'))||state}catch{}
function save(){try{localStorage.setItem('rust-guide-v1',JSON.stringify(state))}catch{}}
const checks=m=>state.checks[m.id]||[],num=m=>checks(m).length,star=m=>state.stars.includes(m.id),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const color=m=>({'Zelene uganke':'green','Modre uganke':'blue','Rdeče uganke':'red'}[m.group]||'')
const tags=m=>'<span class="pill">Težavnost '+m.level+'/5</span><span class="pill '+(m.rad[0]=='50 %'?'red':'yellow')+'">RAD '+m.rad[0]+'</span><span class="pill '+(num(m)==4?'done':'')+'">'+(num(m)==4?'✓ ':'')+num(m)+'/4</span>'
const alias={green:'zelen',blue:'modr',red:'rdec',card:'kartic',fuse:'varoval',diesel:'dizel',radiation:'rad',scrap:'scrap',books:'knjig',pages:'stran',sevanje:'rad',pumpjack:'pumpjack',gas:'gas'}
const rows=data.map(m=>norm([m.id,m.title,m.group,m.req,m.gain,m.danger,m.tip,m.steps.map(s=>s[0]),'rad'+m.rad[0],m.rad[1],color(m),m.req.match(/zelena|modra|rdeča/i)?'kartica':''].join(' ')))
function draw(){
 const words=q.value.trim().split(/\s+/).map(norm)
 let list=data.filter((m,i)=>(!group||m.group==group)&&(!fav||star(m))&&(!incomplete||num(m)<4)&&words.every(w=>rows[i].includes(w)||(Object.hasOwn(alias,w)&&rows[i].includes(alias[w]))))
 if(!sort.value&&q.value.trim())list.sort((a,b)=>Number(norm(b.title).includes(norm(q.value)))-Number(norm(a.title).includes(norm(q.value))))
 if(sort.value=='az')list.sort((a,b)=>a.title.localeCompare(b.title))
 if(sort.value=='level')list.sort((a,b)=>a.level-b.level)
 if(sort.value=='rad')list.sort((a,b)=>(parseInt(a.rad[0])||0)-(parseInt(b.rad[0])||0))
 const total=data.filter(m=>num(m)==4).length
 $('#stat').textContent=total+' / '+data.length+' opravljenih vodičev'
 $('#progress').style.width=100*total/data.length+'%'
 $('#count').textContent='Prikazano '+list.length+' / '+data.length
 $('#stars').classList.toggle('on',fav);$('#unfinished').classList.toggle('on',incomplete)
 $('#filters').innerHTML=['',...new Set(data.map(m=>m.group))].map(g=>'<button data-g="'+g+'" class="'+(group==g?'on':'')+'">'+(g||'Vse')+'</button>').join('')
 $('#grid').innerHTML=list.map(m=>'<div class="tile"><a href="#'+m.id+'"><img loading="lazy" alt="" src="img/'+m.pic[0]+'.webp"><small class="'+color(m)+'">'+m.group+'</small><strong class="name">'+m.title+'</strong><div class="flex">'+tags(m)+'</div><div class="track"><b style="width:'+25*num(m)+'%"></b></div></a><button class="star" aria-label="Priljubljeni '+m.title+'" aria-pressed="'+star(m)+'" data-star="'+m.id+'">'+(star(m)?'★':'☆')+'</button></div>').join('')||'<div class="empty">Nič zadetkov. <button id="clear">Počisti filtre</button></div>'
}
function picture([id,author,url,caption],name){
 return '<figure><button class="photo" data-zoom="'+id+'"><img class="'+(caption?'':'cover')+'" alt="'+(caption||name)+'" src="img/'+id+'.webp"></button><figcaption>'+(caption?caption+' · ':'')+(url?'<a target="_blank" rel="noopener" href="'+url+'">'+author+' ↗</a>':author)+'</figcaption></figure>'
}
function detail(m){
 view.innerHTML='<div class="row"><a class="btn" href="#">‹ Vsi vodiči</a><button data-star="'+m.id+'">'+(star(m)?'★ Shranjeno':'☆ Dodaj med priljubljene')+'</button></div><small class="'+color(m)+'">'+m.group+' · '+m.level+'/5</small><h1>'+m.title+'</h1><div class="facts">'+[['Vzemi',m.req],['RAD · '+m.rad[0],m.rad[1]],['Kaj pričakovati',m.danger],['Izplen',m.gain]].map(([k,v])=>'<div class="box"><small>'+k+'</small>'+v+'</div>').join('')+'</div>'+picture(m.pic,m.title)+'<div class="row"><h2 id="counter"></h2><button id="reset">Začni znova</button></div>'+m.steps.map(([s,photos],i)=>'<section class="step"><label><input type="checkbox" value="'+i+'" '+(checks(m).includes(i)?'checked':'')+'><span><strong>0'+(i+1)+'</strong>'+s+'</span></label>'+(photos.length?'<div class="shots">'+photos.map(p=>picture(p,m.title)).join('')+'</div>':'')+'</section>').join('')+'<aside><small>Namig za ekipo</small><br>'+m.tip+'</aside><div class="row"><a href="#" class="btn">‹ Na seznam</a><a class="btn" href="#'+data[(data.indexOf(m)+1)%data.length].id+'">Naslednji vodič ›</a></div>'
 update(m)
}
const current=()=>data.find(m=>m.id===location.hash.slice(1))
function update(m){$('#counter').textContent=(num(m)==4?'✓ Opravljeno':'Koraki')+' · '+num(m)+'/4'}
function route(){
 if(modal.open)modal.close()
 const m=current()
 if(!home.hidden&&m)pos=scrollY
 home.hidden=!!m;view.hidden=!m;document.title=(m?m.title:'Monumenti')+' • Rust vodič'
 if(m)detail(m);else draw()
 window.scrollTo(0,m?0:pos)
}
history.scrollRestoration='manual';window.onhashchange=route
q.oninput=sort.onchange=draw
view.onchange=e=>{const m=current();state.checks[m.id]=[...view.querySelectorAll('input:checked')].map(i=>+i.value);save();update(m)}
function popup(html,z=false){modal.classList.toggle('zoom',z);$('#body').innerHTML=html;modal.showModal();modal.scrollTop=0}
document.onclick=e=>{
 const b=e.target.closest('button')
 if(e.target==modal||e.target.closest('.close'))return modal.close()
 if(!b)return
 if(b.dataset.zoom)return popup('<img alt="Povečava" src="img/'+b.dataset.zoom+'.webp">',true)
 if(b.dataset.star){let id=b.dataset.star;state.stars=state.stars.includes(id)?state.stars.filter(x=>x!=id):state.stars.concat(id);save();if(current())return detail(current())}
 if(b.hasAttribute('data-g'))group=b.dataset.g
 if(b.id=='stars'){fav=!fav;group='';incomplete=false;q.value='';if(current()){pos=0;location.hash='';return}}
 if(b.id=='unfinished')incomplete=!incomplete
 if(b.id=='clear'){fav=incomplete=false;group=q.value=sort.value=''}
 if(b.id=='reset'){const m=current();if(num(m)&&confirm('Počistim odkljukane korake za '+m.title+'?')){delete state.checks[m.id];save();detail(m)}return}
 if(b.id=='info')return popup('<h2>Kartice in RAD</h2><p>Za prvi krog poskusite <a href="#oxums-gas-station">Oxum’s</a> → <a href="#sewer-branch">Sewer Branch</a> → <a href="#water-treatment-plant">Water Treatment</a>.</p><p class="green">Zelena kartica</p>Poglej na mizo pri Oxum’s ali Lighthouse. Za zeleno uganko vzemi še Electric Fuse. V sobi poišči modro kartico.<p class="blue">Modra kartica</p>V modrih sobah išči rdečo kartico in strani. Za Airfield vzemi še zeleno kartico in dve varovalki.<p class="red">Rdeča kartica</p>Preveri vse predpogoje. Military Tunnels zahteva vse tri barve. Heavy Fuse je za ločeno omrežje elektrarne.<h2>Zaščita pred sevanjem</h2>V inventarju preveri skupno zaščito. 11 % in 26 % vključujeta točko rezerve. Pri 50 % lahko v najmočnejših conah še vedno prejemaš dozo. Če narašča, se umakni.'+['11 %','26 %','50 %'].map(v=>'<p><b>'+v+'</b><br>'+data.filter(m=>m.rad[0]==v).map(m=>'<a href="#'+m.id+'">'+m.title+'</a>').join(' · ')+'</p>').join('')+'<h2>Načrti</h2>10 fragmentov lahko spremeniš v stran za T2. Knjige za T3 poišči v zahtevnejših sobah in zaklenjenih zabojih.')
 if(b.id=='refs')return popup('<h2>Viri in opombe</h2><p>Napredek in priljubljeni se shranjujejo v tem brskalniku. Vsak igralec ima svoj seznam. S povezavo v naslovni vrstici lahko deliš odprti vodič.</p><p>Slike so za orientacijo. Starejši posnetki Rustafied se lahko razlikujejo od trenutnega videza. Pri slikah so navedeni viri. Ocene težavnosti so okvirne, pojav NPC-jev in plen se lahko razlikujeta.</p><a href="https://rusthelp.com/monuments">RustHelp</a> · <a href="https://rustlite.com/wiki/radiation">RustLite – sevanje</a> · <a href="https://rust.facepunch.com/news/printed_and_polished">Facepunch – načrti</a> · <a href="https://rust.facepunch.com/news/power-trip">Električno omrežje</a> · <a href="https://rusttoolhub.com/en/guides/monuments">Rust Tool Hub</a> · <a href="https://spawnpass.com/rust/guides/missile-silo">SpawnPass</a>')
 draw()
}
modal.addEventListener('click',e=>{if(e.target.closest('a'))modal.close()})
route()

