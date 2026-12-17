// A single quiet wildlife encounter near Thornwall's forecourt per session.
const GateCat=(()=>{
 const coverTypes=new Set(['oak','maple','pine'])
 let wait=14+Math.random()*18,seen=false,cat=null,pellets=[]
 function atGate(){
  return !G.below&&Math.abs(p.x-2880)<550&&p.y>=1348&&p.y<1960
 }
 function findScene(){
  const candidates=vicinity(p.x-205,p.y-205,410,410,0).filter(o=>
    coverTypes.has(o.type)&&dist(o,p)<185&&o.y<p.y+12)
  let chosen=null
  let best=Infinity
  for(const tree of candidates){
   // The tree is in front of the cat in painter order at both ends of its walk.
   const hidden={x:tree.x,y:tree.y-42}
   if(solid(hidden.x,hidden.y))continue
   const toward=p.x>=tree.x?1:-1
   for(const drop of [0,25,52]){
    const open={x:tree.x+toward*(72+drop*.2),y:hidden.y+drop}
    const gap=dist(open,p)
    if(gap<42||gap>156||solid(open.x,open.y)||!clear(hidden,open))continue
    const score=Math.abs(gap-91)+dist(hidden,open)*.3
    if(score<best){best=score;chosen={hidden,open}}
   }
  }
  return chosen
 }
 function step(dt){
  if(G.below){cat=null;return}
  for(const spot of pellets)spot.life-=dt
  pellets=pellets.filter(spot=>spot.life>0)
  if(!cat){
   if(seen||!atGate()||danger()||(wait-=dt)>0)return
   const place=findScene()
   if(!place){wait=4;return}
   seen=true
   cat={...place.hidden,...place,gateCat:true,phase:'stalk',dir:Math.atan2(place.open.y-place.hidden.y,place.open.x-place.hidden.x),elapsed:0,walked:0,laid:0}
  }
  if(cat.phase==='crouch'){
   cat.elapsed+=dt
   while(cat.laid<2&&cat.elapsed>=[.44,.94][cat.laid]){
    const offset=cat.laid===0?5:8
    const dir=cat.dir
    pellets.push({
     x:cat.x-Math.cos(dir)*offset+Math.sin(dir)*(cat.laid?1.4:-1.3),
     y:cat.y-Math.sin(dir)*offset+Math.cos(dir)*(cat.laid?-1.4:1.3),
     catPellet:true,life:46
    })
    cat.laid++
   }
   if(cat.elapsed>=1.25)cat.phase='flee'
   return
  }
  if(cat.phase==='stalk'&&(danger()||!atGate()))cat.phase='flee'
  const leaving=cat.phase==='flee'
  const target=leaving?cat.hidden:cat.open
  const dx=target.x-cat.x,dy=target.y-cat.y,remaining=Math.hypot(dx,dy)
  if(remaining<1){
   if(leaving)cat=null
   else {cat.phase='crouch';cat.elapsed=0}
   return
  }
  const desired=Math.atan2(dy,dx),delta=desired-cat.dir
  cat.dir+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-14*dt,14*dt)
  const speed=leaving?138:32
  const ratio=Math.min(1,dt*speed/remaining)
  const x=cat.x,y=cat.y
  move(cat,dx*ratio,dy*ratio)
  cat.walked+=Math.hypot(cat.x-x,cat.y-y)
 }
 function layers(){return G.below?[]:cat?[...pellets,cat]:pellets}
 function draw(c,entry,position=entry){
  const {x,y}=position
  c.save()
  if(entry.catPellet){
   c.globalAlpha=Math.min(1,entry.life/5)*.68
   c.fillStyle='#291c15'
   c.beginPath();c.ellipse(x,y,1.45,1.05,-.32,0,TAU);c.fill()
   c.fillStyle='#77583a';c.fillRect(x-.65,y-.85,.75,.55)
  }else{
   // The final few pixels lie under the canopy. A soft mask handles branches
   // which leave the occasional tiny hole in that cover.
   c.globalAlpha=clamp((dist(entry,entry.hidden)-2)/15,0,1)
   const bend=entry.phase==='crouch'?clamp(Math.min(entry.elapsed*7,(1.25-entry.elapsed)*6),0,1):0
   c.translate(x,y)
   c.scale(1+.09*bend,1-.21*bend)
   actor(c,'GateCat',0,0,time,entry.phase!=='crouch',entry.dir,0,entry.walked/21)
  }
  c.restore()
 }
 return {step,layers,draw}
})()
