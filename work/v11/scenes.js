// Thornwall in the last light. Render the same gate, lanterns, trees, companions
// and hero here as the player will walk past on the south road.
const Stage=(()=>{
 const court=$('court'),film=$('film'),words=$('line')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const bounded=x=>Math.min(1,Math.max(0,x))
 const fade=(t,a,b)=>{let u=bounded((t-a)/(b-a));return u*u*(3-2*u)}
 const lerp=(a,b,t)=>a+(b-a)*t
 const seeded=()=>{let seed=14296;return n=>(seed=seed*16807%2147483647)*n/2147483647|0}
 function spot(g,x,y,w,h,colour){
  g.save();g.translate(x,y);g.scale(w,h)
  const q=g.createRadialGradient(0,0,0,0,0,1)
  q.addColorStop(0,colour);q.addColorStop(1,colour.slice(0,7)+'00')
  g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
 }
 function fill(g,a,b,w,h,...colors){
  const q=g.createLinearGradient(0,b,0,b+h)
  colors.forEach((s,i)=>q.addColorStop(i/(colors.length-1),s))
  g.fillStyle=q;g.fillRect(a,b,w,h)
 }
 function local(g,x,y,z,draw){
  g.save();g.translate(x,y);g.scale(z,z);draw(g);g.restore()
 }
 function tree(g,n,x,y,z,seed=0){
  local(g,x,y,z,v=>Grove(v,n,0,0,seed))
 }
 function traveler(g,n,x,y,z,t,moving=false,dir=1.57){
  local(g,x,y,z,v=>actor(v,n,0,0,t,moving,dir))
 }
 function ground(g){
  const rng=seeded()
  fill(g,-940,0,1880,590,'#3a4a42','#283740','#182b34')
  for(let y=0;y<465;y+=8){
   const mid=Math.sin(y/40)*6
   for(let x=-370+rng(16);x<380;){
    const w=12+rng(11),u=x|0
    const edge=Math.abs(x-mid)-57-y*.28+rng(36)
    if(edge<0||edge<40&&rng(4)===0){
     const h=6+rng(2)
     g.fillStyle='#1a202c';g.fillRect(u,y+2,w-1,h)
     g.fillStyle=['#545261','#373d4e','#4e5058','#3c414b','#404352','#484655'][rng(6)]
     g.fillRect(u,y,w-2,h)
     g.fillStyle='#f5cf9c26';g.fillRect(u+2,y,3+rng(w-6),1)
     g.fillStyle='#0e1b2b44';g.fillRect(u+rng(w-4),y+2+rng(4),2,1)
    }
    x+=w
   }
  }
  for(let i=0;i<2800;i++){
   const x=rng(810)-405,y=rng(380),near=Math.abs(x)-y*.28<45
   const w=1+rng(5)
   if(near&&rng(8)>0)continue
   g.fillStyle=['#15273388','#78805880','#94a94f87','#202137','#a78c5c69','#aab56f44'][rng(6)]
   for(let j=0;j<4;j++)g.fillRect(x+rng(14),y+rng(7),w,1+rng(2))
  }
 }
 function hearth(g,x,y,t,z){
  const v=1+.042*sin(9*t)+.035*cos(t*13)
  spot(g,x,y-2,94*z*v,40*z,'#ff952366')
  spot(g,x,y-6,59*z,22*z,'#f9571670')
  local(g,x,y,z,pass=>prop(pass,'fire',0,0,t))
  spot(g,x,y-16*z,28*v*z,24*v*z,'#ff982693')
  spot(g,x,y-11*z,11*z,13*z,'#ffda84a4')
  for(let i=0;i<19;i++){
   const k=(i*.319+t*(.32+.12*sin(i)))%1
   const a=x+z*(sin(i*55+k*4)*7+k*k*19),b=y-z*(16+k*43)
   g.globalAlpha=1-k*k;g.fillStyle=i%3?'#ffba44':'#ffef9d'
   g.fillRect(a|0,b|0,z*.74,z*.97)
  }
  g.globalAlpha=1
 }
 // This small, fixed backdrop is independent of simulation and save data.
 let base,near,road,menuFrame,lastPaint=-100
 // Thornwall rises in tiers behind the outer gate. The roofs have a
 // cold western face and a narrow edge facing the last light.
 function skyline(g,rng){
  function facet(col,...pts){
   g.beginPath();g.moveTo(pts[0],pts[1])
   for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   g.closePath();g.fillStyle=col;g.fill()
  }
  for(const [x,y,w,spire] of [[-86,66,25,21],[-66,63,22,0],[-54,43,13,25],[41,62,24,20],[22,51,15,28],[-19,41,35,0],[-18,33,17,24],[5,63,25,0],[-36,51,12,23],[63,84,14,16]]){
   const a=x-w*.5,b=x+w*.5
   g.fillStyle='#24223a';g.fillRect(a,y,w,116-y)
   g.fillStyle='#413747';g.fillRect(x+w*.15,y,w*.35,116-y)
   g.fillStyle='#a16953';g.fillRect(b-1,y,1,116-y)
   for(let j=y+6;j<96;j+=12)for(let k=a+3;k<b-2;k+=6){
     g.fillStyle='#101831';g.fillRect(k,j,2,6)
     if(!rng(3)){
      g.fillStyle=rng(3)?'#fdad56':'#ffe2a0';g.fillRect(k,j,1.4,4)
      spot(g,k,j+1,6,8,'#ff9e514c')
     }
   }
   g.fillStyle='#15192e';g.fillRect(a-2,y,w+4,2)
   if(spire){
    facet('#1c2036',a-3,y,x,y-spire,b+3,y)
    facet('#654350',x+w*.21,y,x,y-spire,b+3,y)
    facet('#cb7954',b+2,y,x,y-spire,b+3,y)
    g.fillStyle='#171a2c';g.fillRect(x,y-spire-6,1,8)
    if(spire>21)facet('#822e37',x,y-spire-5,x+7,y-spire-4,x+14,y-spire-6,x+9,y-spire-2,x,y-spire)
   }else{
    for(let k=a;k<b;k+=6){g.fillStyle='#292238';g.fillRect(k,y-4,4,4);g.fillStyle='#bc7858';g.fillRect(k+3,y-4,1,4)}
   }
  }
  fill(g,-140,53,260,64,'#674b5b00','#89708145','#363d5b')
 }
 function landscape(){
  const rng=seeded()
  base=canvas(2160,832)
  const g=base.getContext('2d')
  g.setTransform(2,0,0,2,1500,0)
  fill(g,-750,0,1080,146,'#101830','#563e56','#dd7951','#ffbc70','#313554')
  spot(g,64,48,100,75,'#ffcf6c80')
  g.fillStyle='#ffe4a1';g.beginPath();g.arc(64,48,20,0,TAU);g.fill()
  for(let i=0;i<136;i++){
   const x=rng(710)-430,y=rng(90)
   g.fillStyle=y<44?'#40547066':'#db907594'
   for(let j=0;j<5;j++)g.fillRect(x+rng(16),y+rng(6),7+rng(46),1+rng(3))
  }
  for(let i=0;i<2;i++)for(let x=-750;x<330;x+=2){
   let h=22+17*i+12*sin(x/48)+5*sin(x/19)+rng(6)
   g.fillStyle=i?'#293446':'#4e4b63';g.fillRect(x,100-h+21*i,2,60)
  }
  for(let x=-740;x<340;x+=24)tree(g,'pine',x,134+rng(12),.56+rng(35)/100,rng(7))
  fill(g,-750,61,1080,84,'#41497700','#77909c77','#121e34')
  skyline(g,rng)
  local(g,0,157,.55,v=>keep(v,0,0,0))
  g.save();g.translate(0,158);ground(g);g.restore()
  for(let i=0;i<2;i++){
   const s=i?1:-1
   for(let j=0;j<19;j++){
    const d=135+rng(368)
    tree(g,j%4?'pine':'oak',s*d,170+rng(68),1.12+rng(105)/100,rng(7))
   }
   for(let j=0;j<10;j++)tree(g,'bush',s*(86+rng(208)),177+rng(44),.92+rng(80)/100,rng(7))
   for(let j=0;j<5;j++)prop(g,'fence',s*(101+j*32),195+4*j,0)
   tree(g,'maple',s*(195+25*i),226+i*19,1.7,3+i)
   tree(g,'pine',s*175,262+i*24,2.1,2)
   tree(g,'oak',s*260,322,2.75,4)
   for(let j=0;j<15;j++)tree(g,'bush',s*(114+rng(154)),248+rng(59),1+rng(90)/100,rng(7))
   local(g,s*81,197,1.03,v=>prop(v,'lamp',0,0,0))
  }
  fill(g,-750,0,1080,416,'#12193d11','#1529465a','#0d1a34a1','#080f25bd')
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)spot(g,s*33,158+9*i,9-i*2,12,'#eda84038')
   spot(g,s*33,128,36,42,'#ff8a3380')
   spot(g,s*81,163,30,32,'#ff92417d')
   spot(g,s*81,163,9,11,'#ffd574bb')
   spot(g,s*81,197,30,10,'#f9a53961')
  }
  near=canvas(2160,832)
  const b=near.getContext('2d')
  b.setTransform(2,0,0,2,1500,0)
  for(let s of [-1,1]){
   for(let i=0;i<9;i++)tree(b,i%3?'oak':'pine',s*(267+rng(255)),390+rng(90),2+rng(155)/100,rng(7))
   for(let i=0;i<16;i++)tree(b,i%3?'bush':'rock',s*(143+rng(109)),342+rng(90),1.6+rng(79)/100,rng(7))
   tree(b,'oak',s*229,114,2.54,2)
  }
  for(let i=0;i<39;i++)tree(b,'bush',-360+rng(632),461+rng(56),2+i%2,rng(7))
  b.globalCompositeOperation='source-atop'
  fill(b,-750,0,1080,416,'#060b23bc','#080e24c8','#070f25c7')
 }
 function title(ms){
  if($('welcome').hidden||$('front').hidden)return
  if(!reduced.matches)menuFrame=requestAnimationFrame(title)
  if(ms-lastPaint<48)return
  lastPaint=ms
  if(!base)landscape()
  const t=reduced.matches?0:ms/1000
  const ratio=innerWidth/innerHeight,narrow=ratio<=1.1
  const h=narrow?Math.min(407,Math.max(378,344/ratio*.47)):392
  const w=h*ratio/(narrow?.49:1)
  const area=narrow?innerHeight*.49:innerHeight
  const width=Math.min(innerWidth*devicePixelRatio,2000),height=Math.round(width*area/innerWidth)
  if(court.width!==width||court.height!==height){court.width=width;court.height=height}
  const g=court.getContext('2d')
  const center=narrow?.5:ratio>2?.65:.69
  const ox=width*center
  g.setTransform(width/w,0,0,height/h,ox,0)
  g.fillStyle='#0b1120';g.fillRect(-w,-1,2*w,h+2)
  g.drawImage(base,-750,0,1080,416)
  for(let i=0;i<6;i++){
   const x=(t*8+i*38)%368-184,y=31+i%3*7+sin(i+t)*3
   g.strokeStyle='#171b2b';g.lineWidth=1.2;g.beginPath()
   let flap=sin(i+t*5)*1.8
   g.moveTo(x-4,y+flap);g.lineTo(x,y+1);g.lineTo(x+4,y+flap);g.stroke()
  }
  for(const s of [-1,1]){
   spot(g,s*33,128,12+sin(10*t+s),15,'#ffb34999')
   const u=s*33
   for(let j=0;j<10;j++){
    const len=Math.ceil((10-j)*.23)
    g.fillStyle=j<6?'#ffeb84':'#ff912f'
    g.fillRect(Math.floor(u+sin(j*.4+t*11)*j*.19)-len,132-j,len*2,1)
   }
  }
  for(let i=0;i<6;i++)spot(g,sin(t*.11+i)*184,164+i*9,123,14,'#b9bccd18')
  // Two sentries watch the distant gate. A company has settled for the
  // night on the near verge. Perspective keeps the people and dogs in scale.
  traveler(g,'Knight',-24,161,.49,t,false,.27)
  traveler(g,'Knight',26,161,.49,t+.72,false,2.82)
  spot(g,0,167,69,11,'#818cab49')
  const breath=1+.017*sin(t*6)+.014*cos(t*11)
  spot(g,-4,272,151,95,'#98442365')
  spot(g,-5,291,126*breath,63,'#e69a455a')
  local(g,-101,234,1.09,v=>prop(v,'tent',0,0,t))
  local(g,114,246,1.16,v=>prop(v,'cart',0,0,t))
  for(const [x,y,w] of [[-7,252,24],[-70,269,22],[60,261,21],[-60,313,27],[58,322,26],[108,292,20]]){
    spot(g,x*1.16,y+(y-290)*.14,w*1.7,11,'#090815a0')
    spot(g,x,y,w,6,'#0c0917ee')
  }
  traveler(g,'Granden',-70,269,1.8,t+.43,false,.27)
  traveler(g,'Izzy',60,261,1.79,t+.88,false,2.83)
  const kit=hasAdventure?G:{job:'warrior',level:1,weapon:'steel'}
  HeroArt.draw(g,-7,252,t,false,-Math.PI/2,0,G.look,kit,86)
  local(g,-118,280,1.12,v=>prop(v,'crate',0,0,t))
  local(g,108,292,1.36,v=>prop(v,'barrel',0,0,t))
  traveler(g,'Mystery',108,261,1.29,t+.54,false,1.63)
  traveler(g,'Dobby',-67,313,1.32,t,false,.76)
  traveler(g,'Bilbo',61,322,1.24,t+1.38,false,3.12)
  spot(g,-2,252,98*breath,85,'#fa93342d')
  hearth(g,-4,307,t,1.79)
  g.drawImage(near,-750,0,1080,416)
  for(let i=0;i<32;i++){
   const phase=(i*.273+t*(.047+i%3*.01))%1
   const x=-304+(i*71%536)+57*phase+9*sin(i+t*2),y=108+phase*282
   g.fillStyle=i%4?'#fbbe6683':'#cc6623ae'
   g.fillRect(x|0,y|0,1.7+sin(i+t*2),1.2)
  }
  g.setTransform(1,0,0,1,0,0)
  const v=g.createRadialGradient(ox,height*.57,height*.17,ox,height*.57,height*.76)
  v.addColorStop(0,'#03071000');v.addColorStop(1,'#020612c9')
  g.fillStyle=v;g.fillRect(0,0,width,height)
 }
 function showTitle(){
  cancelAnimationFrame(menuFrame)
  lastPaint=-100;title(performance.now())
 }
 // Everything in the opening is anchored to the threshold at (2880,1344).
 // Nobody in this sequence is added to the active map or its collision list.
 const mouth=new Path2D()
 mouth.moveTo(-41,0);mouth.lineTo(-41,-45);mouth.arc(0,-45,41,Math.PI,2*Math.PI);mouth.lineTo(41,0);mouth.closePath()
 function portcullis(g,t,clock){
  keep(g,0,0,clock)
  if(t>=6.55)return
  g.save();g.clip(mouth)
  fill(g,-42,-88,84,89,'#090b15','#090b14','#191724','#3f3d44')
  for(let i=0;i<8;i++){
   let y=-29+i*i*.58
   g.fillStyle='#191721';g.fillRect(-41,y|0,82,1)
   g.fillStyle='#62626966';g.fillRect(-39,(y|0)+1,75,1)
  }
  for(let i of [-1,1]){
   g.fillStyle='#101221';g.fillRect(i<0?-42:31,-75,11,74)
   g.fillStyle='#de945b';g.fillRect(i*25,-41,2,4)
   spot(g,i*25,-39,24,22,'#ee7e2e88')
  }
  // Lower the same carved oak door seen in normal gameplay.
  const k=bounded((t-5.66)/.89),edge=Math.round(-78*(1-k*k))
  g.drawImage(keep.cache.wall,609,82,83,88,-41,edge-88,83,88)
  g.fillStyle='#151021';g.fillRect(-41,edge-3,83,3)
  g.restore()
 }
 function van(g,t,distance,clock){
  const paused=clock>=7.56&&clock<11.25
  // The watch pull a two-wheeled lock cart. Randios rides inside the rails.
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const ink='#241824',iron='#44384a',oak='#84422c',gold='#d88d4c'
  spot(g,1,0,49,12,'#110c19c4')
  for(let d of [-1,1]){
   const x=d*31
   r(x-4,-16,9,20,ink);r(x-3,-15,6,17,'#66585b')
   for(let j=-16;j<3;j+=4)r(x-3,j+(distance|0)%4,6,2,ink)
   r(x-1,-16,1,19,'#9a8573')
   r(d*16-2,-8,4,25,ink);r(d*16-1,-7,2,22,oak)
  }
  g.save();g.translate(0,Math.round(.63*sin(distance*.34)))
  r(-30,-60,60,53,ink);r(-25,-54,50,38,'#221e30')
  for(let i=-23;i<25;i+=7)r(i,-53,4,38,'#462d2a')
  r(-24,-50,46,1,oak)
  traveler(g,'Randios',0,-5,1.05,clock)
  for(let x of [-28,-18,-10,10,18,26]){
   r(x-1,-55,4,48,ink);r(x,-54,2,46,'#615d65');r(x,-54,1,46,'#aba298')
  }
  for(let y of [-58,-18,-11]){
   r(-31,y-1,62,8,ink);r(-30,y,60,5,oak);r(-29,y,58,1,gold)
   for(let x of [-28,22]){
    r(x,y-1,6,8,ink);r(x+1,y,4,6,iron);r(x+2,y+1,2,2,'#b5a59a')
   }
  }
  r(-12,-16,24,4,ink);r(-5,-16,10,10,iron);r(-3,-15,6,7,'#b58344');r(-1,-13,2,4,ink)
  r(-31,-62,62,4,ink);r(-30,-61,60,2,'#ae7047')
  for(let j=0;j<4;j++){r(-30+j*2,-62-2*j,60-4*j,2,j%2?'#703634':'#8c5032')}
  if(t>2.3&&t<4.5){
   const knock=sin(Math.min(1,(t-2.57)*1.65)*Math.PI*4)*1.9
   r(7,-33+knock,5,6,'#462434');r(8,-32+knock,4,4,'#e1a77c')
  }
  g.restore()
  for(let d of [-1,1])traveler(g,'Porter',d*24,32,1,clock+(d+1)*.11,!paused,1.57)
 }
 function writ(g,t){
  const k=bounded((t-8.9)/.69)
  if(k<=0||t>11.8)return
  g.save();g.translate(lerp(24,5,k),lerp(15,54,k)-19*sin(k*Math.PI)-14*fade(t,10,10.48))
  g.rotate(k*6.8-.84);g.scale(.75,.75)
  if(t>10.5)g.globalAlpha=1-fade(t,11.35,11.8)
  g.fillStyle='#522e2f';g.fillRect(-9,-7,18,15)
  g.fillStyle='#f3d6a0';g.fillRect(-8,-6,16,13)
  g.fillStyle='#97684e';g.fillRect(-5,-3,10,1);g.fillRect(-5,-1,7,1)
  g.fillStyle='#91291f';g.beginPath();g.arc(2,3,2.5,0,TAU);g.fill()
  g.restore()
 }
 function sceneryAt(g,o,t){
  if(scenery.has(o.type))Grove(g,o.type,o.x-2880,o.y-1344,o.seed)
  else prop(g,o.type,o.x-2880,o.y-1344,t)
 }
 function shot(t,clock=t){
  const w=film.width,h=film.height,ratio=w/h
  const g=film.getContext('2d')
  const first=fade(t,.3,5.3),chase=fade(t,3.45,6.4),turn=fade(t,6.54,8.1),end=fade(t,11.7,15.72)
  const aimX=lerp(-15*first+33*turn,34,end)
  const aimY=lerp(-13+42*first+23*chase-14*turn,81,end)
  const size=lerp(174+70*first-78*turn,Math.min(500,worldH||406),end)
  let zoom=Math.min(h/size,w/(174+64*first-20*turn+39*end))
  if(reduced.matches)zoom=Math.min(h/304,w/248)
  else zoom*=1+.09*(fade(clock,6.7,11.25)-fade(clock,11.25,13.75))
  const offset=t-6.55,shake=offset>0&&offset<.32&&!reduced.matches?sin(78*offset)*2.3*(1-offset/.32):0
  g.setTransform(zoom,0,0,zoom,w*.5-zoom*aimX,h*.45-zoom*(aimY+shake))
  g.imageSmoothingEnabled=zoom<2.55
  const l=-w*.5/zoom+aimX,top=-h*.45/zoom+aimY,vw=w/zoom,vh=h/zoom
  g.fillStyle='#141e2b';g.fillRect(l-8,top-8,vw+16,vh+16)
  if(started){g.save();g.translate(-2880,-1344);drawTerrain(g,2880+l,1344+top,vw,vh);g.restore()}
  else{
   if(!road){road=canvas(1560,856);const ctx=road.getContext('2d');ctx.translate(780,0);ground(ctx)}
   g.drawImage(road,-780,0)
  }
  for(let j=Math.floor((top+188)/47);j<=2;j++)for(let x=(Math.floor(l/48)-1)*48;x<l+vw+72;x+=48)
    tree(g,'pine',x+21*(j%2),-186+49*j+9*sin(x+j),1.2,x+j*23)
  portcullis(g,t,clock)
  const cartDistance=12*t+Math.max(0,t-2.9)**2*8.2
  const wagonX=-2-22*fade(t,2.5,5.9)-Math.max(0,t-5)*33
  const wagonY=18+cartDistance
  const run=bounded((t-3.68)/2.3)
  const hx=lerp(0,-6,sin(run*Math.PI)),hy=lerp(1,84,run)-30*fade(t,9.45,10.24)+50*fade(t,12.74,14.3)
  const hero=G.job?G:{...G,job:'warrior'}
  const layers=[]
  for(const o of (started?vicinity(2880+l,1344+top,vw,vh):things)){
   if(o.treat||o.silver||o.y<1345||o.y>1344+top+vh+115||o.x<2880+l-88||o.x>2880+l+vw+88||o.person||o.id==='mother'||o.hunt||o.resource)continue
   layers.push([o.y-1344,()=>sceneryAt(g,o,clock)])
  }
  if(t<8.8)layers.push([wagonY,()=>local(g,wagonX,wagonY,1,v=>van(v,t,cartDistance,clock))])
  const guardX=45-10*fade(t,6.2,7.4)+125*fade(t,11.25,15.46),guardY=17+18*fade(t,6.2,7.4)-20*fade(t,11.25,12.32)
  layers.push([guardY,()=>traveler(g,'Porter',guardX,guardY,1,clock,t>6.2&&t<7.4||t>11.25,t>11.25?0:2.06)])
  const leave=fade(t,14.22,16.55)
  layers.push([117+351*leave,()=>traveler(g,'Granden',92+276*leave,117+351*leave,1,clock,leave>0,leave>0?.88:-2.69)])
  if(t>3.66)layers.push([hy,()=>{
   const move=run<1||t>9.45&&t<10.24||t>12.74&&t<14.3
   const heading=t<6.48?1.56:t<10.19?-1.52:t<13.85?1.56:.13
   HeroArt.draw(g,hx,hy,clock,move,heading,0,G.look,hero,44)
  }])
  layers.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]())
  writ(g,t)
  if(offset>0&&offset<1.3){
   g.globalAlpha=.58*(1-offset/1.3)
   for(let i=0;i<16;i++)spot(g,sin(i*73)*(39+offset*14),-4-i%7*offset,13,3+7*offset,'#ddbc9088')
   g.globalAlpha=1
  }
  g.setTransform(1,0,0,1,0,0)
  fill(g,0,0,w,h,'#101c3a55','#30365228','#c8733023','#0d152780')
  let fog=g.createRadialGradient(w*.5,h*.42,h*.18,w*.5,h*.47,Math.hypot(w,h)*.55)
  fog.addColorStop(0,'#09112300');fog.addColorStop(1,'#050610b5')
  g.fillStyle=fog;g.fillRect(0,0,w,h)
  g.fillStyle='#03050b';g.fillRect(0,0,w,h*.062);g.fillRect(0,h*.935,w,h*.07)
  g.globalAlpha=1-fade(t,0,.62);g.fillRect(0,0,w,h);g.globalAlpha=1
 }
 // The cart stops for Randios's signal. Keep the fall of the gate and the
 // captain's throw at full speed while giving the dialogue time to breathe.
 const lines=[
  [.35,7.45,'Thornwall · Dawn','You and Randios grew up in the castle kitchens. At dawn, the guards took her away in chains.'],
  [7.6,11.62,'Randios','“Rowan! If you hear two knocks, you’ll know it’s me.”'],
  [11.8,14.54,'Rowan','“Wait! Where are you taking her?”'],
  [15.13,21.3,'Captain','“I can’t let you back in, Rowan. You’re banished from Thornwall by order of the king.”'],
  [21.55,24.4,'Rowan','“Banished? What have I done?”'],
  [24.9,29.55,'Granden','“Lad! You after that wagon? I saw which way it went.”']
 ]
 const cuts=[[0,0],[6.8,2.39],[7.56,3.15],[11.25,3.15],[14.02,5.76],[17.9,9.64],[19,10.52],[23,11.24],[24.45,11.7],[29.8,16.6]]
 function sceneTime(t){
   for(let i=1;i<cuts.length;i++){
     const [b,y]=cuts[i]
     if(t>b)continue
     const [a,x]=cuts[i-1]
     return lerp(x,y,(t-a)/(b-a))
   }
   return cuts.at(-1)[1]
 }
 let active=false,watching=false,elapsed=0,last=0,cutFrame,caption=-1
 function take(ms){
  if(!active)return
  const delta=document.hidden||!last?0:Math.min(.12,(ms-last)/1000)
  const was=elapsed;last=ms;elapsed+=delta
  const t=elapsed
  if(t>=cuts.at(-1)[0]){
   lowRoadScore.filmScore(null)
   active=false
   if(watching){finishOpening();return}
   $('skip').textContent='Explore freely'
   $('opening').hidden=false
   film.classList.add('out');words.hidden=true
   return
  }
  if(!muted){
   lowRoadScore.filmScore(t)
   if(was<.75&&t>=.75)sound('low')
   if(was<7.05&&t>=7.05)motif('knock')
   if(t<14.81&&Math.floor(sceneTime(was)*3)!==Math.floor(sceneTime(t)*3))sound('foot')
   if(was<14.73&&t>=14.73)motif('gate')
   if(was<17.42&&t>=17.42)motif('ink')
  }
  const i=lines.findIndex(([a,b])=>t>=a&&t<b)
  if(i!==caption){
   caption=i
   words.replaceChildren()
   if(i>=0){
    const [a,b,speaker,sub]=lines[i]
    const label=document.createElement('span')
    label.textContent=personal(speaker)
    words.append(label,document.createTextNode(personal(sub)))
    if(i&&!muted)ChatVoice.say(speaker,sub,460)
   }
  }
  if(i>=0){const [a,b]=lines[i];words.style.opacity=Math.min(fade(t,a,a+.17),1-fade(t,b-.12,b))}
  if(!document.hidden)shot(sceneTime(t),t)
  cutFrame=requestAnimationFrame(take)
 }
 function size(){
  if(!active)return
  const z=Math.min(2,devicePixelRatio,1760/Math.max(innerHeight,innerWidth))
  film.width=Math.round(innerWidth*z);film.height=Math.round(innerHeight*z)
 }
 function start(replay){
  watching=replay;active=true;elapsed=0;last=0;caption=-1
  words.hidden=false;words.replaceChildren();$('skip').textContent='Skip intro'
  film.classList.remove('out');$('opening').hidden=true
  size();shot(0);cutFrame=requestAnimationFrame(take)
 }
 function stop(){
  lowRoadScore.filmScore(null);active=false;cancelAnimationFrame(cutFrame);ChatVoice.stop()
  words.hidden=true;film.width=film.height=1;road=null
  const replay=watching
  watching=false
  return replay
 }
 window.addEventListener('resize',()=>{if(active)size();else if(!$('welcome').hidden)showTitle()})
 return {showTitle,start,stop}
})()
