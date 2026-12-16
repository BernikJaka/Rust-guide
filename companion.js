const walk=$('#walk'),catalog=$('#catalog')
Object.assign(items,itemCatalog.extra)
// Starter-wipe recommendations take priority over broad category defaults.
const starterAdvice={
 roadsigns:['Spare','Save 4 for Jacket, Kilt and Gloves','Road Sign Jacket uses 2 signs, Kilt uses 1 and Gloves use 1. Recycle surplus after setting aside enough for planned armor.'],
 'door.hinged.metal':['Recycle','Recycle a loot spare for Metal Fragments','Fits a standard doorway. Install it if your starter still needs a door. Once your entrance is covered, recycle loose spares to fund locks, tools or a workbench.'],
 gears:['Keep','Save 2 per planned Garage Door','Also needed for Water Pumps, Chainsaws and Wind Turbines. Put these in the component box before sorting the rest.'],
 metalspring:['Keep','Save for your next weapon craft','Used in several weapon recipes. Keep your early springs alongside weapon bodies and recycle extras after checking your planned recipes.'],
 metalpipe:['Keep','Save a small stack for recipes','Used in several weapon and tool recipes. Save the first few and recycle the overflow if you need Scrap or High Quality Metal.'],
 fuse:['Keep','Keep 1–2 for your next puzzle','Powers keycard rooms. If you have no monument run planned, recycle extras for Scrap.']
}
for(const key of ['riflebody','smgbody','semibody']){
 starterAdvice[key]=['Keep','Keep the first few','Weapon crafting component. Save it until you know which weapons you can craft. Recycle surplus after checking your recipes.']
}
for(const key of ['carburetor1','crankshaft1','piston1','sparkplug1','valve1']){
 starterAdvice[key]=['Recycle','Recycle early unless you are fixing a car now','Low Quality modular car engine part. Its main use is getting a compatible engine running. Recycle it for materials if you have no car project.']
}
const priorityMaterials=['scrap','metal.refined','metal.fragments']
const workshopEquipment={
 wiretool:'Keep for wiring power, switches and lights',
 hosetool:'Keep for connecting pumps, water storage and sprinklers',
 pipetool:'Keep for connecting industrial equipment',
 hammer:'Keep for upgrading and repairing your base',
 'building.planner':'Keep for placing building blocks',
 workbench1:'Keep for Tier 1 crafting and your next bench upgrade',
 workbench2:'Keep for Tier 2 crafting and your next bench upgrade',
 workbench3:'Keep for Tier 3 crafting',
 iotable:'Keep for electrical, water and industrial unlocks',
 'research.table':'Keep for researching items at home',
 'box.repair.bench':'Keep for repairing tools and gear at home',
 'box.wooden':'Keep for starter storage',
 'box.wooden.large':'Keep for bulk storage',
 'cupboard.tool':'Keep for base authorization and upkeep',
 locker:'Keep for storing ready-to-use gear sets',
 'wall.frame.garagedoor':'Save for your first garage-door frame',
 'door.hinged.toptier':'Save for an important entrance',
 'floor.ladder.hatch':'Save for a vertical base connection',
 'electric.fuelgenerator.small':'Save for power before you can craft a full setup',
 'generator.biofuel':'Save for early power',
 'generator.wind.scrap':'Save for reliable generation once installed high enough',
 'electric.solarpanel.large':'Save for charging a battery',
 'waterpump':'Save for a steady water supply',
 'powered.water.purifier':'Save for a coastal freshwater setup',
 'water.purifier':'Save for turning salt water into drinking water',
 'electric.sprinkler':'Save for irrigating your first farm',
 'fluid.switch':'Save for moving water uphill',
 'water.barrel':'Save as a buffer between source and sprinklers',
 'planter.large':'Save for a starter farm',
 'small.oil.refinery':'Save for processing crude oil',
 'industrial.conveyor':'Save for automatic item transfers',
 'industrial.crafter':'Save for an automated workshop',
 'storageadaptor':'Save for connecting storage to industrial pipes',
 'mixingtable':'Save for making teas'
}
const roadsideLoot=['fuse','gears','metalspring','riflebody','smgbody','semibody','metalpipe','carburetor1','crankshaft1','piston1','sparkplug1','valve1','propanetank','roadsigns','sheetmetal','metalblade','techparts','rope','tarp','sewingkit','cctv.camera','targeting.computer']
const roadsideRank=new Map(roadsideLoot.map((key,index)=>[key,index]))
const usableGear=new Set(['Tools','Travel & tools','Weapons','Attire','Ammo'])
for(const [key,item] of Object.entries(items)){
 if(key==='waterjug'||usableGear.has(item[1])||usableGear.has(itemCatalog.icons[key]?.replace(/^./,c=>c.toUpperCase()))){
  starterAdvice[key]=['Keep','Keep a usable one for your kit',item[4]]
  continue
 }
 const goal=workshopEquipment[key]
 const infrastructure=goal||/^(electric\.battery\.rechargable\.|water\.catcher\.)/.test(key)||['furnace','furnace.large','electric.furnace','legacyfurnace'].includes(key)
 if(infrastructure){
  starterAdvice[key]=['Keep',goal||'Save the first usable unit for your base',item[4]]
  continue
 }
 const recyclable=Array.isArray(itemCatalog.returns[key])
 if(!starterAdvice[key]&&recyclable&&itemCatalog.extra[key]&&item[2]==='Use'){
  starterAdvice[key]=['Spare','Save if you have a use or a planned recipe',item[4]]
 }
}
for(const [key,advice] of Object.entries(starterAdvice)){
 items[key].splice(2,3,...advice)
}
for(const item of Object.values(items)){
 if(item[2]==='Use')item[2]='Keep'
}
const roadsideRecycle=['door.hinged.toptier','door.double.hinged.toptier','floor.ladder.hatch','floor.triangle.ladder.hatch','lock.key','ladder.wooden.wall','fireplace.stone','rock','kayak']
for(const key of roadsideRecycle){
 if(!items[key]||!Array.isArray(itemCatalog.returns[key]))continue
 items[key][2]='Recycle'
 items[key][3]='Recycle on an early roadside run unless you need it now'
}
for(const key of ['hazmatsuit.arcticsuit','ballistic.legarmor','ballistic.vest','ballistic.helmet','shoes.boots','metal.plate.torso','metal.facemask','roadsign.jacket','roadsign.kilt','roadsign.gloves','metal.facemask.icemask','metal.plate.torso.icevest','vest.metal.cobalt']){
 if(!items[key])continue
 items[key][2]='Keep'
 items[key][3]='Save as usable protective gear'
}
for(const key of ['largebackpack','smallbackpack','kriegbackpack']){
 if(!items[key])continue
 items[key][2]='Keep'
 items[key][3]='Equip for extra inventory slots on loot runs'
}
const localGear=new Set(itemCatalog.local)
function gear(key){
 const category=itemCatalog.icons[key]
 const src=localGear.has(key)?'gear/'+key+'.webp':category?'https://raw.githubusercontent.com/LehaSex/rust-game-icons/main/small/'+category+'/'+key+'.png':''
 return src?'<img loading="lazy" src="'+src+'" alt="">':''
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement && e.target.closest('#catalog, #modal'))e.target.hidden=true},true)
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
let shown=48
let mode=1,qty=1,choice='',category='',needle='',hasYield=true
const returnData=key=>itemCatalog.returns[key]
const recipeUses=key=>itemCatalog.uses[key]||projects[key]||[]
const readable=n=>Number(n.toFixed(2)).toLocaleString('en-US')
function yields(key){
 const result=returnData(key)
 if(result===false)return 'Cannot be recycled'
 if(!result)return 'Recycler return unknown'
 const priority=key=>priorityMaterials.includes(key)?priorityMaterials.indexOf(key):priorityMaterials.length
 const row=[...result[mode]].sort(([a],[b])=>priority(a)-priority(b))
 if(!row.length)return 'No return from this recycler'
 return row.map(([item,amount])=>'<span>'+gear(item)+'<b>'+readable(amount*qty)+'</b> '+(itemCatalog.names[item]||item)+'</span>').join('')
}
function recyclerControls(){
 return '<div class="calc"><label>Recycler<select class="machine">'+modes.map((t,i)=>'<option value="'+i+'" '+(i===mode?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Quantity<input class="amount" type="number" min="1" max="9999" step="1" value="'+qty+'"></label></div>'
}
function advice(t){return '<span class="decision '+t+'">'+(t==='Spare'?'Keep some':t==='Recycle'?'Recycle first':t)+'</span>'}
function showGear(k){
 const [name,g,t,stock,desc]=items[k]
 const crafts=recipeUses(k).map(([title,count])=>'<span>'+title+' <b>× '+count+'</b></span>').join('')
 const related=chapters.flatMap(([id,title,,,finish,steps])=>steps.flatMap(([label,,ks],i)=>ks.split(' ').includes(k)?['<a href="#progression/'+id+'/'+(i+1)+'">'+label+' ↗</a>']:[]))
 popup('<div class="itemHead">'+gear(k)+'<div><small>'+g+'</small><h2>'+name+'</h2>'+advice(t)+'</div></div><p>'+desc+'</p><div class="reserve"><b>PvE suggestion</b> · '+stock+'</div>'+'<h3>Recycler return</h3>'+(returnData(k)?recyclerControls():'')+'<div class="yield" data-output="'+k+'">'+yields(k)+'</div>'+(crafts?'<h3>Used in recipes</h3><p class="credit">Amount of '+name+' per craft. Other ingredients are required. Check the in-game recipe for server changes.</p><div class="uses">'+crafts+'</div>':'')+(related.length?'<h3>In the walkthrough</h3>'+related.join(' · '):'')+'<p><a href="'+(k.startsWith('blueprint')&&k!=='blueprintbase'?'https://rustlite.com/wiki/components/blueprint-'+k.slice(9):'https://wiki.facepunch.com/rust/item/'+k)+'" target="_blank" rel="noopener">Item reference ↗</a></p>')
}
function itemPage(){
 document.title='Items & Recycler • Rust Guide'
 catalog.innerHTML='<div class="row"><div><small>Early-wipe PvE</small><h1>Items & Recycler</h1></div>'+recyclerControls()+'</div><p>Look up loot to see what the Recycler gives back and whether to save it. Select an item for uses and known recipes.</p><section class="roadsideQuick" aria-labelledby="roadside-title"><h2 id="roadside-title">Roadside loot · Quick sort</h2><div class="roadsideColumns"><div><h3 class="green">Keep</h3><ul><li><b>Gears, weapon bodies, metal springs</b> — save for doors and weapons.</li><li><b>Electric Fuse</b> — keep 1–2 for your next keycard runs.</li><li><b>Tarp, sewing kits, tech trash</b> — keep a small stash for farming, gear and power.</li><li><b>Usable gear</b> — tools, weapons, ammo, armor and backpacks.</li></ul></div><div><h3 class="red">Recycle</h3><ul><li><b>Low-quality car parts</b> — unless you are fixing a car now.</li><li><b>Empty propane tanks</b> — unless you are saving one for a Water Purifier.</li><li><b>Spare sheet metal, metal blades and rope</b> — set aside what your next recipe needs.</li><li><b>Extra road signs</b> — save 4 first if you want Jacket, Kilt and Gloves.</li></ul></div></div></section><div class="tools"><input type="search" id="lookup" aria-label="Search items" placeholder="Try gears, tarp, HQM, garage door …"><select id="category" aria-label="Item category"><option value="">All categories</option>'+[...new Set(allItems.map(([,a])=>a[1]))].map(g=>'<option>'+g+'</option>').join('')+'</select></div><details class="recyclerLegend" open><summary>What the labels mean</summary><dl><dt>Keep</dt><dd>Save it and use it when you need it. Keep your benches and storage for the base.</dd><dt>Keep some</dt><dd>Reserve enough for planned recipes. Recycle the rest if you need materials.</dd><dt>Recycle first</dt><dd>Good early scrap or materials. Save one only if you have an immediate use.</dd><dt>Process</dt><dd>Cook, smelt or refine it using the equipment in the item notes.</dd></dl></details><nav id="decisions"></nav><div class="row"><strong id="matches" aria-live="polite"></strong><button id="onlyYield">Recyclable only</button></div><p class="credit">Estimated output at full condition. Fractions are averages, so a single run may give more or less. Server settings may change yields. <a href="https://github.com/LehaSex/rust-game-icons" target="_blank" rel="noopener">Source ↗</a></p><div class="itemGrid"></div><button id="moreItems" hidden>Show more items</button>'
 $('#lookup').value=needle;$('#category').value=category
 $('#lookup').oninput=e=>{needle=e.target.value;shown=48;renderItems()}
 $('#category').onchange=e=>{category=e.target.value;shown=48;renderItems()}
 $('#onlyYield').onclick=()=>{hasYield=!hasYield;shown=48;renderItems()}
 renderItems()
}
function renderItems(){
 const words=needle.trim().split(/\s+/).map(norm),term=norm(needle)
 const score=([k,a])=>norm(a[0])===term?3:norm(a[0]).includes(term)?2:norm(aliases[k]||'').includes(term)?1:0
 const list=allItems.filter(([k,a])=>(!category||category===a[1])&&(!choice||choice===a[2])&&(!hasYield||Array.isArray(returnData(k)))&&words.every(w=>norm([k,...a.slice(0,5),aliases[k],recipeUses(k),...(returnData(k)?.[mode]||[]).map(([id])=>itemCatalog.names[id])].join(' ')).includes(w))).sort((a,b)=>score(b)-score(a)||(roadsideRank.get(a[0])??Infinity)-(roadsideRank.get(b[0])??Infinity))
 $('#moreItems').hidden=list.length<=shown
 $('#matches').textContent=list.length+' of '+allItems.length+' items'
 $('#onlyYield').classList.toggle('on',hasYield)
 $('#onlyYield').setAttribute('aria-pressed',String(hasYield))
 $('#decisions').innerHTML=['','Keep','Spare','Recycle','Process'].map(t=>'<button data-decision="'+t+'" class="'+(choice===t?'on':'')+'">'+({Spare:'Keep some',Recycle:'Recycle first'}[t]||t||'All decisions')+'</button>').join('')
 $('.itemGrid').innerHTML=list.slice(0,shown).map(([k,[name,g,t,stock,desc]])=>'<button class="itemBox" data-item="'+k+'"><span class="itemHead">'+gear(k)+'<span><strong>'+name+'</strong>'+advice(t)+'</span></span><span class="stock">'+stock+'</span><span>'+desc+'</span>'+'<span class="yield" data-output="'+k+'">'+yields(k)+'</span>'+'</button>').join('')||'<div class="empty">No items match these filters. <button id="resetItems">Clear filters</button> <a href="https://rusthelp.com/items" target="_blank" rel="noopener">Full item directory ↗</a></div>'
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
 if(b.id==='moreItems'){shown+=48;renderItems()}
 if(b.hasAttribute('data-decision')){shown=48;choice=b.dataset.decision;renderItems()}
 if(b.id==='resetItems'){needle=choice=category='';hasYield=true;shown=48;itemPage()}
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

