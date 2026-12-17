// A monster keeps its level and rolled reward band from the first wound until death.
const Spoils=(()=>{
 function scale(e){
   e.baseLife??=e.max
   const boss=e.name==='Warden',contract=e.pack==='bounty',crypt=String(e.id).startsWith('crypt')
   e.elite=contract||crypt||boss
   const offset=boss?2:e.elite?1:e.name==='Hound'?-1:e.name==='Scribe'?1:0
   const level=e.level=clamp(G.level+offset,1,40)
   const tier=level>30?1.33:level>20?1.16:1
   e.max=e.hp=Math.round(e.baseLife*(e.elite&&!boss?1.44:1)*(1+(level-1)*(boss?.029:.053))*tier)
   e.force=(boss?1:1.24)*(1+(level-1)*.058)*tier*(e.elite&&!boss?1.07:1)
 }
 function roll(e){
   const boss=e.name==='Warden',level=e.level
   const source=(e.pack==='bounty'?'Bounty ':e.elite&&!boss?'Tomb ':'')+e.name
   const silver=boss?0:Math.random()<(e.elite?.12:.045)?1+Math.floor(Math.random()*(3+Math.floor(level/5))):0
   const gold=boss||(e.elite&&Math.random()<.02)?Money.silvPerGold:0
   const silv=silver+gold
   const tonic=Math.random()<(e.elite?.06:.018)
   // Rarer early pieces, with a guarantee against a long dry spell.
   const rate=(e.elite?.08:e.name==='Knight'?.044:.024)+.0009*level
   const item=boss||Math.random()<rate?Armory.roll(level,source,boss?2:0):null
   return {silv,tonic,item}
 }
 // Compare the persisted stacks, including vendor purchases and quest gifts.
 // The first snapshot is taken after migration. Loading a save isn't a pickup.
 let previous
 function watch(){
   G.rabbitHides??=0
   const {catalog}=packContents(),armour=G.armor||[],balance=Money.balance()
   const before=previous
   previous={catalog,ids:new Set(armour.map(o=>o.uid)),balance}
   if(!before)return
   const gear=armour.filter(o=>!before.ids.has(o.uid))
   const stacks=[]
   for(const [key,v] of Object.entries(catalog)){
     if(key==='empty')continue
     const old=before.catalog[key],added=(v.qty||1)-(old?(old.qty||1):0)
     if(added>0)stacks.push({key,name:v.name,count:added})
   }
   const coins=Math.max(0,balance-before.balance)
   if(!coins&&!gear.length&&!stacks.length)return
   const item=gear[0],first=stacks[0]
   const title=item?item.name:first?first.name+(first.count>1?' × '+first.count:''):Money.label(coins)
   const icon=item?armourIcon(item):first?packDrawing(first.key):reliefIcon('coin')
   const detail=[]
   if(item)detail.push('Lv '+item.level+' '+item.material)
   const others=gear.length+stacks.length-1
   if(others===1)detail.push(gear[1]?.name||stacks[item?0:1].name)
   if(others>1)detail.push('+'+others+' more')
   if(coins&&(first||item))detail.push(Money.label(coins))
   const feed=$('spoils')
   const row=document.createElement(item||first?'button':'div')
   row.className='received'
   const image=new Image(32,32),label=document.createElement('span'),name=document.createElement('strong')
   image.src=icon;image.alt=''
   name.textContent='Received '+title
   label.append(name)
   if(detail.length){
     const note=document.createElement('small')
     note.textContent=detail.join(' · ')
     label.append(note)
   }
   if(item)row.style.setProperty('--item-color',['#fff2cc','#a3ef86','#8dccff','#edb6ff'][item.rarity])
   if(item||first){
     row.type='button'
     row.title='Inspect '+title
     row.onclick=()=>{
       if(box.open||!started||!$('front').hidden)return
       row.remove()
       if(item)wardrobePanel(item.uid)
       else bag(first.key)
     }
   }
   row.append(image,label)
   row.onanimationend=()=>row.remove()
   feed.append(row)
   while(feed.children.length>3)feed.firstElementChild.remove()
 }
 function rabbitHide(){
   G.rabbitHides=(G.rabbitHides||0)+1
   sound('loot');save()
 }
 function reward(e){
   const drop=roll(e)
   Money.credit(drop.silv)
   if(!drop.item&&(G.dryKills||0)>=19)drop.item=Armory.roll(e.level,e.name)
   if(drop.item&&e.name!=='Warden'&&G.level<5&&G.recentFind>0)drop.item=null
   G.recentFind=drop.item?3:Math.max(0,(G.recentFind||0)-1)
   G.dryKills=drop.item?0:(G.dryKills||0)+1
   if(drop.tonic)G.tonics++
   if(drop.item){Armory.add(drop.item);sound('loot')}
   gain(e.name==='Warden'?275:Math.round((e.elite?44:23)+e.level*.89))
   return drop
 }
 return {scale,roll,reward,watch,rabbitHide}
})()
