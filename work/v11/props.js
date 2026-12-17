// Painted at native pixel scale. Stationary layers are rasterized once.
const drawRoadProp = (() => {
 const cache = new Map(), W=216,H=180
 const ink='#281c32',night='#402839',deep='#593140',wood='#884337',oak='#b1663e',honey='#df9652',day='#ffd383',cream='#ffedb3',
 iron='#42405b',slate='#68617b',ash='#988591',sand='#c7ad99',chalk='#eed1a7',plum='#792e3c',red='#bc4337',cop='#ec6c3c',peach='#ff9e50',
 sea='#235260',jade='#348471',mint='#8fbf67',ice='#94f6ee',sky='#49b7c2'
 const heights={house:115,mill:115,forge:115,fire:29,tent:58,sign:37,lamp:49,chest:22,barrel:26,crate:24,well:48,cart:43,grave:30,shrine:65,banner:55,fence:20,torch:37,bell:62}
 let ctx,seed
 const rnd=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n
 function r(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function pix(x,y,k){r(x,y,1,1,k)}
 function line(x,y,u,v,k,n=1){
  const l=Math.ceil(Math.max(Math.abs(v-y),Math.abs(u-x)))||1
  for(let i=0;i<=l;i++)r(x+(u-x)*i/l,y+(v-y)*i/l,n,n,k)
 }
 function oval(x,y,w,h,k){
  for(let j=1-h;j<h;j++){let m=Math.round(Math.sqrt(1-(j/h)**2)*w);r(x-m,y+j,m*2+1,1,k)}
 }
 function rim(x,y,w,h,k,b=ink,d=1){r(x,y,w,h,b);r(x+d,y+d,w-d*2,h-d*2,k)}
 function bevel(x,y,w,h,k,a,b){
  rim(x,y,w,h,k);r(x+1,y+1,w-2,1,a);r(x+1,y+1,1,h-2,a);r(x+2,y+h-2,w-3,1,b);r(x+w-2,y+1,1,h-2,b)
 }
 function beam(x,y,w,h,lit=true){
  bevel(x,y,w,h,lit?wood:deep,lit?honey:oak,night)
  if(w>h)for(let i=0;i<w/9;i++)r(x+2+rnd(w-5),y+2+rnd(Math.max(h-4,1)),3,1,rnd(2)?deep:oak)
  else for(let i=0;i<h/8;i++)r(x+2+rnd(Math.max(w-4,1)),y+2+rnd(h-5),1,3,rnd(2)?deep:oak)
 }
 function metal(x,y,w,h){bevel(x,y,w,h,slate,sand,iron)}
 function rock(x,y,w,h,lit=true){bevel(x,y,w,h,lit?ash:slate,lit?chalk:ash,lit?slate:iron)}
 function stonewall(x,y,w,count,h=6){
  for(let j=0;j<count;j++){
   let i=0
   while(i<w){
    let len=Math.min(w-i,(!i&&j%2)?7:11+rnd(6))
    if(w-i-len<6)len=w-i
    rock(x+i,y+j*(h-1),len,h,rnd(4)>0)
    r(x+i+2,y+j*(h-1)+2,2,1,rnd(2)?sand:slate)
    i+=len
   }
  }
 }
 function gold(x,y,w,h){bevel(x,y,w,h,honey,cream,oak)}
 function lamp(x,y){
  r(x-1,y-3,3,5,ink);rim(x-5,y,11,3,oak);r(x-4,y+2,9,10,ink)
  r(x-3,y+2,7,8,cop);r(x-3,y+3,6,6,day);r(x-2,y+3,3,5,cream)
  r(x+1,y+2,1,8,oak);r(x-4,y+6,9,1,wood);rim(x-5,y+10,11,3,honey)
  r(x-1,y+13,3,2,night);pix(x,y+13,day)
 }
 function flowers(x,y,w){
  beam(x,y,w,6);r(x+2,y+2,w-4,1,oak)
  for(let j=2;j<w-1;j+=3){
   let u=x+j,v=y-rnd(3)
   oval(u,v,3,3,sea);r(u-2,v-2,4,2,jade);r(u-1,v-2,2,1,mint)
   if(rnd(3)) {let col=[cop,day,'#ef7d88'][rnd(3)];r(u-1,v-4,3,3,plum);r(u-1,v-4,2,2,col);pix(u,v-4,cream)}
  }
 }
 function pane(x,y){
  rim(x-11,y+4,23,23,deep);rim(x-8,y+1,17,24,wood);r(x-5,y,11,2,ink)
  rim(x-7,y+4,15,19,oak);r(x-5,y+3,11,18,night)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   let u=x-4+i*5,v=y+5+j*5
   r(u,v,4,4,j?peach:cop);r(u,v+1,3,3,j?day:peach);pix(u,v+3,cream)
  }
  for(let i of [-14,8]){bevel(x+i,y+6,7,17,jade,mint,sea);r(x+i+1,y+9,5,1,sea);r(x+i+1,y+18,5,1,sea)}
  beam(x-11,y+22,23,4)
 }
 function entrance(x){
  r(x-17,78,35,35,ink);r(x-14,74,29,6,ink);r(x-10,71,21,7,ink)
  r(x-13,79,27,31,deep);r(x-10,75,21,8,deep)
  for(let i=-2;i<=2;i++){
   let y=76+i*i
   bevel(x+i*5-2,y,6,36-i*i,wood,honey,deep)
   r(x+i*5,y+3,1,24-i*i,oak)
  }
  for(let j of [86,103]){rim(x-13,j,12,4,iron);pix(x-10,j+1,sand);pix(x-4,j+1,sand)}
  gold(x+6,94,5,5)
  for(let j=0;j<5;j++){rock(x-19,81+j*6,6,7);rock(x+14,81+j*6,6,7,false)}
  for(let i of [-1,1]){rock(x+i*13-3,75,7,7);rock(x+i*8-3,71,7,6)}
  rock(x-4,69,9,7);rock(x-18,110,37,5)
 }
 function roof(mode){
  const [plum,red,cop,peach] = mode==='mill'?['#234252','#306365','#438e81','#81bd84']:mode==='forge'?['#362941','#48435f','#696083','#94889c']:['#792e3c','#bc4337','#ec6c3c','#ff9e50']
  // Staggered baked-clay tiles, alternating glazed ridges and soot-dark eaves.
  for(let y=0;y<44;y++){
   let a=49+Math.floor(y*.45)
   r(-a-2,y+8,a*2+5,1,ink);r(-a,y+9,a*2+1,1,plum)
  }
  for(let j=0;j<7;j++){
   let y=9+6*j,a=48+j*3
   for(let x=-a;x<a;){
    let w=Math.min(a-x,(!((x+a))&&j%2)?5:9+rnd(3))
    if(a-x-w<5)w=a-x
    let k=rnd(5),tile=k===0?plum:k===1?'#9f353a':red
    r(x,y,w,6,deep);r(x+1,y,w-2,5,tile)
    r(x+1,y,2,5,k===0?red:cop);r(x+2,y,w-3,1,cop)
    if(k===3)r(x+2,y+1,2,1,peach)
    r(x+2,y+5,w-4,1,plum);x+=w
   }
  }
  for(let i of [-1,1]){
   line(i*49-2,8,i*68-2,50,ink,5);line(i*49-1,9,i*68-1,50,i<0?peach:plum,3)
   line(i*49-1,9,i*68-1,50,i<0?day:cop)
  }
  beam(-69,51,139,7)
  for(let x=-51;x<50;x+=9)bevel(x,6,10,6,red,peach,plum)
 }
 function gable(x,y,size){
  for(let j=0;j<=size;j++){
   r(x-j,y+j,j*2+1,1,j<5?deep:honey)
   if(j>4)r(x-j+4,y+j,j*2-7,1,day)
  }
  beam(x-size-1,y+size,2*size+3,5)
  beam(x-2,y+3,5,size)
  for(let i of [-1,1]){
   line(x-4,y-2,x+i*(size+4)-4,y+size+2,ink,8)
   line(x-3,y-1,x+i*(size+4)-3,y+size+3,i<0?cop:red,6)
   line(x-2,y-1,x+i*(size+4)-2,y+size+3,i<0?day:peach,2)
   line(x-2,y+4,x+i*(size+3)-2,y+size+7,deep,2)
  }
  gold(x-3,y-4,7,7)
  if(size>=24){rim(x-6,y+12,13,13,wood);r(x-4,y+14,9,9,night)
   for(let a of [-4,1])for(let b of [14,19])r(x+a,y+b,4,4,peach)}
 }
 function building(type){
  let smith=type==='forge',mill=type==='mill'
  if(!mill){stonewall(30,1,17,6);rock(28,0,21,6);r(31,1,15,2,iron)}
  rim(-60,49,121,66,deep,ink,2);r(-57,51,115,53,honey);r(-57,62,115,38,day)
  for(let i=0;i<140;i++)r(-55+rnd(109),62+rnd(37),1+rnd(3),1,rnd(2)?honey:cream)
  stonewall(-59,99,119,3)
  for(let i of [-58,-22,17,53])beam(i,56,7,50)
  for(let i of [-51,-15,24]){
   line(i,59,i+11,70,deep,4);line(i,59,i+11,70,oak,2)
   line(i+27,59,i+16,70,deep,4);line(i+27,59,i+16,70,oak,2)
  }
  beam(-59,97,119,6)
  for(let i=-58;i<60;i+=18)beam(i,55,7,9)
  roof(type)
  if(!mill)gable(0,31,29)
  if(!smith)entrance(mill?35:0)
  if(mill){pane(-4,70);flowers(-16,94,24);stonewall(-53,70,25,8);beam(-52,52,23,12)}
  else {pane(-37,69);flowers(-49,93,24)}
  if(!mill&&!smith){pane(38,69);flowers(26,93,24);lamp(21,74)}
  if(smith){
   stonewall(-20,65,48,10);r(-13,81,34,25,ink);r(-9,77,26,10,ink)
   r(-9,84,26,20,plum);r(-8,90,24,13,cop);r(-6,96,20,8,day)
   for(let i=0;i<7;i++)r(-12+i*5,96,2,10,night)
   metal(-18,103,45,7)
   rim(30,66,25,34,deep)
   beam(33,92,20,20);metal(33,86,17,8);metal(28,82,29,6)
   line(26,82,32,87,iron,2);r(29,83,19,1,chalk)
  }
 }
 function wheel(x,y){
  oval(x,y,11,11,ink);oval(x,y,10,10,honey);oval(x,y+1,9,9,wood);oval(x,y,7,7,night)
  for(let j=0;j<4;j++){
   let a=j*Math.PI/4,u=Math.cos(a)*7,v=Math.sin(a)*7
   line(x-u,y-v,x+u,y+v,oak,2)
  }
  metal(x-2,y-2,6,6)
 }
 function still(type,open){
  switch(type){
  case 'mill':case 'forge':case 'house':building(type);break
  case 'cart':
   line(4,28,30,38,ink,4);line(5,29,30,39,honey,2)
   for(let i of [-24,-10,3]){oval(i,12,8,9,ink);oval(i,12,7,8,honey);r(i-4,3,8,3,wood);r(i-4,7,3,5,day)}
   for(let i=0;i<3;i++)beam(-32,14+i*5,47,6)
   for(let x of [-30,-11,10])metal(x,13,5,19)
   wheel(-17,31);break
  case 'tent':
   line(-38,52,-1,3,ink,2);line(36,52,0,3,ink,2);beam(-39,48,4,10);beam(36,48,4,10)
   for(let i=0;i<49;i++){
    let w=Math.floor(i*.64)
    r(-w-2,7+i,2*w+4,3,ink)
    r(-w,7+i,w+1,2,day);r(0,7+i,w,2,oak)
    for(let j of [-.76,-.39,.27,.62])r(w*j,7+i,Math.ceil(w*.19),2,j<0?cop:plum)
    if(i>14){let g=Math.floor((i-14)*.36)
     r(-g-2,7+i,2*g+4,2,deep);r(-g,7+i,2*g,2,ink);r(-g-4,7+i,2,2,cream)}
   }
   beam(-2,0,4,11);r(2,0,14,7,plum);r(2,0,11,5,cop);r(2,1,6,1,day)
   for(let x of [-27,-17,18,27])gold(x-2,51,5,5)
   break
  case 'well':
   stonewall(-22,27,45,4);oval(0,27,23,6,ink);oval(0,27,22,5,sand);oval(0,27,17,4,night);oval(0,28,15,2,sea);r(-9,28,6,1,sky)
   for(let x of [-19,15])beam(x,8,5,27)
   beam(-22,16,47,5);r(1,16,2,13,oak);r(-3,16,2,6,day)
   for(let j=0;j<13;j++){
    let a=12+j
    r(-a-1,j,a*2+3,1,ink);if(j)r(-a+1,j,a*2-1,1,j%4?red:plum)
    if(j%4===1)for(let i=-a;i<a-3;i+=6)r(i,j,4,1,cop)
   }
   beam(-26,13,52,4);break
  case 'crate':
   rim(-12,0,24,24,deep)
   for(let i=-10;i<9;i+=5)beam(i,2,6,21)
   for(let i of [-12,7])beam(i,1,5,22)
   line(-9,17,5,3,deep,5);line(-9,17,5,3,honey,3)
   beam(-12,0,24,5);beam(-12,19,24,5)
   for(let x of [-10,9])for(let y of [2,21])pix(x,y,iron);break
  case 'chest':
   rim(-14,4,29,18,ink);rim(-12,open?0:2,25,18,red)
   for(let y of [4,8,12,16])bevel(-12,y,25,5,wood,oak,deep)
   gold(-14,10,29,4)
   for(let x of [-11,7])gold(x,3,5,18)
   if(open){rim(-12,1,25,10,night,honey);r(-13,9,27,5,ink);r(-10,12,20,1,deep);r(-11,3,22,1,wood);r(-12,14,25,1,honey)}
   else {gold(-4,8,9,9);r(-1,11,3,4,ink);r(-8,4,14,1,peach)}
   break
  case 'grave':
   rock(-12,25,25,5);rock(-9,5,19,22);rock(-6,1,13,7);r(-6,5,12,4,ash)
   r(-1,6,3,11,iron);r(-4,9,9,3,iron);r(-5,20,11,1,slate)
   r(-8,24,5,3,jade);r(-9,24,3,1,mint);break
  case 'shrine':
   rock(-22,58,45,7);rock(-18,53,37,6);rock(-13,34,27,20);rock(-16,31,33,6)
   for(let x of [-10,6])rock(x,37,5,16)
   for(let i of [-1,1]){line(0,39,4*i,44,sea,2);line(0,49,4*i,44,sea,2)}
   r(0,42,1,5,ice)
   for(let i of [-1,1]){line(i*10,32,i*17,19,ink,4);line(i*10+1,33,i*17+1,20,honey,2)}
   break
  case 'lamp':
   beam(-10,0,7,48);metal(-12,40,11,8);line(-7,17,5,4,ink,4);line(-7,17,5,4,oak,2)
   beam(-13,3,28,6);r(8,9,2,5,ink);lamp(9,14);break
  case 'sign':
   beam(-3,0,7,37);beam(-13,5,25,11)
   for(let i=0;i<9;i++){let n=6-Math.abs(4-i);r(10,6+i,n,1,ink);r(10,6+i,n-1,1,oak)}
   r(-8,10,14,2,day);line(4,8,7,11,day);line(4,14,7,11,day)
   beam(-11,18,21,7);r(-8,21,10,1,day);pix(1,7,iron);break
  case 'banner':
   beam(-12,1,5,54);gold(-14,0,9,7);beam(-13,7,30,5)
   for(let x=-5;x<14;x++){
    let h=35-Math.abs(4-x)
    r(x,12,1,h,ink);if(x!==-5&&x!==13)r(x,12,1,h-2,(x+5)%6<2?plum:red)
    if(x!==-5&&x!==13)pix(x,12+h-4,honey)
   }
   for(let i of [-1,1]){line(4,18,4+i*5,25,day,2);line(4,32,4+i*5,25,day,2)}
   r(4,23,2,5,cream);break
  case 'bell':
   for(let x of [-21,14]){beam(x,4,8,58);metal(x-2,53,12,7)}
   beam(-24,2,48,9);beam(-5,10,11,10);gold(-3,44,7,7)
   for(let j=0;j<27;j++){
    let n=j<5?5+j:j<18?10:10+Math.floor((j-17)*.66)
    r(-n-1,17+j,n*2+3,1,ink);r(-n,17+j,n*2,1,oak);r(-n,17+j,n,1,honey);r(1-n,17+j,2,1,day)
   }
   gold(-17,41,35,5);gold(-11,23,23,4);r(-5,29,3,6,day);break
  case 'fence':
   beam(-16,4,32,6);beam(-16,12,32,5);beam(-14,0,7,20);pix(-11,6,sand);pix(-11,14,sand);break
  case 'torch':
   beam(-2,11,5,26);metal(-5,14,11,7);gold(-6,13,13,4);break
  case 'fire':
   for(let i of [-1,1]){line(i*-9,19,i*6,24,ink,5);line(i*-9,20,i*6,25,wood,3);r(i*-9+1,21,3,2,honey)}
   for(let x of [-13,-7,1,9])rock(x,24-rnd(3),6,5)
   break
  }
 }
 function flame(x,y,t){
  for(let j=-1;j<2;j++){
   let h=Math.floor(13+4*Math.sin(t*12+j*4)-Math.abs(j)*6)
   for(let i=0;i<h;i++){
    let n=Math.round(3-i/h*3),u=x+4*j+Math.round(Math.sin(i*.4+t*9)*i/6)
    r(u-n,y-i,2*n+1,1,cop);if(n>0)r(u-n+1,y-i,2*n-1,1,day);if(i<h/3)pix(u,y-i,cream)
   }
  }
  for(let i=0;i<4;i++){let j=(i*17+t*16)%22;pix(x+6*Math.sin(i+t*3),y-6-j,day)}
 }
 function animate(type,t){
  if(type==='fire')flame(0,21,t)
  if(type==='torch')flame(0,12,t)
  if(type==='forge'){
   flame(4,99,t)
   for(let i=0;i<5;i++){
    let a=(t*.42+i/5)%1
    ctx.globalAlpha=.53*(1-a);oval(39+19*a*a+Math.sin(a*11)*3,-2-a*39,3+Math.floor(a*8),4+Math.floor(a*4),chalk)
   }
   ctx.globalAlpha=1
  }
  if(type==='shrine'){
   let y=13+Math.round(Math.sin(3*t)*2)
   ctx.globalAlpha=.19;oval(0,y,15,16,sky);ctx.globalAlpha=1
   for(let i=-12;i<=12;i++){
    let n=Math.ceil((12-Math.abs(i))*.62)
    r(-n-1,y+i,n*2+3,1,ink);r(-n,y+i,n+1,1,i<0?ice:sky);r(1,y+i,n,1,i<0?sky:sea)
    if(n>2)pix(1-n,y+i,cream)
   }
   for(let i=0;i<6;i++)pix(13*Math.sin(i*5+t),27-(i*11+t*10)%30,ice)
  }
  if(type==='mill'){
   let x=-30,y=42
   for(let i=0;i<4;i++){
    let a=Math.floor(t*20)*.024+i*Math.PI*.5,u=Math.cos(a),v=Math.sin(a)
    const rail=(s,e,d,k,w)=>line(x+s*u-d*v,y+s*v+d*u,x+e*u-d*v,y+e*v+d*u,k,w)
    for(let d=-1;d<=9;d++)rail(12,44,d,ink,2)
    for(let d=1;d<=8;d++)rail(14,43,d,d<6?day:honey,2)
    for(let j=13;j<=44;j+=6)line(x+j*u,y+j*v,x+j*u-9*v,y+j*v+9*u,wood,2)
    rail(0,45,-2,ink,4);rail(0,45,-1,oak,2)
   }
   oval(x+1,y+1,7,7,ink);oval(x+1,y+1,5,5,oak);gold(x-2,y-2,7,7)
  }
 }
 return (c,type,x,y,t=0,active=false)=>{
  if(type==='barrel')return fieldRelief(c,type,x,y,0)
  let h=heights[type];if(!h)return
  let tag=type+(type==='chest'&&active?'!':'')
  x=Math.round(x);y=Math.round(y)
  if(!cache.has(tag)){
   let layer=document.createElement('canvas');layer.width=W;layer.height=H;ctx=layer.getContext('2d');ctx.translate(W/2,H-h);seed=44
   let w=({tent:42,cart:31,well:26,bell:25,shrine:23,lamp:12,torch:8,fence:16})[type]||(h===115?69:16)
   oval(3,h-Math.max(3,Math.floor(w/8)),w+1,Math.max(3,Math.floor(w/8)),'#24193266')
   still(type,active)
   cache.set(tag,layer)
  }
  c.drawImage(cache.get(tag),x-W/2,y-H)
  if(['fire','torch','forge','mill','shrine'].includes(type)){
   ctx=c;c.save();c.translate(x,y-h);animate(type,t);c.restore()
  }
 }
})()
function prop(c,type,x,y,t,active){drawRoadProp(c,type,x,y,t,active)}

