// Each tree is painted once in its own plane, in the same light as the figures.
const Grove=(()=>{
 const cache=new Map()
 const paint={
  oak:'13232a 1c2d30 263b34 324b3a 4a6046 647352 7e875f 999b76 b5b18f',
  pine:'112329 162d32 20383d 28474b 355852 506d5c 67816d 849580 aab09b',
  maple:'2f2228 432d31 563939 714738 8a5b43 a1714c b5895b c5a172 d7b991',
  willow:'15262d 203439 2a413d 385044 4c6651 687b60 7e8e68 96a079 b1b296',
  pink:'2c2632 40303b 563d46 6a4a52 865b61 9f6e73 b78586 c49c9a dbc1b2',
  bush:'14262b 1c3336 28413b 365343 4b6347 667751 818861 9d9f77 b6b390'
 }
 function render(type,variant){
   const cv=canvas(252,244),g=cv.getContext('2d')
   let key=87463+variant*8791+type.charCodeAt(1)*913
   const random=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
   const between=(a,b)=>a+(b-a)*random()
   const pine=type==='pine',bush=type==='bush',willow=type==='willow'
   const shades=paint[type].split(' ').map(s=>'#'+s)
   const hue=s=>shades[clamp(Math.floor(s),0,8)]
   g.translate(126,216);g.scale(2,2)
   g.lineJoin='round';g.lineCap='round'
   function line(col,w,...args){
     g.beginPath();g.moveTo(args[0],args[1]);for(let j=2;j<args.length;j+=2)g.lineTo(args[j],args[j+1])
     g.lineWidth=w;g.strokeStyle=col;g.stroke()
   }
   function ellipse(x,y,a,b,col){
     g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()
   }
   function leaf(x,y,size,direction,col){
     let a=Math.cos(direction)*size,b=Math.sin(direction)*size
     g.beginPath();g.moveTo(x-a*.45,y-b*.45)
     g.quadraticCurveTo(x-b*.63,y+a*.63,x+a,y+b)
     g.quadraticCurveTo(x+b*.42,y-a*.38,x-a*.45,y-b*.45)
     g.fillStyle=col;g.fill()
   }
   function polygon(col, points){
     g.beginPath()
     for(const [x,y] of points)g.lineTo(x,y)
     g.closePath();g.fillStyle=col;g.fill()
   }
   function crown(x,y,w,h){
     const s=between(0,.6),sides=9
     return Array.from({length:sides},(_,j)=>{
       const a=j*TAU/sides+s, r=between(.82,1.04)
       return [x+w*r*cos(a),y+h*r*sin(a)]
     })
   }
   function cloud(x,y,w,h,col){polygon(col,crown(x,y,w,h))}
   function sprig(x,y,a,b,intensity){
     const edge=crown(x,y,a,b)
     polygon(hue(intensity-2),edge.map(([u,v])=>[u+.65,v+1]))
     const ridge=[x-a*.22,y-b*.3]
     polygon(hue(intensity),edge)
     for(let j=0;j<edge.length;j++){
       const next=edge[(j+1)%edge.length]
       const dx=(edge[j][0]+next[0]-x*2)/a,dy=(edge[j][1]+next[1]-y*2)/b
       const grade=intensity-dx*.34-dy*.55+between(-.65,.45)
       polygon(hue(grade),[ridge,edge[j],next])
     }
     for(let i=0;i<(bush?7:11);i++){
       const t=random()*TAU,r=Math.sqrt(random())*.72,dx=r*cos(t),dy=r*sin(t)
       leaf(x+dx*a,y+dy*b,between(1,2.3),dx*1.2-1.22,hue(intensity-dy+.4))
     }
     if(willow)for(let i=0;i<6;i++){
       const u=between(-1,1),len=between(7,17)
       for(let j=0;j<len;j+=2)leaf(x+a*u+j*.14,y+j,3,1.2,hue(intensity-.065*j+between(-.9,.9)))
     }
   }
   function stem(x,y,X,Y,base,tip){
     const gradient=g.createLinearGradient(x-base,y,x+base,y)
     ;['#231e2c','#80543a','#56362b','#35232b','#1d1c2c'].forEach((c,i)=>gradient.addColorStop(i/4,c))
     const mid=(x+X)*.5+between(-3,3),h=(y+Y)*.5
     g.beginPath();g.moveTo(x-base,y);g.quadraticCurveTo(mid-(base+tip)*.54,h,X-tip,Y)
     g.lineTo(X+tip,Y);g.quadraticCurveTo(mid+(base+tip)*.54,h,x+base,y)
     g.closePath();g.fillStyle=gradient;g.fill()
     for(let i=0;i<9;i++){
       let u=between(-1,1),v=between(.45,.9)
       line(i%2?'#321f27a6':'#d288474d',between(.3,.8),x+u*base,y,mid+u*(base+tip)*.42,h,X+u*tip,Y)
     }
   }
   ellipse(5,1,bush?15:22,5,'#12293554')
   if(!bush){
     for(let i=-3;i<=3;i++){
       line('#2a2029',3.4,i*4,between(-1,3),i*2,-6,0,-13)
       line('#92643c',.9,i*4-1,1,i*2-1,-7,-1,-12)
     }
     stem(0,1,between(-4,4),-57,pine?5:8,2)
     for(let i=0;i<6;i++){
       let sign=i%2?-1:1
       stem(sign,-between(10,18),sign*between(12,pine?18:29),-between(29,54),between(2.5,4),.8)
     }
     for(let i=0;i<28;i++)leaf(between(-11,11),between(-2,2),between(1.4,4.2),between(-2.7,-.7),['#3a603c','#687934','#819c42','#a6b452'][i%4])
   }
   if(pine){
     const height=between(76,97),sway=between(-4,5)
     for(let j=0;j<12;j++){
       let y=-17-(height-19)*j/11,x=sway*j/11,r=(12-j)*1.8
       for(let k=0;k<6;k++){
         const sign=k%2?-1:1,a=(r+3)*between(.56,1.18),b=between(6,14)
         const u=x+sign*a,v=y+b*.5-2*k,w=y-b*.73-2*k
         if(j>9&&k>2)continue
         const l=1+Number(sign<0)+j*.19+random()
         const tip=[u,v], upper=[x,w], hub=[x+sign*a*.53,y-3-k*2], low=[x-sign*1.5,y+4-2*k]
         polygon(hue(l+.6),[upper,hub,tip,[x+sign*a*.31,y-2-2*k]])
         polygon(hue(l-1.1),[upper,tip,[x+sign*a*.72,v-1],low])
       }
     }
   }else if(bush){
     for(let j=0;j<8;j++){
       let x=between(-12,11)
       sprig(x,-10+between(-.5,5)-j*.85,between(5,10),between(4,6),3+j*.34)
     }
     for(let j=0;j<10;j++){
       let x=between(-12,12),y=between(-13,-5)
       ellipse(x,y,1.45,1.25,'#903039');ellipse(x-.4,y-.45,1,.83,'#ffbf56')
     }
   }else{
     const lean=between(-7,7),T=between(45,56)
     const branches=[[-24,10,16,13,2.8],[19,12,18,12,2],[29,0,15,12,2.6],[-6,14,17,11,3.2],[-30,-4,15,13,4],[4,1,20,16,3.4],[19,-11,17,15,4.1],[-12,-11,19,15,5],[3,-22,16,11,5.3]]
     for(let [dx,dy,a,b,l] of branches){
       let x=dx+lean*dy/20+between(-4,4),y=dy-T+between(-3,3)
       cloud(x,y,a+1,b+1,hue(l-3))
       for(let k=0;k<6;k++){
         const ang=5-k*1.12
         sprig(x+cos(ang)*a*.65,y+sin(ang)*b*.55,between(6,11),between(5,8),l+(k%2)*.45-cos(ang)*.42-sin(ang)*.76)
       }
       sprig(x-1,y-1,10.5,8,l+.68)
     }
   }
   return cv
 }
 return function draw(g,n,x,y,seed=0){
   const variant=(Math.abs(seed)%7)|0,k=n+variant
   if(n==='rock'||n==='stump')return fieldRelief(g,n,x,y,seed)
   if(n==='dead'){
     g.save();g.translate(x,y);g.scale(1.1,1.17);flora(g,n,0,0,seed);g.restore()
     return
   }
   if(!paint[n])return flora(g,n,x,y,seed)
   if(!cache.has(k))cache.set(k,render(n,variant))
   const w=n==='bush'?1:1.1,h=n==='bush'?1:1.17
   g.drawImage(cache.get(k),x-63*w,y-108*h,126*w,122*h)
 }
})()
// Build the pools of shade and narrow breaks in the canopy in world space.
function canopyLight(g,tx,ty,size,local,keep,seedAt){
 let s=134085
 const rng=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 function wash(x,y,w,h,col,angle=0){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h)
   const r=g.createRadialGradient(0,0,0,0,0,1)
   r.addColorStop(0,col);r.addColorStop(1,col.slice(0,7)+'00')
   g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(let o of local){
   s=seedAt(o.x,o.y,9854)
   const {x,y,type}=o
   if(treeTypes.includes(type)){
     wash(x+37,y+15,68,27,'#0c172b93',.38)
     if(rng()>.48)wash(x+7,y+4,111,84,'#0d334b52')
   }else if(type==='keep')wash(x,y,360,124,'#141b368c')
   else if(type==='fire')wash(x,y,63,46,'#ff914c69')
   else if(type==='house'||type==='mill'||type==='forge')wash(x+32,y-6,122,47,'#08253483')
 }
 for(let j=Math.floor((ty-260)/128);j<=Math.floor((ty+size+260)/128);j++)
 for(let i=Math.floor((tx-260)/128);i<=Math.floor((tx+size+260)/128);i++){
   s=seedAt(i,j,872328)
   const x=(i+rng())*128,y=(j+rng())*128
   wash(x,y,42+rng()*177,13+rng()*42,(i+j)%3?'#0c2b472e':'#b4c3bd1e',.78)
 }
 s=521998
 if(keep&&Math.abs(keep.x-tx-size/2)<size/2+370&&keep.y<ty+size+200&&keep.y>ty-540)for(let i=0;i<35;i++){
   wash(keep.x-154+rng()*250,keep.y+29+rng()*322,rng()*118+43,3+rng()*20,'#b3bdc518',.83)
 }
}
