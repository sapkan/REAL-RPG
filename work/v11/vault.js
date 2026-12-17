// The cistern is a second walkable map. The surface and cellar use the same
// movement, pathfinding and combat code. The inlaid floor stops at the walls.
const Below=(()=>{
 const stride=4
 const exits=[[482,1110,580,1380,'Old Weald'],[2660,794,3150,700,'Briarwood'],[933,2488,2970,2210,'Cinder Quarry']].map(([x,y,u,v,title])=>[x*stride,y*stride,u*stride,v*stride,title])
 const seals=[[1100,705,'A baker','Bread','The dough took all night to rise. I slept by the oven with my head on a sack.'],[2440,1360,'A midwife','Salt','I’d take a pinch from the cellar on the kitchen table. A little in the bath kept the evil eye from a newborn.'],[1190,2130,'A bell founder','Copper','I made the first of those bells. Back then they only called you in for supper.']].map(([x,y,...rest])=>[x*stride,y*stride,...rest])
 const gifts=['Salt','Copper','Bread']
 const maze=[],units=[],doors=[]
 let plan,mask,born=false
 const cache=new Map(),chunk=384,centres=[],markers=[]
 function init(){
  if(doors.length)return
  exits.forEach(([x,y,u,v,title],index)=>{
    const site=landing(x,y)
    doors.push(add('mouth',site.x,site.y,{flat:true,below:true,index,label:'Cistern stairs'}))
    maze.push({x:u,y:v,below:true,index,label:'Exit to '+title,type:'stairs'})
  })
  seals.forEach(([x,y,title],index)=>{
    maze.push({x,y,below:true,index,label:title+'’s shrine',type:'niche'})
    units.push([x-52,y+60,'Knight'],[x+50,y+30,'Scribe'],[x+72,y-34,'Wisp'])
  })
  maze.push({x:1760*stride,y:1360*stride,below:true,type:'sarcophagus',label:'The hollow tomb'})
  for(let [x,y] of [[1570,740],[1952,2110],[2575,815],[787,1547],[2760,2010],[2040,1130],[1480,1580],[1650,1270],[2400,1830]]){
   units.push([x*stride,y*stride,'Hound'],[x*stride+45,y*stride+20,'Knight'])
  }
 }
 const S=16,W=WW/S,H=HH/S
 function make(){
  if(born)return;born=true
  mask=new Uint8Array(W*H)
  const rr=canvas(W,H),m=rr.getContext('2d')
  m.scale(stride/S,stride/S);m.lineJoin=m.lineCap='round'
  const corridors=[
   [168,530,1380,840,1380,1100,1150,1100,700,1360,550,1750,740,2230,740,2430,560,2780,700,3160,700],
   [199,1090,705,1340,740,1510,990,1720,1110,1760,1360,1760,1580,1940,1890,1940,2140,1240,2130,1040,1930,840,1380],
   [222,1020,1420,1320,1600,1730,1340,2110,1340,2460,1360,2700,1010,2760,680],
   [197,1930,2110,2400,2110,2680,1930,2990,2210],
   [172,2770,2030,2930,1710,2670,1480,2410,1310,2400,1800,2000,1940],
   [163,1800,740,2200,990,1980,1240,1780,1360],
   [162,840,1360,673,1730,1120,2100],[153,1430,2090,1330,1610],[150,2700,1020,3080,1230,2940,1700]
  ]
  for(const r of corridors){
   m.lineWidth=r[0]*.39;trace(m,r)
   // Brass studs in the paving lead through long galleries. Broken seals and
   // wandering sentries are placed along the authored routes, off the centreline.
   for(let j=1;j<r.length-2;j+=2){
    const ax=r[j]*stride,ay=r[j+1]*stride,dx=r[j+2]*stride-ax,dy=r[j+3]*stride-ay
    const len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)
    for(let t=0;t<len;t+=46){
     const x=Math.round(ax+t*dx/len),y=Math.round(ay+t*dy/len)
     markers.push({x,y,angle,large:t%414===0})
    }
    if(len>1000){
     const x=Math.round(ax+dx*.49),y=Math.round(ay+dy*.49)
     if(units.every(a=>Math.hypot(a[0]-x,a[1]-y)>360)&&maze.every(a=>Math.hypot(a.x-x,a.y-y)>440)){
      units.push([x,y,['Wisp','Hound','Scribe','Knight'][units.length%4]])
      if(len>1750)units.push([x+42,y+24,'Hound'])
     }
    }
   }
  }
  for(let [x,y,w,h] of [[552,1380,198,135],[1090,730,218,174],[1190,2130,240,188],[2410,1360,235,199],[1760,1360,249,215],[1940,2080,225,181],[2990,2190,196,142],[3120,700,172,139],[2730,765,173,173],[860,1430,168,196],[1770,735,193,147],[1340,1610,145,134],[3060,1220,138,142]]){
  m.beginPath();m.ellipse(x,y,w*.43,h*.43,0,0,TAU);m.fill()
  centres.push({x:x*stride,y:y*stride})

  }
  const data=m.getImageData(0,0,W,H).data
  plan=canvas(900,660)
  const atlas=plan.getContext('2d')
  atlas.fillStyle='#12101e';atlas.fillRect(0,0,900,660)
  atlas.fillStyle='#665d71'
  for(let i=0;i<W*H;i++)if(data[i*4+3]>128){
   mask[i]=1
   atlas.fillRect((i%W)*900/W,Math.floor(i/W)*660/H,1.3,1.3)
   if(!mask[i-W]&&((Math.imul(i,1597334677)>>>0)%12===2)){
    maze.push({type:'sconce',x:i%W*S+8,y:Math.floor(i/W)*S+1})
   }
  }
  // The galleries are intentionally narrower than the scaled chambers. Keep
  // authored patrols inside them, including those on a bend or an intersection.
  for(const unit of units){
   const [x,y]=unit
   if(!blocked(x,y,20))continue
   let best=null,near=Infinity
   for(const t of markers){
    const d=(t.x-x)**2+(t.y-y)**2
    if(d<near){near=d;best=t}
   }
   const offset=unit[2]==='Knight'?31:-19
   unit[0]=best.x+offset;unit[1]=best.y-offset
  }
  for(const o of maze.filter(o=>o.below))for(const side of [-1,1]){
   maze.push({type:'sconce',x:o.x+side*75,y:o.y-27})
  }
 }
 function tile(left,top){
  const floor=canvas(chunk,chunk),d=floor.getContext('2d')
  d.translate(-left,-top)
  d.fillStyle='#110f1d';d.fillRect(left,top,chunk,chunk)
  const r=(x,y,w,h,col)=>{d.fillStyle=col;d.fillRect(x,y,w,h)}
  let v=35;const rnd=n=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return Math.floor(v/4294967296*n)}
  const i0=Math.max(0,left/S-5),i1=Math.min(W,(left+chunk)/S+5)
  const j0=Math.max(0,top/S-5),j1=Math.min(H,(top+chunk)/S+5)
  function close(o,r){return o.x>=left-r&&o.y>=top-r&&o.x<left+chunk+r&&o.y<top+chunk+r}
  for(let row=j0;row<j1;row++)for(let col=i0;col<i1;col++){
   const i=row*W+col;v=Math.imul(i,1597334677)>>>0

   let x=i%W*S,y=Math.floor(i/W)*S
   if(mask[i]){
    const palette=y>7000?['#463c48','#49444e','#4f4751','#524952','#544855','#474054']:x>8500?['#354153','#374859','#424e5b','#384f5a','#455659','#384653']:['#414055','#46485e','#484960','#534e60','#535269','#474559']
    const color=palette[rnd(6)]
    r(x,y,S,S,'#2e2b40');r(x,y,15,15,color);r(x+1,y,14,1,'#a099aa45');r(x,y+1,1,14,'#a196b23b')
    for(let j=rnd(5);j>0;j--)r(x+rnd(13),y+rnd(13),rnd(4),rnd(3),'#141b3045')
    if(!mask[i-1])r(x,y,5,S,'#13172d88')
    if(!mask[i+1])r(x+12,y,4,S,'#17183088')
    if(!mask[i-W]){
      for(let j=1;j<=3;j++){
       let Y=y-j*S
       r(x,Y,16,16,'#201928');r(x+1,Y,15,14,['#34364c','#544765','#604d63'][rnd(3)])
       r(x+1,Y,14,2,'#928496');r(x+1,Y+11,15,3,'#372d48')
       if(j===3)r(x,Y-3,16,4,'#988687')
      }
      r(x,y,S,8,'#140f2688')

    }
    if(!mask[i+W])r(x,y+13,16,3,'#756681')
   }else if(rnd(12)===0)r(x+rnd(9),y+rnd(8),rnd(8),rnd(4),'#221c32')
  }
  for(let row=j0;row<j1;row++)for(let col=i0;col<i1;col++){
   const i=row*W+col
   if(!mask[i])continue
   const x=col*S,y=row*S
   const stain=sin(x*.023+y*.008)+cos(y*.031)+cos(y*.057+x*.018)
   if(stain<-.6)r(x,y,S,S,stain<-1.7?'#12152953':'#181b342c')
   if(stain>1.65){
    r(x,y,S,S,'#203f4e67')
    v=(i*701103)>>>0
    for(let a=0;a<4;a++)r(x+rnd(9),y+rnd(16),rnd(9)+2,1,a?'#71989e4d':'#0b263faa')
   }
  }
  // Tarnished copper trail inlay, cracked rosettes and traces of damp.
  for(let a of markers)if(close(a,54)&&!centres.some(b=>Math.hypot(a.x-b.x,(a.y-b.y)*1.3)<185)){
   d.save();d.translate(a.x,a.y);d.rotate(a.angle)
   for(let side of [-1,1]){
    r(-23,side*33,46,4,'#16183150');r(-23,side*33,46,1,'#bd94566b')
    r(-2,side*33-1,4,5,'#31263a');r(-1,side*33,2,2,'#ddbb7c')
   }
   if(a.large){
    d.rotate(Math.PI/4);r(-13,-13,26,26,'#242134');r(-11,-11,22,22,'#887052')
    r(-10,-10,20,20,'#323245');r(-4,-4,8,8,'#886b4f');r(-2,-2,4,4,'#d9b67d')
   }
   d.restore()
  }
  for(let a of centres)if(close(a,200)){
   d.save();d.translate(a.x,a.y);d.scale(1,.76)
   for(let radius of [118,130,142,172]){
    d.beginPath();d.arc(0,0,radius,0,TAU);d.lineWidth=radius===130?14:2
    d.strokeStyle=radius===130?'#242436bd':'#b38e5bba';d.stroke()
   }
   v=a.x+a.y
   for(let i=0;i<72;i++){
    d.rotate(TAU/72)
    r(-2,125,4,9,'#a18a70')
    if(i%6===0){
     d.save();d.translate(0,156);d.rotate(TAU/8);r(-8,-8,16,16,'#251d31')
     r(-6,-6,12,12,'#b18f6a');r(-4,-4,8,8,'#433644');d.restore()
    }
   }
   d.restore()
  }
  // Silt bands, luminous fungi and old brass fittings along the chamber walls
  for(let row=j0;row<j1;row++)for(let col=i0;col<i1;col++){
    const i=row*W+col
    if(!mask[i])continue
    v=(Math.imul(i,2246822519)^1951123)>>>0
    let x=i%W*S,y=Math.floor(i/W)*S
    if(!mask[i-W]||!mask[i+W]||!mask[i-1]||!mask[i+1]){
      for(let j=0;j<8;j++){
        const u=x+rnd(14),v=y+rnd(13)
        r(u,v,rnd(7)+2,rnd(4)+1,['#336050','#274549','#375556','#14263d'][rnd(4)])
        r(u+1,v,2,1,'#82be8c99')
      }
      if(rnd(8)===0){
        let gr=d.createRadialGradient(x+8,y,0,x+8,y,45)
        gr.addColorStop(0,'#32c8b480');gr.addColorStop(1,'#112c3900')
        r(x-38,y-45,94,90,gr)
        for(let j=0;j<4;j++){
          let k=x+rnd(17),l=y+rnd(13),h=4+rnd(9)
          r(k,l-h,2,h,'#91ecdb');r(k-3,l-h-1,8,3,'#159aa5');r(k-2,l-h-3,6,3,'#51eacc');r(k-1,l-h-3,2,1,'#d6ffdc')
        }
      }
    }
    if(!mask[i-W]){
      if(rnd(3)===0)for(let j=0;j<3;j++){
        let v=x+rnd(12),l=6+rnd(30)
        r(v,y-49,2,l,'#22454b');r(v+1,y-46,1,l,'#367365')
        for(let k=0;k<l;k+=4)r(v-2+rnd(4),y-47+k,4,3,'#2e5b52')
      }
      if(rnd(8)===0){r(x+4,y-46,9,30,'#271832');r(x+5,y-46,7,27,'#722443');r(x+8,y-43,1,19,'#e6a85e');r(x+6,y-36,5,3,'#dda567')}
    }
    if(rnd(76)===0){
      for(let j=0;j<4;j++){let l=x+rnd(14),k=y+rnd(11);r(l,k,6,4,'#232536');r(l+1,k,5,2,'#777382')}
    }
  }
  for(let o of maze)if(o.below&&close(o,132)){
   for(let k of [-1,1]){
     const x=o.x+k*75,y=o.y-27

     r(x-8,y-8,16,10,'#272138');r(x-6,y-9,12,5,'#988175')
   }
   const glow=d.createRadialGradient(o.x,o.y,0,o.x,o.y,128)
   glow.addColorStop(0,o.type==='stairs'?'#47bfb03b':'#8c699950');glow.addColorStop(1,'#14192b00')
   r(o.x-128,o.y-128,256,256,glow)
   let {x,y}=o
   for(let a=0;a<48;a++){
    let X=x+Math.round(cos(a*TAU/48)*55),Y=y+Math.round(sin(a*TAU/48)*38)
    r(X-2,Y-2,5,4,'#31253c');r(X-1,Y-1,3,2,'#e4bb71')
   }
  }
  return floor
 }
 // Chunk cache holds at most 18 MiB of RGBA surfaces, independent of map area.
 function paint(c,cx,cy,worldW,worldH){
  make()
  c.fillStyle='#110f1d';c.fillRect(cx,cy,worldW,worldH)
  for(let y=Math.max(0,Math.floor(cy/chunk)*chunk);y<Math.min(HH,cy+worldH);y+=chunk){
   for(let x=Math.max(0,Math.floor(cx/chunk)*chunk);x<Math.min(WW,cx+worldW);x+=chunk){
    const key=y*WW+x
    let surface=cache.get(key)
    if(surface)cache.delete(key)
    else surface=tile(x,y)
    cache.set(key,surface)
    if(cache.size>32)cache.delete(cache.keys().next().value)
    c.drawImage(surface,x,y)
   }
  }
 }
 function blocked(x,y,r=7){
  if(!born)make()
  if(x<r||y<4||x>=WW-r||y>=HH-4)return true
  const ok=(u,v)=>mask[(u>>4)+(v>>4)*W]
  return !ok(x-r,y-4)||!ok(x+r,y-4)||!ok(x-r,y+4)||!ok(x+r,y+4)
 }
 function populate(){
   units.forEach(([x,y,name],i)=>spawnEnemy(name,x,y,'crypt'+i,'',name==='Knight'?155:82))
 }
 function travel(i,inside){
   if(danger())return toast('Lose your pursuers first.')
   let [x,y,u,v]=exits[i]
   if(!inside&&doors[i]){x=doors[i].x;y=doors[i].y}
   G.below=inside;G.portal=i;enemies=[]
   if(inside){make();populate()}else loadMobs()
   Nav.build();relocate(inside?{x:u,y:v+47}:{x,y});save();sound('bell')
   toast(inside?'The Drowned Archive · Find the three shrines':exits[i][4])
 }
 function resume(){make();populate()}
 function use(o){
  if(o.type==='mouth')return modal('The Drowned Archive','Cold air rises from the cistern. Three names have been chiselled off the lintel. You can still read the words beneath.<br><br>“Leave an offering at each shrine. When our names are known again, the tomb shall open.”',[['Descend into the cistern',()=>travel(o.index,true)]])
  if(o.type==='stairs')return travel(o.index,false)
  const keys=G.keysFound??=[]
  if(o.type==='niche'){
    const [,,who,gift,text]=seals[o.index]
    if(keys.includes(o.index))return modal(who,text)
    if(enemies.some(e=>dist(e,o)<105))return toast('Defeat the guards by the shrine first.')
    const ask=(err=false)=>modal(who,text+'<br><br>'+(err?'The echo refuses it. Try another offering.':'Which offering belongs here?'),gifts.map(v=>[v,()=>{
      if(v!==gift)return ask(true)
      keys.push(o.index);Money.credit(22);G.tonics++;gain(60);save();sound('loot');toast('Name restored · '+keys.length+' of 3 · 22 Silv and a tonic')
    }]))
    return ask()
  }
  if(G.crest)return modal('The open tomb','Three sets of initials gleam on the inside of the lid.')
  if(keys.length!==3)return modal('The hollow tomb','Three names are missing from the lid. Follow the lanterns on your map and leave an offering at each shrine.<br><br>Names restored · '+keys.length+' / 3')
  G.crest=true;Money.credit(85);gain(120);G.items.push('echo');save();sound('level')
  modal('Echo of the buried','The tomb is empty save for a ring. Three names are cut into the band. You know them now. Elin the baker, Maud the midwife and Hal the bell founder.<br><br><b>85 Silv</b><br>'+gearText('echo'),[['Wear the ring',()=>wear('echo')]])
 }
 function draw(c,o,t){
  const {x,y,type}=o,done=G.keysFound?.includes(o.index)
  if(type==='mouth'||type==='stairs'){
   c.fillStyle='#211b2c';c.fillRect(x-22,y-17,44,29)
   for(let i=0;i<6;i++){
    c.fillStyle=['#453245','#5b455a','#796273','#937e80','#b5a099','#deba90'][i]
    c.fillRect(x-17,y-15+i*5,34,3)
   }
   c.fillStyle='#5a4d5d';for(let a of [-22,17])c.fillRect(x+a,y-19,5,32)
   tag(type==='stairs'?'↑':'↓',x,y-21,'#ffdb7d',17)
  }else if(type==='sconce'){
   light(x,y-12,91,'#ffab477a');prop(c,'torch',x,y,t)
  }else if(type==='niche'){
   prop(c,'grave',x,y,t);light(x,y-28,46,done?'#ffcf82a1':'#66d9ffbf');tag(done?'✓':'✦',x,y-34,done?'#ffcd68':'#98fdff',18)
  }else prop(c,'chest',x,y,t,G.crest)
 }
 function map(g,wide){
   make()
   const k=wide?900/WW:.095
   g.save();if(!wide)g.translate(54-p.x*k,54-p.y*k)
   g.fillStyle='#100d18';g.fillRect(0,0,WW*k,HH*k);g.drawImage(plan,0,0,WW*k,HH*k)
   for(let o of maze)if(o.label){
     g.fillStyle=o.type==='stairs'?'#89de9d':o.type==='niche'?'#70e8ff':'#ffcf62'
     g.fillRect(o.x*k-4,o.y*k-4,9,9)
     if(wide){g.font='16px Title';g.textAlign='center';g.fillText(o.label,o.x*k,o.y*k-10)}
   }
   g.fillStyle='white';g.beginPath();g.arc(p.x*k,p.y*k,5,0,TAU);g.fill();g.restore()
 }
 return {init,maze,doors,blocked,travel,draw,map,use,resume,paint}
})()