// Projected faces share a north-west key light. Cache at four samples per axis
// so the thin steel rims and stone breaks hold up in the close camera.
const fieldRelief=(()=>{
 const cache=new Map()
 function bake(type,v){
  const im=document.createElement('canvas')
  im.width=208;im.height=152
  const c=im.getContext('2d')
  c.setTransform(4,0,0,4,96,124)
  c.lineJoin='round'
  function face(color,pts,border,w=.65){
    c.beginPath()
    for(const [x,y] of pts)c.lineTo(x,y)
    c.closePath();c.fillStyle=color;c.fill()
    if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
  }
  const ink='#241d25'
  const size=type==='barrel'?11:15
  face('#17142542',[[-size,-3],[5,-6],[size+8,-2],[size+10,2],[6,5],[-size+3,3]])
  face('#15152580',[[-size,-2],[3,-5],[size+2,-2],[size-1,2],[1,4],[-size,1]])
  // Front half of a ten-sided hoop, screen-left to screen-right.
  const band=(x,y,r,h)=>Array.from({length:6},(_,i)=>[x-r*Math.cos(i*Math.PI/5),y+h*Math.sin(i*Math.PI/5)])
  const lid=(x,y,r,h)=>band(x,y,r,h).concat(band(x,y,r,-h).slice(1,5).reverse())
  function strip(a,b,colors,edge,width=.35){
   for(let i=0;i<5;i++)face(colors[i],[a[i],a[i+1],b[i+1],b[i]],edge,width)
  }
  if(type==='barrel'){
   const wood=['#9b633b','#be8049','#8a5033','#58372c','#37252a']
   const top=band(0,-22,9.5,3.85),mid=band(0,-13,11.2,3.8),base=band(0,-3.6,9.6,3.4)
   face(ink,[...top,mid[5],...base.slice().reverse(),mid[0]],ink,1)
   strip(top,mid,wood,'#3d2423')
   strip(mid,base,['#835034','#a96a3b','#7c472d','#52302b','#34232b'],'#382127')
   face('#e1a45a',[[-7.4,-18],[-6.7,-15],[-7.6,-7],[-8.5,-10.5]])
   face('#583026',[[-1.5,-11],[-.9,-5],[-1.2,-4]])
   const steel=['#72727b','#ada899','#787277','#4a4653','#333141']
   for(const [y,r] of [[-18,10.8],[-7.7,11]]){
    const a=band(0,y,r,3.85),b=band(0,y+2.7,r,3.85)
    face(ink,a.concat(b.slice().reverse()),ink,1.2)
    strip(a,b,steel)
    strip(a,band(0,y+.64,r,3.85),['#aba795','#ffe1a5','#c3b5a2','#93878a','#615664'])
    for(const x of [-6,5])face(x<0?'#61504a':'#282233',lid(x,y+4.75,.62,.57))
   }
   face('#d19354',lid(0,-22,9.7,4.25),ink,.88)
   face('#5b3529',lid(0,-22,8.2,3.25))
   face('#995935',lid(.25,-21.6,7.6,2.8))
   face('#b57543',[[-6.8,-22.15],[-1.5,-24.2],[3.1,-24],[.3,-21],[-6.8,-21.1]])
   face('#5f382a',[[-4.3,-19.5],[-3.7,-19.4],[1.2,-24.4]])
   face('#562e27',lid(4,-21.7,1.35,.86))
   face('#c28c58',lid(4,-21.9,.96,.55))
  }else if(type==='stump'){
   const y=-13-v%4,x=v%3-1
   const top=band(x,y,10.3,4.2),base=[[-12,-1],[-8,1],[-4,2],[2,2],[8,1],[11,-1]]
   face(ink,top.concat(base.slice().reverse()),ink,1)
   strip(top,base,['#79513b','#a16b41','#71412f','#502d2a','#37232a'],ink,.5)
   for(const [u,w,dy] of [[-7,-17,1],[8,15,0],[-2,-6,4],[4,9,3]]){
    const h=y*.64+(u===-2?2:0),k=(w+u)*.5
    face('#392428',[[u-1,h],[k-1,-4],[w-2,dy],[w+1,dy],[u+3,-1],[u+1,h+1]],ink,.48)
    face(u<0?'#ad7343':'#71422f',[[u-1,h],[k-1,-4],[w-2,dy],[k+1,-2]])
   }
   face('#2e2023',lid(x,y,10.5,4.6),ink,.8)
   face('#e2af6a',lid(x,y-.25,9.6,4.1))
   face('#9c643c',lid(x-.35,y-.2,7.4,3.35))
   face('#c68b51',lid(x-.15,y-.2,6.8,2.85))
   face('#986038',lid(x-1,y-.3,4,1.8))
   face('#d49b59',lid(x-1.25,y-.4,3.4,1.28))
   face('#402625',[[x+1,y],[x+6,y+1.1],[x+5,y+1.4],[x+9,y+2.6],[x+5,y+2.2]])
   face('#503029',[[x-6,y-3.35],[x-4,y-1],[x-4.8,y-3.85]])
  }else{
   const palettes=[
    ['#352f39','#504c55','#68616a','#868180','#aea695','#d4c6a4'],
    ['#272733','#3c414e','#525963','#727a7f','#929895','#bcbdb2'],
    ['#363038','#524d50','#655e5d','#807973','#9d9784','#c9b998']
   ]
   const a=palettes[v%3]
   function shard(x,y,w,h,cut){
    c.save();c.translate(x,y);c.scale(w,h)
    const A=[-14,-3],B=[-12,-10],C=[-7,-16-cut],D=[4,-17+cut],E=[12,-10],F=[14,-4],H=[8,0],I=[-5,1],J=[-7,-10],K=[3+cut,-11],L=[6,-5]
    face(a[0],[A,B,C,D,E,F,H,I],ink,.78)
    face(a[2],[A,B,C,D,E,L,I])
    face(a[3],[A,B,C,J,I])
    face(a[4],[B,C,D,K,J])
    face(a[5],[B,C,D,[0,-16],[-6,-15-cut]])
    face(a[3],[D,E,K])
    face(a[1],[K,E,F,L,I])
    face(a[2],[J,K,L,I])
    face(a[1],[A,[-5,-3],L,I])
    face(a[0],[L,F,H,I])
    if(v%2===0){
     face('#444049',[[-5,-16],[-1,-13],[-1,-10],[1,-6],[-2,-10],[-2,-13]])
     face(a[4],[[-1,-10],[0,-10],[1,-6]])
    }
    c.restore()
   }
   shard(0,0,.94+.035*(v%3),.94+.055*(v%4),v%5-2)
   shard(v%2?-11:11,1,.39,.44,1)
   shard(v%2?12:-13,2,.28,.27,-1)
  }
  return im
 }
 return (c,type,x,y,seed)=>{
   const v=Math.abs(seed|0)%7,key=type+v
   if(!cache.has(key))cache.set(key,bake(type,v))
   c.drawImage(cache.get(key),x-24,y-31,52,38)
 }
})()
