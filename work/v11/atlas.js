function drawAtlas(c,bg,wide){
 if(G.below)return Below.map(c,wide)
 const scale=900/WW,sy=660/HH,ink='#432d28',paper='#ffe2a7'
 let q=c
 const rect=(x,y,w,h,color)=>{q.fillStyle=color;q.fillRect(Math.round(x),Math.round(y),w,h)}
 const poly=(color,...pts)=>{q.fillStyle=color;q.beginPath();for(let i=0;i<pts.length;i+=2)q.lineTo(pts[i],pts[i+1]);q.closePath();q.fill()}
 const circle=(x,y,r,color)=>{q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fill()}
 const diamond=(x,y,n,color)=>poly(color,x,y-n,x+n,y,x,y+n,x-n,y)
 const label=(txt,x,y,size)=>{
  q.textAlign='center';q.textBaseline='middle';q.font='bold '+size+'px Georgia, serif'
  q.lineJoin='round';q.lineWidth=4;q.strokeStyle=paper;q.strokeText(txt,x,y)
  q.fillStyle=ink;q.fillText(txt,x,y)
 }
 // Local map covers about 1,100 world pixels. Cache a larger centered patch
 // and pan through it so travelling never allocates a world-sized canvas.
 const zoom=.098
 if(!wide){
  let patch=drawAtlas.patch
  if(!patch||Math.abs(patch.x-p.x)>480||Math.abs(patch.y-p.y)>480){
   const map=canvas(216,216)
   patch=drawAtlas.patch={x:p.x,y:p.y,map}
   q=map.getContext('2d')
   const img=q.createImageData(216,216),bytes=img.data
   const fields=[[171,178,105],[208,157,85],[190,164,122],[135,166,124],[179,140,100]]
   for(let y=0;y<216;y++)for(let x=0;x<216;x++){
    const X=p.x+(x-108)/zoom,Y=p.y+(y-108)/zoom
    const i=(y*216+x)*4,d=depth(X,Y)
    const base=d>0?d<10?[75,113,118]:[76,145,158]:road(X,Y)?[254,215,151]:d>-14?[225,189,123]:fields[biome(X,Y)]
    bytes[i]=base[0];bytes[i+1]=base[1];bytes[i+2]=base[2];bytes[i+3]=255
   }
   q.putImageData(img,0,0)
   for(const [u,v,h] of bridges){
    const x=108+(u-p.x)*zoom,y=108+(v-p.y)*zoom
    if(x< -14||x>230||y< -14||y>230)continue
    q.save();q.translate(x,y);if(!h)q.rotate(Math.PI/2)
    rect(-12,-4,24,8,ink);rect(-12,-3,24,6,'#d8a768')
    for(let a=-10;a<=10;a+=4)rect(a,-3,1,6,'#98673e')
    q.restore()
   }
   for(let o of things){
    if(Math.abs(o.x-p.x)>1700||Math.abs(o.y-p.y)>1150)continue
    let x=108+(o.x-p.x)*zoom,y=108+(o.y-p.y)*zoom
    if(treeTypes.includes(o.type))circle(x,y,2.2,o.type==='maple'?'#ae562e':o.type==='dead'?'#7e5d47':'#527244')
    if(o.type==='rock')circle(x,y,1.9,'#78614f')
    if(['house','mill','forge','jail'].includes(o.type)){
     rect(x-6,y-7,13,8,ink);rect(x-5,y-6,11,6,'#c66b44');rect(x-5,y-7,11,2,paper)
    }
    if(o.type==='wall')rect(x-2,y-2,4,3,ink)
    if(o.type==='keep'){rect(x-64,y-9,128,10,ink);rect(x-63,y-7,126,6,'#ae8567');rect(x-4,y-5,8,6,ink)}
    if(o.type==='tent')poly('#fff3c0',x-4,y,x,y-6,x+4,y)
   }
  }
 }
 if(wide&&!drawAtlas.land){
  let seed=8214
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const land=canvas(900,660),names=canvas(900,660)
  q=land.getContext('2d')
  let buff=q.createImageData(900,660),a=buff.data
  for(let y=0;y<660;y++)for(let x=0;x<900;x++){
   const X=x/scale,Y=y/sy,i=(y*900+x)*4
   let water=depth(X,Y),edge=Math.min(x,899-x,y,659-y)
   let n=random()*17-9+5*Math.sin(.11*y+.09*x)+4*Math.cos(.16*x-.07*y)-Math.max(0,27-edge)*2
   const base=water>0?water<5?[78,107,105]:water<13?[172,203,175]:[108,167,161]:water>-9?[238,204,139]:[[210,198,132],[224,179,112],[213,186,144],[176,189,141],[192,157,120]][biome(X+215*Math.sin(Y*.004)+72*Math.sin(Y*.015),Y+221*Math.cos(X*.004)+55*Math.sin(X*.02))]
   a[i]=base[0]+n;a[i+1]=base[1]+n;a[i+2]=base[2]+n;a[i+3]=255
  }
  q.putImageData(buff,0,0)
  for(let i=0;i<5500;i++){
   let x=900*random(),y=660*random()
   if(depth(x/scale,y/sy)>19)rect(x,y,2+random()*6,1,'#fffad876')
  }
  q.save();q.scale(scale,sy);q.lineCap=q.lineJoin='round'
  for(let z of [0,1]){
   q.strokeStyle=z?'#ffdf9e':'#a87c55'
   for(let r of trails){q.lineWidth=Math.max(r[0]*scale*2,4.5)*(z?.82:1.22)/scale;q.beginPath();for(let j=1;j<r.length;j+=2)q.lineTo(r[j],r[j+1]);q.stroke()}
  }
  q.restore()
  for(let [x,y,h] of bridges){
   q.save();q.translate(x*scale,y*sy);if(!h)q.rotate(Math.PI/2)
   rect(-9,-3,18,6,ink)
   for(let i=-8;i<9;i+=3)rect(i,-2,2,4,'#cd965f')
   rect(-9,-3,18,1,paper);q.restore()
  }
  const forest=new Set()
  for(let o of things){
   let x=Math.round(o.x*scale),y=Math.round(o.y*sy)
   const tile=(x>>4)+64*(y>>4)
   if(forest.has(tile))continue
   if(treeTypes.includes(o.type)){
    if(random()<.34||depth(o.x,o.y)>-3)continue
    forest.add(tile)
    let n=3+random()*3
    rect(x,y-3,1,4,'#57482f')
    poly('#5a543a',x-n*.75,y-2,x,y-n*1.9,x+n*.75,y-2)
    poly(o.type==='maple'?'#c67439':o.type==='dead'?'#95734f':'#6f8549',x-n*.55,y-3,x,y-n*1.65,x+n*.55,y-3)
    poly('#c5bf72',x-n*.56,y-3,x,y-n*1.65,x-1,y-4)
   }
   if(o.type==='rock'&&random()<.3){
    forest.add(tile)
    poly('#845c47',x-5,y,x,y-7,x+5,y)
    poly('#edc68e',x-4,y-1,x,y-6,x,y-1)
   }
  }
  for(let o of things){
   let x=Math.round(o.x*scale),y=Math.round(o.y*sy)
   if(['house','mill','forge','jail'].includes(o.type)){
    rect(x-9,y-12,18,13,ink);rect(x-8,y-11,16,10,paper)
    rect(x-2,y-7,4,7,ink);rect(x+4,y-7,2,3,'#884437')
    poly(ink,x-12,y-10,x,y-21,x+12,y-10)
    poly('#ae4431',x-9,y-11,x,y-19,x+9,y-11)
    if(o.type==='mill')for(let i of [-1,1])for(let j of [-1,1])poly(ink,x,y-12,x+9*i,y-12+6*j,x+6*i,y-12+9*j)
   }
   if(o.type==='tent'){poly(ink,x-8,y,x,y-13,x+8,y);poly('#ffedaf',x-6,y-1,x,y-11,x+1,y-1)}
   if(o.type==='wall')rect(x-4,y-4,8,5,'#56423e')
   if(o.type==='grave'){rect(x,y-7,2,7,ink);rect(x-2,y-5,6,1,ink)}
   if(o.type==='bell'){circle(x,y-4,4,ink);circle(x,y-4,3,'#ffcc5a');rect(x-5,y-2,10,2,ink)}
   if(o.type==='keep'){
    rect(x-39,y-12,78,13,ink);rect(x-39,y-10,78,9,'#ac8766')
    for(let j=x-38;j<x+37;j+=10)rect(j,y-15,6,4,ink)
    for(let j of [-25,0,25]){
     let h=j===0?32:24
     rect(x+j-10,y-h,20,h,ink);rect(x+j-8,y-h+1,16,h-3,'#efd59a')
     rect(x+j-3,y-h+4,6,9,ink)
     poly(ink,x+j-13,y-h,x+j,y-h-12,x+j+13,y-h)
     poly('#b04433',x+j-9,y-h-1,x+j,y-h-10,x+j+9,y-h-1)
    }
    circle(x,y-7,6,ink);rect(x-6,y-7,12,7,ink)
   }
  }
  drawAtlas.land=land
  q=names.getContext('2d')
  for(let [name,x,y] of [
   ['Thornwall Gate',168,21],['Milkweed Road',135,128],['The Old Weald',139,313],['Cinder Quarry',145,440],
   ['Applecross',410,80],['Willowbrook',405,331],['Briarwood',602,153],['The Crooked Parish',722,90],
   ['The Bellworks',388,414],['Reedwater',576,419],['The Floodlands',753,592]
  ])label(name,x,y,17)
  q.save();q.translate(836,63)
  circle(0,0,27,ink);circle(0,0,25,paper);circle(0,0,23,'#bf965b')
  for(let i=0;i<8;i++){
   let h=i%2?21:32
   poly(ink,-5,0,0,-h,5,0);poly(i?'#fce4a8':'#bc402c',0,-h+3,4,0,0,0)
   q.rotate(Math.PI/4)
  }
  circle(0,0,4,ink);circle(0,0,2,paper);label('N',0,-40,14);q.restore()
  for(let n of [5,9]){q.strokeStyle='#694024';q.lineWidth=n===5?3:1;q.strokeRect(n,n,900-2*n,660-2*n)}
  for(let x of [9,891])for(let y of [9,651]){diamond(x,y,8,ink);diamond(x,y,5,paper);diamond(x,y,3,'#9d4128')}
  drawAtlas.names=names
 }
 q=c;c.save()
 const px=wide?p.x*scale:54,py=wide?p.y*sy:54
 const sx=wide?scale:zoom,sz=wide?sy:zoom
 const pos=o=>[px+(o.x-p.x)*sx,py+(o.y-p.y)*sz]
 if(wide){c.drawImage(drawAtlas.land,0,0);c.drawImage(drawAtlas.names,0,0)}
 else{
  const patch=drawAtlas.patch
  c.drawImage(patch.map,54+(p.x-patch.x)*zoom,54+(p.y-patch.y)*zoom,108,108,0,0,108,108)
  if(typeof path!=='undefined'&&Array.isArray(path)&&path.length){
   c.beginPath();c.moveTo(54,54);for(let a of path)c.lineTo(...pos(a))
   c.setLineDash([2,2]);c.strokeStyle='#ffe55e';c.lineWidth=1.6;c.stroke();c.setLineDash([])
  }
 }
 const target=current()
 if(wide&&(G.step>=5||G.tracking))for(const o of things){
  if(!o.hunt&&!(o.side&&o.stop===(G.side?.['trail'+o.trail]||0)))continue
  if(target&&dist(o,target)<36)continue
  let [x,y]=pos(o)
  x=Math.round(x);y=Math.round(y)
  if(o.hunt){
   c.save()
   if(G.hunt?.['wins'+o.job])c.globalAlpha*=.63
   poly(ink,x-6,y-6,x+6,y-6,x+6,y+2,x,y+8,x-6,y+2)
   poly('#aa2b25',x-5,y-5,x+5,y-5,x+5,y+1,x,y+6,x-5,y+1)
   rect(x-4,y-4,8,1,'#fc9165')
   for(let i=-2;i<=2;i++){rect(x+i,y+i,1,1,paper);rect(x+i,y-i,1,1,paper)}
   c.restore()
  }else{
   for(let [r,h,col] of [[8,3,ink],[6,2.5,'#9139b4']])
    poly(col,x,y-r,x+h,y-h,x+r,y,x+h,y+h,x,y+r,x-h,y+h,x-r,y,x-h,y-h)
   diamond(x,y,1.8,'#fff2ce')
  }
 }
 if(G.step>=5||G.below)for(let o of Below.doors){let [x,y]=pos(o);rect(x-5,y-5,10,10,ink);for(let j=0;j<3;j++)rect(x-3+j*2,y-3+j*2,6-j*2,1,paper)}
 // Reward caches stay on both maps after the player has walked close to one.
 // Story locations use the tracked objective marker independently.
 const discovered=G.foundChests??=[]
 for(const o of chests){
  if(G.open.includes(o.key))continue
  if(!discovered.includes(o.key)){
   if(dist(p,o)>190)continue
   discovered.push(o.key)
  }
  let [x,y]=pos(o)
  rect(x-5,y-4,10,8,ink);rect(x-4,y-3,8,2,'#ffd961');rect(x-4,y,8,3,'#bc6b31');rect(x-1,y-1,2,3,'#ffe878')
 }
 if(G.step>=3)for(let o of shrines){
  let [x,y]=pos(o)
  diamond(x,y,8,ink);diamond(x,y,6,paper);diamond(x,y,5,G.ways.includes(o.key)?'#077d80':'#857576');diamond(x,y,2,'#c8fffa')
 }
 if(!wide)for(let e of enemies)if(e.hp>0){
  let [x,y]=pos(e)
  circle(x,y,2.8,ink);circle(x,y,1.9,'#eb4332')
 }
 if(target){
  let [x,y]=pos(target)
  const d=Math.hypot(x-px,y-py)
  if(!wide&&d>43){
   // Keep the tip inside the compass ring, clear of the N and the place name.
   c.save()
   c.translate(px,py);c.rotate(Math.atan2(y-py,x-px))
   poly('#301b13',46,0,31,-7,34,0,31,7)
   poly('#ffd34d',43,0,34,-4,36,0,34,4)
   poly('#fff6bd',43,0,34,-4,36,0)
   c.restore()
  }else{
   if(!wide&&d<10)y-=14
   diamond(x,y,wide?12:8,ink);diamond(x,y,wide?10:6,'#ffdc48')
   rect(x-1,y-(wide?6:4),2,wide?8:5,ink);rect(x-1,y+(wide?4:2),2,2,ink)
  }
 }
 let dotY=py
 if(wide&&target&&dist(p,target)*scale<17){
  dotY=py+(target.y>p.y?-18:18)
  rect(px-1,Math.min(py,dotY),2,18,'#25415c')
 }
 circle(px,dotY,wide?7:6,ink);circle(px,dotY,wide?5.8:5,'#fffce0');circle(px,dotY,wide?4:3.6,'#1174af')
 c.restore()
}
