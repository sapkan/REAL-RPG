// The western gate. All masonry, ivy and ironwork are painted once at native resolution.
function keep(c,x,y,t=0){
 const ink='#251d36',plum='#3b304b',slate='#4d4963',brass='#c1773d',gold='#ffd466',cream='#fff2ae'
 const stone=['#1c2541','#2d334b','#454b61','#636277','#82798a','#a29092','#cbb29d','#ebcdaa','#ffe6c2']
 const layer=(w,h)=>{const b=document.createElement('canvas');b.width=w;b.height=h;return b}
 let ctx=c
 const r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const dot=(x,y,col)=>r(x,y,1,1,col)
 const disc=(x,y,n,col)=>{for(let j=-n;j<=n;j++){let w=Math.round(Math.sqrt(n*n-j*j));r(x-w,y+j,w*2+1,1,col)}}
 const gem=(x,y,n,col)=>{for(let j=-n;j<=n;j++){let w=n-Math.abs(j);r(x-w,y+j,w*2+1,1,col)}}
 const crown=(x,y)=>{
  for(let k of [-1,1])for(let i=0;i<6;i++){
   r(x+k*(7-i),y+i,2,3,brass)
   r(x+k*(7-i),y+i-1,2,3,gold)
  }
  gem(x,y+2,3,gold);gem(x,y+1,1,cream)
  r(x-5,y+5,12,2,gold);r(x-5,y+8,12,1,cream)
  for(let i of [-7,7])gem(x+i,y-1,1,cream)
 }
 if(!keep.cache){
  const wall=layer(1301,171),banner=layer(34,71)
  ctx=wall.getContext('2d');ctx.translate(650,170)
  let seed=49231
  const rng=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
  const tone=i=>stone[Math.max(0,Math.min(i,8))]
  function block(a,b,w,h,s){
   r(a,b,w,h,tone(s-2));r(a,b,w-1,h-1,tone(s))
   r(a,b+1,1,h-2,tone(s+1));r(a+1,b,w-3,1,tone(s+1))
   r(a+w-2,b+1,1,h-2,tone(s-1))
   if(w>6){
    r(a+2,b+1,1+rng(w-4),1,tone(s+1))
    if(rng(2))r(a+1+rng(w-5),b+h-2,3,1,tone(s-1))
    if(!rng(4)){let q=a+2+rng(w-5);r(q,b,2,1,tone(s-2));dot(q+1,b+1,tone(s-1))}
    for(let i=0;i<rng(5);i++)r(a+2+rng(w-5),b+2+rng(h-4),1+rng(2),1,tone(s+rng(3)-1))
   }
  }
  function masonry(a,b,w,h,s){
   r(a,b,w,h,slate)
   for(let j=0;j<h;j+=9){
    let q=a
    while(q<a+w){
     let span=(q===a&&j%2?8:14)+rng(6)
     if(a+w-q<span+6)span=a+w-q
     block(q,b+j,span,Math.min(9,h-j),s+(rng(4)==0?rng(3)-1:0));q+=span
    }
   }
  }
  function course(a,b,w){
   r(a,b,w,9,ink);r(a+1,b+1,w-2,6,slate)
   for(let k=1;k<w-1;k+=16)block(a+k,b+1,Math.min(w-k-1,16),5,5)
   r(a+1,b+1,w-2,1,stone[8]);r(a+1,b+6,w-2,1,stone[3])
  }
  function crenel(a,b,w,s){
   r(a,b,w,16,ink);block(a+1,b+2,w-2,13,s)
   r(a+1,b+1,w-2,2,tone(s+2));r(a+w-4,b+3,3,12,tone(s-2))
   r(a+3,b+6,2,2,tone(s-1))
  }
  function slit(a,b){
   for(let j=0;j<3;j++)r(a-2-j,b+j,5+2*j,20-j,stone[2])
   r(a-3,b+3,7,16,ink);r(a-1,b+1,3,19,ink)
   r(a+1,b+6,2,13,plum);r(a+4,b+4,1,16,stone[7])
   r(a-5,b+19,11,3,stone[1]);r(a-5,b+19,10,1,stone[7])
  }
  function ivy(a,b,n,l){
   for(let i=0;i<n;i++){
    let x=a+rng(n*4),len=7+rng(l),y=b-rng(5)
    for(let j=0;j<len;j+=2){
     x+=rng(3)-1
     r(x,y+j,1,4,'#213a3e')
     let u=x+rng(5)-2,v=y+j
     r(u-2,v,5,4,'#284444');r(u-1,v+2,3,3,'#20333b')
     r(u-2,v,4,2,'#367054');r(u-1,v+2,3,1,'#427a4b')
     r(u-2,v,2+rng(3),1,rng(2)?'#80aa44':'#579949')
     if(!rng(6))r(u-1,v,2,1,'#c2d74e')
    }
   }
  }
  r(-650,-83,1301,84,ink)
  masonry(-650,-81,1301,80,4)
  for(let i=-660;i<650;i+=28)crenel(i,-96,17,5)
  course(-650,-79,1301)
  r(-650,-70,1301,5,'#37234a55')
  course(-650,-16,1301)
  for(let a=-608;a<640;a+=96){
    r(a-10,-70,25,70,'#30234770')
    masonry(a-9,-72,18,70,5);course(a-11,-76,22);course(a-12,-17,24)
    slit(a+48,-57)
    ivy(a-7,-79,6+rng(4),20+rng(18))
  }
  masonry(-86,-116,172,115,4)
  for(let i=-3;i<=3;i++)crenel(i*24-8,-129,16,6)
  course(-85,-115,170)
  r(-80,-106,160,5,'#34274280')
  for(let i of [-52,-32,32,52]){r(i-4,-106,9,9,ink);block(i-3,-106,7,7,4)}
  // Arch of alternating wedge stones, inset oak staves, and a recessed iron grille.
  for(let j=-58;j<=44;j++)for(let i=-58;i<=58;i++){
   const dy=Math.min(0,j),radius=Math.hypot(i,dy),row=j-45
   if(radius>58)continue
   if(radius>=43){
    let u=dy<0?(Math.atan2(i,-dy)/Math.PI+.5)*17:j/10
    let f=u-Math.floor(u),s=6-(Math.floor(u)%3===1?1:0)-(i>22?1:0)
    dot(i,row,radius>=57||radius<=44||f<.085?ink:radius<48?tone(s-3):radius>=55||f<.18?tone(s+2):radius<50?tone(s-1):tone(s))
   }else{
    let q=Math.abs(i),u=q%8
    const wood=['#281a2d','#ac5540','#864030','#733635','#663034','#713431','#562638','#482134']
    let color=wood[u]
    if(rng(17)===0&&u>2)color=wood[Math.max(2,u-1)]
    if(radius>40||q<=1)color='#211627'
    else if(radius>37||row< -65)color=u<2?'#25182d':'#472336'
    dot(i,row,color)
   }
  }
  for(let k of [-1,1]){
   course(k*51-9,-48,18);course(k*51-10,-12,20)
   for(let i=0;i<14;i++){
    let xx=k*(2+rng(36)),y=-50+rng(40)
    r(xx,y,1,2+rng(6),'#e68a5533')
   }
   for(let yy of [-54,-16]){
    let a=k<0?-40:10
    r(a,yy,31,7,ink);r(a,yy+1,31,3,slate);r(a,yy+1,31,1,stone[4])
    gem(k*11,yy+3,5,ink);gem(k*11,yy+3,3,slate)
    for(let d of [11,23,34]){gem(k*d,yy+3,2,ink);gem(k*d,yy+2,1,brass);dot(k*d,yy+1,gold)}
    r(k*39-2,yy-2,5,11,ink);r(k*39-1,yy-1,3,8,slate)
   }
   r(k*3-1,-76,2,74,ink)
   for(let dy=-69;dy<0;dy+=10)dot(k*3,dy,brass)
  }
  for(let i=-28;i<=28;i+=7){
   let y=-44-Math.round(Math.sqrt(38*38-i*i))
   r(i-2,y,5,-61-y,ink);r(i-1,y,2,-61-y,slate)
   r(i-1,-61,3,2,ink);dot(i,-59,ink)
  }
  r(-29,-68,59,4,ink);r(-28,-67,57,1,slate)
  for(let i=-28;i<=28;i+=7)dot(i,-67,gold)
  for(let j=0;j<20;j++){
   let w=10-Math.floor(j/4)
   r(-w-1,-106+j,w*2+3,2,ink);r(-w,-106+j,w*2+1,1,stone[6])
  }
  gem(0,-97,6,plum);gem(0,-97,4,brass);gem(0,-97,3,gold);gem(0,-98,1,cream)
  disc(0,-33,14,ink);disc(0,-34,13,brass);disc(0,-34,12,gold)
  disc(0,-34,11,'#6a2035');disc(0,-35,10,'#b42b36');crown(0,-37)
  for(let k of [-1,1]){
   let a=108*k
   // Main towers. Individual blocks wrap around the two cylindrical faces.
   r(a-41,-126,83,126,ink)
   for(let j=0;j<14;j++){
    const cuts=j%2?[-39,-32,-19,-4,12,26,35,40]:[-39,-36,-26,-12,4,21,32,40]
    for(let i=0;i<cuts.length-1;i++){
      let q=cuts[i],w=cuts[i+1]-q
      block(a+q,-127+j*9,w,9,(q< -34?4:q< -24?6:q<4?6:q<15?5:q<25?4:q<32?3:2)-(rng(5)===0?1:0))
    }
   }
   for(let q=-39;q<40;q++){
    let curve=Math.floor(q*q/220)
    r(a+q,-127,1,9-curve,plum)
    r(a+q,-17-curve,1,17+curve,ink)
    for(let b of [-121,-21]){
     r(a+q,b-curve,1,8,ink)
     r(a+q,b-curve+1,1,5,tone(q<10?6:q<21?5:3))
     r(a+q,b-curve+1,1,1,tone(q<10?8:6))
    }
    let foot=q<5?3:q<24?2:1
    r(a+q,-13-curve,1,11,tone(foot))
    if([-36,-27,-13,3,17,29,36].includes(q))r(a+q,-13-curve,1,11,tone(foot-2))
    if([-35,-26,-12,4,18,30,37].includes(q))r(a+q,-13-curve,1,9,tone(foot+1))
    if(!rng(6))r(a+q,-10-curve+rng(6),2,1,tone(foot-1))
    r(a+q,-4-curve,1,2,tone(foot-1))
    r(a+q,-2-curve,1,2,ink)
    if(q%14===0)r(a+q,-19-curve,1,4,slate)
   }
   r(a-46,-140,93,16,ink)
   masonry(a-45,-137,91,11,5)
   for(let i=-2;i<=2;i++)crenel(a+i*19-7,-149-Math.abs(i)*2,15,6-(i>1?2:0))
   course(a-47,-132,95)
   for(let i of [-30,30])slit(a+i,-92)
   ivy(a-40,-127,5,32);ivy(a+20,-128,6,24)
   ivy(a+(k<0?-38:18),-26,5,17)
   r(a-22,-109,45,5,ink);r(a-21,-108,43,1,brass)
   for(let i of [-22,22]){gem(a+i,-107,4,ink);gem(a+i,-107,3,brass);gem(a+i,-108,1,gold)}
   ivy(39*k-9,-114,5,18)
   for(let q of [61]){
    let xx=k*q
    r(xx-3,-40,7,17,ink);r(xx-2,-40,4,14,'#773d32');r(xx-2,-39,1,12,brass)
    r(xx-5,-44,11,7,ink);r(xx-6,-45,13,4,ink);r(xx-5,-44,11,1,gold);r(xx-4,-42,9,2,brass)
    gem(xx,-27,2,gold)
   }
  }
  // Moss emerging from the plinth and fractured joints in the curtain wall.
  for(let k of [-1,1]){
   for(let i=0;i<37;i++){
    let a=k*(78+rng(571)),b=-2-rng(3)
    for(let j=0;j<11;j++){
     let q=a+j,d=b+rng(4)-2,w=rng(3)+1
     r(q,d,w,Math.max(1,1-d),'#254043')
     r(q,d,w,2,rng(3)?'#47714a':'#2f5a49')
     if(!rng(3))r(q,d,2,1,'#8cac47')
    }
   }
   for(let q=0;q<9;q++){
    let a=k*(156+rng(460)),b=-68+rng(46)
    for(let i=0;i<9;i++){
     a+=rng(3)-1
     dot(a,b+i,stone[1]);dot(a+1,b+i,stone[5])
    }
   }
   for(let j=0;j<4;j++){
    let u=k*(105+rng(20)),v=-19-rng(5)
    r(u,v,2+rng(3),1,stone[4])
   }
  }
  // Embroidered pennant, with irregular tears at the hem.
  ctx=banner.getContext('2d');ctx.translate(16,0)
  for(let i=-15;i<=15;i++){
   let h=65-Math.abs(i)-rng(3)-(i===-9?8:i===7?5:0)
   r(i,0,1,h+1,ink)
   r(i,0,1,h-1,i<=-15||i>=15?ink:i< -11||i>11?'#831d38':i< -7?'#bd2638':i< -4?'#f14b3a':i<5?'#d33038':i<8?'#a61f35':'#cd283a')
   r(i,h-5,1,2,brass)
   r(i,0,1,6,'#6c1832')
  }
  for(let k of [-1,1]){r(k*12,3,1,43,gold);r(k*11,45,1,3,brass);r(k*9-1,0,3,6,brass)}
  r(-12,6,25,2,gold)
  crown(0,22)
  for(let i of [14,40]){gem(0,i,4,brass);gem(0,i,3,gold);gem(0,i,1,'#ad2633')}
  for(let i=0;i<10;i++){dot(-9+i,42+i,gold);dot(9-i,42+i,gold)}
  keep.cache={wall,banner}
 }
 c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=true;ctx=c
 c.drawImage(keep.cache.wall,-650,-170)
 for(let k of [-1,1]){
  for(let j=0;j<66;j++){
   const wave=Math.round((Math.sin(j*.095-t*3+k)+.5*Math.sin(j*.19-t*2))*j*.046)
   c.drawImage(keep.cache.banner,0,j,34,1,k*108-16+wave,-106+j,34,1)
  }
  const a=k*61,b=-45,h=Math.floor(t*12+k*16)
  let light=c.createRadialGradient(a,b-6,0,a,b-6,25+Math.sin(t*11+k)*2)
  light.addColorStop(0,'#fff89ac9');light.addColorStop(.4,'#ff9a355e');light.addColorStop(1,'#ff531000')
  r(a-28,b-34,56,56,light)
  for(let i=0;i<16;i++){
   let dx=Math.round(Math.sin(i*.52+h*.65)*i*.19)
   let w=Math.floor((17-i)/4)
   if(i>12&&Math.sin(h)>0)continue
   r(a+dx-w,b-1-i,2*w+1,1,'#ff7523')
   if(i<11)r(a+dx-w+1,b-1-i,2*w-1,1,'#ffcf39')
   if(i<7)r(a+dx-1,b-1-i,3,1,'#fffba8')
  }
  for(let i=0;i<3;i++)dot(a+Math.round(Math.sin(h*.2+i)*5),b-13-((h+i*6)%18),gold)
 }
 c.restore()
}
