// The three things Rowan kept at the gate were a knife, his boots and his name.
const items={
 echo:{name:'Ring of three names',slot:'charm',icon:'ring',bonus:0,desc:'Your second ability restores 10 life. Your third strike restores stamina.'},
 steel:{name:'Pantry knife',slot:'weapon',icon:'blade',bonus:0,desc:'A little knife from the castle kitchens. Its enchantments also strengthen your spells.'},
 thorn:{name:'Briar stitch',slot:'weapon',icon:'blade',bonus:1,desc:'The third strike in a row restores 7 health.'},
 ember:{name:'Ciderbrand',slot:'weapon',icon:'blade',bonus:1,desc:'Each hit sets your foe alight for just over two seconds.'},
 frost:{name:'Rimeglass',slot:'weapon',icon:'blade',bonus:2,desc:'Slow a foe by 37% for 2.8 seconds. The Warden resists some of the chill.'},
 hare:{name:'Hare soles',slot:'charm',icon:'boots',bonus:0,desc:'Spend 8 less stamina on every roll.'},
 oak:{name:'Heartwood',slot:'charm',icon:'heart',bonus:0,desc:'A sliver of the oldest tree absorbs 20% of incoming damage.'},
 wolf:{name:'Wolf’s wager',slot:'charm',icon:'ring',bonus:0,desc:'Each strike has a 24% chance to deal 65% extra damage.'}
}
const roadFriends={
 Dobby:[12,'Takes 20% of every blow for you.','“Behind me.”'],
 Bilbo:[5,'Finds shortcuts on safe roads. Travel 20% faster away from danger. He stays in town when trouble starts.','“I know a shorter way. Come on!”'],
 Cokie:[10,'Bites for 80% of your power up to once every 1.3 seconds.','“Vas-y. I’ll take the ankles. Always did prefer the low road.”']
}
const xpNeed=()=>150+Math.floor((G.level-1)*3.5)
function maxLife(){return 100+Armory.stats().life+(G.aid.includes('lantern')?15:0)+7*(G.level-1)+(lesson('iron')?22:lesson('marrow')?18:0)+(G.lining||0)*5}
const attributes=()=>({strength:G.geenieTime>0?1:0,intellect:G.geenieTime>0?1:0})
function eatGeenie(){
 if(!G.geenies)return
 G.geenies--;G.geenieTime=300;save();sound('loot')
 toast('+1 Strength and Intellect · 5 minutes')
}
function power(blade=G.weapon){
 return Armory.stats().power+(G.sharp?1:0)+(G.buff==='fury'?6:0)+15+G.level+(items[blade]?.bonus||0)+(G.temper||0)
}
function gain(n){
 if(!(n>0)||G.level>=40)return
 let old=G.level
 G.xp+=n
 while(G.level<40&&G.xp>=xpNeed()){
  G.xp-=xpNeed();G.level++
 }
 if(G.level===40)G.xp=0
 if(G.level>old){
  for(const foe of enemies)if(foe.hp===foe.max)Spoils.scale(foe)
  p.hp=Math.min(maxLife(),p.hp+(G.level-old)*(7+Math.round(maxLife()*.2)))
  Triumph.rise()
  sound('level')
  const unlocked=learnAt.map((lv,i)=>i>=(G.legacySkills||0)&&old<lv&&lv<=G.level?i:-1).filter(i=>i>=0&&school().moves[i])
  if(unlocked.length){
   const touch=matchMedia('(pointer:coarse)').matches
   $('learned').textContent='Learned '+unlocked.map(i=>school().moves[i][0]+(touch?'':' · '+keyLabels[i])).join(' / ')+(touch?' · Tap for details':'')
   for(const i of unlocked){
    const slot=$('skill-'+spellKeys[i])
    if(slot){slot.classList.add('newSkill');setTimeout(()=>slot.classList.remove('newSkill'),5500)}
   }
   clearTimeout(gain.hint);gain.hint=setTimeout(()=>$('learned').textContent='',5500)
  }
  if(!$('learned').textContent)toast('Level '+G.level+(old<31&&G.level>=31?' · Endgame hunts':old<21&&G.level>=21?' · Hard hunts':pointsEarned()>pointsEarned(old)?' · New talent point':''))
 }
}
function gearPreview(content,k){
 const cv=document.createElement('canvas')
 cv.width=312;cv.height=232
 const gear=k?{...G,[items[k].slot]:k}:G
 HeroArt.draw(cv.getContext('2d'),156,206,.37,false,Math.PI/2,0,G.look,gear,184)
 return '<div class="gearPortrait"><img class="gearHero" src="'+cv.toDataURL()+'" alt="Standing preview"><div>'+content+'</div></div>'
}
function gearText(k,compare=false){
 const v=items[k],diff=compare&&v.slot==='weapon'?power(k)-power():0
 let change=compare?(diff?(diff>0?' +':' ')+diff+' power':''):(v.bonus?' +'+v.bonus+' power':'')
 const focus=v.slot==='weapon'&&G.job!=='warrior'?' · '+({mage:'Staff focus',bard:'Lute focus',necromancer:'Bone focus'}[G.job]):''
 return '<span class="gearLine"><img src="'+relicIcon(k)+'" alt=""><span><b>'+v.name+'</b>'+change+focus+'<br><small>'+v.desc+'</small></span></span>'
}
function wear(k){
 if(!G.items.includes(k)||!items[k])return
 G[items[k].slot]=k
 save();sound('click');bag(k)
}
function gearRack(slot){bag(G[slot]||G.items.find(k=>items[k]?.slot===slot)||'empty')}
const packHerbs=[
 ['Kingfoil','Brew one healing tonic at a campfire. Add a lantern cap to bottle two.'],
 ['Lantern cap','Combine with kingfoil to bottle two healing tonics.'],
 ['Blue iron','Grind with a lantern cap for bellows oil. Gain 6 power for three minutes.'],
 ['Briar pear','Mix with kingfoil for hare’s cordial. Travel 30% faster for three minutes.'],
 ['Moon reed','Simmer with a lantern cap to recover 3 life per second for three minutes.']
]
let hideIcon
function rabbitHideIcon(){
 if(hideIcon)return hideIcon
 const ctx=canvas(48,48).getContext('2d')
 ctx.lineJoin='round';ctx.lineCap='round'
 function part(d,fill,stroke,width=1.6){
   const shape=new Path2D(d)
   if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(shape)}
 }
 // A pale fur rim around a soft russet pelt, pegged out for drying.
 part('M21 5L27 5L31 10L40 7L43 11L38 19L35 20L35 26L40 34L38 42L33 43L27 37L24 41L17 38L10 43L6 38L9 31L13 26L12 19L7 16L5 10L10 7L17 11Z','#ad764c','#20161b',2.5)
 part('M22 6L27 6L30 13L40 9L37 15L33 17L34 26L37 35L34 39L30 34L24 37L18 33L11 39L9 36L15 27L14 17L8 13L9 9L17 13Z','#e8c392')
 part('M23 7L26 12L29 15L33 14L30 18L30 24L34 33L28 31L24 34L20 31L15 34L19 25L17 17L14 14L21 14Z','#b07850')
 part('M23 13L27 17L26 22L28 29L24 31L21 27L22 20Z','#7f4c39')
 part('M9 10L13 12M22 7L18 13M14 22L15 26L11 32M18 35L23 38M35 14L39 10',null,'#ffe9bf',2)
 hideIcon=ctx.canvas.toDataURL()
 return hideIcon
}
const rabbitHidePrice=2
function packDrawing(key){
 if(key==='rabbitHide')return rabbitHideIcon()
 if(items[key])return relicIcon(key)
 const food=TownFood.icon(key)
 if(food)return food
 if(key==='ball')return enamelURL('pear','#bc7d4f')
 if(key==='geenie')return enamelURL('leaf','#87bd54')
 if(key==='tonic'||key==='empty')return reliefIcon(key==='empty'?'ring':'potion')
 const kind=+key.slice(1)
 return enamelURL(['leaf','cap','ore','pear','reed'][kind],['#8ebc5c','#e6653c','#61aad9','#ea972e','#68cdb2'][kind])
}
function packContents(){
 const equipped=k=>k===G.weapon||k===G.charm
 const pack=[],catalog={}
 for(const k of G.items){
  const v=items[k]
  if(!v)continue
  const rarity=k==='steel'?'Common':k==='echo'?'Epic':['frost','wolf','ember'].includes(k)?'Rare':'Uncommon'
  catalog[k]={...v,rarity}
  if(!equipped(k))pack.push(k)
 }
 catalog.empty={name:'Empty charm slot',slot:'charm',rarity:'Common',desc:'Select a charm from your backpack to wear it. Look for charms in hidden chests.'}
 if(G.tonics>0){
  catalog.tonic={name:'Healing tonic',rarity:'Common',slot:'consumable',qty:G.tonics,desc:'Drink to restore up to 50 life. Brew more with Kingfoil at a campfire.'}
  pack.push('tonic')
 }
 if(G.ballOwned){
  catalog.ball={name:'Bilbo’s ball',rarity:'Uncommon',slot:'tool',desc:'Throw to distract one ordinary enemy for 3 seconds. Reusable, with 12 seconds between throws. Aim and press X for a quick throw.'}
  pack.push('ball')
 }
 if(G.geenies>0){
  catalog.geenie={name:'Geenie',rarity:'Common',slot:'snack',qty:G.geenies,desc:'Gain +1 Strength and +1 Intellect for 5 minutes. Eating another refreshes the duration.'}
  pack.push('geenie')
 }
 if(G.rabbitHides>0){
  catalog.rabbitHide={name:'Rabbit Hide',slot:'material',qty:G.rabbitHides,rarity:'Common',desc:'A soft pelt with a pale belly. Sell it to a trader for '+Money.label(rabbitHidePrice)+'.'}
  pack.push('rabbitHide')
 }
 TownFood.inventory(pack,catalog)
 packHerbs.forEach(([name,desc],i)=>{
  const qty=G.pantry?.[i]
  if(qty>0){catalog['h'+i]={name,qty,desc,slot:'ingredient',rarity:'Common'};pack.push('h'+i)}
 })
 return {catalog,pack,equipped}
}
function bag(selected){
 const {catalog,pack,equipped}=packContents()
 for(const k of Object.keys(catalog))catalog[k].url=packDrawing(k)
 const slot=k=>{
  if(!k)return '<span class="bagTile vacant" aria-hidden="true"></span>'
  const v=catalog[k]
  return '<button type="button" class="bagTile '+v.rarity+'" data-pack="'+k+'" aria-label="'+v.name+(v.qty?' × '+v.qty:'')+'"><img alt="" src="'+v.url+'">'+(v.qty?'<span>'+v.qty+'</span>':'')+'</button>'
 }
 const ratio=G.level===40?100:Math.floor(G.xp/xpNeed()*100),free=lessonsLeft()
 const actionList=[['Armour ('+G.armor.length+')',wardrobePanel],['Trade',tradeNearby],['Talents'+(free?' (+'+free+')':''),roadTalents],['Abilities',spellBook],...(G.step>=5?[['Companions',choosePet]]:[])]
 if(G.step>=7)actionList.push(['Forge',forge])
 actionList.push(['Appearance',()=>customize(true)])
 const capacity=Math.max(15,Math.ceil(pack.length/5)*5)
 const grid=Array.from({length:capacity},(_,i)=>slot(pack[i])).join('')
 modal('Backpack',
  '<span class="bagGold" title="'+Money.exchange+'">'+ico('coin')+Money.purse()+'</span>'+
  '<div class="packLayout"><section class="bagHero"><strong>Rowan</strong><span>'+school().name+' · Level '+G.level+'</span>'+
  '<div class="bagExp"><i style="width:'+ratio+'%"></i></div><small>'+(G.level===40?'Level cap':G.xp+' / '+xpNeed()+' XP')+'</small>'+
  '<div class="bagPicture"><canvas id="bagView" width="440" height="388" aria-label="Character preview"></canvas></div>'+
  '<div class="bagWorn"><div>'+slot(G.weapon)+'<small>Weapon</small></div><div>'+slot(G.charm||'empty')+'<small>Charm</small></div></div>'+
  '<div class="bagStats"><span>'+ico('heart')+Math.ceil(p.hp)+' / '+maxLife()+'</span><span>'+ico('blade')+power()+' power</span></div>'+
  '<div class="packAttributes"><b>Attributes</b><span title="Adds to melee damage">Strength '+attributes().strength+'</span><span title="Adds to spell damage">Intellect '+attributes().intellect+'</span>'+(G.geenieTime>0?'<small>Geenie · '+Math.ceil(G.geenieTime)+'s left</small>':'')+'</div>'+
  (G.favor?'<small>Mystery’s favor · +2 life per hit</small>':'')+'</section>'+
  '<section class="bagBody"><header>Carried items <small>'+pack.length+' / '+capacity+'</small></header>'+
  '<div class="bagGrid">'+grid+'</div><article id="packCard" aria-live="polite"></article></section></div>'+
  '<nav class="bagLinks">'+actionList.map(([title],i)=>'<button type="button" data-menu="'+i+'">'+title+'</button>').join('')+'</nav>',[],'backpack')
 const buttons=[...box.querySelectorAll('[data-pack]')],card=$('packCard'),cv=$('bagView')
 let pin=buttons.some(b=>b.dataset.pack===selected)?selected:G.weapon,shown=''
 function inspect(k){
  if(!catalog[k]||shown===k)return
  shown=k
  const v=catalog[k],gear=items[k],worn=equipped(k)
  const comparison=gear&&v.slot==='weapon'?power(k)-power():0
  const food=v.slot==='food'
  const action=food?(TownFood.reason(k)||'Eat'):worn?(v.slot==='charm'?'Stow':''):gear?'Equip':k==='tonic'?(p.hp>=maxLife()?'Life full':Combat.cd('q')>0?'Cooling down':'Drink'):k==='ball'?'Throw':k==='geenie'?'Eat':''
  const disabled=food?action!=='Eat':action==='Life full'||action==='Cooling down'
  const stat=v.slot==='weapon'?' · '+power(k)+' power'+(comparison?' ('+(comparison>0?'+':'')+comparison+')':''):v.qty?' · ×'+v.qty:''
  card.className=v.rarity
  card.innerHTML='<div class="packTop"><div><strong>'+v.name+'</strong><small>'+(k==='empty'?'Unequipped':v.rarity+' '+v.slot+(worn?' · Equipped':''))+stat+'</small></div>'+
   (action?'<button type="button" id="packAction" '+(disabled?'disabled':'')+'>'+action+'</button>':'')+'</div><div>'+(action==='Cooling down'?'Close the backpack to resume the tonic cooldown ('+Math.ceil(Combat.cd('q'))+'s remaining).':v.desc)+(v.slot==='ingredient'?' Cook at a campfire.':'')+'</div>'
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pack===k)))
  const ctx=cv.getContext('2d')
  ctx.clearRect(0,0,cv.width,cv.height)
  HeroArt.draw(ctx,220,353,.45,false,Math.PI/2,0,G.look,gear?{...G,[v.slot]:k}:G,314)
  const actionButton=$('packAction')
  if(actionButton&&!disabled)actionButton.onclick=()=>{

   if(k==='ball'){
    if(Combat.cd('ball')>0){toast('Ball ready in '+Math.ceil(Combat.cd('ball'))+'s.');return}
    box.close();ballAim=true;toast('Click or tap an enemy in reach. Esc cancels.');return
   }
   if(food){TownFood.eat(k);bag(k);return}
   if(k==='geenie'){eatGeenie();bag(k);return}
   if(k==='tonic'){Combat.action('q');save();bag(k);return}
   if(worn){G.charm='';save();sound('click');bag(k)}
   else wear(k)
  }
 }
 let hoverTimer
 buttons.forEach(b=>{
  const k=b.dataset.pack
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse')return
   clearTimeout(hoverTimer)
   hoverTimer=setTimeout(()=>{if(b.isConnected&&b.matches(':hover'))inspect(k)},130)
  }
  b.onpointerleave=()=>clearTimeout(hoverTimer)
  b.onfocus=()=>{clearTimeout(hoverTimer);inspect(k)}
  b.onclick=()=>{clearTimeout(hoverTimer);pin=k;inspect(k)}
 })
 card.onpointerenter=()=>clearTimeout(hoverTimer)
 box.querySelector('.packLayout').onpointerleave=e=>{if(e.pointerType==='mouse')inspect(pin)}
 box.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>{box.close();actionList[+b.dataset.menu][1]()})
 inspect(pin)
}
function tradeNearby(){
 const sellers=new Map()
 if(!G.below){
   for(const o of visible)if((o.person&&!o.resident||o.vendor)&&visibleObject(o)&&inRange(o)){
     const label=o.giver||o.label
     sellers.set(label,o.vendor?()=>TownFood.shop(o):()=>Treats.shop(label))
   }
   if(G.pet&&(G.pet!=='Bilbo'||bilboTravel()))sellers.set(G.pet,()=>Treats.shop(G.pet))
 }
 const actions=[...sellers]
 if(actions.length===1)return actions[0][1]()
 modal('Trade','<b>'+Money.purse()+'</b><br>'+Money.exchange+'<br><br>'+(actions.length?'Choose a trader.':'Talk to someone nearby or travel with a companion to trade.'),[...actions,['Backpack',bag]])
}
function choosePet(){
 let actions=[]
 for(let [name,[when,bonus,quote]] of Object.entries(roadFriends)){
  if(G.step>=when&&G.pet!==name&&(name!=='Bilbo'||bilboSafe()))actions.push(['<b>'+name+'</b><br><small>'+bonus+'</small>',()=>{
   G.pet=name;save();speech(name,quote,[['Leave',()=>{}]])
  }])
 }
 if(G.pet)actions.push(['Travel alone',()=>{G.pet='';save();bag()}])
 let text=G.pet==='Bilbo'&&!bilboTravel()?'Bilbo is safe at the inn. He’ll rejoin you on a quiet road.':G.pet?'<b>'+G.pet+'</b> walks beside you.<br>'+roadFriends[G.pet][1]:'You travel alone.'
 if(G.step<12)text+='<br><br>'+(G.step<5?'Find Bilbo beyond the mill.':G.step<10?'Look for Cokie on the road east of Briarwood.':'Dobby is watching from a distance. Follow the trail to the wishing well.')
 modal('Companions',text,[...actions,['Backpack',bag]])
}
function forge(){
 if(G.step<7)return modal('Cold bellows','Find Izzy’s letter and the blue lens beneath the bellows.')
 const actions=[]
 function buy(label,cost,fn){
  actions.push([label+' · '+Money.label(cost),()=>Money.pay(cost,()=>{fn();save();sound('loot');forge()},forge,label)])
 }
 let edge=G.temper||0,seam=G.lining||0
 if(edge<3)buy('Temper every blade (+1 power)',75+edge*75,()=>G.temper=edge+1)
 if(seam<2)buy('Line your coat (+5 health)',60+seam*60,()=>{G.lining=seam+1;p.hp+=5})
 buy('Buy a tonic (+50 health)',15,()=>G.tonics++)
 modal('Izzy’s forge','“Leave your coat by the anvil, lad. I’ll see what I can do.”<br><br>'+ico('coin')+' '+Money.purse()+' &nbsp; '+ico('potion')+' '+G.tonics+' tonics<br><small>'+Money.exchange+'</small><br>'+ico('blade')+' Temper '+edge+'/3 &nbsp; '+ico('heart')+' Lining '+seam+'/2',[...actions,['Backpack',bag]])
}
function loot(o){
 if(!o?.key||G.open.includes(o.key))return
 if(items[o.reward]){
   const level={hare:2,thorn:3,wolf:4,ember:5,oak:6,frost:8}[o.reward]||1
   if(G.level<level)return toast('Sealed chest · Return at level '+level)
   if(enemies.some(e=>dist(e,o)<150||dist(e,p)<150))return toast('Drive the guards away from the chest first.')
 }
 G.open.push(o.key)
 const k=o.reward,gear=items[k],coins=gear?5+Math.floor(Math.random()*5):12+Math.floor(Math.random()*10),brews=gear?0:1
 Money.credit(coins);G.tonics+=brews
 if(gear&&!G.items.includes(k))G.items.push(k)
 save();sound('loot')
 if(!gear)return
 const buttons=[['Equip '+gear.name,()=>wear(k)]]
 modal('A rare find',gearPreview('<small>Try it on</small>'+gearText(k,true),k)+ico('coin')+' '+Money.label(coins),[...buttons,['Backpack',bag]])
}
