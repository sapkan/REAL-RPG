let ballAim=false
let cds=[],unlocked=false,stickId=null,clock0=0,acc=0,foot=0
function resetStick(){stickId=null;joy=null;$('stick').firstElementChild.style.transform=''}
function atlas(){
 modal(G.below?'The Drowned Archive':'Thornwall Vale','<canvas id="mapSheet" width="900" height="660"></canvas><small>Choose a destination to walk there. '+(G.below?'Green · Stairs　 Blue · Shrine　 Gold · Tomb':'Blue · You　 Gold · Quest　 Black · Cistern<br>Teal · Waystone　 Violet · Side quest　 Red · Bounty')+'</small>',[],'atlas')
 const m=$('mapSheet');drawAtlas(m.getContext('2d'),bg,true)
 m.onclick=e=>{
  const r=m.getBoundingClientRect(),a={x:(e.clientX-r.left)*WW/r.width,y:(e.clientY-r.top)*HH/r.height}
  let target=(G.below?Below.maze:things).filter(o=>available(o)&&visibleObject(o)&&!o.resource&&!o.treat&&!o.silver&&dist(o,a)<(G.below?110:145)).sort((i,j)=>dist(i,a)-dist(j,a))[0]
  if(current()&&dist(current(),a)<205&&!G.tracking)target=current()
  box.close();target?go(target,true):go(a)
 }
}
function hot(k){stop();Combat.action(k);if(k==='q')save()}
function slot(parent,name,key,title,fn){
 let b=document.createElement('button');b.className='slot';b.title=title;b.setAttribute('aria-label',title)
 b.innerHTML=ico(name)+'<i></i><kbd>'+key+'</kbd>'+(name==='potion'?'<b id="count"></b>':'')
 $(parent).append(b);b.onclick=()=>{b.blur();fn()};return b
}
function setup(){
 paintIdentity()
 for(const [i,k] of [...spellKeys,' ','q'].entries()){
  const spell=spellFor(k)
  const b=slot('bar',spell?'book':k===' '?'roll':'potion',keyLabels[i]||(k===' '?'Space':'Q'),spell?spell[0]:k===' '?'Roll':'Drink',()=>hot(k))
  b.id='skill-'+k;cds.push([k,b.querySelector('i')])
 }
 $('skill- ').querySelector('img').src=enamelURL('roll','#5cdfd3')
 $('skill-q').querySelector('img').src=enamelURL('potion','#ed5b65')
 updateBar()
 for(let [n,k,l,f] of [['bag','B','Backpack',bag],['book','L','Quest log',journal],['map','M','Map',atlas]])slot('menu',n,k,l,f)
 $('portrait').onclick=bag;$('quest').onclick=journal;$('miniFrame').onclick=atlas
 $('controls').onclick=settings;$('settings').innerHTML=ico('gear');$('settings').onclick=settings
 $('audio').onclick=toggleSound;audioButton()
 const stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;stick.onpointermove(e)}
 stick.onpointermove=e=>{if(e.pointerId!==stickId)return
 const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,d=Math.max(1,Math.hypot(x,y)/(r.width*.34));joy={x:x/d,y:y/d};stick.firstElementChild.style.transform='translate('+x/d+'px,'+y/d+'px)'}
 stick.onlostpointercapture=resetStick
}
function zoom(z){G.scale=z;resize();save()}
window.addEventListener('pointerdown',unlock,true)
// Shift is sprint. The same number key can report "1" on press and "!"
// on release when the player starts sprinting during a combo.
function playKey(e){
 return /^Digit[1-5]$/.test(e.code)?e.code.slice(-1):e.key.toLowerCase()
}
window.addEventListener('keydown',e=>{
 unlock(e)
 if(!$('front').hidden){
   if(!box.open&&!e.repeat&&e.key==='Escape'){
     if(!$('creator').hidden)$('leave').click()
     else if(!$('prologue').hidden)$('skip').click()
   }
   if(!box.open&&!$('prologue').hidden&&!e.repeat&&['enter',' ','f'].includes(e.key.toLowerCase())&&!e.target.closest?.('button')){e.preventDefault();($('opening').hidden?$('skip'):$('opening').querySelector('button')).click()}
   return
 }
 if(!started||e.ctrlKey||e.altKey||e.metaKey)return
 const k=playKey(e)
 if(box.open){
  if((k===' '||k==='f'||k==='enter')&&box.className==='speech'){
   e.preventDefault()
   if(!e.repeat&&!finishLine()){
     const options=box.querySelectorAll('button:not(.close)')
     if(document.activeElement.tagName==='BUTTON')document.activeElement.click()
     else if(options.length===1||options[0]?.textContent.trim().startsWith('Next'))options[0].click()
     else options[0].focus()
   }
  }else if(box.classList.contains('speech')){
    if(k!=='escape'&&k!=='tab')e.preventDefault()
  }else if(!e.repeat&&((k==='m'&&$('mapSheet'))||(['b','i'].includes(k)&&box.querySelector('h2')?.textContent==='Backpack')||(k==='l'&&box.querySelector('h2')?.textContent==='Quest log')))box.close()
  return
 }
 keys[k]=true
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(e.repeat)return
 if(actionKey[k]){
   const id=actionKey[k],level=learnAt[spellKeys.indexOf(id)]
   if(!knowsSkill(spellKeys.indexOf(id)))toast(spellFor(id)[0]+' unlocks at level '+level)
   else hot(id)
 }
 else if(k==='x'&&G.ballOwned){stop();Combat.throwBall()}
 else if(k==='escape'&&ballAim){ballAim=false;toast('Throw cancelled.')}
 else if(k===' '||k==='q')hot(k)
 else if(k==='f'){
   const a=closest(),target=current()
   if(a)use(a)
   else if(target&&target.id&&dist(p,target)<122&&!guarded(target))go(target,true)
   else toast('Move closer to a person or object.')
 }
 else if(k==='+'||k==='=')zoom(Math.max(.66,G.scale-.13))
 else if(k==='-')zoom(Math.min(1.35,G.scale+.13))
 else ({m:atlas,b:bag,c:()=>wardrobePanel(G.armor.at(-1)?.uid),i:bag,l:journal,escape:settings})[k]?.()
})
window.onkeyup=e=>{keys[playKey(e)]=false}
window.onblur=()=>{keys={};resetStick();stop();save();if(started&&$('front').hidden&&danger()&&!box.open)settings()}
window.onpagehide=save
window.onresize=()=>{resize();if(started)paint()}
screenCanvas.onwheel=e=>{if(started&&!box.open)zoom(clamp(G.scale+Math.sign(e.deltaY)*.08,.66,1.35))}
function pointer(e){
 const a={x:cx+e.clientX*worldW/innerWidth,y:cy+e.clientY*worldH/innerHeight}
 let best=null,d=Infinity
 for(let o of [...visible.filter(available),...combatants()]){
 let tall=['mill','forge','jail'].includes(o.type)
 let r=Math.hypot((a.x-o.x)/(tall?2:1),a.y-o.y+(tall?28:o.resource?5:o.type==='seal'?55:14))
 if(r<d&&r<(tall?39:18)){best=o;d=r}
 }
 if(promptHit&&Math.abs(a.x-promptHit.x)<=promptHit.r&&Math.abs(a.y-promptHit.y)<13)best=promptHit.target
 hover=best;screenCanvas.style.cursor=hover?'pointer':'crosshair'
 return a
}
screenCanvas.onpointermove=e=>{Sight.mouse(e);pointer(e)}
screenCanvas.onpointerleave=()=>Sight.reset()
screenCanvas.onpointerdown=e=>{
 if(!started)return
 Sight.mouse(e,true)
 let a=pointer(e)
 if(ballAim){
   if(hover?.hp&&Combat.throwBall(hover)){ballAim=false;stop()}
   else if(!hover?.hp)toast('Aim at an enemy.')
   return
 }
 if(hover?.hp){
   const target=hover
   Sight.hold()
   if(dist(p,target)<=attackRange()&&clear(p,target)){stop();Sight.engage(target)}
   else go(target,true)
 }
 else if(hover)go(hover,true)
 else if(e.pointerType==='mouse'&&Sight.ray()!==null&&enemies.some(o=>dist(p,o)<attackRange()+64)){
   Sight.hold();hot('j')
 }else go(a)
}
function tick(dt){
 sampleMotion()
 time+=dt
 walk(dt);if(box.open)return
 Sight.step(dt)
 if((keys['1']||Sight.firing)&&!Combat.cd('j')&&!Combat.locked())Combat.action('j')
 Combat.step(dt);if(box.open)return
 updateAnimals(dt)
 if(!G.below){
   Extras.step(dt);Hunt.step(dt);Townsfolk.step(dt)
 }
 GateCat.step(dt)
 if(G.foodTime>0)G.foodTime=Math.max(0,G.foodTime-dt)
 if(G.geenieTime>0)G.geenieTime=Math.max(0,G.geenieTime-dt)
 if(G.buffTime>0){G.buffTime-=dt;if(G.buffTime<=0)G.buff=''}
 p.hp=Math.min(maxLife(),p.hp+dt*((G.buff==='renew'?3:0)+(G.aid.includes('ferry')?1.2:0)))
 if(p.moving&&(foot-=dt)<0){foot=keys.shift?.23:.34;sound(!G.below&&bridgeAt(p.x,p.y)?'water':'foot')}
 if(time-lastAudio>1){lastAudio=time;audioZone(G.below?'Drowned Archive':zone(p.x,p.y),danger())}
 if(time-autoSave>2.5){autoSave=time;save()}
}
function frame(ms){
 if(document.body.classList.contains('storyStart')&&!$('opening').hidden){time+=.016;paint()}
 if(!box.open&&$('front').hidden){
 acc+=Math.min(.085,(ms-clock0)/1000)
 while(acc>=1/60&&!box.open){tick(1/60);acc-=1/60}
 paint(acc*60)
 }else acc=0
 clock0=ms;requestAnimationFrame(frame)
}
function boot(){
 Money.init();Armory.init();migrateLessons()
 const lower=G.below;G.below=false;Extras.init();Below.init();Hunt.init();landmarks();wild();Forage.init();Treats.init();Windfalls.init()
 Townsfolk.init()
 Spoils.watch()
 if(G.chain){G.chain=landing(G.chain.x,G.chain.y);Object.assign(points.Warden,G.chain)}
 indexLand();G.below=lower;if(lower)Below.resume();Nav.build()
 if(solid(p.x,p.y))Object.assign(p,landing(p.x,p.y))
 if(G.pet==='Dobby'&&G.step<12)G.pet=G.step>=5?'Bilbo':'';if(!G.below)loadMobs();setup();resize();started=true;paint();$('loading').remove();requestAnimationFrame(frame)
}

