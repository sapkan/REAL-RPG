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
 function display({silv,tonic,item}){
   if(!silv&&!tonic&&!item)return
   const feed=$('spoils'),row=document.createElement(item?'button':'div')
   const payout=[silv?Money.label(silv):'',tonic?'1 tonic':''].filter(Boolean).join(' · ')
   if(item){
     const icon=new Image(38,38)
     icon.src=armourIcon(item);icon.alt=''
     const label=document.createElement('span'),detail=document.createElement('small')
     label.textContent=item.name
     detail.textContent='Lv '+item.level+' '+item.material+' · '+(matchMedia('(pointer:coarse)').matches?'Tap':'C')+' to inspect'
     label.append(detail);row.append(icon,label)
     row.style.color=['#fff2cc','#a3ef86','#8dccff','#edb6ff'][item.rarity]
     row.onclick=()=>{if(!box.open&&started&&$('front').hidden){row.remove();wardrobePanel(item.uid)}}
   }
   if(payout){const text=document.createElement('small');text.textContent='+'+payout;row.append(text)}
   feed.append(row)
   while(feed.children.length>3)feed.firstElementChild.remove()
   setTimeout(()=>row.remove(),item?6400:2850)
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
   display(drop)
   gain(e.name==='Warden'?275:Math.round((e.elite?44:23)+e.level*.89))
   return drop
 }
 return {scale,roll,reward,display}
})()
