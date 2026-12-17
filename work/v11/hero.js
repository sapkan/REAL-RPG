// Rowan. Ink and wash figure. All poses share the same set of costume pieces.
var HeroArt=(()=>{
 const W=144,H=104,O=72,F=88,cache=new Map()
 const round=Math.round,clamp=(a,b,x)=>Math.min(b,Math.max(a,x))
 function mix(a,b,t){
   if(a.length===4)a='#'+a.slice(1).split('').map(h=>h+h).join('')
   let value='#'
   for(let i=1;i<6;i+=2)value+=round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')
   return value
 }
 function ramp(c,s='#1a122a',l='#ffefbb'){
   return [mix(c,s,.82),mix(c,s,.55),mix(c,s,.25),c,mix(c,l,.30),mix(c,l,.62)]
 }
 const ink='#130f20',shade='#21182c',snow='#fffde4'
 const metal=['#1a1c23','#33373a','#505657','#6d7476','#a1aaa9','#d5d5bd']
 const leather=['#21171c','#3a2420','#593726','#77482e','#a66f44','#c59764']
 const red=['#311721','#5e2023','#862c28','#a63b2d','#cf5a3e','#de8755']
 const gold=['#412529','#69402c','#956333','#c4964d','#dabf81','#f1deae']
 const gems={
  steel:['#20203a','#414461','#6b7998','#9ebdcf','#cef3f6','#ffffff'],
  thorn:['#0e2930','#115148','#2b8658','#45da71','#a8ff7f','#faffbe'],
  frost:['#281959','#3745a0','#297ccc','#2fe4ff','#a6fcff','#ffffff'],
  ember:['#460f2d','#881033','#d71f29','#ff621a','#ffce38','#fffebc']
 }
 function sprite(hair,skin,cloak,style,soft,weapon,level,charm,lining,temper,side,back,walk,bob,wind,strike,blink,job,bust=false,worn={}){
  const scale=bust?15:3, layer=document.createElement('canvas')
  layer.width=(bust?29:W)*scale;layer.height=(bust?29:H)*scale
  const cc=layer.getContext('2d')
  cc.setTransform(scale*.88,0,0,scale,(bust?14.5:O)*scale,(bust?83:F)*scale)
  cc.lineJoin='round';cc.lineCap='round'
  const C=ramp(cloak,'#0f1229','#d8ffd0'),B=ramp(hair,'#201123','#ffe4a0'),S=ramp(skin,'#41162c','#fff2bc')
  const D=leather,M=metal,R=red,G=gold,J=gems[weapon]||gems.steel,T=level>=6?G:level>=3||job==='warrior'?M:D
  let X=0,Y=0
  function at(x=0,y=0){X=x;Y=y}
  function r(k,x,y,w=1,h=1){
   cc.fillStyle=k;cc.fillRect(x+X,y+Y,w,h)
  }
  function l(k,x,y,a,b,n=1){
   cc.strokeStyle=k;cc.lineWidth=n
   cc.beginPath();cc.moveTo(X+x+n/2,Y+y+n/2);cc.lineTo(X+a+n/2,Y+b+n/2);cc.stroke()
  }
  function p(k,...a){
   cc.beginPath();cc.moveTo(X+a[0],Y+a[1])
   for(let i=2;i<a.length;i+=2)cc.lineTo(X+a[i],Y+a[i+1])
   cc.closePath()
   cc.fillStyle=k;cc.fill();cc.strokeStyle=k;cc.lineWidth=.72;cc.stroke()
  }
  function fillLight(x,y,radius,color){
   const glow=cc.createRadialGradient(x,y,0,x,y,radius)
   glow.addColorStop(0,color);glow.addColorStop(1,'#ffffff00')
   cc.fillStyle=glow;cc.fillRect(x-radius,y-radius,2*radius,2*radius)
  }
  function stud(x,y,size=2,t=G){
   p(t[0],x-size,y,x,y-size,x+size,y,x,y+size)
   p(t[3],x-size+1,y,x,y-size+1,x+size-1,y,x,y+size-1)
   r(t[5],x,y-1)
  }
  const power=strike?Math.sin(Math.PI*strike/11):0
  const lean=power*5+(side?2:0)+walk*.16,sway=walk*.16,flap=wind+Math.abs(walk)*.72
  // Inventory and field views use the same individual garment layers.
  function dye(item){
   const plate=item.material==='plate',hide=item.material==='leather'
   const tone=ramp(item.color||'#77665b',plate?'#12192b':'#231525',plate?'#e5fcff':'#ffdfaa')
   const trim=[tone,M,G,gems.frost][item.rarity]||tone
   return {plate,hide,tone,trim}
  }
  function helm(item){
   const {plate,hide,tone:q,trim:t}=dye(item)
   const fill=wash(-12,-17,9,7,q[4],q[3],q[2],q[0])
   if(back){
    paint('M-14 4 Q-18 -18 0 -19 Q18 -18 14 4 L11 12 Q1 16 -12 11Z',fill)
    stroke('M-13 4 Q1 10 13 4',t[4],1.3)
    stroke(plate?'M0 -18 L0 7':'M-9 -9 Q-4 1 2 2 L10 -7',q[1],1.5)
    return
   }
   if(plate){
    paint('M-14 8 L-15 -3 Q-15 -17 -2 -18 Q12 -19 14 -7 L15 7 L11 10 L10 -4 Q0 -7 -10 -4 L-10 9Z',fill)
    paint('M-2 -18 L1 -19 L3 -6 L-2 -6Z',wash(-2,-18,3,-8,q[5],q[2]),q[1],.9)
    stroke('M-14 -4 Q-2 -9 14 -4',t[4],1.7)
    stroke('M-11 -9 Q-9 -14 -5 -14',q[5],1.2)
    for(const i of [-1,1])oval(12.5*i,2,1.15,1.15,t[4],q[1])
   }else if(hide){
    paint('M-14 5 C-17 -9 -12 -17 0 -17 Q15 -17 14 4 L10 -5 Q1 -9 -9 -5 L-12 5Z',fill)
    stroke('M-13 -5 Q-2 -11 13 -5',q[1],3.5)
    stroke('M-13 -5 Q-2 -11 13 -5',t[4],1)
    for(let i=-9;i<=9;i+=3)oval(i,-7+i*i/36,.57,.7,t[5])
    stroke('M-5 -16 Q-8 -12 -7 -9 M5 -16 Q9 -12 8 -8',q[1],.9)
   }else{
    paint('M-16 11 Q-22 -17 -2 -20 Q14 -19 16 -8 Q19 0 15 12 L11 9 Q14 -4 1 -9 Q-12 -4 -11 10Z',fill)
    stroke('M-13 9 Q-14 -6 1 -11 Q15 -6 13 8',t[4],1.4)
    stroke('M-15 -8 Q-14 -14 -6 -17',q[5],1.1)
   }
   if(item.rarity>0){
    const h=plate?-6:hide?-8:-11
    oval(0,h,2.2,2.3,t[3],q[0],.95)
    oval(-.6,h-.8,.75,.85,t[5])
   }
  }
  function cape(){
   at(lean,bob)
   let a=-23-flap-lean,b=19+wind-lean
   p(ink,-10,-56,10,-56,b-4,-32,b+2,-17,b-2,-20,b,-9,5,-13,4,-10,-7,-11,-12,-7,-15,-11,a,-8,a+2,-16,a-3,-13,-15,-30)
   p(C[0],-8,-55,8,-55,b-4,-32,b,-20,b-4,-22,b-2,-11,5,-15,1,-12,-9,-14,-13,-9,-15,-14,a+2,-10,a+4,-18,a,-16,-14,-30)
   p(C[2],-9,-54,-4,-47,-12,-25,-14,-12,-16,-15,a+3,-12,a+7,-22,a,-16,-14,-31)
   p(C[3],-11,-48,-12,-35,-16,-23,a+1,-17,-15,-31)
   p(C[1],8,-52,b-5,-32,b,-21,b-5,-23,b-2,-12,6,-17)
   p(C[3],-12,-44,a-1,-17,-12,-27,-14,-18,a+2,-10,a+3,-16,a-1,-14)
   p(C[4],-16,-30,a-1,-17,a+3,-20)
   l(C[2],a+3,-15,-15,-25)
   p(C[2],10,-44,b+1,-19,b-3,-21,b-2,-14,10,-27)
   p(C[3],10,-40,b,-21,b-3,-23)
   if(back){
    p(C[2],-11,-56,9,-56,8,-33,10,-17,5,-18,3,-14,-8,-16,-13,-12,-10,-26,-15,-28)
    p(C[3],-10,-54,2,-54,-2,-30,-10,-17,-5,-39,-11,-27)
    p(C[4],-7,-52,-3,-51,-3,-41,-10,-31,-6,-43)
    p(C[1],3,-47,6,-36,5,-20,1,-17)
    l(C[0],-11,-48,-2,-43,2);l(C[0],-2,-43,9,-49,2)
    if(lining){l(G[3],-7,-45,0,-37);l(G[3],0,-37,7,-45);stud(0,-36,3,J)}
   }
   if(lining){
    l(G[2],a+2,-15,-14,-30);l(G[4],a+2,-15,a+6,-18)
    l(G[2],b-4,-14,b-6,-29)
    if(back){l(G[3],-10,-15,2,-16);l(G[2],2,-16,9,-19)}
   }
  }
  function leg(sign){
   const stride=sign*walk,foot=side?(stride-sign*2):stride*.22,lift=Math.max(0,stride)*1.2
   const x=sign*(side?5:8)+foot,y=-lift-(sign<0&&!walk?2:0)
   at()
   let knee=x+round((side ? .75 : .45)*lift),ky=y-17+round(lift*.45)
   p(ink,sign*4-5,-35+bob,sign*4+5,-35+bob,knee+5,ky,x+4,y-4,x-4,y-4,knee-5,ky)
   p(M[1],sign*4-4,-33+bob,sign*4+4,-33+bob,knee+4,ky,knee-4,ky)
   p(M[2],sign*4-2,-32+bob,sign*4+2,-32+bob,knee,ky-5,knee-3,ky-2)
   l(M[0],knee-3,ky-6,knee+3,ky-4)
   if(sign>0){l(D[2],knee-4,ky-9,knee+3,ky-8,2);r(G[3],knee+1,ky-8,2)}
   p(D[1],knee-4,ky,knee+4,ky,x+3,y-4,x-3,y-4)
   l(D[3],knee-3,ky,x-3,y-6,2)
   l(D[2],knee,ky,x,y-7,2)
   at(knee,ky)
   p(ink,-5,-2,1,-4,5,-3,4,2,0,5,-4,3)
   p(T[2],-4,-2,1,-3,4,-2,3,1,0,4,-3,2)
   p(T[3],-4,-2,0,-3,0,3,-3,1)
   l(T[4],-4,-2,0,-3);r(T[5],-2,-2,2)
   if(worn.legs){
    const {tone:q,trim:t,plate,hide}=dye(worn.legs)
    at()
    const hip=sign*5
    p(q[2],hip-4,-31+bob,hip+4,-31+bob,knee+4,ky,knee-4,ky)
    l(q[4],hip-3,-30+bob,knee-3,ky-1,1.3)
    at(knee,ky)
    if(plate){
     p(q[1],-5,-3,0,-6,5,-3,4,2,0,5,-4,2)
     p(q[3],-4,-3,0,-5,4,-3,0,3,-3,2)
     l(q[5],-4,-3,0,-5);l(t[4],-4,1,0,4);l(t[3],0,4,4,1)
    }else{
     p(q[3],-4,-3,4,-3,4,1,0,4,-4,2)
     l(q[1],-4,-1,2,1)
     l(t[4],-4,-5,3,-4)
     if(hide){l(D[1],-4,-6,3,-5,2);stud(sign*2,-5,1.6,t)}
    }
   }
   at(x,y)
   const tip=side?6:sign===1?5:-5
   const near=tip<0?-6:-4,far=tip<0?3:6
   p(ink,-4,-6,3,-6,far,-3,far,-1,far-1,0,near+1,0,near,-1,near,-3)
   p(D[2],-3,-5,2,-5,far-1,-3,far-1,-2,near+1,-2,near+1,-3)
   l(D[4],near+1,-3,near+3,-4,.8);r(D[3],near+3,-4,2)
   l(D[0],-3,-6,3,-7,2);l(D[3],-3,-6,3,-7)
   r(G[3],sign*2,-7,2,2)
   if(worn.feet){
    const {tone:q,trim:t,plate,hide}=dye(worn.feet)
    const shin=knee-x
    p(q[2],shin-4,-12,shin+4,-12,3,-5,far-1,-3,far-1,-1,near+1,-1,near+1,-3,-3,-5)
    p(q[3],shin-3,-11,shin,-11,0,-5,near+1,-3)
    l(t[4],shin-4,-12,shin+3,-12,1.3)
    if(plate){
     l(q[5],shin-2,-11,-2,-6)
     l(t[3],-3,-5,3,-5)
     l(q[4],near+1,-3,far-2,-3)
    }else{
     l(q[1],-3,-6,2,-8,1.4)
     l(t[3],-3,-8,2,-6)
     if(hide)stud(2*sign,-7,1.8,t)
    }
   }
   if(charm==='hare'){p(M[4],-3,-8,-8,-14,-4,-12,-4,-14,0,-9);r(snow,-5,-12)}
  }
  function raiment(){
   at(0,bob)
   const magus=job==='mage',veil=job==='necromancer',song=job==='bard'
   const silk=veil?ramp('#5c397b'):C
   const trim=veil?M:G
   if(magus||veil){
    const w=wind-walk*.7
    p(silk[0],-9,-40,8,-40,14+w,-10,8+w,-13,6+w,-8,2,-15,-1,-24,-4,-10,-10+w,-14,-16+w,-7)
    p(silk[2],-8,-36,0,-36,-5,-13,-10+w,-17,-15+w,-10)
    p(silk[3],-7,-32,-3,-34,-10+w,-17,-13+w,-14)
    p(silk[1],3,-35,8,-35,13+w,-12,7+w,-15,6+w,-11)
    l(trim[3],-3,-31,-6,-14,.9);l(trim[4],-6,-14,-10+w,-18,.8)
    l(trim[2],4,-31,7+w,-13,.9)
    stud(-8+w*.5,-22,2,trim)
   }
   if(song){
    p(R[1],-8,-35,9,-34,-7,-24,-14-wind,-14,-12,-24)
    p(R[3],-10,-34,7,-34,-8,-28,-13-wind,-19)
    l(G[3],-11,-24,-6,-29)
   }
  }
  function regalia(){
   at(lean,bob)
   if(job==='mage'){
    for(let i of [-1,1]){
     p(C[1],i*7,-52,i*17,-60,i*14,-51,i*10,-49)
     l(G[4],i*8,-53,i*17,-60,.9)
     stud(i*13,-54,2,gems.frost)
    }
   }else if(job==='necromancer'){
    for(const i of [-1,1]){
     p(M[1],i*7,-54,i*14,-61,i*15,-66,i*16,-59,i*14,-53)
     p(M[4],i*8,-55,i*14,-61,i*15,-65,i*14,-59)
     l(M[4],i*11,-55,i*17,-59,1.3)
     stud(i*11,-54,2,ramp('#b370fa'))
    }
   }else if(job==='warrior'){
    p(M[0],-8,-55,-12,-60,-18,-57,-21,-50,-14,-46,-8,-50)
    p(T[2],-9,-55,-12,-59,-17,-56,-20,-51,-14,-48,-9,-51)
    p(T[4],-12,-59,-17,-56,-20,-51,-15,-55,-10,-55)
    l(G[3],-19,-51,-14,-49);l(G[3],-14,-49,-10,-51)
    stud(-14,-53,2,level>3?J:G)
   }
  }
  function torso(){
   at(lean,bob)
   p(ink,-11,-55,-5,-59,7,-58,12,-53,8,-40,9-lean,-34,12-lean,-25,4-lean,-28,-3-lean,-27,-13-lean,-25,-9-lean,-36)
   p(C[1],-10,-52,10,-52,7,-40,10-lean,-27,5-lean,-29,3-lean,-27,-11-lean,-28,-7-lean,-37)
   p(C[3],-7,-50,-2,-50,-4-lean,-27,-9-lean,-29)
   p(C[2],3,-51,8,-44,8-lean,-28,3-lean,-32)
   p(M[0],-10,-55,10,-55,7,-41,5-lean,-35,-6-lean,-35,-9,-43)
   p(M[1],-9,-54,9,-54,6,-43,1,-40,-7,-42)
   p(M[2],-8,-52,1,-52,0,-44,-6,-45)
   p(M[3],-8,-52,-3,-50,-6,-49,-7,-45)
   for(let j=0;j<3;j++){
    let a=1-Math.round(j*lean/3)
    l(M[2],a-7,-45+j*3,a,-43+j*3)
    l(M[1],a,-43+j*3,a+5,-45+j*3)
   }
   if(level>=3){l(T[4],-8,-49,0,-45);l(T[3],0,-45,7,-49)}
   if(worn.chest){
    const {plate,hide,tone:q,trim:t}=dye(worn.chest)
    p(q[2],-10,-55,10,-55,8,-43,7-lean,-36,-8-lean,-38,-9,-44)
    p(q[3],-9,-54,7,-54,5,-46,0,-43,-7,-46)
    p(q[4],-8,-51,-3,-52,0,-44,-7,-47)
    if(plate){
     l(q[5],-8,-50,-6,-46)
     l(q[5],0,-52,0,-44)
     for(let j=0;j<2;j++){
      l(q[0],-8,-45+j*3,0,-42+j*3)
      l(q[0],0,-42+j*3,7,-45+j*3)
      l(t[4],-7,-44+j*3,0,-41+j*3)
     }
    }else if(hide){
     for(let j of [-49,-43]){l(q[0],-7,j,7,j+1,1.6);stud(5,j+1,1.75,t)}
    }else{
     l(t[3],6,-53,2,-42,1.4)
     l(t[3],2,-42,1-lean,-37,1.4)
     stud(4,-46,2,t)
    }
   }
   // Cross-body scabbard strap and brass fasteners.
   l(ink,-10,-55,5-lean,-38,4)
   l(D[2],-10,-55,5-lean,-38,3);l(D[4],-10,-55,5-lean,-38)
   stud(-4,-47,2)
   at(0,bob)
   p(ink,-10,-40,10,-37,10,-32,-10,-34)
   l(D[2],-9,-39,7,-36,3);l(D[3],-9,-39,7,-36)
   r(G[1],-2,-38,6,5);r(G[4],-2,-38,6,4);r(D[0],-1,-37,4,2);r(G[3],1,-37,3)
   r(ink,-11,-36,7,7);r(D[2],-10,-35,5,5);r(D[3],-10,-35,5,2);r(G[4],-8,-33)
   l(D[1],7,-36,5,-30);stud(5,-29,2,charm?J:M)
   if(charm&&charm!=='hare'){
    r(G[2],7,-32,1,5);stud(7,-26,3,charm==='oak'?gems.thorn:charm==='wolf'?M:gems.frost)
   }
  }
  function arm(sign){
   const left=sign===-1,shoulder=sign*(side?9:11)+lean,elbow=sign*15+lean-sway*sign
   const wrist=sign*((left?13:17)+round(power*5))+lean-(side?1:0)*sign*walk
   const hy=-34+(left?-3:-round(9*power))+round(walk*sign*.62)
   at(0,bob)
   l(ink,shoulder-3,-54,elbow-3,-46,7);l(M[1],shoulder-2,-53,elbow-2,-46,5)
   l(M[3],shoulder-2,-51,elbow-2,-46)
   l(ink,elbow-3,-47,wrist-3,hy-3,7);l(D[2],elbow-2,-46,wrist-2,hy-2,5)
   l(D[4],elbow-2,-46,wrist-2,hy-2)
   l(D[0],elbow-3,-44,elbow+2,-45)
   at(shoulder,bob-54)
   p(ink,-5,-1,-2,-4,3,-4,6,0,6,4,0,6,-6,3)
   p(T[2],-4,-1,-2,-3,3,-3,5,0,5,3,0,5,-5,2)
   p(T[3],-4,-1,-2,-3,2,-3,4,-1,0,2,-5,1)
   l(T[4],-4,-1,-2,-3);l(T[4],-2,-3,2,-3);r(T[5],-2,-2,2)
   l(T[1],-4,2,0,4);l(T[1],0,4,4,2)
   r(G[4],-3,1);r(G[3],3,1)
   if(lining===2||level>=5){
    p(J[1],sign*2,1,sign*8,-5,sign*6,2,sign*3,4)
    l(J[4],sign*2,1,sign*8,-5);stud(0,0,2,J)
   }
   if(worn.chest){
    const {plate,hide,tone:q,trim:t}=dye(worn.chest)
    p(q[2],-5,-2,-2,-4,3,-4,5,0,5,3,0,5,-5,2)
    p(q[3],-5,-1,-2,-4,2,-4,4,-2,0,2,-5,1)
    l(q[4],-4,-2,-1,-4,1.3)
    l(t[4],-5,1,0,4);l(t[3],0,4,5,2)
    if(plate||hide)stud(0,0,2,t)
   }
   at(wrist,hy+bob)
   r(ink,-3,-3,7,7);r(D[1],-2,-2,5,5);r(D[3],-2,-1,4,2)
   r(M[1],-3,-5,7,3);r(T[4],-3,-5,7);r(T[2],-3,-3,7)
   if(worn.hands){
    const {plate,hide,tone:q,trim:t}=dye(worn.hands)
    const off=clamp(-4,4,(elbow-wrist)*.7)
    p(q[1],off-4,-7,off+4,-7,3,-2,3,2,1,3,-3,2,-3,-2)
    p(q[3],off-3,-6,off+3,-6,2,-2,-2,-1)
    l(t[4],off-4,-7,off+3,-7,1.3)
    if(plate)l(q[5],off-2,-5,-2,-2)
    else if(hide)l(q[0],off-3,-5,2,-3)
    l(q[4],-2,0,1,0)
    if(worn.hands.rarity>=2)stud(0,-3,1.8,t)
   }
   if(!left)blade()
  }
  function blade(){
   let an=strike?(back?-2.9+2.55*strike/11:side?-2.4+4.2*strike/11:-1+3.3*strike/11):1.02
   const c=Math.cos(an),s=Math.sin(an),u=(d,w)=>[c*d-s*w,s*d+c*w]
   function line(k,a,b,i,j,n){l(k,...u(a,b),...u(i,j),n)}
   if(job!=='warrior'){
    const gem=weapon!=='steel'?J:job==='mage'?gems.frost:job==='bard'?gold:ramp('#945bea')
    const x=7+(strike?round(strike*.7):0),y=-29+round(strike*.83)
    if(job==='bard'){
      cc.save();cc.translate(X,Y);cc.rotate(.22*power+.015*walk);cc.translate(-X,-Y)
      l(ink,0,1,10,-15,4);l(D[4],0,1,10,-15,2)
      p(ink,-4,2,-3,-3,4,-4,10,-10,13,-9,9,0,10,7,5,11,-1,10,-6,6)
      p(D[4],-3,2,-2,-2,5,-3,11,-9,7,0,9,7,4,9,-1,8,-4,5)
      p(D[2],-4,5,-2,7,4,8,8,5,8,8,4,10,-1,9)
      p(D[5],-3,2,-2,-2,4,-3,1,0)
      stud(3,2,3,gem);stud(3,2,1.8,M)
      l(D[1],-1,4,4,7,1.5)
      l(G[5],1,4,10,-12,.6);l(G[3],3,4,12,-13,.65)
      l(G[4],8,-14,13,-12);l(G[4],10,-17,15,-15)
      stud(12,-14,2,gem)
      cc.restore()
    }else{
      l(ink,-3,17,x,y,4);l(D[3],-2,17,x+1,y,2);l(G[4],-2,16,0,9)
      for(const j of [-1,1]){
        l(G[1],x+1,y+6,x+1+j*6,y-2,2);l(G[4],x+1+j*6,y-2,x+1+j*5,y-7)
      }
      stud(x+1,y-4,5,gem)
      p(gem[2],x+1,y-8,x+5,y-4,x+1,y)
      p(gem[4],x+1,y-8,x-3,y-4,x,y-3)
      l(gem[5],x-3,y-4,x,y-7,.8)
      l(G[3],x-1,y+8,x+3,y+9);l(G[2],x-1,y+10,x+3,y+11)
      for(let n=0;n<temper;n++)stud(x,y+14+n*3,1.5,gem)
      if(job==='necromancer'){
       r('#eee0c6',x-2,y-6,7,5);r('#ddd3ac',x-1,y-1,5,2)
       r(ink,x-1,y-4,2,2);r(ink,x+2,y-4,2,2)
      }
      for(let i=0;i<3;i++)r(gem[4],x-4+wind+i*5,y-11-i%2*3,1,2)
    }
    r(D[4],-1,-1,4,3);return
   }
   const len=(weapon==='steel'?27:30)+temper
   line(ink,-4,0,5,0,2);line(D[3],-4,0,5,0);stud(...u(-4,0),1)
   p(ink,...u(4,3),...u(4,-3),...u(len-6,-2),...u(len,0),...u(len-5,2))
   p(J[2],...u(4,2),...u(4,-2),...u(len-5,-1),...u(len-1,0),...u(len-6,1))
   p(J[4],...u(5,2),...u(5,0),...u(len,0),...u(len-5,1))
   line(J[5],6,1,len-1,0)
   line(G[1],4,-4,4,4,2);line(G[4],4,-4,4,4)
   if(weapon==='steel'){
    stud(...u(4,0),2.2,C)
    line(G[3],4,-4,6,-5);line(G[3],4,4,6,5)
   }
   if(weapon!=='steel'){
    for(let n of [-1,1]){
     p(J[2],...u(4,n*2),...u(9,n*5),...u(6,n*2))
     line(J[4],5,n*3,9,n*5)
     for(let i=0;i<3;i++){
      const d=10+5*i
      if(weapon==='thorn')p(J[3],...u(d,n),...u(d-2,n*4),...u(d+3,n))
      if(weapon==='ember')p(J[3],...u(d,n),...u(d+wind+1,n*4),...u(d+4,n))
      if(weapon==='frost')line(J[5],d,2*n,d-2,0)
     }
    }
    stud(...u(4,0),3,J)
    for(let i=0;i<4;i++){let pos=u(6+i*5+wind,i%2?6:-6);r(J[4],...pos)}
   }
   if(temper)for(let i=0;i<temper;i++)r(J[5],...u(7+i*4,-1))
   r(D[2],-2,0,4,2);r(D[4],-2,0,2)
  }
  function scarf(){
   at(lean,bob)
   p(R[0],-10,-60,-4,-62,7,-61,10,-58,8,-53,3,-51,-6,-53,-11,-56)
   p(R[2],-10,-59,-4,-60,8,-60,9,-57,5,-54,1,-52,-6,-54,-10,-56)
   p(R[3],-10,-59,-3,-61,8,-61,6,-58,1,-56,-7,-56)
   l(R[4],-9,-59,-2,-57);l(R[4],-2,-57,6,-59)
   l(R[1],-9,-56,1,-54);l(R[3],-8,-55,0,-53)
   stud(-8,-55,2)
  }
  function ribbon(){
   at(lean,bob)
   const yy=-55+wind*2,tip=-25-flap
   p(R[1],-6,-58,-14,-59,tip+4,yy-5,tip-2,yy-3,tip+3,yy-2,tip+1,yy+2,-16,yy,-8,-54)
   p(R[3],-8,-58,-14,-59,tip+5,yy-5,tip-1,yy-3,tip+4,yy-3,-16,yy-1)
   l(R[4],tip+1,yy-4,tip+5,yy-5)
   p(R[2],-9,-57,-18,-56,tip+2,yy+3,tip+5,yy+4,-13,-54)
  }
  // Curved shapes share the line weights and proportions of the road portraits.
  function paint(path,fill,stroke=ink,width=1.12){
   if(typeof path==='string')path=new Path2D(path)
   if(fill){cc.fillStyle=fill;cc.fill(path)}
   if(stroke){cc.lineWidth=width;cc.strokeStyle=stroke;cc.stroke(path)}
  }
  const stroke=(path,col,w)=>paint(path,null,col,w)
  function oval(x,y,w,h,col,edge=null,weight=1){
   const v=new Path2D();v.ellipse(x,y,w,h,0,0,Math.PI*2);paint(v,col,edge,weight)
  }
  function wash(x,y,u,v,...colors){
   const g=cc.createLinearGradient(x,y,u,v)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   return g
  }
  function locks(){
   cc.save();cc.translate(lean,bob-70);cc.scale(.64,.65)
   const hair=wash(-11,-9,12,18,B[3],B[1],B[0])
   if(style===1){
    paint('M-12 -4 C-17 3 -11 10 -17 17 Q-13 19 -9 16 C-6 24 12 20 16 15 Q12 11 13 0 Q9 -15 -12 -4Z',hair)
    stroke('M-11 0 Q-11 15 -14 16 M11 3 Q9 12 12 16',B[3],1.3)
   }
   if(style===3){
    cc.translate(-10,-8);cc.rotate(.05*flap)
    paint('M2 1 C-5 -8 -12 -3 -11 6 Q-10 14 -16 16 Q-6 17 -5 9 Q-4 6 -1 7Z',hair)
    stroke('M-2 0 Q-8 -4 -9 7 Q-9 11 -11 12',B[4],1.25)
    stroke('M-1 -1 L-4 5',G[4],2.5)
   }
   cc.restore()
  }
  function head(){
   cc.save();cc.translate(lean+(side?1.7:0),bob-70);cc.scale(.58,.59)
   const outline='#291727',skin=wash(-10,-9,12,7,S[5],S[3],S[2])
   const hair=wash(-9,-14,7,7,B[4],B[3],B[2],B[0])
   oval(0,-1,13.3,14,hair,outline,1.3)
   for(let n of [-1,1]){
    if(side&&n===1)continue
    cc.save();cc.scale(n,1)
    paint('M10 0 Q14 -1 18 -3 Q17 3 12 5 Q10 6 10 3Z',skin,outline)
    stroke('M12 2 Q13 .3 15 0 L13 2',S[1],.95)
    if(n<0)oval(12.4,4.8,1.1,1.55,G[4],G[0],.75)
    cc.restore()
   }
   if(!back){
    cc.save();if(side)cc.translate(2,0)
    paint(soft?'M-10 -4 Q-8 -13 2 -12 Q12 -11 11 1 Q10 9 5 12 Q0 15 -6 10 Q-11 7 -10 -4Z':'M-10 -4 Q-8 -13 2 -12 Q12 -11 11 0 L10 8 L5 13 L-2 13 L-9 8 L-10 1Z',skin,outline,1.2)
    paint('M-10 0 Q-2 -2 4 -7 Q7 -3 11 -1 L9 -9 L-9 -9Z','#60203354',null)
    paint('M-9 1 L-6 6 L-2 9 L4 9 L10 5 L9 8 L5 12 L-2 13 L-8 8Z',soft?'#3724274b':'#26192078',null)
    paint('M-10 -4 L-5 -5 L-7 1 L-4 4 L-5 7 L-8 6 L-10 1Z','#3f1e2350',null)
    stroke('M-9 1 L-6 3 L-3 3 M8 2 L6 3',S[2],1.1)
    stroke('M-7 -5 L-5 -3 M-4 1 L-3 3 M-4 4 L-2 5',S[1],.8)
    stroke('M-7 6 L-6.5 7 M-6 8 L-5 9 M-3 10 L-2.5 11 M0 11 L0 12 M3 11 L3.5 12 M6 9 L7 8',S[1],.65)
    for(let n of [-1,1]){
     if(side&&n===1)continue
     cc.save();cc.translate(side?4.6:n*4.6+.5,-.7)
     oval(0,0,3.6,2.6,'#3817206c')
     if(!blink){
      oval(0,0,2.12,soft?1.2:1.03,'#dac3a5')
      oval(side?1:.35,.08,1.05,1.15,outline)
      oval(side?.45:-.14,-.5,.34,.38,'#ffffed')
     }
     stroke(blink?'M-2 0 Q0 1 2 0':'M-2.5 -.4 Q-.5 -1.9 2.4 -.5',outline,1.05)
     stroke(n===-1?'M-2.7 -3 Q-1 -3.7 2.5 -2.1':'M-2.5 -2.1 Q.2 -3.7 2.5 -3.1',B[0],soft?1.1:1.5)
     cc.restore()
    }
    cc.save();cc.translate(side?9:.8,0)
    paint('M.5 -1 L1.4 2 L3 4.1 L1.8 5 L-.8 4.9',S[3],S[1],.82)
    stroke('M.4 2.3 L1.4 3.7',S[5],.84)
    if(side)cc.translate(-2.7,0)
    stroke('M-3 7.6 L-.4 7.1 L2.7 7.4',outline,.9)
    stroke('M-.9 9 Q.4 9.4 1.45 8.9',S[4],.73)
    cc.restore();cc.restore()
   }
   const locks=[
    'M-10 4 Q-14 -4 -12 -8 C-12 -13 -8 -15 -3 -15 Q1 -17 6 -14 C11 -15 15 -9 11 1 L9 -5 L6 -9 Q1 -6 -6 -6 L-9 -4Z',
    'M-12 11 C-14 1 -18 -14 -5 -15 Q-2 -17 0 -15 C10 -19 17 -6 11 9 Q11 -5 1 -9 C-1 -5 -9 -5 -10 1 Q-8 9 -12 11Z',
    'M-11 2 Q-16 -4 -12 -8 Q-12 -13 -6 -13 Q-4 -16 1 -14 Q5 -16 8 -13 Q14 -12 12 0 L9 -6 Q6 -4 3 -6 Q0 -4 -3 -6 Q-9 -6 -10 2Z',
    'M-11 2 C-19 -13 1 -22 10 -12 Q14 -10 12 -1 Q8 -7 3 -8 Q-1 -6 -8 -5 L-10 2Z'
   ]
   if(back){
    paint('M-13 -2 Q-14 -16 1 -16 Q14 -16 13 0 Q12 12 6 12 Q2 14 -7 11 Q-13 9 -13 -2Z',hair,outline)
    stroke('M-10 0 Q-9 5 -5 7 M7 -8 Q12 -1 7 7',B[2],1.4)
   }else paint(locks[style]||locks[0],hair,outline,1.15)
   stroke(style===2?'M-10 -8 Q-9 -11 -6 -10 M-4 -11 Q-2 -13 0 -11 M3 -11 Q6 -13 8 -10':style===3?'M-10 -6 Q-6 -13 3 -13 M-9 -5 Q-3 -10 4 -10':'M-11 -7 Q-10 -12 -4 -12 M-7 -7 Q-1 -8 3 -13',B[4],1.15)
   if(style===0&&!back)stroke('M-9 -5 Q2 -6 5 -12 M7 -11 Q10 -10 11 -7',B[1],.88)
   if(worn.head)helm(worn.head)
   const outlineRim=outline
   if(job==='bard'&&!worn.head){
    paint('M-14 -5 Q-11 -16 2 -17 Q12 -18 15 -10 Q5 -14 -14 -5Z',wash(-10,-17,6,-9,C[4],C[2],C[1]))
    stroke('M-12 -6 Q6 -13 13 -10',G[4],1.1)
    paint('M-12 -6 Q-20 -10 -21 -20 Q-13 -20 -12 -6Z',R[3])
    stroke('M-12 -6 L-19 -17',G[5],.9)
    oval(-12,-6,2,2,G[4],outlineRim)
   }
   if(job==='mage'&&!back&&!worn.head){
    stroke('M-11 -8 Q0 -3 11 -8',G[3],1.05)
    paint('M0 -8 L2 -5 L0 -3 L-2 -5Z',gems.frost[4],G[0],.75)
   }
   cc.restore()
  }
  cc.save();cc.scale(1,1)
  if(!back)cape()
  leg(walk>0?1:-1);leg(walk>0?-1:1)
  raiment();ribbon();locks()
  if(side)arm(-1)
  torso()
  if(!side)arm(-1)
  arm(1)
  if(back){cape();locks();ribbon()}
  scarf()
  at(lean,bob)
  p(back?B[0]:S[1],-4,-67,3,-67,4,-61,1,-59,-4,-60)
  regalia()
  if(worn.chest){
   const {tone:q,trim:t}=dye(worn.chest)
   at(lean,bob)
   for(const i of [-1,1]){
    p(q[2],i*7,-56,i*12,-59,i*16,-55,i*15,-52,i*11,-51)
    p(q[4],i*7,-56,i*12,-59,i*15,-56,i*10,-55)
    l(t[4],i*8,-55,i*11,-52)
    stud(i*12,-55,1.8,t)
   }
  }
  cc.restore()
  head()
  cc.globalCompositeOperation='source-atop'
  const ambient=cc.createLinearGradient(-21,-72,19,-7)
  ambient.addColorStop(0,'#ffd57530');ambient.addColorStop(.33,'#ffd28803')
  ambient.addColorStop(.56,'#140e351a');ambient.addColorStop(1,'#06072755')
  cc.fillStyle=ambient;cc.fillRect(-70,-88,140,104)
  fillLight(-10+lean,-55+bob,12,'#ffe39136')
  fillLight(-6+lean,-75+bob,7,'#ffeabe3d')
  fillLight(-9,-20+bob,8,'#99d6ff24')
  fillLight(12,-37+bob,13,'#9579fd15')
  cc.globalCompositeOperation='source-over'
  cc.resetTransform()
  // Render a fine ink contour outside the entire figure.
  const rim=document.createElement('canvas');rim.width=layer.width;rim.height=layer.height
  const g=rim.getContext('2d')
  for(const [x,y] of [[1,0],[0,-1],[0,2],[-1,0]])g.drawImage(layer,x,y)
  g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,rim.width,rim.height)
  g.globalCompositeOperation='source-over';g.drawImage(layer,0,0)
  if(!bust)Triumph.shade(rim,job)
  return rim
 }
 function draw(c,x,y,t=0,moving=false,dir=Math.PI/2,attack=0,appearance={},gear={},height=46){
  const {hair='#80412a',skin='#e99d68',cloak='#168471',style=0,face=0}=appearance||{}
  const {weapon='steel',level=1,charm='',lining=0,temper=0}=gear||{}
  const dx=Math.cos(dir),side=Math.abs(dx)>.78,back=Math.sin(dir)<-.58
  const phase=Math.floor(t*22)%12
  let walk=moving?[0,2,4,5,4,2,0,-2,-4,-5,-4,-2][phase]:0
  const bob=moving?[0,-.5,-1,-.5,0,0,0,-.5,-1,-.5,0,0][phase]:0
  let wind=round(Math.sin(t*(moving?11:4))*1.5),swing=attack>0?clamp(1,10,round(attack*10)):0
  const args=[hair,skin,cloak,+style,+face,weapon,level,charm,lining,temper,side,back,walk,bob,wind,swing,t%4.3>4.17,gear?.job||'warrior']
  const worn=gear?.worn||{}
  const key=args.join('|')+['head','chest','hands','legs','feet'].map(slot=>{
   const item=worn[slot]
   return item?[item.material,item.color,item.rarity].join(':'):''
  }).join('|')
  if(!cache.has(key)){
   if(cache.size>64)cache.delete(cache.keys().next().value)
   cache.set(key,sprite(...args,false,worn))
  }
  c.save()
  c.translate(round(x),round(y))
  const z=height/80
  if(dx<-.01)c.scale(-1,1)
  c.imageSmoothingEnabled=true
  c.fillStyle='#1713274d'
  c.beginPath();c.ellipse(0,0,18*z,4*z,0,0,7);c.fill()
  c.drawImage(cache.get(key),-round(O*z),-round(F*z),round(W*z),round(H*z))
  c.restore()
 }
 function bust(look,gear,blink){
  return sprite(look.hair,look.skin,look.cloak,+look.style,+look.face,gear.weapon||'steel',gear.level||1,gear.charm||'',gear.lining||0,gear.temper||0,false,false,0,0,0,0,blink,gear.job||'warrior',true,gear.worn||{})
 }
 return {draw,bust}
})();
