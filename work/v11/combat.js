const Combat = (() => {
// Distances are measured at the actors' feet. The silhouettes for damage
// checks and warnings come from the same set of shapes.
const combatArt = (() => {
 const tau = Math.PI*2
 const circle = (x,y,r,hole=0) => ({x,y,r,hole})
 const lane = (x,y,a,len,w) => ({x,y,a,len,w})
 function contains(z,o){
   const dx=o.x-z.x,dy=o.y-z.y
   if(z.r){
     const d2=dx*dx+dy*dy
     return d2<=z.r*z.r && d2>=z.hole*z.hole
   }
   const ahead=dx*Math.cos(z.a)+dy*Math.sin(z.a)
   return ahead>=0 && ahead<=z.len && Math.abs(dx*Math.sin(z.a)-dy*Math.cos(z.a))<=z.w
 }
 function warn(c,z,t){
   c.save()
   c.translate(Math.round(z.x),Math.round(z.y))
   if(!z.r)c.rotate(z.a)
   const burst=t>=1
   function trace(k){
     c.beginPath()
     if(z.r){
       let r=z.hole+(z.r-z.hole)*k
       c.arc(0,0,r,0,tau)
       if(z.hole){c.moveTo(z.hole,0);c.arc(0,0,z.hole,0,tau,true)}
     }else c.rect(0,-z.w*k,z.len,2*z.w*k)
   }
   trace(1)
   c.fillStyle=burst?'#fff4ba99':'#e826474a'
   c.fill()
   c.strokeStyle=burst?'#fffbd2':'#8a112d'
   c.lineWidth=2
   c.stroke()
   if(!burst){
     trace(t)
     c.fillStyle='#fe284c44'
     c.fill()
     c.strokeStyle=t>.78?'#fffcc8':'#ffb16a'
     c.lineWidth=1
     c.stroke()
     c.fillStyle='#fff5c5'
     if(z.r&&!z.hole){
       c.fillRect(-1,-5,2,6)
       c.fillRect(-1,3,2,2)
     }else if(z.len){
       for(let x=12;x<z.len-4;x+=22){
         c.fillRect(x-2,-3,2,2);c.fillRect(x,-1,2,2);c.fillRect(x-2,1,2,2)
       }
     }
   }
   c.restore()
 }
 // Tapered crescent. A second blade of light separates the moving tip from the trail.
 function slash(c,x,y,a,t,r,reverse,gold){
   c.save()
   c.translate(Math.round(x),Math.round(y)-12)
   c.rotate(a)
   if(reverse)c.scale(1,-1)
   let end=-1.4+3.4*(1-(1-t)**3)
   let start=Math.max(-1.55,end-2.75*(1-t**3))
   c.globalAlpha=Math.min(1,(1-t)*4)
   for(let [hue,shift,width] of [[gold?'#ff8834':'#0adcc8',-2,10],['#fffce0',1,5]]){
     c.fillStyle=hue;c.beginPath()
     let R=r+shift
     c.arc(0,0,R,start,end)
     for(let i=12;i>=0;i--){
       let q=i/12,u=start+(end-start)*q,dist=R-Math.sin(q*2.8)*width
       c.lineTo(Math.cos(u)*dist,Math.sin(u)*dist)
     }
     c.fill()
   }
   c.restore()
 }
 return {circle,lane,contains,warn,slash}
})()
const {circle,lane,contains,warn,slash}=combatArt
const tau=2*Math.PI
const duration=k=>{
 const base=spellFor(k)?.[2]||({' ': .51,q:1.2})[k]||1
 if(k==='j'&&lesson('flurry'))return base*.8
 if(k==='t')return base-(lesson('surge')?4:lesson('echo')?3:0)
 return base
}
const cost=()=>30-(G.charm==='hare'?8:0)-(G.aid.includes('rebel')?4:0)
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
const offset=(o,a,r)=>({x:o.x+r*Math.cos(a),y:o.y+r*Math.sin(a)})
const tint={steel:'#70fff0',frost:'#8dd9ff',ember:'#ffad44',thorn:'#9eff68'}
let ball=null
let timers={},effects=[],rolling=0,rollDir=0,iFrames=0,energyWait=0,shake=0,combo=0,chain=0,
    bite=0,clock=0,freeze=0,buffer=null,brain=new WeakMap(),heroSwing=null
function reset(){
 ward=bones=inspire=shade=spectralTick=0;timers={};effects=[];rolling=iFrames=energyWait=shake=combo=chain=bite=clock=freeze=0
 ball=null
 buffer=heroSwing=null;brain=new WeakMap();p.attack=0
}
function cd(k){return timers[k]||0}
function fx(kind,o,life,extra){
 effects.push({kind,x:o.x,y:o.y,t:0,life,...extra})
}
function pop(o,text,col,large=false){
 fx('num',o,.77,{text,col,large,y:o.y-(o.name==='Warden'?68:39),vx:(Math.random()-.5)*27})
}
function sparks(o,col,n=8,a=Math.random()*tau){
 for(let j=0;j<n;j++){
   const d=a+(Math.random()-.5)*4.2,v=30+Math.random()*100
   fx('spark',o,.17+Math.random()*.25,{y:o.y-14,col:j%3===0?'#fffcdc':col,vx:Math.cos(d)*v,vy:Math.sin(d)*v-38,size:1+Math.round(Math.random()*2)})
 }
}
function pulse(o,r,col){
 fx('pulse',o,.29,{r,col})
}
function recover(h,show=true){
 const n=Math.max(0,Math.min(maxLife()-p.hp,h))
 p.hp+=n
 if(show&&n>0)pop(p,'+'+Math.ceil(n),'#aaff67')
}
function mind(e){
 if(!brain.has(e))brain.set(e,{mode:'idle',cd:.28+Math.random()*.5,turn:0,t:0,fire:0,burn:0,ice:0,stun:0,flash:0,phase:1})
 return brain.get(e)
}
function hurt(e,n,col,heavy=false){
 const b=mind(e)
 if(e.hp<=0)return
 if(e.name==='Warden'){
   if(b.mode==='cast')n=Math.max(1,Math.round(n*.22))
   else if(b.open>0)n=Math.round(n*1.45)
 }
 if(lesson('execution')&&e.hp<e.max/3)n=Math.round(n*1.5)
 const bonus=Armory.stats()
 if(bonus.crit&&Math.random()*100<bonus.crit){n=Math.round(n*1.5);col='#ffda69';heavy=true}
 if(bonus.leech){
   G.leechCredit=(G.leechCredit||0)+Math.min(n,e.hp)*bonus.leech
   if(G.leechCredit>=100){recover(Math.floor(G.leechCredit/100),false);G.leechCredit%=100}
 }
 e.hp=Math.max(0,e.hp-n)
 if(b.distracted){b.distracted=0;b.mode='chase'}
 if(b.asleep){b.asleep=false;b.stun=0;b.ice=0}
 b.flash=.1
 if(b.mode==='idle')b.mode='chase'
 pop(e,n,col,heavy)
 sparks(e,col,heavy?13:5,angle(p,e))
 if(e.hp<=0){
   pulse(e,25,'#ffce63');sparks(e,'#ffd163',16)
   fallen(e)
 }
}
function take(n){
 if(iFrames>0||p.hp<=0)return false
 if(defend())return false
 const hit=Math.max(1,Math.round(n*(1-Armory.stats().guard/100)*(G.charm==='oak'?.8:1)*(G.pet==='Dobby'?.8:1)))
 p.hp=Math.max(0,p.hp-hit)
 pop(p,'−'+hit,'#ff766b',true);sparks(p,'#ff4c53',13)
 pulse(p,27,'#ff6359');shake=3.7;G.job==='mage'?MageAudio.play('hurt'):sound('hit');iFrames=.47
 if(p.hp<=0){
   sound('death');reset();died()
   return true
 }
 return false
}
function strike(special){
 const step=special?0:chain>0?combo%3+1:1
 const finisher=step===3
 const r=special?(lesson('sweep')?96:74):[0,50,52,58][step]+(lesson('reach')?12:0)
 const tintBlade=tint[G.weapon]||tint.steel
 const color=special?'#98fff6':finisher?'#ffcf57':tintBlade
 let nearest=null,closest=Infinity
 const nearby=combatants().filter(e=>{
   if(e.hp<=0||dist(p,e)>r||!clear(p,e))return false
   const weight=dist(p,e)-Math.cos(angle(p,e)-p.dir)*11
   if(weight<closest){nearest=e;closest=weight}
   return true
 })
 if(!special)nearest=Sight.pick(nearby,nearest)
 if(nearest)p.dir=angle(p,nearest)
 else if(Sight.ray()!==null)p.dir=Sight.ray()
 timers[special?'k':'j']=special?duration('k'):finisher?.41:duration('j')
 if(special)timers.j=.34
 else {combo=step;chain=.93}
 const life=special?.34:finisher?.26:.21
 heroSwing={life,t:0};p.attack=.01
 fx('slash',p,life,{a:p.dir,r,reverse:step===2,gold:finisher})
 if(special){
   fx('slash',p,life,{a:p.dir+Math.PI,r,reverse:false,gold:false})
   pulse(p,r,'#a2ffff')
   for(let i=0;i<12;i++)sparks(offset(p,i*tau/12,r-15),color,2,i*tau/12)
 }
 sound(nearest?'hit':'swing')
 if(special&&G.charm==='echo')recover(10)
 if(!nearest)return
 shake=special?2.8:finisher?2:1
 freeze=finisher||special?.046:.023
 let healed=0
 for(const e of nearby){
   const a=angle(p,e)
   if(!special&&Math.cos(a-p.dir)<-.14)continue
   const b=mind(e)
   const crit=G.charm==='wolf'&&Math.random()<.24
   const damage=Math.round(power()*(special?2:finisher?1.8:step===2?1.15:1)*(crit?1.65:1))+attributes().strength
   if(G.weapon==='ember'){b.fire=Math.max(b.fire,2.2);b.dot=Math.max(b.dot||0,Math.ceil(power()*.19))}
   if(G.weapon==='frost')b.ice=2.8
   if(special&&lesson('spin'))healed+=5
   if(finisher&&lesson('rend')){b.fire=3;b.dot=Math.ceil(power()*.24)}
   if(e.name!=='Warden'&&special){
     b.stun=lesson('stagger')?1.5:.64;b.mode='chase';b.cd=.25;e.attack=0
     move(e,Math.cos(a)*8,Math.sin(a)*8)
   }
   hurt(e,damage,crit?'#ffb64b':color,crit||finisher||special)
   if(G.favor)healed+=2
 }
 if(finisher){
   timers.k=Math.max(0,cd('k')-(lesson('fury')?3:1))
   if(G.weapon==='thorn')healed+=7
 }
 if(G.charm==='echo'&&finisher)p.sp=Math.min(100,p.sp+18)
 if(healed)recover(healed,healed>=5)
 if(G.pet==='Cokie'&&bite<=0&&nearest.hp>0){
   bite=1.3
   fx('fang',nearest,.34,{})
   hurt(nearest,Math.ceil(power()*.8),'#ffd293')
 }
}
let ward=0,bones=0,inspire=0,shade=0,spectralTick=0
function targets(from,r,includeWild=true){
 return (includeWild?combatants():enemies).filter(e=>e.hp>0&&dist(from,e)<=r&&clear(from,e)).sort((a,b)=>dist(from,a)-dist(from,b))
}
function beam(a,b,col,bend=0){
 fx('beam',a,.23,{dx:b.x-a.x,dy:b.y-a.y,bend,col})
 sparks(b,col,6)
}
function shadePosition(i=0){return {x:p.x+cos(clock*3+i*Math.PI)*18,y:p.y-20+sin(clock*4+i*Math.PI)*5}}
function classStep(dt){
 ward-=dt;inspire-=dt
 if(shade>0){
   shade-=dt;spectralTick-=dt
   if(spectralTick<=0){
     for(let i=0;i<(lesson('twins')?2:1);i++){
       const foe=targets(p,lesson('haunt')?196:145,false)[0]
       if(foe){beam(shadePosition(i),foe,'#b4f2ed');hurt(foe,Math.floor(power()*(lesson('fang')?1:.74)),'#b4f2ed');spectralTick=1}
     }
   }
 }
}
function defend(){
 if(ward<=0)return false
 if(G.job==='warrior'){
   const r=lesson('retort')?180:90
   ward=0;pulse(p,r,'#ffcd73');sound('hit')
   for(const foe of targets(p,r))hurt(foe,Math.round(power()*(lesson('retort')?4.5:3)),'#ffcb4e',true)
 }else{
   if(lesson('knit'))recover(8)
   if(lesson('splinter')){pulse(p,95,'#daf4da');for(const foe of targets(p,95))hurt(foe,power()*2,'#c3edeb',true)}
   if(--bones<=0)ward=0
 }
 pop(p,'Block','#ffedb4');iFrames=lesson('rampart')?2.48:.48
 return true
}
function spellArt(c){
 if(ward>0||inspire>0){
   const count=inspire>0?4:bones||3
   for(let i=0;i<count;i++){
     const a=clock*4+i*tau/count
     text(c,p.x+20*cos(a),p.y-18+11*sin(a),inspire>0?'♪':bones?'✦':'◆',school().color,true)
   }
 }
 if(shade>0){
   c.save();c.globalAlpha=.85
   if(shadeCanvas?.naturalWidth)for(let i=0;i<(lesson('twins')?2:1);i++){
    const pos=shadePosition(i)
    c.drawImage(shadeCanvas,Math.round(pos.x)-13,Math.round(pos.y)-29,27,27)
   };c.restore()
 }
}
let shadeCanvas
function cast(k){
 const idx=spellKeys.indexOf(k),job=G.job
 if(idx<0||!knowsSkill(idx)||rolling>0||cd(k)>0||cd('j')>.15)return
 if(job==='warrior'&&idx<2)return
 const [title,,delay]=spellFor(k)
 const col=school().color
 const reach=idx>=4?(job==='warrior'?(k==='v'?153:114):attackRange()):0
 const near=reach?(k==='e'?[]:targets(p,reach)):targets(p,k==='j'?attackRange():job==='bard'?118:job==='necromancer'?134:attackRange())
 const radius=lesson('rime')?146:104
 const aim=Sight.pick(near,near.includes(hover)?hover:near.find(e=>Math.cos(angle(p,e)-p.dir)>.35)||near[0])
 if(aim)p.dir=angle(p,aim)
 else if(Sight.ray()!==null)p.dir=Sight.ray()
 timers[k]=duration(k)*(k==='j'&&inspire>0?.5:1)
 if(k!=='j'){timers.j=Math.max(.24,cd('j'));pop(p,title,col)}
 heroSwing={life:.24,t:0};p.attack=.01
 if(!aim&&(k==='j'||k==='v'||job==='mage'&&(k==='k'||k==='t'))){
   const reach=job==='warrior'?86:Math.min(105,attackRange())
   let end=offset(p,p.dir,reach)
   for(let d=4;d<=reach;d+=4){
     const probe=offset(p,p.dir,d)
     if(solid(probe.x,probe.y)){end=offset(p,p.dir,d-4);break}
   }
   beam(p,end,col,job==='mage'?-13:job==='bard'?10:0)
   if(k!=='j')pulse(end,31,col)
   if(job==='mage')MageAudio.play(k,[end.x-p.x])
   else sound(job==='warrior'?'swing':job==='bard'?'middle':'low')
   return
 }
 const hit=(e,m,heavy=false)=>{
   if(e.hp<=0)return
   const b=mind(e)
   if(G.weapon==='ember'){b.fire=Math.max(b.fire,2.2);b.dot=Math.max(b.dot||0,Math.ceil(power()*.19))}
   if(G.weapon==='frost')b.ice=Math.max(b.ice,2.8)
   const crit=G.charm==='wolf'&&Math.random()<.24
   if(lesson('shatter')&&b.ice>0)m*=1.4
   hurt(e,Math.max(1,Math.round(power()*m*(crit?1.65:1))+(job==='warrior'?attributes().strength:attributes().intellect)),crit?'#ffe06f':col,crit||heavy)
   if(G.favor)recover(2,false)
 }
 if(idx>=4)return advancedCast(k,job,reach,near,aim,hit,col)
 if(k==='j'){
   combo=chain>0?combo%3+1:1;chain=lesson('rhythm')?3:1.25
   const boost=combo===3?(lesson('crescendo')?2:1.55):1
   if(combo===3){
     timers.k=Math.max(0,cd('k')-(lesson('fury')?3:1))
     if(G.weapon==='thorn')recover(7)
     if(G.charm==='echo')p.sp=Math.min(100,p.sp+18)
   }
   if(job==='mage'){
     const b=mind(aim),bonus=lesson('flare')&&b.fire>0?1.25:1
     b.fire=lesson('coals')?4:2;b.dot=Math.ceil(power()*.18)*(lesson('sear')?2:1)
     beam(p,aim,'#ff8a38',-13);hit(aim,1.1*boost*bonus);MageAudio.play(k,[aim.x-p.x],combo)
     if(lesson('wildfire')&&combo===3){
       pulse(aim,68,'#ffa645')
       for(const e of targets(aim,68))if(e!==aim)hit(e,1.1)
     }
   }else if(job==='bard'){
     for(const foe of near)if(Math.cos(angle(p,foe)-p.dir)>(lesson('stage')?-.05:.36)){
       beam(p,foe,col,10);hit(foe,.94*boost)
       if(inspire>0&&lesson('harmony'))recover(3,false)
       if(combo===3&&lesson('encore')&&foe.hp>0){beam(p,foe,col,-12);hit(foe,.5*boost)}
       fx('num',foe,.48,{text:'♪',col,large:true,y:foe.y-21,vx:7})
     }
     sound(['low','middle','high'][combo-1])
   }else{
     beam(aim,p,'#b5ff85',-12);hit(aim,1.15*boost*(lesson('hunger')&&p.hp<maxLife()/2?1.35:lesson('overflow')&&p.hp>.85*maxLife()?1.4:1));recover(lesson('sip')?5:3);sound('low')
   }
   if(G.pet==='Cokie'&&bite<=0&&aim.hp>0){bite=1.3;fx('fang',aim,.34,{});hurt(aim,Math.ceil(power()*.8),'#ffd293')}
   return
 }
 if(k==='k'&&G.charm==='echo')recover(10)
 pulse(p,k==='k'?44:radius,col);sparks(p,col,14)
 if(job!=='mage')sound(job==='bard'?'loot':job==='necromancer'?'low':'hit')
 if(job==='warrior'){
   if(k==='r'){ward=lesson('stand')?7:4;bones=0}
   else{p.sp=100;recover(maxLife()*.35)}
 }else if(job==='mage'){
   const landings=[]
   if(k==='k'){
     const list=[aim,...near.filter(e=>e!==aim)]
     const shots=lesson('skyfall')?6:lesson('comet')?4:3
     for(let i=0;i<shots;i++){
       const active=list.filter(e=>e.hp>0);if(!active.length)break
       const e=active[i%active.length];beam(p,e,col,(i-(shots-1)/2)*19)
       if(lesson('cold'))mind(e).ice=Math.max(2,mind(e).ice)
       landings.push(e.x-p.x);hit(e,1.14)
     }
   }else if(k==='r'){
     if(lesson('glaze'))iFrames=1.5
     for(const e of targets(p,radius)){
       const b=mind(e);b.ice=4
       if(e.name!=='Warden'){b.stun=2;b.mode='chase';e.attack=0}
       hit(e,1.35)
     }
   }else{
     let from=p,to=aim,seen=new Set()
     for(let i=0;i<5&&to;i++){
       landings.push(to.x-p.x);seen.add(to);beam(from,to,'#deefff',i%2?17:-17);hit(to,3-i*.38,true)
       from=to;to=targets(from,108).find(e=>!seen.has(e))
     }
   }
   MageAudio.play(k,landings)
 }else if(job==='bard'){
   if(k==='k'){
     pulse(p,118,col)
     for(const target of near){beam(p,target,col,8);hit(target,1.55,true)}
     inspire=lesson('verse')?6:4;recover(lesson('mend')?30:15);if(lesson('breath'))p.sp=100}
   if(k==='r')for(const e of near){
     const b=mind(e);b.ice=lesson('hush')?5:3;if(lesson('dream'))recover(7,false)
     if(e.name!=='Warden'){b.stun=b.ice;b.asleep=true;b.mode='chase';e.attack=0}
     pop(e,e.name==='Warden'?'Slow':'Zzz',col)
   }
   if(k==='t')for(const e of near){
     const a=angle(p,e)
     if(e.name!=='Warden')move(e,cos(a)*33,sin(a)*33)
     hit(e,lesson('wake')&&mind(e).ice>0?5:2.5,true);recover(6,false)
   }
 }else{
   if(k==='k'){
     shade=lesson('linger')?10:8;spectralTick=aim?1:0
     if(aim){beam(aim,p,col,12);hit(aim,1.6,true)}
     if(!shadeCanvas){shadeCanvas=new Image();shadeCanvas.src=spellIcon('necromancer',1)}
   }
   if(k==='r'){ward=lesson('shell')?12:7;bones=3}
   if(k==='t')for(const e of near){beam(e,p,col,-12);hit(e,e.hp<e.max*(lesson('reap')?.7:.5)?4:2,true);recover(9,false)}
 }
}

function advancedCast(k,job,reach,near,aim,hit,col){
 const warrior=job==='warrior',mage=job==='mage',bard=job==='bard'
 if(k==='e'){
   const span=warrior?2:mage||bard?1.5:1
   iFrames=Math.max(iFrames,span)
   if(warrior||mage)timers.r=0
   else if(bard){timers[' ']=0;p.sp=100}
   else recover(Math.ceil((maxLife()-p.hp)/2))
   for(let i=0;i<6;i++)beam(offset(p,i*tau/6,25),offset(p,(i+1)*tau/6,25),col,4)
   pulse(p,48,col);sparks(p,col,18)
   if(mage)MageAudio.play('r')
   else sound(bard?'high':'bell')
   return
 }
 if(k==='v'){
   if(warrior){
     const line=near.filter(e=>Math.cos(angle(p,e)-p.dir)>0&&Math.abs(Math.sin(angle(p,e)-p.dir)*dist(p,e))<=17)
     if(line.length)beam(p,line[line.length-1],col)
     else beam(p,offset(p,p.dir,reach),col)
     for(const e of line){hit(e,2.6,true);interrupt(e,1)}
   }else if(mage){
     const fire='#ff934c'
     beam({x:aim.x-48,y:aim.y-94},aim,fire,12);pulse(aim,65,fire)
     for(const e of near)if(e===aim||dist(aim,e)<=65&&clear(aim,e)){
       const b=mind(e)
       b.fire=Math.max(b.fire,4);b.dot=Math.max(b.dot||0,Math.ceil(power()*.25))
       hit(e,e===aim?2.65:1.7,true)
     }
     MageAudio.play('j',[aim.x-p.x],3)
   }else if(bard){
     beam(p,aim,col,14);pulse(aim,45,col)
     hit(aim,mind(aim).mode==='cast'?5:2.5,true);interrupt(aim,.7)
   }else{
     beam(aim,p,col,14);fx('fang',aim,.34,{})
     if(shade>0)beam(shadePosition(),aim,'#b4f2ed',-13)
     hit(aim,shade>0?4:2,true);recover(12)
   }
   if(!mage)sound(warrior?'hit':bard?'bell':'low')
   return
 }
 // Use one snapshot for the whole finisher. Life returned on hit must not
 // reduce the Reaping multiplier halfway through a group.
 const missing=1-p.hp/maxLife()
 pulse(p,reach,col);sparks(p,col,22);shake=2.3
 if(warrior){timers.k=0;p.sp=100}
 else if(bard)recover(25)
 else if(!mage)timers.k=0
 for(const e of near){
   if(warrior||mage)beam({x:e.x,y:e.y-105},e,mage?'#fff598':col)
   else beam(p,e,col,24)
   pulse(e,26,col)
   if(bard)pop(e,'♪',col,true)
   hit(e,warrior?5.5:mage?(mind(e).fire>0?6:4):bard?(inspire>0?7:3.5):3.8*(1+missing),true)
 }
 if(mage)MageAudio.play('t',near.slice(0,5).map(e=>e.x-p.x))
 else if(bard)sound('level')
 else{
   for(let i=0;i<2;i++)fx('slash',p,.39,{a:p.dir+i*Math.PI,r:reach,reverse:!!i,gold:warrior})
   sound(warrior?'hit':'low')
 }
 function interrupt(e,seconds){
   if(e.name==='Warden'||e.hp<=0)return
   const b=mind(e)
   b.stun=Math.max(b.stun,seconds);b.mode='chase';b.cd=.3;e.attack=0
 }
}

function action(k){
 if(p.hp<=0)return
 if(k==='q'){
   if(cd(k)>0)return
   if(!G.tonics)return toast('No tonics left.')
   if(p.hp>=maxLife())return toast('Already at full health.')
   timers.q=duration(k);G.tonics--;recover(50);sound('loot');pulse(p,25,'#8bff91');sparks(p,'#80ff80')
   return
 }
 if(k===' '){
   if(cd(k)>0||p.sp<cost())return
   buffer=null;timers[k]=duration(k);p.sp-=cost();energyWait=.52
   rolling=.19;rollDir=Sight.dodge();iFrames=Math.max(iFrames,.255)
   sound('roll')
   return
 }
 if(G.job!=='warrior'||spellKeys.indexOf(k)>=2)return cast(k)
 if(k!=='j'&&k!=='k')return
 const wait=Math.max(cd(k),rolling,cd('j'))
 if(wait>0){
   if(wait<=.15)buffer={k,t:.18}
   return
 }
 buffer=null;strike(k==='k')
}
function trainingFight(e){
 if(e.name==='Warden'||e.elite||G.below)return false
 if(e.pack==='Dobby'&&G.step<=chapter('Dobby'))return true
 if(e.pack==='forge'&&G.step<=chapter('forge'))return true
 return !e.pack&&G.step<=chapter('Dobby')&&G.slain.length<2
}
function windupNearby(e){
 return enemies.some(other=>{
   if(other===e||other.hp<=0||dist(other,p)>200)return false
   const state=brain.get(other)
   return state?.mode==='cast'||state?.mode==='lunge'
 })
}
// A cast locks the warning in place. During the cast the creature cannot retarget.
function prepare(e,b){
 const a=angle(e,p),l=dist(e,p)
 let zones=[],wind=.62,pain=12,cool=1,travel=0,caption=''
 e.dir=a
 if(e.name==='Hound'){
   travel=Math.min(92,l+13)
   zones=[lane(e.x,e.y,a,travel+8,14)];wind=.56;pain=10;cool=1.15
 }else if(e.name==='Knight'){
   const m=offset(e,a,15)
   zones=[circle(m.x,m.y,38)];wind=.71;pain=16;cool=.94
 }else if(e.name==='Scribe'){
   zones=[circle(p.x,p.y,32)]
   if(b.turn%2)for(const k of [-1,1]){
     const m=offset(p,a+k*Math.PI/2,63)
     zones.push(circle(m.x,m.y,27))
   }
   wind=.95;pain=14;cool=1.43
 }else if(e.name==='Wisp'){
   zones=[lane(e.x,e.y,a,195,12)];wind=.69;pain=11;cool=1.34
 }else{
   const phase=b.phase
   wind=[0,1.07,.93,.83][phase];pain=19+phase*2;cool=[0,1,.84,.68][phase]
   const kind=b.turn%(phase+2)
   if(kind===0){
     caption='The Iron Bars'
     for(let i=-2;i<=2;i++){
       const from=offset(offset(p,a+Math.PI/2,i*91),a,-133)
       zones.push(lane(from.x,from.y,a,266,18))
     }
   }else if(kind===1){
     caption='The Red Seal'
     zones=[circle(p.x,p.y,49)]
     if(phase>1)for(let i=0;i<5;i++){
       const m=offset(p,i*tau/5+a,86)
       zones.push(circle(m.x,m.y,27))
     }
   }else if(kind===2){
     caption='The Flood Ring'
     zones=[circle(e.x,e.y,161,42)]
   }else if(kind===3){
     caption='The Final Stroke'
     for(let i=0;i<2;i++){
       const u=a+i*Math.PI/2,m=offset(p,u,-173)
       zones.push(lane(m.x,m.y,u,346,19))
     }
   }else{
     caption='The King’s Hand'
     zones=[circle(e.x,e.y,70)]
     for(let i=0;i<8;i++)zones.push(lane(e.x,e.y,a+i*tau/8,184,11))
   }
 }
 // Later foes alter their patterns, keeping the warning area visible.
 if(e.name!=='Warden'){
   const veteran=e.elite||e.level>=8
   if(veteran&&b.turn%2===1){
     if(e.name==='Knight')zones=[circle(e.x,e.y,57,18)]
     if(e.name==='Wisp')for(const turn of [-.35,.35])zones.push(lane(e.x,e.y,a+turn,178,11))
     if(e.name==='Hound'){travel=Math.min(108,l+24);zones=[lane(e.x,e.y,a,travel+8,19)]}
     if(e.name==='Scribe'&&e.level>=14)zones.push(circle(e.x,e.y,49))
     wind+=.09
   }
   if(e.level>=15)cool*=e.level>29?.74:.86
 }
 const practice=trainingFight(e)
 if(practice){
   wind=Math.max(1.1,wind*1.52)
   cool=Math.max(1.85,cool*1.47)
   pain*=.76
   G.combatLessons??={}
   const lesson=e.name==='Hound'?'lane':'area'
   if(!G.combatLessons[lesson]){
     G.combatLessons[lesson]=true
     const footwork=matchMedia('(pointer:coarse)').matches?'Use Roll':'Press Space to roll'
     toast(lesson==='lane'?'Watch the red lane. '+footwork+' sideways.':'Leave the red area, then attack while the guard recovers.')
   }
 }
 b.turn++
 b.cast={zones,wind,pain,cool,travel,caption,a,practice}
 b.mode='cast';b.t=0
}
function tickEnemy(e,dt){
 const b=mind(e),boss=e.name==='Warden'
 e.moving=false;e.attack=0;b.flash-=dt
 if(b.fire>0){
   b.fire-=dt;b.burn-=dt
   if(b.burn<=0){
     b.burn=.57;hurt(e,b.dot,'#ff8c40')
     if(e.hp<=0)return
   }
 }
 b.ice-=dt
 if(b.ice>0)dt*=boss?.85:.63
 if((b.stun-=dt)>0)return
 if(b.distracted>0){
   b.distracted-=dt
   const spot=b.ballSpot
   if(dist(e,spot)>10)e.moving=!!steer(e,spot,75,dt)
   if(b.distracted<=0){b.mode='chase';b.cd=.22}
   return
 }
 const l=dist(e,p),los=l<241&&clear(e,p)
 if(b.open>0)b.open-=dt
 if(b.mode==='idle'){
   if(l>(boss?227:181)||!los)return
   b.mode='chase'
   pop(e,'!','#ffcf60',true)
 }
 if(boss&&!b.guided&&b.mode==='chase'){
   b.guided=true
   toast('Dodge the red ink. Strike when his guard breaks!')
 }
 if(b.mode==='lunge'){
   const dash=b.lunge
   const amount=Math.min(dash.left,dash.speed*dt)
   const x=e.x,y=e.y
   move(e,Math.cos(dash.a)*amount,Math.sin(dash.a)*amount)
   e.moving=Math.hypot(e.x-x,e.y-y)>.001
   e.travelHeading=dash.a
   e.attack=.94
   dash.left-=amount
   if(dash.left<=.01||!e.moving){b.mode='chase';b.cd=dash.cool}
   if(!dash.hit&&dist(p,e)<20&&dash.zones.some(z=>contains(z,p))&&clear(e,p)){
     dash.hit=true
     if(iFrames<=0)return take(dash.pain*(e.force||1))
   }
   return
 }
 if(b.mode==='cast'){
   let {wind,pain,cool,zones,a,travel,practice}=b.cast
   b.t+=dt
   e.attack=Math.min(1,b.t/wind)
   if(b.t<wind)return
   for(const z of zones)fx('burst',z,.13,{zone:z})
   if(travel>0){
     b.lunge={a,zones,pain,cool,left:travel,speed:practice?218:344,hit:false}
     b.mode='lunge'
     return
   }
   b.mode='chase';b.cd=cool
   if(boss)shake=1.6
   if(los&&zones.some(z=>contains(z,p))&&iFrames<=0){
     if(boss){
       b.debt=Math.min(3,(b.debt||0)+1)
       pain+=8*(b.debt-1)
       if(b.debt===2)toast('Each hit hurts more. Evade one to break the curse.')
     }
     return take(pain*(e.force||1))
   }
   if(boss){
     b.open=1.1;b.cd=1.1;b.debt=0
     pulse(e,32,'#ffc550')
     pop(e,'Exposed','#fff293')
   }
   return
 }
 b.cd-=dt
 if(boss){
   const phase=e.hp<e.max*.3?3:e.hp<e.max*.66?2:1
   if(phase>b.phase){
     b.phase=phase;b.turn=phase+1;b.cd=.28
     pulse(e,54,'#ff4364');sparks(e,'#ff6a36',16);pop(e,phase===2?'II':'III','#ffdd72',true)
   }
 }
 if(l>299||(boss&&Math.hypot(p.x-e.homeX,p.y-e.homeY)>275)){
   if(boss){e.hp=e.max;b.debt=0;b.guided=false}
   b.mode='return'
 }
 if(b.mode==='return'){
   if(l<153&&los&&(!boss||Math.hypot(p.x-e.homeX,p.y-e.homeY)<225))b.mode='chase'
   else{
     const home={x:e.homeX,y:e.homeY}
     if(dist(e,home)<9){b.mode='idle';return}
     e.moving=steer(e,home,60,dt);return
   }
 }
 const [speed,reach,stand]=({Hound:[109,88,30],Knight:[67,46,27],Wisp:[71,163,88],Scribe:[51,174,92],Warden:[52,141,35]})[e.name]
 const practice=trainingFight(e)
 if(los&&l<=reach&&b.cd<=0&&(!practice||!windupNearby(e))){prepare(e,b);return}
 if(b.cd>.69)return
 e.dir=angle(e,p)
 // Wait for a little clearance before restarting pursuit at melee range.
 b.pursuing=!los||l>stand+(b.pursuing?0:7)
 if(b.pursuing)e.moving=steer(e,p,speed*(practice?.77:1),dt)
 for(const o of enemies){
   if(o===e||Math.abs(o.x-e.x)>27||Math.abs(o.y-e.y)>27)continue
   const r=dist(e,o)
   if(r<25){
     const a=angle(o,e)
     move(e,Math.cos(a)*dt*29,Math.sin(a)*dt*29)
   }
 }
}
function throwBall(target){
 if(!G.ballOwned||p.hp<=0||rolling>0)return false
 if(cd('ball')>0){toast('Ball ready in '+Math.ceil(cd('ball'))+'s.');return false}
 const near=targets(p,180,false)
 const e=target?(near.includes(target)?target:null):Sight.pick(near,near[0])
 if(!e){toast('Aim at an enemy within throwing range.');return false}
 if(e.name==='Warden'){toast('The Warden ignores the ball.');return false}
 const a=angle(p,e)
 const candidates=[offset(e,a+Math.PI/3,52),offset(e,a-Math.PI/3,52),{x:e.x,y:e.y}]
 const spot=candidates.find(v=>clear(p,v)&&clear(e,v)&&!solid(v.x,v.y))||candidates[2]
 timers.ball=12
 ball={from:{x:p.x,y:p.y},spot,e,t:0}
 sound('roll')
 return true
}
function stepBall(dt){
 if(!ball)return
 ball.t+=dt
 if(ball.t<.35)return
 const {e,spot}=ball
 ball=null
 if(!enemies.includes(e)||e.hp<=0||dist(e,spot)>120||!clear(e,spot))return
 const b=mind(e)
 b.distracted=3;b.ballSpot=spot;b.mode='distracted';b.cast=null;e.attack=0
 pop(e,'Distracted','#ffda87')
}
function step(dt){
 clock+=dt;classStep(dt);stepBall(dt)
 shake=Math.max(0,shake-19*dt)
 iFrames-=dt;chain-=dt;bite-=dt;energyWait-=dt
 const recovery=1+Armory.stats().haste/100
 for(const k in timers)timers[k]=Math.max(0,timers[k]-dt*(k==='q'||k===' '||k==='ball'?1:recovery))
 if(energyWait<=0)p.sp=Math.min(100,p.sp+23*dt)
 if(rolling>0){
   let r=Math.min(dt,rolling)*62/.19
   p.dir=rollDir;p.moving=true
   for(let i=0;i<r;i+=4){
     const z=Math.min(4,r-i)
     move(p,Math.cos(rollDir)*z,Math.sin(rollDir)*z)
   }
   rolling=Math.max(0,rolling-dt)
   fx('dash',p,.19,{a:rollDir})
 }
 if(buffer){
   if((buffer.t-=dt)<=0)buffer=null
   else if(!rolling&&!cd('j')&&!cd(buffer.k))action(buffer.k)
 }
 if(heroSwing){
   heroSwing.t+=dt;p.attack=heroSwing.t/heroSwing.life
   if(p.attack>=1){heroSwing=null;p.attack=0}
 }
 effects=effects.filter(f=>(f.t+=dt)<f.life)
 freeze-=dt
 if(freeze>0)return
 for(const e of enemies.slice())if(e.hp>0&&tickEnemy(e,dt))return
}
function ground(c){
 c.save()
 for(const e of enemies){
   const b=brain.get(e)
   if(b?.mode==='cast')for(const zone of b.cast.zones)warn(c,zone,b.t/b.cast.wind)
 }
 for(const f of effects){
   if(f.kind==='burst')warn(c,f.zone,1)
   else if(f.kind==='dash'){
     c.save()
     c.translate(f.x,f.y-11);c.rotate(f.a)
     c.globalAlpha=.7*(1-f.t/f.life)
     c.fillStyle='#b7ffe9'
     c.fillRect(-17,-5,16,2);c.fillRect(-24,0,21,2);c.fillRect(-15,6,14,1)
     c.restore()
   }
 }
 c.restore()
}
function text(c,x,y,s,col,large){
 c.lineWidth=2.8;c.lineJoin='round';c.textAlign='center'
 c.font=large?'bold 13px monospace':'bold 10px monospace'
 c.fillStyle=col;c.strokeStyle='#251b32'
 c.strokeText(s,Math.round(x),Math.round(y));c.fillText(s,Math.round(x),Math.round(y))
}
function over(c){
 c.save();spellArt(c)
 if(ball){
   const t=Math.min(1,ball.t/.35),{from,spot}=ball
   const x=from.x+(spot.x-from.x)*t,y=from.y+(spot.y-from.y)*t-15-Math.sin(t*Math.PI)*24
   c.fillStyle='#35251b';c.beginPath();c.arc(x,y,5,0,tau);c.fill()
   c.fillStyle='#daa364';c.beginPath();c.arc(x-1,y-1,3,0,tau);c.fill()
 }
 for(const e of enemies){
   const b=brain.get(e)
   if(!b)continue
   if(b.mode==='cast'&&b.cast.caption){
     text(c,e.x,e.y-72,b.cast.caption,'#ffe18f')
     c.strokeStyle='#ffde88';c.lineWidth=2
     c.beginPath();c.ellipse(e.x,e.y-21,21,31,0,0,tau);c.stroke()
   }
   if(b.flash>0){
     c.fillStyle='#fffed8'
     c.fillRect(e.x-6,e.y-15,13,2);c.fillRect(e.x,e.y-20,2,12)
   }
   if(b.ice>0||b.fire>0||b.stun>0){
     c.fillStyle=b.stun>0?'#ffdb4e':b.ice>0?'#61deff':'#ff7023'
     for(let i=0;i<3;i++){
       const a=clock*8+i*tau/3
       c.fillRect(Math.round(e.x+Math.cos(a)*10),Math.round(e.y+Math.sin(a)*3-(b.stun>0?29:6)),3,3)
     }
   }
 }
 for(const f of effects){
   const t=f.t/f.life
   c.globalAlpha=1
   if(f.kind==='beam'){
     c.save();c.translate(f.x,f.y-17);c.rotate(Math.atan2(f.dy,f.dx))
     const d=Math.hypot(f.dx,f.dy)
     for(let i=0;i<=d;i+=2){
       const k=i/(d||1),y=Math.round(Math.sin(k*Math.PI)*f.bend)
       c.globalAlpha=Math.max(.1,1-t)*.64;c.fillStyle=f.col;c.fillRect(i,y-2,3,5)
       c.globalAlpha=1-t;c.fillStyle='#fffce8';c.fillRect(i,y,3,1)
       if(Math.abs(k-t)<.07){c.fillStyle=f.col;c.fillRect(i,y-3,4,7)}
     }
     c.restore()
   }
   if(f.kind==='slash')slash(c,f.x,f.y,f.a,t,f.r,f.reverse,f.gold)
   if(f.kind==='pulse'){
     c.globalAlpha=1-t;c.strokeStyle=f.col;c.lineWidth=1+3*(1-t)
     c.beginPath();c.arc(f.x,f.y-7,f.r*(1-(1-t)**2),0,tau);c.stroke()
   }
   if(f.kind==='spark'){
     c.globalAlpha=Math.min(1,(1-t)*2)
     c.fillStyle=f.col
     c.fillRect(Math.round(f.x+f.vx*f.t),Math.round(f.y+f.vy*f.t+160*f.t*f.t),f.size,f.size)
   }
   if(f.kind==='fang'){
     c.fillStyle='#fff7b5';c.globalAlpha=1-t
     for(let i=-1;i<=1;i++)for(let j=0;j<8;j++)c.fillRect(f.x+i*5-j,f.y-20+j,2,2)
   }
 }
 for(const f of effects)if(f.kind==='num'){
   const t=f.t/f.life
   c.globalAlpha=Math.min(1,(1-t)*3)
   text(c,f.x+f.vx*f.t,f.y-19*t-8*Math.sin(Math.PI*t),f.text,f.col,f.large)
 }
 c.restore()
}
// The road is quiet only after hostiles disengage and the last spell fades.
function peaceful(near){
 if(p.hp<=0)return false
 if(!near&&(heroSwing||p.attack>0||buffer||chain>0||freeze>0||ward>0||shade>0||inspire>0||effects.some(f=>f.kind!=='dash')))return false
 return !enemies.some(e=>{
   if(near&&(dist(e,near)>240||e.hp<=0))return false
   const b=brain.get(e)
   return e.attack>0||b?.mode==='cast'||b?.mode==='lunge'||b?.mode==='chase'
 })
}
return {reset,step,action,throwBall,ground,over,cd,cost,duration,peaceful,locked:()=>rolling>0,shake:()=>shake}
})()
