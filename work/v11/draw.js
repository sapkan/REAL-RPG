let visible=[],lastMap=-10,hover=null,scenePattern,hudKey='',minimap=$('mini').getContext('2d'),frameCount=0
// Gameplay steps at 60 Hz. Draw between the previous and current samples
// so render cadence and pixel rounding do not determine movement cadence.
let lastMotion=new WeakMap(),motionBlend=1
function resetMotion(){lastMotion=new WeakMap()}
function sampleMotion(){
 function sample(actor){
  const previous=lastMotion.get(actor)
  if(previous){
   const d=Math.hypot(actor.x-previous.x,actor.y-previous.y)
   if(d<24)previous.distance=(previous.distance+d)%840
   previous.x=actor.x
   previous.y=actor.y
  }else lastMotion.set(actor,{x:actor.x,y:actor.y,distance:0})
 }
 sample(p)
 if(buddy)sample(buddy)
 for(const enemy of enemies)sample(enemy)
 if(!G.below){
  for(const animal of critters)if(inView(animal,24))sample(animal)
  for(const person of visible)if(person.resident)sample(person)
  for(const animal of GateCat.layers())if(animal.gateCat)sample(animal)
 }
}
function renderPoint(o){
 const previous=lastMotion.get(o)
 if(!previous||motionBlend===1||Math.abs(previous.x-o.x)+Math.abs(previous.y-o.y)>48)return o
 return {x:previous.x+(o.x-previous.x)*motionBlend,y:previous.y+(o.y-previous.y)*motionBlend}
}
function renderGait(o,stride){
 const previous=lastMotion.get(o)
 if(!previous)return 0
 const distance=Math.hypot(o.x-previous.x,o.y-previous.y)
 // Advancing the gait by distance prevents the clock choosing a random pose
 // after a pause or while a slower actor is only creeping forwards.
 return (previous.distance+(distance<24?distance*motionBlend:0))/stride
}
// Give the sprite stable eight-way poses without changing combat angles.
// In particular, small left/right corrections around north or south should
// never flip the entire sprite, its weapon, or its markings.
const actorHeadings=new WeakMap()
function spriteHeading(o,desired=o.dir){
 if(!Number.isFinite(desired))desired=Math.PI/2
 const old=actorHeadings.get(o)
 if(old!==undefined){
  const offset=desired-old
  if(Math.abs(Math.atan2(sin(offset),cos(offset)))<=Math.PI/8+.14)return old
 }
 const heading=Math.round(desired/(Math.PI/4))*(Math.PI/4)
 actorHeadings.set(o,heading)
 return heading
}
function resize(){
 const ratio=innerWidth/innerHeight
 worldW=2*Math.round(clamp(442*ratio,380,960)*G.scale/2)
 worldH=2*Math.round(worldW/ratio/2)
 screenCanvas.width=worldW*2;screenCanvas.height=worldH*2
 c.imageSmoothingEnabled=true
}
const inView=(a,m=100)=>a.x>cx-m&&a.x<cx+worldW+m&&a.y>cy-m&&a.y<cy+worldH+m
const danger=()=>enemies.some(a=>dist(a,p)<159)
function tag(t,x,y,col='#fff3ca',sz=12){
 c.save();c.textAlign='center';c.lineJoin='round';c.font=sz+'px Title, Georgia';c.strokeStyle='#201625';c.lineWidth=3;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);c.restore()
}
function light(x,y,r,col){
 const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffaf2800')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function mark(o){
 let x=o.x,y=o.y-55+Math.round(sin(time*3)*2)
 if(o.type==='seal')y-=40
 if(['mill','forge','jail','bell'].includes(o.type))y=o.y-27
 light(x,y-6,22,'#ffd324ba');tag('!',x,y,'#ffdf44',23)
}
// Bilbo waits out actual combat, including hunts, on either map.
function bilboSafe(o=p){
 if(G.hunt?.live||!Combat.peaceful(p))return false
 return o===p||Combat.peaceful(o)
}
function bilboTravel(){
 return bilboSafe(buddy?.type==='Bilbo'?buddy:p)
}

