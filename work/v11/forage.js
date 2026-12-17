// Forage grows back with travel and discovery. A clock cannot strand a recipe.
const Forage=(()=>{
 const names=['Kingfoil','Lantern cap','Blue iron','Briar pear','Moon reed']
 const habitats=['Look for yellow flowers in the meadows off Milkweed Road and around Willowbrook.','Look for orange caps under trees in the Old Weald and the Crooked Parish.','Search the rocky ground at Cinder Quarry and the Bellworks.','Try the orchards at Applecross and the edges of Briarwood.','Search the riverbanks and the marshes in Reedwater and the Floodlands.']
 const recipes=[
  ['Kingfoil tonic',[0],null,'Bottle 1 healing tonic'],
  ['Miller’s tonic',[0,1],null,'Bottle 2 healing tonics'],
  ['Hare’s cordial',[3,0],'swift','Travel 30% faster'],
  ['Bellows oil',[2,1],'fury','Gain 6 power'],
  ['Moonlit stew',[4,1],'renew','Recover 3 life per second'],
  ['Orchard feast',[0,3,4],null,'Restore all life and bottle 3 tonics']
 ]
 const art=[
 ['#213039','#185347','#399546','#90c934','#e1ec53','#fcfff2','#f5a632',[
 '      000','   0005650','  05605650','   050030  00','   030030 040','000 03030 040','0430030300320',' 04300230320','  03202302000',' 000202302340','043322132320',' 0022212200','   000000']],
 ['#302134','#793040','#bf3831','#ef5e35','#ffa837','#fff3af','#e8bb80',[
 '     00000','    0444430','   045533330','  04355335330',' 033333333220',' 032222222210','  0111166100','   0000560 000','  04430560 0430',' 04333256003320',' 01111666001110','   0566560 060','   0000000000']],
 ['#292339','#404061','#565582','#426baf','#4baed2','#8ce9ef','#e1fbff',[
 '      00','     0630','    065430','    054430 00',' 00 0544300530','05600543305430','05430443204320',' 0430343204320',' 032034220320','  03232422200',' 001225412220','05221112221110',' 000000000000']],
 ['#352337','#6b2d36','#ac4331','#ed6a28','#ffb931','#ffe989','#82bf3b',[
 '    00 000','    010660','  0000600',' 0660030  00','  0000340010','   00444300',' 0060454310',' 0600554430',' 0000444330','   01233210',' 000011110000','066600100660',' 0000000000']],
 ['#213045','#165249','#419b72','#64cbbc','#99f2f5','#fffcd9','#a788ef',[
 '      00','     0550','     0460',' 00  0360','0540 030 00','0460 0300540','030  0300460',' 030 030030',' 030 030030 0','  02003002030','000200302030','03202120230',' 0322121200','  0111110','    0000']]
 ]
 const spots=[]
 // Walk the authored polylines once. A pickup must have a clear approach
 // from the road, including along the far bank after a river crossing.
 function scatter(tokens=false){
  let seed=17201
  const unit=()=>tokens?Math.random():((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const taken=[],avoid=new Map(),scale=WW/3840
  const index=(x,y)=>(x>>7)+256*(y>>7)
  function reserve(o){
   const id=index(o.x,o.y)
   if(!avoid.has(id))avoid.set(id,[])
   avoid.get(id).push(o)
  }
  for(const o of things)if(o.label||treeTypes.includes(o.type)||['mill','forge','tent','house','jail'].includes(o.type))reserve(o)
  for(const o of mobs)reserve(o)
  for(const [x,y] of [[482,1110],[2660,794],[933,2488],[720,440]])reserve({x:x*scale,y:y*scale,label:true})
  function near(x,y){
   const k=index(x,y)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const group=avoid.get(k+i+j*256)
    if(group)for(const o of group){
      const dx=x-o.x,dy=y-o.y
      if(dx*dx+dy*dy<55*55||Math.abs(dx)<49&&dy<0&&dy>-88)return true
    }
   }
   return false
  }
  function place(a,x,y,gap){
   x=Math.round(x);y=Math.round(y)
   if(solid(x,y,13)||bridgeAt(x,y,-14)||near(x,y))return false
   if(taken.some(o=>(o.x-x)**2+(o.y-y)**2<gap*gap))return false
   if(!tokens&&(road(x,y)||depth(x,y)>-22))return false
   if(solid(a.x,a.y)||!clear(a,{x,y}))return false
   taken.push({x,y})
   return true
  }
  const stride=tokens?675:329
  for(const trail of trails){
   let next=stride*(.17+.64*unit())
   for(let i=3;i<trail.length;i+=2){
    const x=trail[i-2],y=trail[i-1],dx=trail[i]-x,dy=trail[i+1]-y,length=Math.hypot(dx,dy)
    if(!length)continue
    while(next<length){
     const a={x:x+dx*next/length,y:y+dy*next/length}
     for(let t=0;t<8;t++){
      const shift=(unit()<.5?-1:1)*(tokens?trail[0]+44+unit()*110:trail[0]+9+unit()*67)
      if(place(a,a.x-dy*shift/length,a.y+dx*shift/length,stride*.63))break
     }
     next+=stride*(.76+unit()*.5)
    }
    next-=length
   }
  }
  return taken
 }
 // Thin the original candidate list without renumbering old pickup IDs.
 // Fill distant gaps first so short loops through a village cannot stock a pack.
 function spread(sites,limit){
   const gate={x:2880,y:1448}
   const occupied=things.filter(o=>o.resource||o.treat||o.reward)
   const pool=sites.filter(o=>dist(o,gate)>730).map(o=>({
     site:o,gap:occupied.reduce((gap,v)=>Math.min(gap,dist(o,v)),dist(o,gate))
   }))
   const selected=[]
   while(pool.length&&selected.length<limit){
     let best=0
     for(let i=1;i<pool.length;i++)if(pool[i].gap>pool[best].gap)best=i
     if(pool[best].gap<300)break
     const {site}=pool.splice(best,1)[0]
     selected.push(site)
     for(const o of pool)o.gap=Math.min(o.gap,dist(site,o.site))
   }
   return selected
 }
 function init(){
   if(spots.length)return
   const candidates=scatter().map((o,i)=>({...o,patch:i+1000}))
   for(const {x,y,patch} of spread(candidates,55)){
     const place=zone(x,y)
     const kind=depth(x,y)>-76||biome(x,y)===3&&patch%2?4:place==='Applecross'||place==='Briarwood'?3:biome(x,y)===4?2:biome(x,y)===3||place==='The Old Weald'||place==='The Crooked Parish'?1:0
     spots.push(add('resource',x,y,{resource:true,flat:true,kind,patch,label:(kind===2?'Mine ':'Pick ')+names[kind]}))
   }
 }
 function ready(o){return (G.harvest?.[o.patch]||0)<=(G.gathers||0)}
 function draw(c,o,t){
  const {x,y,kind}=o
  c.fillStyle='#183c4255';c.fillRect(x-7,y-2,15,3)
  if(!ready(o)){
   c.fillStyle='#37523c';c.fillRect(x-3,y-4,2,4);c.fillRect(x+1,y-3,2,3)
   return
  }
  const colors=art[kind],rows=colors[7]
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const color=colors[rows[j][i]]
   if(color){c.fillStyle=color;c.fillRect(x+i-7,y-rows.length+j,1,1)}
  }
  const pulse=(t+o.patch*1.314)%4.7
  if(pulse<.72){
   const h=Math.round(Math.sin(pulse*4.36)*2),a=x+(o.patch%2?6:-7),b=y-14-Math.round(6*pulse)
   c.fillStyle='#fffac4';c.fillRect(a-h,b,2*h+1,1);c.fillRect(a,b-h,1,2*h+1)
  }
 }
 const count=i=>G.pantry?.[i]||0
 function use(o){
  if(!ready(o))return toast('Gather elsewhere to let this patch recover.')
  const i=o.kind,first=!G.fieldNotes?.[i]
  G.gathers=(G.gathers||0)+1
  G.harvest??={};G.harvest[o.patch]=G.gathers+14
  G.pantry??={};G.pantry[i]=count(i)+1
  G.fieldNotes??={};G.fieldNotes[i]=true
  save();sound('loot')
  if(first)toast(i===0?'Brew a healing tonic at a campfire.':'Cook with '+names[i].toLowerCase()+' at a campfire.')
 }
 function log(){
  const active=G.buffTime>0&&recipes.find(r=>r[2]&&r[2]===G.buff)
  return (active?'<b>'+active[0]+'</b> · '+active[3]+' · '+Math.ceil(G.buffTime)+'s<br>':'')+names.map((name,i)=>name+' × '+count(i)).join(' · ')
 }
 function cook(index,confirmed=false){
  const [name,ingredients,buff,effect]=recipes[index]
  const missing=ingredients.filter(i=>!count(i))
  if(missing.length)return modal(name,missing.map(i=>'<b>'+names[i]+'</b><br>'+habitats[i]).join('<br><br>'),[['Recipes',craft]])
  if(buff&&G.buffTime>0&&!confirmed)return modal(name,'This will replace your active effect. '+effect+' for 3 minutes?',[['Prepare',()=>cook(index,true)],['Keep current effect',craft]])
  for(const i of ingredients)G.pantry[i]--
  if(buff){G.buff=buff;G.buffTime=180}
  else if(index===0)G.tonics++
  else if(index===1)G.tonics+=2
  else{G.tonics+=3;p.hp=maxLife()}
  sound('loot');save()
  modal(name,buff?effect+' for 3 minutes.<br><br>'+log():'You bottled '+(index===0?'one healing tonic':index===1?'two healing tonics':'three healing tonics and restored all your life')+'.<br>Each tonic restores 50 life. You now carry '+G.tonics+'.<br><br>'+log(),[['Recipes',craft]])
 }
 function craft(){
  modal('Campfire cooking',log()+'<br><br>Choose a recipe to make it or learn where to look for missing ingredients.',recipes.map(([name,ingredients,buff,effect],i)=>[(ingredients.every(j=>count(j))?'✓ ':'')+name+' · '+effect+(buff?' for 3 min':'')+'<br><small>'+ingredients.map(j=>names[j]).join(' + ')+'</small>',()=>cook(i)]))
 }
 return {init,ready,draw,use,craft,log,scatter,spread}
})()
