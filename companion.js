const walk=$('#walk'),catalog=$('#catalog')
const gear=k=>'<img loading="lazy" src="gear/'+k+'.webp" alt="">'
const itemLink=k=>'<button class="gear" data-item="'+k+'">'+gear(k)+items[k][0]+'</button>'
const guideLinks=ids=>ids?'<div class="flex links">'+ids.split(' ').map(id=>'<a href="#'+id+'">'+data.find(m=>m.id===id).title+' ↗</a>').join('')+'</div>':''
const pad=n=>String(n).padStart(2,'0')
const diagrams={
 shelter:['Base layout','Floor plan',['TC + storage','Workbench','Inner door','Airlock','Outer door']],
 tc:['Upkeep','Check in this order',['Authorize','Add materials','Check time','Lock']],
 airlock:['Entrance','Close one door before opening the next',['Outside','Outer door','Triangle','Inner door','Home']],
 smelt:['Furnace','Wood + Metal Ore',['Fuel & ore','Furnace','Frags + Charcoal']],
 metal:['Door upgrade','Keep the second entrance closed',['Unlock','Remove lock','Pick up door','Refit & lock']],
 solar:['Charging','Daylight',['Solar Panel','Power In','Battery']],
 light:['Wiring','From source to light',['Solar Panel','Battery','Switch','Ceiling Light']],
 branch:['Power budget','Choose how to split the load',['Battery','Electrical Branch','Lights + spare line']]
}
function scene(id,name){
 if(diagrams[id]){
  const [label,caption,nodes]=diagrams[id]
  if(id==='shelter')return '<figure class="plan"><small>Example • 2 × 1 starter</small><svg viewBox="0 0 360 160" role="img" aria-label="Two square rooms and a triangular airlock"><path d="M22 22H238V130H22Z M130 22V130 M238 22L331 76L238 130" stroke="#9cb3af" stroke-width="3" fill="#263e42"/><path d="M238 57V96 M269 112L303 92" stroke="#ff865b" stroke-width="6"/><g fill="white" text-anchor="middle" font-size="13"><text x="75" y="71">Tool Cupboard</text><text x="75" y="90">+ storage</text><text x="184" y="80">Workshop</text><text x="273" y="80">Airlock</text><text x="280" y="145" fill="#ff956e">Doors</text></g></svg></figure>'
  return '<figure class="plan"><small>'+label+' • '+caption+'</small><div>'+nodes.map(t=>'<span>'+t+'</span>').join('<b>→</b>')+'</div></figure>'
 }
 let news=newsSources[id],pic=data.flatMap(m=>[m.pic,...m.steps.flatMap(t=>t[1])]).find(p=>p[0]===id)
 const url=news?'https://rust.facepunch.com/news/'+news:pic?.[2]
 return '<figure><button class="photo" data-scene="'+id+'"><img loading="lazy" src="'+(news?'gear/':'img/')+id+'.webp" alt="'+name+'"></button><figcaption><a href="'+url+'" target="_blank" rel="noopener">'+(news?'Facepunch Studios':pic?.[1])+' ↗</a></figcaption></figure>'
}
function stagePage(index,step){
 const [id,title,goal,cover,finish,stops]=chapters[index]
 document.title=title+' • Rust Progression'
 walk.innerHTML='<div class="journey"><aside><small>PvE walkthrough</small><h2>Progression</h2><p>Choose any stage. Power, farming and industry are optional branches.</p><div class="stages">'+chapters.map(([key,name,,pic],i)=>'<a '+(i===index?'aria-current="page"':'')+' href="#progression/'+key+'"><img alt="" src="'+(newsSources[pic]?'gear/':'img/')+(pic)+'.webp"><b>'+pad(i+1)+'</b>'+name+'</a>').join('')+'</div></aside><div class="journeyBody"><div class="stageHead"><small>Stage '+pad(index+1)+' / 10</small><h1>'+title+'</h1><p>'+goal+'</p><div class="flex">'+stops.map(([name],i)=>'<a class="btn" href="#progression/'+id+'/'+(i+1)+'">'+(i+1)+' · '+name+'</a>').join('')+'</div></div>'+
 stops.map(([name,pic,keys,desc,tip,links],i)=>'<section class="task" id="stop'+(i+1)+'"><div><a class="anchor" href="#progression/'+id+'/'+(i+1)+'">STEP '+pad(i+1)+' ↗</a><h2>'+name+'</h2><p>'+desc+'</p>'+guideLinks(links)+'</div>'+scene(pic,name)+'<div class="gearbar">'+keys.split(' ').map(itemLink).join('')+'</div><p class="advice">'+tip+'</p></section>').join('')+
 '<aside><small>Ready to move on?</small><p>'+finish+'</p></aside><div class="row">'+(index?'<a class="btn" href="#progression/'+chapters[index-1][0]+'">‹ Previous stage</a>':'')+(index<9?'<a class="btn next" href="#progression/'+chapters[index+1][0]+'">Next · '+chapters[index+1][1]+' ›</a>':'<a class="btn next" href="#items">Items & Recycler ›</a>')+'</div></div></div>'
 let active=walk.querySelector('[aria-current]')
 active.parentNode.scrollLeft=active.offsetLeft-active.parentNode.offsetLeft
 if(step>=1&&step<=4)$('#stop'+step).scrollIntoView()
 else window.scrollTo(0,0)
}
const allItems=Object.entries(items)
const aliases={'metal.refined':'hqm high quality','metal.fragments':'frags metal frags','cupboard.tool':'tc upkeep','fuse':'electric fuse','electric.solarpanel.large':'solar panel','workbench1':'t1 wb1 tier 1','workbench2':'t2 wb2 tier 2','workbench3':'t3 wb3 tier 3','techparts':'tech trash','hazmatsuit':'hazzy radiation','lowgradefuel':'lgf low grade fuel','roadsigns':'road signs','hq.metal.ore':'hqm ore','metalpipe':'pipes','metalblade':'blades','metalspring':'springs','sewingkit':'kits','fuse.highgrade':'heavy fuse','iotable':'engineering table'}
const modes=['Safe zone · Yellow','Monument · Unpowered','Monument · Powered','Power Plant · Red']
let mode=1,qty=1,choice='',category='',needle='',hasYield=false
const outputs=['Scrap','Metal Fragments','High Quality Metal','Cloth','Rope']
const readable=n=>Number(n.toFixed(2)).toLocaleString('en-US')
function yields(k){
 const row=items[k][5]
 return row.map((n,i)=>n?'<span>'+gear(['scrap','metal.fragments','metal.refined','cloth','rope'][i])+'<b>'+readable(n*[.8,1,1.2,1.5][mode]*qty)+'</b> '+outputs[i]+'</span>':'').join('')
}
function recyclerControls(){
 return '<div class="calc"><label>Recycler<select class="machine">'+modes.map((t,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Quantity<input class="amount" type="number" min="1" max="9999" step="1" value="'+qty+'"></label></div>'
}
function advice(t){return '<span class="decision '+t+'">'+(t==='Spare'?'Keep some':t==='Recycle'?'Recycle extras':t)+'</span>'}
function showGear(k){
 const [name,g,t,stock,desc,out]=items[k]
 const crafts=(projects[k]||[]).map(([title,count])=>'<span>'+title+' <b>× '+count+'</b></span>').join('')
 const related=chapters.flatMap(([id,title,,,finish,steps])=>steps.flatMap(([label,,ks],i)=>ks.split(' ').includes(k)?['<a href="#progression/'+id+'/'+(i+1)+'">'+label+' ↗</a>']:[]))
 popup('<div class="itemHead">'+gear(k)+'<div><small>'+g+'</small><h2>'+name+'</h2>'+advice(t)+'</div></div><p>'+desc+'</p><div class="reserve"><b>PvE suggestion</b> · '+stock+'</div>'+(out.length?'<h3>Estimated return</h3>'+recyclerControls()+'<div class="yield" data-output="'+k+'">'+yields(k)+'</div><p class="credit">Full condition, average output. Fractional returns vary per run. <a href="https://rustkit.gg/charts/recycle" target="_blank" rel="noopener">Yield table ↗</a></p>':'<p class="credit">No verified yield in this calculator. This is not a zero-output estimate.</p>')+(crafts?'<h3>Used in PvE projects</h3><p class="credit">Amount of '+name+' per craft. Other ingredients are required. Check the in-game recipe for server changes.</p><div class="uses">'+crafts+'</div>':'')+(related.length?'<h3>In the walkthrough</h3>'+related.join(' · '):'')+'<p><a href="'+(k.startsWith('blueprint')&&k!=='blueprintbase'?'https://rustlite.com/wiki/components/blueprint-'+k.slice(9):'https://wiki.facepunch.com/rust/item/'+k)+'" target="_blank" rel="noopener">Item reference ↗</a></p>')
}
function itemPage(){
 document.title='Items & Recycler • Rust Guide'
 catalog.innerHTML='<div class="row"><div><small>PvE field notes</small><h1>Items & Recycler</h1></div>'+recyclerControls()+'</div><p>Search by item, nickname or project. Select a card for uses and related steps. Stock suggestions are for a starter base.</p><div class="tools"><input type="search" id="lookup" aria-label="Search items" placeholder="Try gears, tarp, HQM, garage door …"><select id="category" aria-label="Item category"><option value="">All categories</option>'+[...new Set(allItems.map(([,a])=>a[1]))].map(g=>'<option>'+g+'</option>').join('')+'</select></div><nav id="decisions"></nav><div class="row"><strong id="matches" aria-live="polite"></strong><button id="onlyYield">Yield calculator only</button></div><p class="credit">Expected output for the selected quantity of each full-condition item. Fractional amounts are averages. Missing figures are unverified. <a href="https://rustkit.gg/charts/recycle" target="_blank" rel="noopener">Source ↗</a></p><div class="itemGrid"></div>'
 $('#lookup').value=needle;$('#category').value=category
 $('#lookup').oninput=e=>{needle=e.target.value;renderItems()}
 $('#category').onchange=e=>{category=e.target.value;renderItems()}
 $('#onlyYield').onclick=()=>{hasYield=!hasYield;renderItems()}
 renderItems()
}
function renderItems(){
 const words=needle.trim().split(/\s+/).map(norm),term=norm(needle)
 const score=([k,a])=>norm(a[0])===term?3:norm(a[0]).includes(term)?2:norm(aliases[k]||'').includes(term)?1:0
 const list=allItems.filter(([k,a])=>(!category||category===a[1])&&(!choice||choice===a[2])&&(!hasYield||a[5].length)&&words.every(w=>norm([k,...a.slice(0,5),aliases[k],projects[k],...outputs.filter((_,i)=>a[5][i])].join(' ')).includes(w))).sort((a,b)=>score(b)-score(a))
 $('#matches').textContent=list.length+' of '+allItems.length+' items'
 $('#onlyYield').classList.toggle('on',hasYield)
 $('#decisions').innerHTML=['','Keep','Spare','Recycle','Process','Use'].map(t=>'<button data-decision="'+t+'" class="'+(choice===t?'on':'')+'">'+({Spare:'Keep some',Recycle:'Recycle extras'}[t]||t||'All decisions')+'</button>').join('')
 $('.itemGrid').innerHTML=list.map(([k,[name,g,t,stock,desc,out]])=>'<button class="itemBox" data-item="'+k+'"><span class="itemHead">'+gear(k)+'<span><strong>'+name+'</strong>'+advice(t)+'</span></span><span class="stock">'+stock+'</span><span>'+desc+'</span>'+(out.length?'<span class="yield" data-output="'+k+'">'+yields(k)+'</span>':'')+'</button>').join('')||'<div class="empty">No items match these filters. <button id="resetItems">Clear filters</button> <a href="https://rusthelp.com/items" target="_blank" rel="noopener">Full item directory ↗</a></div>'
}
document.addEventListener('input',e=>{
 const input=e.target
 if(!input.matches('.machine,.amount'))return
 if(input.matches('.amount')&&!input.validity.valid)return
 if(input.matches('.machine'))mode=+input.value
 else qty=clamp(Math.floor(+input.value),1,9999)
 document.querySelectorAll('.machine').forEach(el=>el.value=mode)
 document.querySelectorAll('.amount').forEach(el=>{if(el!==input)el.value=qty})
 document.querySelectorAll('[data-output]').forEach(el=>el.innerHTML=yields(el.dataset.output))
})
document.addEventListener('change',e=>{if(e.target.matches('.amount'))e.target.value=qty})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.item)showGear(b.dataset.item)
 if(b.dataset.scene){let id=b.dataset.scene;popup('<img alt="Enlarged reference" src="'+(newsSources[id]?'gear/':'img/')+id+'.webp">',true)}
 if(b.hasAttribute('data-decision')){choice=b.dataset.decision;renderItems()}
 if(b.id==='resetItems'){needle=choice=category='';hasYield=false;itemPage()}
})
function extraRoute(){
 const [tab,id,step]=location.hash.slice(1).split('/')
 const isWalk=tab==='progression',isItems=tab==='items'
 document.querySelectorAll('#sections a').forEach((a,i)=>a.classList.toggle('active',i===(isWalk?1:isItems?2:0)))
 walk.hidden=!isWalk;catalog.hidden=!isItems
 if(!isWalk&&!isItems)return false
 if(modal.open)modal.close()
 home.hidden=view.hidden=true
 if(isWalk)stagePage(Math.max(0,chapters.findIndex(c=>c[0]===id)),Number(step))
 else {itemPage();window.scrollTo(0,0)}
 return true
}
extraRoute()

