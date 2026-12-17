// The Bone Guild. Only hunters in the field can post a contract.
const Hunt=(()=>{
 const jobs=[
  {name:'The Whistling Pack',x:2864,y:5000,color:'#ffbd4f',waves:['HH','HHH'],
   giver:'Hunter Hal',art:'Fen',
   intro:'The kennel master’s been dead a fortnight. His children still hear him whistle beneath their window. Last night the hounds answered. Will you help me put them down?',
   rule:'Two packs of hounds. The last dog in each pack gains 45 life.',
   end:'The whistle on the smallest collar is carved from a man’s finger bone.'},
  {name:'The Orchard Debt',x:7400,y:2888,color:'#ff8179',waves:['KH','KKS'],
   giver:'Hunter Lysa',art:'Ada',
   intro:'They hanged a widow here for gathering her own windfalls. I buried her yesterday. The collectors are coming back for her son. Can you stop them?',
   rule:'The scribe who comes with the second band can heal the knights.',
   end:'In the collector’s ledger the widow is charged for one length of rope.'},
  {name:'The Glass Choir',x:10072,y:3820,color:'#68ecff',waves:['WWW','SWW','SS'],
   giver:'Brother Odo',art:'Nodles',
   intro:'I used to sing in that chapel. Now I hear dead voices in the glass. The scribes bind them there. Help me break their hold.',
   rule:'Face three waves of wisps and scribes. Each foe you defeat restores 18 stamina.',
   end:'One shard still hums. You carry it until the voice finishes the last verse.'},
  {name:'The Ferry Toll',x:13140,y:8500,color:'#b2ff70',waves:['K','K','K'],
   giver:'Hunter Vey',art:'Knight',
   intro:'Three brothers rowed six prisoners over the river. They came back alone in the prisoners’ coats. I’ve called them here to answer for it. Will you face them?',
   rule:'Three knight duels. Each brother is stronger. A green flame by Vey restores life between duels.',
   end:'Three coats hang on the ferryman’s line. Each has a name sewn inside.'},
  {name:'The Empty Wedding',x:6208,y:9600,color:'#ed9cff',waves:['HKK','SSW','KHWS'],
   giver:'Scout Mair',art:'Kit',
   intro:'My sister was to wed today. Her guests never reached the Bellworks. I’ve tracked the men who took them to this road. Can you fight?',
   rule:'Survive three waves. In the last wave, the scribe heals the other foes.',
   end:'You find the bride’s boots on a branch. Below them, a trail of bare footprints runs west.'}
 ]
 const letters={H:'Hound',K:'Knight',S:'Scribe',W:'Wisp'}
 const health={H:81,K:139,S:103,W:74}
 const state=()=>G.hunt||(G.hunt={})
 const wins=i=>state()['wins'+i]||0
 const active=()=>state().live||state().paused
 const known=i=>wins(i)>0||active()?.i===i||!!state()['met'+i]
 const reward=i=>wins(i)?12+i*3:36+i*10+(i>=2?Money.silvPerGold:0)
 const payout=i=>Money.label(reward(i))+' · 1 tonic'
 let flare=0
 function layout(j){
   let best=-Infinity,result
   // Search from the scaled landmark outwards. A full ring has 16 spawn slots.
   const labels=things.filter(t=>t.label&&Math.abs(t.x-j.x)<620&&Math.abs(t.y-j.y)<620)
   for(let r=0;r<=560&&192-r>best;r+=10){
    for(let dy=-r;dy<=r;dy+=10)for(let dx=-r;dx<=r;dx+=10){
     if(Math.abs(dx)!==r&&Math.abs(dy)!==r)continue
     const x=j.x+dx,y=j.y+dy,o={x,y}
     if(192-dist(o,j)<=best)continue
     if(!road(x,y)||solid(x,y,15)||mobs.some(m=>dist(o,m)<156)||labels.some(t=>dist(o,t)<55))continue
     const slots=[]
     for(let i=0;i<16;i++){
       const a=i*Math.PI/8
       for(let r=93;r>=45;r-=12){
         const t={x:Math.round(x+Math.cos(a)*r),y:Math.round(y+Math.sin(a)*r)}
         if(!solid(t.x,t.y,10)&&clear(o,t)){slots.push(t);break}
       }
     }
     const score=slots.length*12-dist(o,j)
     if(slots.length>=6&&score>best){best=score;result={...o,slots}}
    }
   }
   return result
 }
 function init(){
   jobs.forEach((j,i)=>{
     let q=layout(j)
     if(!q)throw Error('Bounty clearing missing '+i)
     if(G.tracking?.label===j.name)G.tracking=known(i)?{x:q.x,y:q.y,label:j.name}:null
     j.slots=q.slots
     j.o=add(j.art,q.x,q.y,{person:true,giver:j.giver,label:j.name,hunt:true,job:i})
   })
 }
 function track(i){
   const {x,y,label}=jobs[i].o
   G.tracking={x,y,label}
   save();toast('Tracking '+label)
 }
 function ids(a){
   return [...jobs[a.i].waves[a.wave]].map((_,k)=>'hunt:'+a.i+':'+a.wave+':'+k)
 }
 function spawn(a){
   const j=jobs[a.i],list=ids(a),slots=j.slots.slice(),used=[]
   list.forEach((id,k)=>{
     const code=j.waves[a.wave][k]
     const value=t=>Math.min(dist(p,t),...used.map(v=>dist(t,v)))
     slots.sort((x,y)=>value(y)-value(x))
     const pos=slots.shift()
     used.push(pos)
     if(G.slain.includes(id)||enemies.some(e=>e.id===id))return
     const base=a.i===3?226+92*a.wave:health[code]+a.i*9
     const hp=Math.round(base*(1+.15*Math.min(wins(a.i),4)))
     const foe=spawnEnemy(letters[code],pos.x,pos.y,id,'bounty',hp)
     const saved=a.foes?.[id]
     if(saved&&saved.hp>0)Object.assign(foe,saved)
   })
 }
 // Only despawn the actors when travelling. Keep the contract and its
 // G.slain IDs until the player gets paid or explicitly abandons the job.
 function clearActors(){
   for(let k=enemies.length-1;k>=0;k--)if(String(enemies[k].id).startsWith('hunt:'))enemies.splice(k,1)
   flare=0
 }
 function purge(){
   clearActors()
   G.slain=G.slain.filter(id=>!String(id).startsWith('hunt:'))
   delete state().live
   delete state().paused
 }
 function remember(a,foes){
   a.foes??={}
   for(const e of foes){
     const {id,hp,max,level,force,howled}=e
     if(hp>0)Object.assign(a.foes[id]??={},{hp,max,level,force,howled})
   }
 }
 function complete(a){
   return a.wave===jobs[a.i].waves.length-1&&ids(a).every(id=>G.slain.includes(id))
 }
 function cancel(){
   const a=active()
   if(!a)return
   if(complete(a))return finish(a)
   state()['left'+a.i]=true
   state()['met'+a.i]=true
   if(G.tracking?.label===jobs[a.i].name)G.tracking=null
   purge();save()
   toast('Hunt cancelled. Speak to '+jobs[a.i].giver+' to try again.')
 }
 function finish(a){
   if(a!==active()||!complete(a))return
   const j=jobs[a.i],pay=reward(a.i),xp=wins(a.i)?60:100,paid=payout(a.i)
   delete state()['left'+a.i]
   purge()
   state()['wins'+a.i]=wins(a.i)+1
   if(G.tracking?.label===j.name)G.tracking=null
   Money.credit(pay);G.tonics++;gain(xp);sound('loot');save()
   modal(j.name,j.end+'<br><br><b>Contract paid</b> · '+paid+'<br>Speak to '+j.giver+' to hunt again.')
 }
 function step(dt){
   const a=active()
   if(!a)return
   const j=jobs[a.i],range=dist(p,j.o)
   if(state().paused){
     if(range>195)return
     state().live=a;delete state().paused
     save();toast('Hunt resumed · '+j.name)
   }
   const remaining=ids(a).filter(id=>!G.slain.includes(id))
   if(a.i===2&&a.left>remaining.length)p.sp=Math.min(100,p.sp+(a.left-remaining.length)*18)
   a.left=remaining.length
   // A last blow can land beyond the clearing. Settle it before checking
   // distance, including on reload between fallen()'s save and this tick.
   if(!remaining.length&&a.wave===j.waves.length-1)return finish(a)
   if(range>273){
     remember(a,enemies.filter(e=>e.pack==='bounty'))
     clearActors()
     state().paused=a;delete state().live
     save();toast('Hunt paused · Return to '+j.giver+' to continue.')
     return
   }
   flare=Math.max(0,flare-dt)
   if(a.delay>0){
     if(a.flame&&range<33){
       p.hp=Math.min(maxLife(),p.hp+27);sound('loot');a.flame=false
       save();toast('The green flame restores up to 27 life.')
     }
     a.delay-=dt
     if(a.delay>0)return
     a.flame=false
   }
   if(!remaining.length){
     a.wave++;a.left=0;a.delay=2.8;a.flame=a.i===3;a.foes={}
     toast(a.flame?'Touch the green flame to heal.':'Next band approaching · '+(a.wave+1)+' / '+j.waves.length)
     save();return
   }
   let foes=enemies.filter(e=>remaining.includes(e.id))
   if(foes.length<remaining.length){spawn(a);return}
   if(a.i===0&&foes.length===1&&!foes[0].howled){
     const e=foes[0];e.howled=true;e.max+=45;e.hp+=45;toast('The last hound howls. +45 life')
   }
   if((a.i===1||a.i===4)&&foes.some(e=>e.name==='Scribe')&&(a.pulse=(a.pulse||0)-dt)<=0){
     a.pulse=1;flare=.3
     for(const e of foes)if(e.name!=='Scribe')e.hp=Math.min(e.max,e.hp+13)
   }
   remember(a,foes)
 }
 function entries(){
   const a=active(),rows=[]
   jobs.forEach((j,i)=>{
     const live=a?.i===i,left=state()['left'+i]
     if(!live&&!left&&!wins(i))return
     const status=live?(state().paused?'Paused':'Bounty')+' · Wave '+(a.wave+1)+' / '+j.waves.length+' · '+(state().paused?'Return to ':'')+j.giver:(left?'Cancelled':'Completed')+' · '+j.giver+(wins(i)>1?' · '+wins(i)+' wins':'')
     rows.push({title:j.name,live,status,open:()=>info(i,false)})
   })
   return rows
 }
 function log(){
   const a=active()
   return '<b>Bone Guild · '+jobs.filter((j,i)=>wins(i)).length+' / 5</b><br>'+(a?jobs[a.i].name+' · band '+(a.wave+1)+' / '+jobs[a.i].waves.length:'Speak to a guild hunter in person to learn about a bounty.')
 }
 function menu(){
   const buttons=[]
   jobs.forEach((j,i)=>{
    if(known(i))buttons.push([(wins(i)?'✓ ':'')+j.name+' · '+zone(j.o.x,j.o.y),()=>info(i,false)])
   })
   if(G.tracking)buttons.push(['Stop tracking',()=>{G.tracking=null;save()}])
   if(active())buttons.push(['Abandon the current hunt',cancel])
   buttons.push(['Quest log',journal])
   modal('Bounties',log(),buttons)
 }
 function use(o){
   if(!o.person||!inRange(o))return
   const i=o.job,j=jobs[i],live=active()?.i===i
   if(!known(i)){state()['met'+i]=true;save()}
   const line=live?'I’ll keep watch here. If you need to leave, we can finish this when you get back.':wins(i)?'More trouble on the road. The guild can spare '+Money.label(reward(i))+' if you’ll take another watch.':j.intro
   travellerSpeech(o,line,[[live?'Current hunt':'Bounty · '+j.name,()=>info(i,true)]])
 }
 function info(i,here){
   const j=jobs[i],a=active(),buttons=[]
   if(!known(i)||here&&!inRange(j.o))return
   if(a?.i===i){
     if(!here)buttons.push(['Track '+j.giver,()=>track(i)])
     buttons.push(['Abandon this hunt',cancel])
   }
   else if(here&&!a)buttons.push(['Accept · Begin the hunt',()=>{
     if(!inRange(j.o)||active())return
     purge();delete state()['left'+i];state().live={i,wave:0,left:0}
     track(i);spawn(active());save();sound('talk')
   }])
   else if(!here)buttons.push(['Track '+j.giver,()=>track(i)])
   if(!here)buttons.push(['All bounties',menu],['Quest log',journal])
   else buttons.push(['Trade',()=>Treats.shop(j.giver)])
   modal(j.name,'<b>'+j.giver+'</b> · '+zone(j.o.x,j.o.y)+'<br><br>'+j.rule+'<br><br><b>'+payout(i)+'</b> · '+wins(i)+' cleared.<br>'+(a?.i===i?'Wave '+(a.wave+1)+' / '+j.waves.length+(state().paused?' · Return to '+j.giver+' to continue.':' · You can leave and return to this wave.'):a&&a.i!==i?'Finish or abandon your other hunt first.':here?'You can leave and return to finish the hunt.':'Speak to '+j.giver+' in person to begin.'),buttons)
 }
 function draw(c,o,t){
   const a=active(),live=a?.i===o.job
   c.save();c.translate(o.x,o.y)
   if(!live){
     c.fillStyle='#391520';c.beginPath();c.moveTo(-6,-57);c.lineTo(6,-57);c.lineTo(6,-49);c.lineTo(0,-44);c.lineTo(-6,-49);c.closePath();c.fill()
     c.strokeStyle='#f9d987';c.lineWidth=1;c.stroke()
     c.fillStyle=wins(o.job)?'#997154':'#b73529';c.fillRect(-5,-56,10,6)
     c.fillStyle='#ffe4b5';c.fillRect(-.8,-55,1.6,4);c.fillRect(-.8,-50,1.6,1.5)
   }
   const hue='#82ff60'
   function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   if(live&&a.flame){
     c.strokeStyle=hue;c.lineWidth=2;c.beginPath();c.arc(0,0,33,0,Math.PI*2);c.stroke()
   }
   if(live&&flare>0)for(const e of enemies)if(e.pack==='bounty'&&e.name!=='Scribe'){
     const x=e.x-o.x,y=e.y-o.y-30
     box(x-3,y,7,2,'#a3ff7d');box(x,y-3,2,8,'#a3ff7d')
   }
   c.restore()
 }
 return {draw,menu,init,step,log,use,entries}
})()
