// Sprites live on a small indexed grid. Paint branches first and work up the crown.
const drawCachedFlora=(()=>{
 const stash=new Map(),W=132,H=124,X=66,Y=113
 const colors={
 oak:'143438 175048 216446 328047 539943 7db440 a9ce4b d6e660 fbf799',
 pine:'142e3b 134344 165750 1b6c58 22835a 41a05d 70bb5f a3d761 d9ec88',
 maple:'462639 76323a 9d3f36 c1532c e36d28 f79426 ffb832 ffd953 fff497',
 pink:'482e4a 783950 a34761 c85671 e96c85 f88a9a ffa6ae ffc3bc fff0d4',
 willow:'123a44 14544c 1a6b52 258257 4a9b56 6fb758 9ccd60 c3e172 f5fba2',
 bush:'163b3b 165244 1f6943 368449 509e40 7eb83b abce43 d5e557 fff092',
 wood:'342335 482a32 633632 814535 a05a39 b87644 d99554 f2bd71 ffe4a3',
 rock:'302a40 424059 595873 6a7284 89919a a4aa9f bbc0ae d6d6b8 f5ebc9'
 }
 for(const k in colors)colors[k]=colors[k].split(' ').map(s=>'#'+s)
 const ink='#282337'
 function make(type,seed){
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const g=canvas.getContext('2d'),buf=Array(W*H)
  let state=98713+seed*1759
  const r=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const n=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1))
  const {sin,cos,PI,round:R,floor:F,abs:A,sqrt}=Math
  const wood=colors.wood,green=colors[type]||colors.oak
  function put(x,y,col){buf[(Y+R(y))*W+X+R(x)]=col}
  function rect(x,y,w,h,col){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,col)}
  function oval(x,y,w,h,col){
   for(let j=-F(h);j<=h;j++){
    const m=F(w*sqrt(1-(j/h)**2))
    rect(x-m,y+j,2*m+1,1,col)
   }
  }
  function stroke(ax,ay,bx,by,col,size=1){
   let steps=Math.max(A(bx-ax),A(by-ay),1)
   for(let i=0;i<=steps;i++)rect(ax+(bx-ax)*i/steps,ay+(by-ay)*i/steps,size,size,col)
  }
  function branch(path,light=0){
   for(let k=1;k<path.length;k++){
    const [a,b,w]=path[k-1],[x,y,v]=path[k]
    let steps=R(Math.hypot(x-a,y-b)*1.2)
    for(let i=0;i<=steps;i++){
     const u=i/steps,dx=R(a+(x-a)*u),dy=R(b+(y-b)*u),rad=w+(v-w)*u
     for(let h=-F(rad);h<=rad;h++){
      const hh=F(sqrt(rad*rad-h*h))
      for(let j=-hh;j<=hh;j++){
       let f=(h+j*.75)/(rad+.3)
       let tone=f<-.72?5:f<-.28?4:f<.03?3:f<.56?2:1
       if(f<-.91&&rad>2)tone++
       put(dx+h,dy+j,wood[Math.max(0,tone+light)])
      }
     }
    }
   }
  }
  function trunk(height,wide=1){
   const d=n(-3,3),e=n(-4,4)
   for(let sign of [-1,1])branch([[0,-11,6*wide],[sign*7,-3,3*wide],[sign*n(11,14),n(-2,0),.5]],-1)
   branch([[0,-3,9*wide],[0,-9,7*wide],[d,-19,6*wide],[e,-height,5*wide]],-1)
   branch([[-2,-14,4*wide],[-4,-5,3*wide],[-8,2,.5]])
   branch([[1,-9,3*wide],[2,-3,2*wide],[5,2,.5]],-1)
   branch([[5,-8,2*wide],[8,-2,1*wide],[10,0,.5]],-2)
   for(let i=0;i<13;i++){
    const x=n(-5,4),y=n(-18,-7)
    stroke(x,y,x+n(-2,0),y+n(2,6),wood[x<-2?n(3,5):n(0,2)])
   }
   oval(-1,-11,2,3,wood[2]);oval(-1,-11,1,2,wood[0]);put(-1,-8,wood[5])
   for(let i=0;i<15;i++){
    const x=n(-13,12),y=n(-2,2)
    if(A(x)>5){stroke(x,y,x+n(-1,1),y-n(1,3),colors.bush[n(2,5)]);put(x-1,y-2,colors.bush[6])}
   }
  }
  // Small stepped leaves. Clusters carry a dark half and a shorter sunward edge.
  function spray(x,y,shade,pal=green,tiny=false){
   const mid=pal[shade],top=pal[Math.min(shade+1,8)],low=pal[Math.max(0,shade-1)]
   const dir=r()<.5?1:-1
   if(!tiny){
    rect(x-2,y,5,2,mid);rect(x-1,y+2,2,1,low)
    rect(x+dir,y-2,2,2,mid);put(x+dir,y-2,top)
   }
   rect(x-1,y-1,2,2,mid);rect(x-dir*2,y,2,1,mid);put(x-1,y-1,top)
  }
  function tuft(cx,cy,w,h,level,pal=green){
   // Composite a scalloped lobe using smaller ellipsoids on the rim.
   const lumps=[[0,0,w*.88,h*.83]]
   let count=R((w+h)*.48)
   for(let i=0;i<count;i++){
    const a=(i+r()*.55)*PI*2/count,z=.27+r()*.19
    lumps.push([cos(a)*w*.71,sin(a)*h*.7,z*w,z*h])
   }
   let tilt=n(-3,3)
   const ww=Math.ceil(w*1.2),hh=Math.ceil(h*1.2),stride=2*ww+1
   const mask=new Float32Array(stride*(2*hh+1))
   for(const [a,b,u,v] of lumps){
    for(let y=Math.ceil(b-v);y<=b+v;y++){
     const row=(y+hh)*stride+ww, z=(1-((y-b)/v)**2)*v
     for(let x=Math.ceil(a-u);x<=a+u;x++)mask[row+x]=Math.max(mask[row+x],z-((x-a)/u)**2*v)
    }
   }
   for(let y=-hh;y<=hh;y++)for(let x=-ww;x<=ww;x++){
    const edge=mask[(y+hh)*stride+ww+x]
    if(!edge)continue
    const sun=-(y/h*.86+x/w*.5)
    let sh=sun>.66?6:sun>.15?5:sun>-.27?4:sun>-.66?3:2
    if(edge<1.6)sh+=sun>0?1:-1
    if(sun<-.38&&edge<3)sh--
    put(cx+x,cy+y,pal[Math.max(0,Math.min(8,sh+level))])
   }
   for(let i=0;i<w*h*.13;i++){
    const a=r()*PI*2,t=sqrt(r()),u=cos(a)*t,v=sin(a)*t
    const x=cx+R(w*u),y=cy+R(h*v)
    const sh=Math.min(7,Math.max(1,level+R(4-v*2.5-u*1.4)+n(-1,1)))
    spray(x,y,sh,pal,r()<.42)
   }
   for(let i=0;i<3;i++)spray(cx+tilt+n(-4,1),cy-R(h*.58)+n(-2,1),Math.min(7,6+level),pal,true)
  }
  const tall=!['rock','stump','bush'].includes(type)
  const crown=n(0,6),lean=n(-4,4)
  if(['oak','maple','pink','willow','dead'].includes(type)){
   const dead=type==='dead',willow=type==='willow'
   for(let sign of [-1,1]){
    let x=sign*n(18,26)
    branch([[0,-15,5],[x*.75,-28,3],[x,-42,2],[x-sign*3,-53,1],[x+sign*4,-60,.3]],-1)
    branch([[x*.76,-28,2.8],[x+sign*6,-33,1.5],[x+sign*10,-43,.3]],-1)
    branch([[x+sign*7,-36,1],[x+sign*14,-40,.4]],-1)
    branch([[x-sign,-50,1],[x+sign*7,-54,.2]])
   }
   branch([[0,-16,6],[-5,-39,5],[lean+6,-55,3],[lean+1,-66,2],[lean+6,-79,.5]],-1)
   branch([[-3,-39,3],[-12,-54,2],[-11,-65,1],[-20,-72,.1]])
   branch([[-12,-60,1],[-6,-68,.1]])
   branch([[lean+6,-55,2],[15,-64,1],[16,-72,.5]])
   trunk(31)
   if(dead){
    for(let i=0;i<4;i++){let x=n(3,6),y=n(-24,-14);oval(x,y,3,1,wood[4]);rect(x-1,y-1,4,1,wood[7])}
   }else{
    const height=willow?-39:-36-crown
    const z=type==='maple'?.88:1,tx=n(-2,2)
    const group=(x,y,w,h,l)=>tuft(R(x*z)+tx,height+y,w,h,l)
    group(0,0,19,10,-3)
    for(let d of [-1,1]){
     group(d*27,n(-5,2),n(9,14),n(8,12),-2)
     group(d*n(29,35),n(-16,-9),14,12,d===1?-2:-1)
     group(d*16,0,12,10,d===1?-2:-1)
    }
    group(0,-14,23,14,-1)
    group(22,-24,17,14,-1)
    group(-25,-26,16,13,0)
    group(lean+9,-35,19,15,0)
    group(-12,-37,16,13,0)
    group(lean+n(-5,5),-43,14,11,1)
    group(14,-21,15,11,0)
    group(-11,-22,16,13,0)
    group(n(-34,-24),n(-15,-7),12,9,0)
    group(3,-11,13,10,-1)
    if(!willow){
     for(let sign of [-1,1]){
      group(sign*36,n(-12,-6),8,6,sign>0?-2:-1)
      group(sign*n(18,24),n(-40,-34),9,7,sign>0?-1:0)
      for(let i=0;i<13;i++){
       let dx=n(34,44),dy=n(-18,1)
       spray(R(sign*dx*z),height+dy,n(1,sign>0?3:5),green,true)
      }
     }
    }
    if(willow){
     for(let i=0;i<57;i++){
      const x=n(-42,42),y=-n(45,70)+R(A(x)*.32),len=n(7,23)+(A(x)>21?14:0)
      let dx=x,sh=n(1,5)
      for(let j=0;j<len;j++){
       if(j%7===0)dx+=n(-1,1)+(x<0?-1:1)
       rect(dx,y+j,1,1,green[Math.max(0,sh-1)])
       if(j%4<2)rect(dx-1,y+j,2,2,green[sh+1])
       if(j%3===1)put(dx+2,y+j,green[sh])
      }
     }
     group(-8,-35,17,12,1);group(18,-31,14,11,0);group(-30,-22,12,8,0);group(28,-20,12,8,-1)
    }
   }
  }
  if(type==='pine'){
   trunk(36,.84)
   for(let i=0;i<6;i++){
    const cx=R(lean*i/6),cy=-21-i*10-crown,w=R(30-i*4+n(-2,2)),h=i===5?22:24
    for(let j=0;j<h;j++){
     const m=F(w*(1-j/h)**1.55)
     for(let x=-m;x<=m;x++){
      const y=cy-j-R((1-A(x)/(m+1))*5)
      put(x+cx,y,green[Math.max(0,(x<0?2:1)+(j>12?1:0))])
     }
    }
    for(let t=0;t<2;t++)for(let sign of [1,-1]){
     for(let a=0;a<5;a++){
      const length=R(w*(1-a*.21)*(t?.76:1)),base=cy-a*3-(t?1:3)+n(-1,1)
      const sh=Math.min(6,1+(sign<0?1:0)+n(0,1)+(i>3?1:0)+t*2)
      for(let j=0;j<=length;j++){
       let x=cx+j*sign,y=base-R((1-j/length)*(h-a*4)*.65)
       let dy=n(1,4)
       rect(x,y,1,dy+3,green[sh-1])
       rect(x,y-1,1,dy+1,green[sh])
       if(j%3!==0)rect(x,y-2,1,dy,green[sh+1])
       if(j%3===0)rect(x,y-3,1,2,green[sh+2])
      }
     }
    }
   }
  }
  if(type==='bush'){
   tuft(-8,-6,8,6,-1);tuft(7,-6,9,7,-1);tuft(0,-12,10,8,0)
   tuft(-6,-7,7,5,0);tuft(6,-5,6,5,0)
   for(let i=0;i<6;i++){
    let x=n(-11,10),y=n(-12,-5)
    oval(x,y,1.5,1.5,'#923445');rect(x-1,y-1,2,2,'#f3544f');put(x-1,y-1,'#ffe19b')
   }
  }
  if(type==='rock'){
   const pal=colors.rock
   function rock(cx,cy,w,h){
    let split=n(-3,3),slant=n(-1,1)
    for(let j=0;j<h;j++){
     const m=R(w*(j<h*.23?.84+j/h*.7:j<h*.66?1-(j/h-.23)*.44:.79-(j/h-.66)*1.19))
     for(let i=-m;i<=m;i++){
      if(j>h-1-(i+w)*.08&&slant>0||j>h-1-(w-i)*.12&&slant<0)continue
      let a=i-split
      const top=j>h*.65+a*.18+(a<-3?2:0)
      const sh=top?7:a>j*.32?2:a<-j*.37?5:4
      put(cx+i,cy-j,pal[Math.min(8,sh+(i===-m||j===h-1?1:j<2?-1:0))])
     }
    }
    for(let i=0;i<w;i++){const x=n(-F(w*.6),F(w*.6)),y=n(2,h-2);rect(cx+x,cy-y,n(1,3),1,pal[x>0?3:5])}
   }
   rock(1,0,14,n(17,20))
   stroke(-3,-13,0,-10,colors.rock[2])
   stroke(0,-10,-2,-6,colors.rock[2])
   stroke(0,-10,3,-9,colors.rock[2])
   rock(-11,0,6,8);rock(12,1,4,6)
   for(let i=0;i<5;i++)spray(n(-11,9),n(-3,0),n(2,5),colors.bush,true)
  }
  if(type==='stump'){
   branch([[0,-7,6],[-7,-2,3],[-14,1,.5]],-1)
   branch([[3,-7,5],[7,-2,3],[13,0,.5]],-2)
   branch([[0,-10,7],[0,-3,8]],-1)
   branch([[-1,-8,4],[-2,-3,3],[-4,2,.5]])
   for(let x=-10;x<=10;x++)rect(x,-15,1,n(6,10),wood[x<-5?4:x>4?1:n(2,3)])
   for(let i=0;i<5;i++)oval(0,-15,11-i*2,5-i,wood[[2,7,5,6,4][i]])
   stroke(0,-15,7,-11,wood[2]);spray(-9,-12,4,colors.bush)
  }
  // Soft contact, then a solid one-pixel ink keyline.
  for(let layer=0;layer<2;layer++){
   const w=(tall?26:18)-layer*4,h=(tall?6:4)-layer
   g.fillStyle=layer?'rgba(29,42,49,.34)':'rgba(25,52,51,.22)'
   for(let j=-h;j<=h;j++){
    const m=R(sqrt(1-(j/h)**2)*w)
    g.fillRect(X-m+(tall?6:2)-layer*2,Y+j-1,m*2,1)
   }
  }
  for(let i=W;i<buf.length-W;i++){
   let col=buf[i]
   if(!col&&(buf[i-1]||buf[i+1]||buf[i-W]||buf[i+W]))col=ink
   if(col){
    const start=i
    while(buf[i+1]===col)i++
    g.fillStyle=col;g.fillRect(start%W,F(start/W),i-start+1,1)
   }
  }
  return canvas
 }
 return function flora(c,type,x,y,seed=0){
  const variant=Math.abs(Math.floor(seed))%6,key=type+variant
  if(!stash.has(key))stash.set(key,make(type,variant))
  c.drawImage(stash.get(key),Math.round(x)-X,Math.round(y)-Y)
 }
})()

function flora(c,type,x,y,seed){drawCachedFlora(c,type,x,y,seed)}
