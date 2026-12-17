// Dobby's trust and gifts are tracked separately from the shared purse.
const Treats=(()=>{
 const milestones=[
   [3,'She steps closer and rests her chin on your boot. A purse lands beside it.','8 Silv',()=>Money.credit(8)],
   [8,'“Here.” She noses a bundle out from under a root. Randios tied the knot.','Two tonics',()=>G.tonics+=2],
   [16,'For once she turns her back on the road. She sleeps with her head in your lap. When you stand, you find a purse under your cloak.','32 Silv and a piece of armour',()=>{Money.credit(32);gift()}],
   [28,'“Keep this safe.” She lays a parcel across your knees. Her paw stays there for a moment after you take it.','A piece of armour and two tonics',()=>{gift();G.tonics+=2}]
 ]
 const greetings={
   Granden:'“Mind the milk churn. What’ll you have?”',
   Bilbo:'Bilbo lays a small pack at your feet and waits, tail wagging.',
   Izzy:'“If you want the blade tempered, come round to the forge.”',
   Sprinks:'“Coin on the table. I won’t take a wager.”',
   Cokie:'“Allez, have a look. The butcher would charge you twice that, and he doesn’t even like you.”',
   Nodles:'“Have a look while the pot boils.”',
   Mystery:'“Leave the money where I can see it.”',
   Ada:'“There’s a little to spare. Take what you need.”',
   Fen:'“Best buy it dry, before you cross.”',
   Kit:'“Quickly. I’ve a watch to keep.”',
   Randios:'“I’ve put a few things aside. See if you can use them.”'
 }
 const goods=[
   [15,'Healing tonic','Restores 50 life.',()=>G.tonics++],
   [21,'Herbalist’s bundle','One of each of the five crafting materials.',()=>{
     G.pantry??={};G.fieldNotes??={}
     for(let i=0;i<5;i++){G.pantry[i]=(G.pantry[i]||0)+1;G.fieldNotes[i]=true}
     G.bundleRestock=(G.gathers||0)+5
   }],
   [36,'Buried armour cache','One random piece of armour at your level.',cache]
 ]
 function gift(){
   if(G.step<12)G.heldParcels=(G.heldParcels||0)+1
   else cache()
 }
 function cache(seller='Dobby'){
   const item=Armory.roll(G.level,seller+'’s stash',1)
   Armory.add(item)
   return item
 }
 function init(){
   G.trust??=0
   G.ballOwned=!!G.ballOwned
   G.geenies??=0
 }
 const buyback=[3,3,4,2,3] // 15 Silv together, always less than the bundle price.
 const sources=[
   ['Ada','Kit','Bess the gardener','Hunter Hal'],
   ['Sprinks','Mystery','Brother Odo','Hunter Vey'],
   ['Izzy','Edric the mason','Scout Mair','Toll guard Orra'],
   ['Granden','Cokie','Nodles','Oswin the miller','Hobb the poultryman','Hunter Lysa'],
   ['Fen','Randios','Diver Moss']
 ]
 function stock(seller){
   const selection=goods.slice()
   if(seller==='Bilbo'&&!G.ballOwned){
     selection.unshift([150,'Bilbo’s ball','Distract a foe for 3 seconds. Throw again after 12 seconds.',()=>G.ballOwned=true])
   }
   if(seller==='Dobby'){
     selection.unshift([9,'Geenies','One snack. Gain +1 Strength and +1 Intellect for 5 minutes.',()=>G.geenies++])
   }
   const i=sources.findIndex(list=>list.includes(seller))
   if(i>=0&&(G.vendorRestock?.[seller]||0)<=(G.gathers||0)){
     selection.unshift([[9,9,12,6,9][i],packHerbs[i][0],'One in stock. '+packHerbs[i][1],()=>{
       G.pantry??={};G.fieldNotes??={};G.vendorRestock??={}
       G.pantry[i]=(G.pantry[i]||0)+1;G.fieldNotes[i]=true
       G.vendorRestock[seller]=(G.gathers||0)+3
     }])
   }
   return selection
 }
 function sell(seller,page=0,message=''){
   const actions=[]
   const spare=G.armor.filter(o=>G.worn[o.slot]?.uid!==o.uid)
   page=Math.max(0,Math.min(page,Math.ceil(spare.length/4)-1))
   const back=()=>sell(seller,page)
   function offer(name,price,info,commit){
     actions.push([name+' · '+Money.label(price),()=>{
       modal('Sell '+name+'?',info+'<br><br>'+seller+' will pay '+Money.label(price)+'.',[
         ['Confirm sale',()=>{
           if(!commit())return back()
           save();sound('loot')
           sell(seller,page,'Sold '+name+' for '+Money.label(price)+'.')
         }],['Keep it',back]])
     }])
   }
   for(const item of spare.slice(page*4,page*4+4)){
     offer(item.name,item.price,'Level '+item.level+' '+item.material+' · '+item.slot+'<br>'+Armory.describe(item),()=>Armory.sell(item))
   }
   if(page>0)actions.push(['Previous armour',()=>sell(seller,page-1)])
   if(page*4+4<spare.length)actions.push(['More armour',()=>sell(seller,page+1)])
   buyback.forEach((price,i)=>{
     const n=G.pantry?.[i]||0
     if(n>0)offer(packHerbs[i][0],price,'Sell one of your '+n+'? '+packHerbs[i][1],()=>{
       if(!(G.pantry[i]>0)||!Money.credit(price))return false
       G.pantry[i]--
       return true
     })
   })
   if(G.rabbitHides>0)offer('Rabbit Hide',rabbitHidePrice,'Sell one of your '+G.rabbitHides+' hides?',()=>{
     if(!(G.rabbitHides>0)||!Money.credit(rabbitHidePrice))return false
     G.rabbitHides--
     return true
   })
   const empty=actions.length?'':'<br>You have no spare armour, hides or ingredients.'
   actions.push(['Back to '+seller,()=>shop(seller)])
   modal('Sell to '+seller,'<b>'+Money.purse()+'</b><br>'+(message||'You can sell spare armour, hides and ingredients.')+empty,actions)
 }
 function shop(npc='Dobby'){
   const seller=typeof npc==='string'?(points[npc]?.label||npc):npc.label
   const dobby=seller==='Dobby'
   const again=()=>shop(seller)
   if(dobby&&G.step>=12&&G.heldParcels){
     const items=Array.from({length:G.heldParcels},()=>cache())
     G.heldParcels=0;save();sound('loot')
     return modal('Dobby’s gifts','“I kept these safe for you.”',[
       ...items.map(o=>['Inspect '+o.name,()=>wardrobePanel(o.uid)]),['Back to Dobby',again]])
   }
   const next=milestones.find(([at])=>G.trust<at)
   const line=dobby?(G.trust>=16?'Dobby leans into your side. “The usual?”':G.trust>=3?'Her tail taps the ground twice. “What do you need?”':'Dobby tilts her head. “Need something for the road?”'):greetings[seller]||''
   const trust=dobby?'<br><small>Trust '+G.trust+' · Each purchase here earns one trust.'+(next?' Next gift at '+next[0]+'.':'')+'</small>':''
   const status='<b>'+Money.purse()+'</b><br>'+line+trust
   const missing=(G.bundleRestock||0)-(G.gathers||0)
   const actions=[]
   for(const [cost,name,detail,give] of stock(seller)){
     if(give===cache&&G.step<12)continue
     if(name==='Herbalist’s bundle'&&missing>0)continue
     actions.push(['<b>'+name+'</b> · '+Money.label(cost)+'<br><small>'+detail+'</small>',()=>{
       Money.pay(cost,()=>{
         const previous=G.trust,start=G.armor.length
         if(dobby)G.trust++
         give(seller)
         const earned=milestones.filter(([at])=>previous<at&&G.trust>=at)
         for(const m of earned)m[3]()
         save();sound('loot')
         const extra=earned.map(([at,text,prize])=>'<br><br><b>'+at+' trust · '+prize+'</b><br>'+text).join('')
         const inspect=G.armor.slice(start).map(item=>['Inspect '+item.name+' · '+item.material,()=>wardrobePanel(item.uid)])
         const note=dobby?'Dobby puts the coins away. Trust +1.':'Added to your backpack.'
         const parcel=dobby&&G.heldParcels?'<br>She’ll keep your armour safe until you visit the wishing well.':''
         modal(name,note+'<br><b>'+Money.purse()+'</b>'+extra+parcel,[...inspect,['Back to '+seller,again]])
       },again,name)
     }])
   }
   actions.push(['Sell spare armour, hides or ingredients',()=>sell(seller)])
   const clue=G.step<12?'<br><small>Armour available after the wishing well.</small>':''
   const restock=missing>0?'<br><small>Herbalist’s bundle sold out. Gather from '+missing+' more '+(missing===1?'patch':'patches')+' to restock.</small>':''
   modal('Trade with '+seller,status+clue+restock,actions)
 }
 return {init,shop}
})()
