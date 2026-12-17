// Market food travels in the pack. Wild ingredients stay in the cooking pantry.
const TownFood=(()=>{
 const goods={
   bread: {name:'Market bread',price:5,life:14,detail:'A crusty loaf with a dusting of rye flour.'},
   oatcake:{name:'Oatcake',price:3,life:8,detail:'Baked on a griddle and wrapped in linen.'},
   apple:{name:'Red apple',price:3,life:8,detail:'A crisp apple from the hills above Willowbrook.'},
   cheese:{name:'Farmhouse cheese',price:6,life:17,detail:'A wedge of sharp cheese in a waxed rind.'},
   soup:{name:'Onion soup',price:5,life:14,detail:'Sweet onions simmered in a little butter and broth.'},
   stew:{name:'Beef stew',price:9,life:26,detail:'Slow cooked with carrots, barley and thyme.'}
 }
 const stalls={
   baker:['“Take a loaf for the road. The crust will keep it fresh.”','bread','oatcake'],
   farm:['“The apples are sweet this year. Would you like some cheese with yours?”','apple','cheese'],
   cook:['“I’ll tie a cloth over the lid if you’re taking it with you.”','stew','soup']
 }
 const icons=new Map()
 function icon(key){
   if(!goods[key])return null
   if(icons.has(key))return icons.get(key)
   const pic=canvas(48,48),ctx=pic.getContext('2d')
   const ink='#291927'
   function shape(d,fill,stroke=ink,width=2){
     const path=new Path2D(d)
     if(fill){ctx.fillStyle=fill;ctx.fill(path)}
     if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}
   }
   function oval(x,y,w,h,fill,stroke=null){
     ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()
     if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}
   }
   const line=(d,col,w=2)=>shape(d,null,col,w)
   ctx.lineJoin='round';ctx.lineCap='round'
   oval(24,39,18,3,'#100e1a99')
   if(key==='bread'){
     shape('M5 34Q1 23 15 13Q32 1 41 14Q50 27 29 36Q12 43 5 34Z','#aa4d22')
     shape('M6 29Q7 18 22 11Q34 5 40 16Q43 22 26 30Q9 38 6 29Z','#ec943a',null)
     for(let i=0;i<3;i++){
       const x=10+8*i,y=20-i*4
       shape('M'+x+' '+y+'q9 -2 10 8q-7 -1 -10 -8','#ffdf85','#983e21',1.3)
     }
     line('M25 32l7 -4M34 27l3 -2','#ffd87a',1.4)
   }else if(key==='oatcake'){
     for(const [x,y] of [[23,28],[26,22],[22,16]]){
       oval(x,y+4,17,9,'#974323',ink);oval(x,y,17,9,'#daa057',ink)
       for(let i=1;i<=12;i++)oval(x+Math.sin(i*11)*12,y+Math.cos(i*7)*5,1.6,.95,i%2?'#ffdd8f':'#88412c')
     }
   }else if(key==='apple'){
     shape('M23 14C5 5 2 23 10 35Q15 45 23 40Q33 46 39 33C46 17 37 8 23 14Z','#aa2033')
     oval(18,25,10,12,'#e14932');oval(15,21,4,5,'#ff9655');oval(14,19,2,2,'#ffebae')
     line('M24 16Q23 11 27 5','#8c5424',3)
     shape('M24 12Q26 2 40 4Q35 14 24 12Z','#78aa45')
     line('M27 10L36 6','#dddd66',1.4)
   }else if(key==='cheese'){
     shape('M5 25L29 9Q42 12 43 21L43 34L6 39Z','#e39538')
     shape('M5 25L29 9Q41 11 43 20Z','#ffe28b')
     line('M7 36L41 31','#b74827',3)
     for(const [x,y] of [[14,29],[25,19],[34,25],[23,32]])oval(x,y,2.8,1.9,'#b66128')
   }else{
     const stew=key==='stew'
     shape('M4 23Q8 42 24 42Q40 42 44 23Z','#85412a')
     line('M10 31Q21 41 38 32','#d38b48',3)
     line('M13 34L18 36','#f5bc6b')
     oval(24,23,20,9,'#da9b5c',ink)
     oval(24,23,17,6,stew?'#9c3820':'#e5aa47','#582522')
     for(const [x,y] of [[14,22],[29,24],[22,20],[20,26],[35,22]]){
       if(stew)shape('M'+x+' '+y+'l3 -2l3 4l-6 1Z',x%3?'#ff9034':'#ad6530','#602428',1)
       else oval(x,y,3,1.5,'#b47335','#ffe59c')
     }
     line('M14 24l3 -2M24 24l2 2M33 19l-3 1','#96b44e')
     line('M18 13Q21 10 17 6M26 11Q24 9 28 4','#ffefc3ae')
   }
   const url=pic.toDataURL()
   icons.set(key,url)
   return url
 }
 const count=key=>G.food?.[key]||0
 function shop(o,recent=''){
   const [line,...keys]=stalls[o.vendor]
   const actions=keys.map(k=>{
     const v=goods[k]
     const text='<span class="gearLine"><img alt="" src="'+icon(k)+'"><span><b>'+v.name+'</b> · '+Money.label(v.price)+'<br><small>Restores '+v.life+' life · '+count(k)+' in pack</small></span></span>'
     return [text,()=>Money.pay(v.price,()=>{
       G.food??={};G.food[k]=count(k)+1
       save();sound('loot')
       shop(o,k)
     },()=>shop(o),v.name)]
   })
   actions.push(['Backpack',()=>bag(recent||keys.find(k=>count(k)))])
   modal(o.label,'<b>'+Money.purse()+'</b><br>'+(recent?goods[recent].name+' added to your backpack.':line)+'<br><small>Eat from your backpack when the road is clear.</small>',actions)
 }
 function inventory(pack,catalog){
   for(const [k,v] of Object.entries(goods)){
     const qty=count(k)
     if(!qty)continue
     pack.push(k)
     catalog[k]={name:v.name,slot:'food',qty,rarity:'Common',desc:v.detail+' Restores up to '+v.life+' life outside combat. Wait 12 seconds between meals.'}
   }
 }
 function reason(k){
   if(!count(k))return 'None left'
   if(danger()||enemies.some(e=>e.attack>0&&dist(e,p)<240))return 'In combat'
   if(p.hp>=maxLife())return 'Life full'
   if(G.foodTime>0)return 'Full · '+Math.ceil(G.foodTime)+'s'
   return ''
 }
 function eat(k){
   if(!goods[k]||reason(k))return false
   const healed=Math.min(maxLife()-p.hp,goods[k].life)
   p.hp+=healed
   G.food[k]--;G.foodTime=12
   save();sound('loot')
   toast('+'+Math.ceil(healed)+' life · '+goods[k].name)
   return true
 }
 return {shop,icon,inventory,reason,eat}
})()
