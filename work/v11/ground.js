// Static overland painting. All contour fields derive from the world collision geometry.
const drawTerrain=(()=>{
 // Tiles have a halo for filtering, verge distances and decorative brushstrokes.
 // Only the opaque center is retained. 24 tiles occupy 13.5 MiB at 1x.
 const size=384,pad=72,span=size+pad*2,w=span>>1,h=w,n=w*h
 const cache=new Map()
 let shadows,keep,state=379019
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const roll=n=>Math.floor(random()*n),pick=a=>a[roll(a.length)]
 function seedAt(x,y,salt){
  let v=Math.imul(x,73856093)^Math.imul(y,19349663)^salt
  v=Math.imul(v^(v>>>16),0x7feb352d)
  return Math.imul(v^(v>>>15),0x846ca68b)>>>0
 }
 function indexShadows(){
  shadows=new Map()
  for(const o of things){
   const {x,y,type}=o
   if(type==='keep')keep=o
   const dx=type==='keep'?720:160
   for(let j=Math.floor((y-140)/size);j<=Math.floor((y+140)/size);j++)
   for(let i=Math.floor((x-dx)/size);i<=Math.floor((x+dx)/size);i++){
    const id=i+1024*j
    if(!shadows.has(id))shadows.set(id,[])
    shadows.get(id).push(o)
   }
  }
 }
 const palettes=[
  '1e2c30 303d39 3e4d40 4c5946 60694e 707959 848865 969873 a4a583 b7b391',
  '302e2b 414037 504a39 5c533d 6d6046 7e7052 90805b a08e68 b09e76 c7b48e',
  '222d35 303c42 3d4948 495553 546058 626b60 737b6d 838a7b 949989 a8aa97',
  '152b31 243a3a 304744 3c5450 4b6159 567166 667e71 758a7d 87988a 9daa98',
  '252831 31343d 41434a 505054 5e5c5e 6e6866 7d7670 8a8278 9f9487 b3a89a',
  '3b3335 524641 6e5e52 817063 95826d aa9479 b9a386 c7b390 d7c4a1 e4d3b1',
  '142630 1a303b 233c48 2c4b56 365860 466c72 587d81 729294 9db5b2 bfceca',
  '29272b 3d3738 4d4541 605247 76634e 8b755a 9a8769 77795d 636e50 546447',
  '333239 414048 55525a 686164 7a716d 90857b a4988c b6ac9e c7bead d7cdbd'
 ].map(r=>r.split(' ').map(s=>parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16)))
 const noise=Float32Array.from({length:512*512},()=>random()*2-1)
 function field(x,y){
  const fx=Math.floor(x),fy=Math.floor(y),i=(fx&511)+((fy&511)<<9),u=x-fx,v=y-fy
  const j=(i+512)&262143
  return (noise[i]*(1-u)+noise[(i+1)&262143]*u)*(1-v)+(noise[j]*(1-u)+noise[(j+1)&262143]*u)*v
 }
 const plate=canvas(w,h),ctx=plate.getContext('2d',{willReadFrequently:true})
 const img=ctx.createImageData(w,h),rgb=new Uint32Array(img.data.buffer)
 const margin=new Uint8Array(n),zoneInk=new Uint8Array(n),wet=new Uint8Array(n)
 function richTerrain(tx,ty,local,reuse){
 const base=reuse||canvas(size,size),g=base.getContext('2d',{alpha:false})
 const ox=tx-pad,oy=ty-pad
 g.setTransform(1,0,0,1,-tx,-ty)
 // Distance to verge makes a broken ribbon of trampled grass around each path.
 for(let j=0;j<h;j++){
  const y=oy+2*j
  for(let i=0;i<w;i++){
   const x=ox+2*i
   margin[j*w+i]=x>=0&&y>=0&&x<WW&&y<HH&&road(x,y)?32:0
  }
 }
 for(let i=w;i<n;i++)if(margin[i])margin[i]=Math.min(margin[i],margin[i-1]+1,margin[i-w]+1)
 for(let i=n-w-1;i>0;i--)if(margin[i])margin[i]=Math.min(margin[i],margin[i+1]+1,margin[i+w]+1)
 // Wheel ruts, interrupted at crossroads and where the path grows soft.
 ctx.clearRect(0,0,w,h);ctx.save();ctx.scale(.5,.5);ctx.translate(-ox,-oy);ctx.lineJoin='round';ctx.lineCap='round'
 function rut(r){ctx.beginPath();for(let i=1;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1]);ctx.stroke()}
 for(const r of trails){
  ctx.strokeStyle='#000';ctx.lineWidth=21;rut(r)
  ctx.globalCompositeOperation='destination-out';ctx.lineWidth=14;rut(r)
  ctx.globalCompositeOperation='source-over'
 }
 ctx.restore()
 const cart=ctx.getImageData(0,0,w,h).data
 // Sample a tight band along the river; most of the map is dry.
 const rx=Float32Array.from({length:h},(_,i)=>riverX(oy+i*2)),ry=Float32Array.from({length:w},(_,i)=>riverY(ox+i*2))
 wet.fill(0)
 for(const [x,y,a,b] of pools){
  const left=Math.max(0,(x-ox-a-44)>>1),right=Math.min(w,(x-ox+a+44)>>1)
  if(left>=right)continue
  for(let j=Math.max(0,(y-oy-b-44)>>1);j<Math.min(h,(y-oy+b+44)>>1);j++)wet.fill(1,j*w+left,j*w+right)
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const idx=j*w+i,x=ox+i*2,y=oy+j*2,I=x*.5,J=y*.5
  const broad=field(I/53,J/46),patch=field(I/15,J/10),fine=field(I/3.3,J/2.2)
  const jitter=seedAt(x,y,1653)/4294967296-.5
  const light=1.5*broad+patch*.92+fine*.62+jitter*.52
  const wetBand=wet[idx]||Math.abs(x-rx[j])<92||Math.abs(y-ry[i])<96
  const z=wetBand?depth(x,y)+fine*1.4:-99
  let b,s
  if(z>=0){
   b=6
   s=z<1.6?8:6.9-Math.min(5.7,z/6)+field(I/13,J/1.9)*.74+patch*.4+broad*.7
   if(z>8&&field(I/29,J/3.3)>.6)s+=1
  }else if(z>-9){
   b=7;s=-z*.88+light*.5
  }else{
   const X=x+patch*28+fine*9,Y=y+patch*31+fine*10
   b=biome(X,Y)
   const m=margin[idx]-patch*3.4-fine*2-jitter*2
   if(margin[idx]&&m>1.9){
    b=b===4?8:5
    s=6.6+light*.9-Math.max(0,9-m)*.37
    if(m<4&&fine<0)s-=1
    if(patch+fine*.42>-.32&&cart[(idx<<2)+3]>140)s-=.93
   }else{
    s=5.4+light+field(I/6,J/4)*.85
    if(margin[idx])s-=1.3
    if(z>-16)s-=1
   }
  }
  rgb[idx]=palettes[b][clamp(s|0,0,9)]
  zoneInk[idx]=b
 }
 ctx.putImageData(img,0,0);g.imageSmoothingEnabled=true;g.drawImage(plate,ox,oy,span,span)
 const land=(x,y)=>x<ox||y<oy||x>=ox+span||y>=oy+span?-1:zoneInk[((y-oy)>>1)*w+((x-ox)>>1)]
 function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(x|0,y|0,a,b)}
 function oval(x,y,a,b,c){
  g.fillStyle=c
  for(let j=-b;j<=b;j++){
   const m=Math.round(Math.sqrt(1-(j/(b+.35))**2)*a)
   g.fillRect(x-m,y+j,m*2+1,1)
  }
 }
 const tips=['#95937c96','#af9b7c91','#9ca39ba0','#8c9d90a0','#baa89968']
 const dark=['#29423896','#4c403294','#2c3d3d90','#24454398','#3029318f']
 function grass(x,y,b){
  const color=dark[b],tip=tips[b],tall=2+roll(4)
  if(b===4&&roll(3)===0){
   box(x-4,y,8,1,color);box(x-2,y-1,5,1,'#ac9184');box(x-1,y-2,2,1,'#d7af91')
   box(x+3,y-3,2,1,'#b99986');return
  }
  if(b!==4&&roll(9)===0){
   box(x-4,y,9,1,color)
   for(let k=-1;k<=1;k++){
    const X=x+k*3,Y=y-3-roll(4)
    box(X,Y,2,4,color);box(X-1,Y,3,3,color)
    box(X-1,Y,2,2,tip);box(X-k,Y+3,2,2,color)
   }
   return
  }
  if(roll(3)===0){
   box(x-2,y,4,1,color);box(x-1,y-1,2,1,tip);box(x-3,y-2,1,2,tip);box(x+2,y-1,1,1,tip);return
  }
  box(x-3,y,6,1,color);box(x-2,y-2,2,2,color);box(x+1,y-tall,1,tall,color)
  box(x-3,y-3,1,2,tip);box(x,y-tall-1,1,3,tip);box(x+2,y-2,1,2,tip)
  if(tall>3)box(x+3,y-3,2,1,tip)
 }
 function pebble(x,y,size){
  box(x,y,size,2,'#673c2e8a');box(x,y-1,size-1,2,'#bd8f63');box(x+1,y-2,size-2,2,'#ffdfa0bd')
 }
 function flower(x,y,col){
  box(x-2,y,5,1,'#3053349c');box(x,y-4,1,4,'#3e682f');box(x+1,y-2,2,1,'#c1e170')
  box(x-2,y-4,4,2,'#81433795');box(x-2,y-5,5,2,col);box(x-1,y-6,3,4,col);box(x,y-5,1,2,'#ee9117')
 }
 function rush(x,y){
  for(let i=0;i<5;i++){
   const X=x+roll(11),height=5+roll(11)
   box(X,y-height,1,height,'#365837');box(X-1,y-height+1,1,height-4,'#9fb943')
   if(i===1||i===3){box(X-1,y-height-3,3,5,'#693c2c');box(X-1,y-height-3,1,4,'#f6b43c')}
  }
 }
 // Rough broken stones below the keep. The apron decays into scattered setts.
 if(keep&&Math.abs(keep.x-tx-size/2)<size/2+220&&keep.y<ty+size+10&&keep.y>ty-240)for(let j=0;j<33;j++){
  for(let i=0;i<22;i++){
   const x=keep.x-175+i*16+(j%2)*8,y=keep.y-7+j*7
   state=seedAt(i,j,91530)
   const wear=Math.max(0,(j-10)/21)
   if(Math.abs(x-keep.x+4)>152-j*4+roll(9)||random()<.035+wear*.82||land(x+8,y+4)!==5)continue
   const a=13+roll(4),b=6+roll(2)
   box(x,y,a,b,'#876043');box(x,y,a-1,b-1,pick(['#bc9066','#dbac78','#d19d68','#cc9969','#ba8d60','#c69a73']))
   box(x+1,y,a-3,1,'#f2cc92');box(x,y+1,1,b-3,'#eac48d')
   box(x+a-2,y+3,1,2,'#956433')
   if(random()<.6){box(x+2+roll(6),y+2,3,1,'#90684966');box(x+4+roll(6),y+4,2,1,'#fff5be60')}
  }
 }
 // A spatial seed per mark keeps windfalls and flower beds continuous
 // across chunk boundaries, regardless of loading or eviction order.
 for(let v=ty-64;v<ty+size+64;v+=64)for(let u=tx-64;u<tx+size+64;u+=64)for(let i=0;i<73;i++){
  state=seedAt(u,v,9139+i)
  const x=u+roll(64),y=v+roll(64)
  if(x<tx-18||x>=tx+size+6||y<ty-4||y>=ty+size+20)continue
  const b=land(x,y)
  if(b===6){
   const a=4+roll(14)
   if(random()<.38){
    box(x,y,a,1,'#bbeeda59');box(x-3,y+1,a-3,1,'#1230543a')
    if(roll(7)===0)box(x+2,y-1,4,1,'#f5fffada')
   }
  }else if(b===7){
   if(roll(15)===0)rush(x,y)
   else pebble(x,y,3+roll(5))
  }else if(b===5||b===8){
   if(roll(7)===0)pebble(x,y,3+roll(5))
   else box(x,y,1+roll(4),1,random()<.49?'#98593948':'#fff1b85a')
  }else if(roll(7)===0)grass(x,y,b)
  else box(x,y,2+roll(5),1+roll(2),random()<.55?'#24382e24':'#f3fa7836')
 }
 // Clumps follow moist depressions and stay off the travelled bends.
 for(let v=ty-64;v<ty+size+64;v+=64)for(let u=tx-64;u<tx+size+64;u+=64)for(let i=0;i<3;i++){
  state=seedAt(u,v,1791+i)
  const x=u+roll(64),y=v+roll(64)
  if(x<tx-50||x>=tx+size+6||y<ty-24||y>=ty+size+8)continue
  const b=land(x,y)
  if(b>4)continue
  const col=pick(['#fff8ca','#ff8d55','#ffda54','#fef6df','#d5acff','#ff6375'])
  const bloom=b<4&&roll(3)===0
  for(let j=3+roll(12);j>0;j--){
   const X=x+roll(20)+roll(26),Y=y+roll(12)+roll(10)
   if(land(X,Y)!==b)continue
   if(bloom&&random()>.35)flower(X,Y,col)
   else grass(X,Y,b)
  }
 }
 for(const [x,y,a,b] of pools){
  if(Math.abs(x-tx-size/2)>size/2+a+20||Math.abs(y-ty-size/2)>size/2+b+20)continue
  state=seedAt(x,y,893)
  for(let i=0;i<4;i++){
   const t=random()*TAU,u=x+Math.round(cos(t)*a*.68),v=y+Math.round(sin(t)*b*.68)
   for(let j=0;j<6;j++){
    const X=u+roll(20)-10,Y=v+roll(14)-7,s=3+roll(4)
    if(land(X,Y)!==6)continue
    oval(X,Y+1,s,3,'#145553');oval(X,Y,s,2,'#719f42')
    box(X-2,Y-2,4,1,'#c6db6c');box(X,Y,s,1,'#235b58')
    if(!j){box(X-2,Y-4,5,3,'#f3a2a4');box(X-1,Y-6,3,3,'#fff5c5')}
   }
  }
 }
 // Dark water in the lee of timber. The bridge rail positions follow the walkable width.
 for(let [x,y,across] of bridges){
  if(Math.abs(x-tx-size/2)>size/2+120||Math.abs(y-ty-size/2)>size/2+120)continue
  state=seedAt(x,y,9395)
  g.save();g.translate(Math.round(x),Math.round(y));if(!across)g.rotate(Math.PI/2)
  box(-106,-31,219,76,'#0b243a7d');box(-111,-30,224,68,'#281936ae')
  for(let i=-112;i<112;i+=8){
   const j=roll(3)
   box(i,-34,8,68,'#442531');box(i,-34+j,7,66,pick(['#b37443','#c58849','#975738','#a7663a']))
   box(i,-29,1,60,'#edb35e');box(i+6,-30,1,60,'#764232')
   for(let a=0;a<6;a++)box(i+roll(6),roll(48)-26,1,4+roll(9),pick(['#623a335e','#ffd47c60']))
   for(let a of [-25,25]){box(i+3,a,2,2,'#432832');box(i+3,a,1,1,'#ffce86')}
  }
  box(-112,-31,224,9,'#3919386e')
  for(let j of [-33,31]){
   box(-112,j,224,5,'#462633');box(-112,j,224,3,'#a7603f');box(-112,j,224,1,'#ffd681')
   for(let k=-107;k<112;k+=36){
    box(k-5,j-8,10,15,'#382230');box(k-4,j-5,7,10,'#955337');box(k-4,j-5,2,10,'#c1804f')
    box(k-5,j-9,10,7,'#523039');box(k-4,j-8,8,5,'#ffcc79');box(k-2,j-7,5,3,'#c7874e')
    box(k-4,j,8,2,'#463840');box(k-4,j,3,1,'#aca28b')
   }
  }
  g.restore()
 }
 // Shale seams follow the dry, fractured bed of the old quarry.
 for(let v=ty-64;v<ty+size+64;v+=64)for(let u=tx-64;u<tx+size+64;u+=64){
  state=seedAt(u,v,99871)
  let x=u+roll(64),y=v+roll(64),step=roll(2)?1:-1
  for(let r=roll(10)+4;r>0;r--){
   if(land(x,y)!==4)break
   const size=roll(4)+2
   box(x,y,size,1,'#291e334f');box(x,y+1,size,1,'#e6a97835')
   if(roll(5)===0){box(x-2,y-1,3,1,'#35263a7b');box(x-4,y-2,3,1,'#35263a5a')}
   x+=size-1;y+=step
   if(roll(4)===0)step*=-1
  }
 }
 // Occlusion and late-afternoon cast shadows. All silhouettes stay baked into the terrain.
 for(const o of local){
  const {x,y,type}=o
  state=seedAt(x,y,34077)
  if(treeTypes.includes(type)){
   const a=type==='pine'?25:type==='dead'?15:36
   oval(x+19,y+6,a+6,14,'#19344724')
   oval(x+20,y+6,a,11,'#15294430')
   for(let j=0;j<10;j++){
    const dx=roll(a*2)-a,dy=roll(18)-9
    oval(x+19+dx,y+dy+7,6+roll(8),3+roll(5),'#0b364027')
   }
   if(type==='maple'||type==='pink'){
    for(let j=0;j<28;j++)box(x+roll(74)-38,y+roll(30)-11,2+roll(3),1+roll(2),type==='pink'?'#ffd8bdbc':'#ff9b2ec4')
   }
  }else if(['house','forge','mill','jail','tent'].includes(type)){
   let a=type==='tent'?43:78
   oval(x+17,y-8,a+8,22,'#2d21352e')
   oval(x+8,y-8,a,16,'#28143144')
  }else if(type==='keep'){
   for(let j=0;j<13;j++)box(x-680,y+j*4,1340,4,'rgba(25,21,49,'+(.41-j*.03)+')')
   for(let k=0;k<33;k++){
    const q=x-630+k*38
    if(Math.abs(x-q)<69)continue
    for(let j=0;j<5;j++)box(q+j*3,y+36+j*3,18,3,'rgba(22,20,54,'+(.14-j*.02)+')')
   }
  }else if(o.l!=null){
   oval(x+3,y+1,Math.ceil((o.r-o.l)*.6),4,'#14374433')
  }
 }
 canopyLight(g,tx,ty,size,local,keep,seedAt)
 return base
 }
 function getTile(i,j,budget){
  const key=i+j*1024
  let tile=cache.get(key)
  if(tile)cache.delete(key)
  else{
   let reuse
   if(cache.size>=budget){
    const oldest=cache.keys().next().value
    reuse=cache.get(oldest)
    cache.delete(oldest)
   }
   tile=richTerrain(i*size,j*size,shadows.get(key)||[],reuse)
  }
  cache.set(key,tile)
  return tile
 }
 // Warm only the leading edge, one tile per idle callback. Movement can
 // reverse or warp without having to finish a queue left by a previous view.
 let lastX,lastY,pending=false,view
 function warm(){
  pending=false
  const [x0,y0,x1,y1,budget]=view
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
   if(!cache.has(i+j*1024)){
    getTile(i,j,budget)
    return
   }
  }
 }
 return function drawTerrain(ctx,x,y,width,height){
  if(!shadows)indexShadows()
  const x0=Math.floor(x/size),y0=Math.floor(y/size),x1=Math.ceil((x+width)/size),y1=Math.ceil((y+height)/size)
  const budget=Math.max(24,(x1-x0)*(y1-y0)+6)
  while(cache.size>budget)cache.delete(cache.keys().next().value)
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
   ctx.drawImage(getTile(i,j,budget),i*size,j*size)
  }
  if((x!==lastX||y!==lastY)&&typeof requestIdleCallback==='function'){
   const left=x<lastX&&x-x0*size<110,right=x>lastX&&x1*size-x-width<110
   const up=y<lastY&&y-y0*size<110,down=y>lastY&&y1*size-y-height<110
   view=[x0-left,y0-up,x1+right,y1+down,budget]
   if(!pending&&(left||right||up||down)){
    pending=true
    requestIdleCallback(warm,{timeout:140})
   }
  }
  lastX=x;lastY=y
 }
})();
