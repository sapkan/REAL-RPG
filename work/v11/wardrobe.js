// The wardrobe is a view over the armour registry. Only Armory changes equipment.
function wardrobePanel(selectedUid){
 const slots=Armory.slots,limit=10
 const materials=Armory.materials(G.job)
 const rare=['Common','Uncommon','Rare','Epic']
 const cap=s=>s[0].toUpperCase()+s.slice(1)
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const isOn=o=>!!o&&G.worn[o.slot]?.uid===o.uid
 let filter='',page=0,chosen=selectedUid||slots.map(k=>G.worn[k]).find(Boolean)?.uid,selling=false,message=''
 const spares=()=>G.armor.filter(o=>!isOn(o)&&(!filter||o.slot===filter))
 const focusPage=()=>Math.max(0,Math.floor(spares().findIndex(o=>o.uid===chosen)/limit))
 page=focusPage()
 modal('Armour','<div id="wardrobe"></div>',[],'armour')
 const root=document.getElementById('wardrobe')
 function colour(o){return ['#ceb18a','#99d986','#82c6ff','#deb0ff'][o?.rarity]||'#cab391'}
 function picture(o){return '<img alt="" src="'+armourIcon(o)+'">'}
 function tile(o,slot){
  if(!o&&!slot)return '<span class="wardTile blank"></span>'
  const label=slot?cap(slot):'',locked=o&&!isOn(o)&&!Armory.canWear(o)
  const tip=escape(o?o.name+' · '+Armory.describe(o)+(locked?' · Cannot equip':''):'Find '+slot+' armour')
  return '<button class="wardTile bagTile" type="button" style="--rim:'+colour(o)+'" aria-label="'+tip+'" title="'+tip+'" aria-pressed="'+(!!o&&o.uid===chosen)+'" '+(o?'data-uid="'+escape(o.uid)+'"':'data-empty="'+slot+'"')+'>'+
   (o?picture(o):picture({slot}))+
   (locked?'<i aria-hidden="true">×</i>':'')+(label?'<small>'+label+'</small>':'')+'</button>'
 }
 function render(){
  const focused=document.activeElement
  const focusId=focused?.dataset?.uid
  const filterFocus=focused?.id==='wardFilter'
  const spare=spares(),pages=Math.max(1,Math.ceil(spare.length/limit))
  page=Math.min(pages-1,Math.max(0,page))
  const start=page*limit
  let item=G.armor.find(o=>o.uid===chosen)||spare[start]||slots.map(slot=>G.worn[slot]).find(o=>o&&(!filter||filter===o.slot))
  chosen=item?.uid
  const on=isOn(item),current=item&&G.worn[item.slot],can=item&&Armory.canWear(item)
  const preview=item&&!on&&can
  const totals=Armory.stats(),stats=['life','power','guard','crit','haste','leech','speed']
   .filter(k=>totals[k]||k==='life'||k==='power')
   .map(k=>'<span>'+cap(k)+' <b>+'+(Math.round((totals[k]||0)*100)/100)+(['life','power'].includes(k)?'':'%')+'</b></span>').join('')
  const title=school().name+' · Level '+G.level
  const tiles=Array.from({length:limit},(_,i)=>tile(spare[start+i])).join('')
  let detail='<div class="wardWelcome">Enemies sometimes drop armour. After the wishing well, Dobby trades an armour cache for 36 Silv. You can sell any spare piece here.</div>'
  if(item){
   let requirements=[]
   if(!materials.includes(item.material))requirements.push(school().name+' cannot wear '+item.material)
   if(item.level>G.level)requirements.push('Requires level '+item.level)
   if(!can&&!on&&!requirements.length)requirements.push('Cannot equip')
   detail='<div class="wardItem"><div>'+picture(item)+'</div><div><h3 style="color:'+colour(item)+'">'+escape(item.name)+'</h3>'+
    '<small>'+rare[item.rarity]+' · '+cap(item.material)+' · '+cap(item.slot)+' · Lv. '+item.level+'</small>'+
    '<div>'+escape(Armory.describe(item))+'</div></div></div>'+
    '<div class="wardCompare">'+(on?'Equipped'+(item.source?' · '+escape(item.source):''):current?'Wearing <b>'+escape(current.name)+'</b> · '+escape(Armory.describe(current)):'No '+item.slot+' armour equipped')+'</div>'+
    (requirements.length?'<div class="wardWarning">'+requirements.join(' · ')+'</div>':'')+
    '<div class="wardActions">'+(selling&&!on?
     '<button id="wardCancel">Cancel</button><button id="wardSell">Confirm sale · '+Money.label(item.price)+'</button>':
     '<button id="wardEquip" '+(on||can?'':'disabled')+'>'+(on?'Remove':'Equip')+'</button>'+
     (on?'':'<button id="wardSell">Sell · '+Money.label(item.price)+'</button>'))+'</div>'
  }
  root.innerHTML=`<div class="wardPurse">${ico('coin')} ${Money.purse()}</div>
   <div class="wardGrid">
    <section class="wardLeft">
     <div class="wardFigure">
      <div class="wardWindow"><canvas width="452" height="376" aria-label="Character preview"></canvas>
       <span>${preview?'Preview':'Equipped'}</span></div>
      <div class="wardSummary"><h3>${title}</h3><small>${materials.map(cap).join(' · ')}</small>
       <div class="wardTotals">${stats}</div></div>
     </div>
     <div class="wardSlots">${slots.map(slot=>tile(G.worn[slot],slot)).join('')}</div>
    </section>
    <section class="wardRight">
     <header><strong>Spare gear <small>· ${spare.length}</small></strong>
      <select aria-label="Filter by slot" id="wardFilter"><option value="">All slots</option>${slots.map(k=>'<option value="'+k+'" '+(k===filter?'selected':'')+'>'+cap(k)+'</option>').join('')}</select>
     </header>
     ${spare.length?'<div class="wardSlots wardSpare">'+tiles+'</div>':'<div class="wardNone">No spare '+filter+' armour</div>'}
     ${pages>1?'<div class="wardPages"><button id="wardPrev" '+(page?'':'disabled')+'>Previous</button><span>'+(page+1)+' / '+pages+'</span><button id="wardNext" '+(page+1<pages?'':'disabled')+'>Next</button></div>':''}
     <div class="wardCard" aria-live="polite">${detail}</div>
    </section>
   </div>
   <footer><button id="wardBack">Backpack</button><small role="status">${escape(message||'Bonuses reflect equipped gear.')}</small></footer>`
  const view=preview?{...G,worn:{...G.worn,[item.slot]:item}}:G
  HeroArt.draw(root.querySelector('canvas').getContext('2d'),226,320,.45,false,Math.PI/2,0,G.look,view,283)
  const by=id=>root.querySelector('#'+id)
  const bind=(id,fn)=>{if(by(id))by(id).onclick=fn}
  function choose(id){
   selling=false;message='';chosen=id;render()
   if(id&&root.closest('dialog').scrollHeight>root.closest('dialog').clientHeight)root.querySelector('.wardActions')?.scrollIntoView({block:'nearest'})
  }
  function changeFilter(slot){
   filter=slot;page=0;choose(null)
  }
  for(const b of root.querySelectorAll('[data-uid]'))b.onclick=()=>choose(b.dataset.uid)
  for(const b of root.querySelectorAll('[data-empty]'))b.onclick=()=>changeFilter(b.dataset.empty)
  by('wardFilter').onchange=e=>changeFilter(e.target.value)
  bind('wardPrev',()=>{page--;choose(null)})
  bind('wardNext',()=>{page++;choose(null)})
  bind('wardBack',()=>bag())
  bind('wardCancel',()=>choose(chosen))
  function commit(ok,msg){
   selling=false;message=ok?msg:'That piece is no longer available.'
   if(ok){p.hp=Math.min(p.hp,maxLife());paintIdentity();save();paint();sound('click')}
   render()
  }
  bind('wardEquip',()=>{
   if(!item)return
   const ok=on?Armory.remove(item.slot):Armory.wear(item)
   if(ok&&on){if(filter&&filter!==item.slot)filter='';page=focusPage()}
   commit(ok,(on?'Removed ':'Equipped ')+item.name)
  })
  bind('wardSell',()=>{
   if(!item||isOn(item))return
   if(!selling){selling=true;render();by('wardCancel')?.focus({preventScroll:true});return}
   const index=spare.indexOf(item),ok=Armory.sell(item)
   if(ok)chosen=(spare[index+1]||spare[index-1])?.uid
   commit(ok,'Sold '+item.name+' for '+Money.label(item.price)+'.')
  })
  if(filterFocus)by('wardFilter').focus({preventScroll:true})
  if(focusId)Array.from(root.querySelectorAll('[data-uid]')).find(b=>b.dataset.uid===focusId)?.focus({preventScroll:true})
 }
 render()
}