// Store the walkable trail from Bilbo to the player. Distances here are in
// world pixels. Two Archive tiles are 32 pixels.
const bilboStopGap=32,bilboStartGap=42
function bilboStep(x,y){
 if(G.pet!=='Bilbo'||buddy?.type!=='Bilbo')return
 const last=buddy.trail.at(-1)||buddy
 const length=Math.hypot(x-last.x,y-last.y)
 if(length<.001)return
 buddy.trail.push({x,y})
 buddy.trailLength+=length
 buddy.added+=length
}
function placeBilbo(){
 const behind=p.dir+Math.PI
 let point=p
 for(const turn of [0,-.55,.55,-1.3,1.3,Math.PI]){
  const angle=behind+turn
  const candidate={x:p.x+Math.cos(angle)*bilboStopGap,y:p.y+Math.sin(angle)*bilboStopGap}
  if(!solid(candidate.x,candidate.y)&&clear(candidate,p)){point=candidate;break}
 }
 buddy={x:point.x,y:point.y,type:'Bilbo',dir:p.dir,moving:false,following:false,trail:[],trailLength:0,added:0}
 bilboStep(p.x,p.y)
 buddy.added=0
}
function followBilbo(dt){
 if(!bilboTravel()){buddy=null;return}
 // Relocation clears buddy, so the next update seeds a trail in the new map.
 if(buddy?.type!=='Bilbo'){placeBilbo();return}
 bilboStep(p.x,p.y)
 const dog=buddy
 if(dog.trailLength>bilboStartGap)dog.following=true
 else if(dog.trailLength<=bilboStopGap+.001)dog.following=false
 const x=dog.x,y=dog.y
 const extra=dog.trailLength-bilboStopGap
 // Match the player's pace once the gap settles instead of catching up in bursts.
 let distance=dog.following?Math.min(300*dt,Math.max(55*dt,dog.added+extra*.1),extra):0
 dog.added=0
 while(distance>.001&&dog.trail.length){
  const next=dog.trail[0],gap=dist(dog,next)
  const step=Math.min(distance,gap)
  if(gap>.001)move(dog,(next.x-dog.x)*step/gap,(next.y-dog.y)*step/gap)
  const remaining=dist(dog,next),advanced=gap-remaining
  if(remaining<=.001)dog.trail.shift()
  dog.trailLength-=remaining<=.001?gap:advanced
  distance-=step
  if(remaining>.001&&advanced<.001){
   // A recovery route is needed only if a spawn or map edge clipped the trail.
   const route=Nav.route(dog,next,0)
   if(route?.length){
    const last=route.at(-1)
    const detour=[...route,...(dist(last,next)>.001?[next]:[])]
    if(dist(dog,detour[0])>.001){
     dog.trail.splice(0,1,...detour)
     dog.trailLength+=detour.reduce((length,point,i)=>length+dist(point,i?detour[i-1]:dog),0)-remaining
    }else placeBilbo()
   }else placeBilbo()
   break
  }
 }
 const dx=dog.x-x,dy=dog.y-y
 dog.moving=Math.hypot(dx,dy)>.001
 if(dog.moving){
  const angle=Math.atan2(dy,dx)-dog.dir
  dog.dir+=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-12*dt,12*dt)
 }
}
function visibleObject(o){
 if(o.type==='Bilbo'&&!bilboSafe(o))return false
 if(o.silver&&G.pickedSilv.includes(o.i))return false
 if(o.resource&&!Forage.ready(o))return false
 if(o.id==='Randios'&&G.step<21)return false
 if(o.id===G.pet&&G.step>chapter(G.pet))return false
 return true
}
function available(o){return o.label&&!(o.id==='Warden'&&(G.step!==19||!G.chain))&&(!o.reward||!G.open.includes(o.key))}
let justVisited=null,promptHit=null
function closest(){
 if(justVisited&&!inRange(justVisited))justVisited=null
 let list=visible.filter(o=>o!==justVisited&&available(o)&&dist(o,p)<reach(o)&&inRange(o))
 return list.includes(goalObj())?goalObj():list.sort((a,b)=>dist(p,a)-dist(p,b))[0]
}
function scene(o){
 let {x,y,type:n}=o
 if(o===p){Triumph.hero(renderPoint(o));return}
 if(o.gateCat||o.catPellet){GateCat.draw(c,o,renderPoint(o));return}
 if(o.name&&o.hp!==undefined){
   const q=renderPoint(o)
   const desired=o.moving&&!o.attack?(o.travelHeading??o.dir):o.dir
   const heading=spriteHeading(o,desired)
   actor(c,o.name,q.x,q.y,time,o.moving,heading,o.attack,renderGait(o,o.name==='Hound'?28:35))
   return
 }
 if(o===buddy||o.wild){
   const q=renderPoint(o)
   actor(c,n,q.x,q.y,time,o.walking??o.moving,spriteHeading(o),0,renderGait(o,28))
   return
 }
 if(o.resident){
   const q=renderPoint(o)
   actor(c,n,q.x,q.y,time,o.moving,spriteHeading(o),0,renderGait(o,35))
   return
 }
 if(o.person){
   const near=dist(p,o)
   // Keep facing across the interaction boundary until the player moves away.
   o.looksAtPlayer=near<(o.looksAtPlayer?124:104)
   const heading=spriteHeading(o,o.looksAtPlayer?Math.atan2(p.y-y,p.x-x):Math.PI/2)
   actor(c,['Ada','Kit','Randios','Fen'].includes(o.label)?o.label:n,x,y,time,false,heading,0)
   if(o.hunt)Hunt.draw(c,o,time)
   return
 }
 if(n==='keep'){keep(c,x,y,time);return}
 if(n==='skiff'){
  c.save();c.translate(x,y)
  for(let j=-9;j<10;j++){
   let u=37-Math.floor(j*j*.24)
   c.fillStyle=j%4===0?'#452a2c':j>0?'#875039':'#d38c51'
   c.fillRect(-u,j,2*u,1)
  }
  for(let i of [-22,20]){c.fillStyle='#302334';c.fillRect(i,-9,4,19);c.fillStyle='#a49b83';c.fillRect(i,-8,2,14)}
  c.fillStyle='#ffcc79';c.fillRect(-36,-1,72,1);c.restore();return
 }
 if(n==='arena'){if(G.step===19&&G.chain)icon(c,'key',Math.round(x)-12,Math.round(y)-20,24);return}
 if(o.below||n==="sconce")return Below.draw(c,o,time)
 if(o.silver)return Windfalls.draw(o)
 if(o.resource)return Forage.draw(c,o,time)
 let tall=['mill','forge','jail','house','tent'].includes(n)
 if((tall||scenery.has(n)||n==='lamp'||n==='shrine'||n==='wall'||n==='bell')&&Math.abs(x-p.x)<(tall?84:treeTypes.includes(n)?58:23)&&y>p.y&&y-p.y<(tall?110:treeTypes.includes(n)?105:n==='shrine'?65:n==='lamp'?49:32))c.globalAlpha=.39
 if(treeTypes.includes(n)&&scenery.has(n)){
   c.save();c.translate(x,y);c.rotate(Triumph.sway(o));c.translate(-x,-y);Grove(c,n,x,y,o.seed);c.restore()
 }else if(scenery.has(n))Grove(c,n,x,y,o.seed)
 else if(n==='seal'||n==='jail'||n==='wall')ruin(c,n,x,y-(n==='seal'?40:0),time,(n==='seal'?G.step>=22:G.step>=19))
 else prop(c,n,x,y,time,o.key&&(G.open.includes(o.key)||G.ways.includes(o.key))||o.id==='ledger'&&G.step>20)
 c.globalAlpha=1
 Triumph.living(o)
 // Let the existing flames and windows light the ground around them.
 if(n==='fire'||n==='torch'||n==='lamp'||n==='forge'||n==='house'||n==='mill'){
   const warm=n==='house'||n==='mill'
   c.save()
   c.globalCompositeOperation='screen'
   c.globalAlpha=(warm||duskMotion.matches) ? .86 : .8+sin(time*8+x*.13)*.07+sin(time*17+y*.11)*.04
   if(n==='house'){
     light(x-37,y-36,57,'#e5924f75')
     light(x+38,y-36,57,'#e5924f75')
   }else if(n==='mill')light(x-4,y-33,58,'#dfa05c88')
   else if(n==='forge')light(x+4,y-12,84,'#ee8f408a')
   else {
     const radius=n==='fire'?92:68
     const lx=x+(n==='lamp'?9:0), ly=y-(n==='lamp'?29:15)
     SceneLight.stamp(c,'amber',lx,ly,radius,radius*.8)
     c.globalAlpha*=.73
     SceneLight.stamp(c,'amber',x+11,y+12,radius*1.15,radius*.36)
   }
   c.restore()
 }
}
function overland(){
 // Wind ripples live in world coordinates. A flock crosses beyond the camera.
 for(let y=Math.floor(cy/17)*17;y<cy+worldH+18;y+=17){
  for(let x=Math.floor(cx/29)*29;x<cx+worldW+29;x+=29){
   let a=x+Math.round(14*sin(y*5+x*.46)),b=y+Math.round(7*cos(x+y))
   if(depth(a,b)<9||bridgeAt(a,b))continue
   const phase=time*2+x+y
   c.fillStyle='rgba(199,213,213,'+(.15+.13*sin(phase))+')'
   c.fillRect(a+Math.round(3*sin(phase)),b,6+Math.round(4*cos(phase)),1)
  }
 }
 const t=time%43
 if(t>11&&t<23)for(let k=0;k<4;k++){
   const x=Math.round(cx+(t-11)*.11*worldW-k*17),y=Math.round(cy+worldH*.59-(t-11)*11+k%2*15)
   c.fillStyle='#15143064'
   for(let j=-6;j<=6;j++)c.fillRect(x+j,y+Math.round(Math.abs(j)*sin(time*8+k)*.54),1,2)
 }
}
const duskMotion=matchMedia('(prefers-reduced-motion: reduce)')
let duskVignette,duskSize
const fogTextures=new Map()
function fogTexture(below){
 if(!fogTextures.has(below)){
  const texture=canvas(96,96),ctx=texture.getContext('2d')
  const fog=ctx.createRadialGradient(48,48,0,48,48,48)
  fog.addColorStop(0,below?'#9ba9b018':'#aebbc328')
  fog.addColorStop(1,'#aebbc300')
  ctx.fillStyle=fog
  ctx.fillRect(0,0,96,96)
  fogTextures.set(below,texture)
 }
 return fogTextures.get(below)
}
function dusk(){
 c.save();c.setTransform(2,0,0,2,0,0)
 const dim=worldW+','+worldH+','+!!G.below
 if(dim!==duskSize){
   duskSize=dim
   duskVignette=c.createRadialGradient(worldW*.5,worldH*.47,worldH*.22,worldW*.5,worldH*.5,Math.hypot(worldW,worldH)*.58)
   duskVignette.addColorStop(0,'#22304300')
   duskVignette.addColorStop(.55,'#202a4038')
   duskVignette.addColorStop(1,G.below?'#080914ce':'#121c2a9c')
 }
 c.fillStyle=duskVignette;c.fillRect(0,0,worldW,worldH)
 const t=duskMotion.matches?0:time
 // Broad, thin fog banks keep the paths and silhouettes readable.
 for(let i=0;i<3;i++){
   const x=((i*329+t*(7+i)-cx*.18)%worldW+worldW)%worldW
   const y=worldH*(.17+i*.34)+sin(i+t*.16+cy*.002)*14
   const width=worldW*(.44+i*.06),height=37+i*11
   c.save();c.translate(x,y);c.scale(width,height)
   c.drawImage(fogTexture(!!G.below),-1,-1,2,2)
   c.restore()
 }
 if(!duskMotion.matches){
   for(let i=0;i<19;i++){
     const x=((i*311+t*6+sin(i+t)*6-cx*.32)%worldW+worldW)%worldW
     const y=((i*121+t*2+6*cos(t*.9+i)-cy*.32)%worldH+worldH)%worldH
     c.fillStyle=i%4?'#ddd0b359':'#d9ae8780'
     c.fillRect(x|0,y|0,i%4?1:2,1)
   }
 }
 c.restore()
}
function paint(blend=1){
 motionBlend=clamp(blend,0,1)
 const {x:X,y:Y}=renderPoint(p)
 cx=X-worldW/2;cy=Y-worldH/2
 c.setTransform(2,0,0,2,-cx*2,-cy*2)
 if(G.below)Below.paint(c,cx,cy,worldW,worldH)
 else drawTerrain(c,cx,cy,worldW,worldH)
 if(!G.below)overland()
 c.fillStyle=G.below?'#1b233418':'#37435629'
 c.fillRect(cx,cy,worldW,worldH)
 if(path.length){
  c.strokeStyle='#fff2adbd';c.lineWidth=2;c.setLineDash([1,8]);c.beginPath();c.moveTo(X,Y);for(let a of path)c.lineTo(a.x,a.y);c.stroke();c.setLineDash([])
 }
 if(!G.below&&G.step===2)for(let j=0;j<92;j++){
   c.fillStyle='#55352a88';let x=2352+16*j,y=3060+7*j+4*sin(5*j)
   c.fillRect(x,y,4,3);c.fillRect(x+4,y,1,1);c.fillRect(x+3,y-2,1,1)
 }
 visible=(G.below?Below.maze:vicinity(cx,cy,worldW,worldH)).filter(o=>(inView(o,175)||o.type==='keep')&&visibleObject(o))
 if(!G.below){
   SceneLight.ground(c,visible)
   c.save()
   c.globalCompositeOperation='screen'
   c.globalAlpha=.58
   const timeShift=duskMotion.matches?0:sin(time*.23)*18
   const gx=Math.floor((cx-165)/410)*410,gy=Math.floor((cy-185)/350)*350
   for(let y=gy;y<cy+worldH+185;y+=350)for(let x=gx;x<cx+worldW+165;x+=410){
     SceneLight.stamp(c,'mist',x+timeShift,y,140,185)
   }
   c.restore()
 }
 Combat.ground(c)
 const guests=[]
 if(!G.below){
   for(const [id,role,x,y] of [['well','Dobby',38,20],['Randios','Dobby',-36,3],['mother','Mystery',62,66]]){
    if(G.step!==chapter(id)||role===G.pet)continue
    const q=points[id]
    if(!inView(q))continue
    const guest={...landing(q.x+x,q.y+y),type:role,wild:true,dir:1.57}
    guest.dir=Math.atan2(p.y-guest.y,p.x-guest.x);guests.push(guest)
   }
 }
 const layers=[...visible,...guests,p,...enemies.filter(o=>inView(o)),...critters.filter(o=>!G.below&&o.hp!==0&&inView(o)),...GateCat.layers().filter(o=>inView(o,45))]
 if(buddy&&buddy.type===G.pet&&(G.pet!=='Bilbo'||bilboTravel()))layers.push(buddy)
 layers.sort((a,b)=>a.y-b.y)
 for(let o of layers)scene(o)
 dusk()
 let aim=current()
 for(let o of visible){
 if(o.person&&(o===aim||o===hover||dist(p,o)<(o.resident?62:95))&&!inRange(o))tag(o.giver||o.label,o.x,o.y+13)
 if((o===aim||aim&&o.hunt&&o.label===aim.label)&&(!inRange(o)||guarded(o)))mark(o)
 if(o.side&&o.stop===(G.side['trail'+o.trail]||0))tag('✦',o.x,o.y-42,'#ecb1ff',15)
 }
 for(let e of enemies)if(inView(e)&&dist(e,p)<280){
  const q=renderPoint(e),boss=e.name==='Warden',x=q.x,y=q.y-(boss?62:42),w=boss?86:32
  c.fillStyle='#211323';c.fillRect(x-w/2-1,y-1,w+2,6)
  c.fillStyle='#f75a47';c.fillRect(x-w/2,y,Math.round(w*e.hp/e.max),4)
  tag((boss||hover===e?e.name+' · ':'')+'Lv '+e.level,x,y-4,e.level>G.level?'#ffbf7c':'#fff1cc',10)
 }
 Sight.paint();Combat.over(c)
 const a=closest()
 promptHit=null
 if(a&&!box.open&&!danger()&&!document.body.classList.contains('storyStart')){
  const label=(matchMedia('(pointer:coarse)').matches?'Tap  ·  ':'F  ·  ')+(a.person?'Talk to '+(a.giver||a.label):a.label)
  tag(label,X,Y-51,'#fffbea',12)
  c.save();c.font='12px Title, Georgia'
  promptHit={target:a,x:X,y:Y-55,r:c.measureText(label).width/2+6}
  c.restore()
 }
 if(hover&&hover!==a&&visible.includes(hover)&&available(hover)&&!hover.person&&hover!==aim)tag(hover.label,hover.x,hover.y-36)
 hud()
}
let inCombat=false,travelKeys='',aimKeys=false
function hud(){
 const fighting=danger()
 if(fighting!==inCombat||aimKeys!==!!G.keyboardAim){
  aimKeys=!!G.keyboardAim
  if(!travelKeys)travelKeys=$('controls').innerHTML
  inCombat=fighting
  $('controls').innerHTML=inCombat?(aimKeys?'<span><b>WASD</b>　Aim</span>':'<span><b>Mouse</b>　Aim</span>')+'<span><b>1</b>　Attack</span><span><b>Space</b>　Roll</span>':travelKeys
 }
 if(time-lastMap>.11){drawAtlas(minimap,bg,false);lastMap=time}
 let b=beats[G.step],a=current(),where=G.below?'Drowned Archive':zone(p.x,p.y),key=[where,G.weapon,G.crest,G.keysFound?.length,G.step,G.level,G.tonics,G.xp,lessonsLeft(),G.free,G.tracking?.label,guarded(a)].join('/')
 if(key!==hudKey){
  hudKey=key;
  updateBar()
  $('talentNotice').hidden=!lessonsLeft()
  $('talentNotice').textContent='+  '+(lessonsLeft()===1?'Choose a talent':lessonsLeft()+' talent points')
  $('area').textContent=where;$('lvl').textContent=G.level
  $('quest').innerHTML=a?'<strong>!</strong><span><em>'+(G.tracking?'Bounty':G.step<11?'Find Randios':b.title)+'</em>'+(G.tracking?a.label:a.id==='Dobby'?(guarded(a)?'Drive the hounds away from Dobby':'Speak to Dobby'):a.id==='Warden'&&G.chain?'Break the Warden’s chain':guarded(a)&&a.id!=='Warden'?'Defeat the guards near '+a.label:b.goal)+'</span>':''
  if(G.below&&!G.free)$('quest').innerHTML='<strong>✦</strong><span><em>The hollow tomb</em>'+(G.crest?'The names are free':'Restore the names · '+(G.keysFound?.length||0)+' / 3')+'</span>'; $('count').textContent=G.tonics
  $('experience').style.width=(G.level>=40?90:90*G.xp/xpNeed())+'%'
 }
 $('health').style.width=p.hp/maxLife()*100+'%';$('stamina').style.width=p.sp+'%'
 $('portrait').title='Backpack · '+Math.ceil(p.hp)+' / '+maxLife()+' life'
 for(let [k,v] of cds){v.style.height=100*clamp(Combat.cd(k)/Combat.duration(k),0,1)+'%'}
}
function updateAnimals(dt){
 for(let a of critters){
  if(G.below)break
  if(a.hp===0){
   if(Date.now()<(G.rabbitRespawns?.[a.id]||0)||dist(p,{x:a.homeX,y:a.homeY})<90)continue
   if(G.rabbitRespawns)delete G.rabbitRespawns[a.id]
   Object.assign(a,{x:a.homeX,y:a.homeY,hp:rabbitLife,wait:0,moving:false,walking:false})
  }
  if(!inView(a))continue
  if((a.wait-=dt)<0){
   a.wait=.4+rand()*1.2;a.moving=rand()<.45
   a.dir=dist(a,{x:a.homeX,y:a.homeY})>65?Math.atan2(a.homeY-a.y,a.homeX-a.x):rand()*TAU
  }
  let sp=17
  if(dist(a,p)<42){a.dir=Math.atan2(a.y-p.y,a.x-p.x);sp=69;a.moving=true;a.wait=.18}
  const x=a.x,y=a.y
  const wasMoving=a.moving
  if(wasMoving)move(a,cos(a.dir)*dt*sp,sin(a.dir)*dt*sp)
  a.walking=a.x!==x||a.y!==y
  if(wasMoving&&!a.walking){a.moving=false;a.wait=.12}
 }
 if(G.pet==='Bilbo'){followBilbo(dt);return}
 if(!G.pet){buddy=null;return}
 if(!buddy||buddy.type!==G.pet||dist(buddy,p)>166)buddy={...landing(p.x-23,p.y+9),dir:1.57,type:G.pet}
 let d=dist(buddy,p)
 buddy.moving=d>32
 if(buddy.moving){buddy.dir=Math.atan2(p.y-buddy.y,p.x-buddy.x);steer(buddy,p,Math.min(255,90+d*1.38),dt)}
}
