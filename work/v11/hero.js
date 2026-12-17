// Rowan. Faceted silhouette with shared costume pieces for every pose.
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
 const ink='#1a161d',snow='#fffde4'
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
 // Models specify the bone structure from temple to chin, separate from colour
 // and haircut. Profile projection controls the shape seen from the side.
 const models=[
  {name:'Wayfarer',description:'A strong chin and a weathered, straight nose.',bones:[9,10.1,8.4,4.5,13.8],eyes:[4.7,2.5,-1.8,.1,1.0],nose:[1.5,4.6,2.8,.3],mouth:[3.2,0],detail:'stubble',frame:[1,1]},
  {name:'Scribe',description:'A narrow jaw, straight nose and wide-set eyes.',bones:[8.7,9.4,6.1,2.9,13.5],eyes:[4.8,2.2,-2.3,-.2,.66],nose:[1,4.1,2,.0],mouth:[2.6,-.1],detail:'clean',frame:[.92,1.025]},
  {name:'Ironhand',description:'A square jaw, blunt nose and closely trimmed beard.',bones:[9.9,10.8,10.2,6.2,14.8],eyes:[4.8,2.45,-1.1,.21,1.32],nose:[2.25,4.2,2.7,.35],mouth:[3.5,.16],detail:'beard',frame:[1.105,.975]},
  {name:'Marsh Runner',description:'High cheekbones, freckles and a fine chin.',bones:[8.6,11.3,7.4,2.4,14.6],eyes:[4.5,2.7,-2,-.27,.85],nose:[1.2,4.8,2.4,-.45],mouth:[3.05,-.2],detail:'freckles',frame:[.95,1.045]},
  {name:'Hearthkeeper',description:'Full cheeks, a round chin and a broad smile.',bones:[10.0,10.8,9.7,5.8,12.65],eyes:[4.8,2.4,-1.2,-.04,.77],nose:[1.8,3.55,2.01,-.5],mouth:[3.6,-.32],detail:'smile',frame:[1.075,.94]},
  {name:'Old Scout',description:'An aquiline nose, worn cheeks and a short goatee.',bones:[8.2,10.3,7.3,3.25,15.2],eyes:[4.6,2.6,-2.15,.3,1.12],nose:[1.35,5.95,3.8,.95],mouth:[2.75,.3],detail:'age',frame:[.935,.99]},
  {name:'Stone Guard',description:'A broad skull and a broken nose with an old scar.',bones:[10.7,11.25,9.6,5.65,13.7],eyes:[5.1,2.28,-1.3,.08,1.27],nose:[2.3,4.65,3.4,1.15],mouth:[3.12,.22],detail:'scar',frame:[1.11,1.03]},
  {name:'Far Rider',description:'A long jaw, deep-set eyes and a swept moustache.',bones:[9.2,10.0,8.4,3.9,15.35],eyes:[4.3,2.35,-1.95,.17,1.12],nose:[1.25,5.45,3.4,.17],mouth:[2.9,-.1],detail:'moustache',frame:[.99,1.065]},
  {name:'Alchemist',description:'A short oval face with hooded eyes and a small nose.',bones:[8.7,10.25,7.5,4.25,12.1],eyes:[4.45,2.5,-.9,.22,.62],nose:[.95,3.6,1.6,-.35],mouth:[2.65,.08],detail:'hooded',frame:[.945,.94]},
  {name:'River Hunter',description:'A wide nose bridge and a pronounced, angular chin.',bones:[9.6,11.15,7.55,5.2,14.15],eyes:[4.85,2.6,-2.15,-.1,.97],nose:[2.15,4.8,2.85,.0],mouth:[3.8,-.03],detail:'cheeks',frame:[1.045,1.01]}
 ]
 function modelFor(look){
  const index=Number(look?.model)
  return look?.model!=null&&Number.isInteger(index)&&index>=0&&index<models.length?index:Number(look?.face)===1?1:0
 }
 const headFrames=[[1,1],[.89,1.04],[1.13,1.03],[.97,1.06],[1.13,.93],[.92,1.08],[1.11,.98],[.95,1.1],[.98,.90],[1.06,1.005]]
 function sprite(hair,skin,cloak,style,model,weapon,level,charm,lining,temper,side,back,walk,bob,wind,strike,blink,job,bust=false,worn={}){
  const scale=bust?15:3, layer=document.createElement('canvas')
  layer.width=(bust?29:W)*scale;layer.height=(bust?29:H)*scale
  const cc=layer.getContext('2d')
  cc.setTransform(scale*.88,0,0,scale,(bust?14.5:O)*scale,(bust?83:F)*scale)
  cc.lineJoin='round';cc.lineCap='round'
  const C=ramp(cloak,'#101b24','#d8d8bd'),B=ramp(hair,'#201921','#ddd2af'),S=ramp(skin,'#542f34','#f6e3c5')
  const D=leather,M=metal,R=red,G=gold,J=gems[weapon]||gems.steel,T=level>=6?G:level>=3||job==='warrior'?M:D
  const robes=job==='mage'||job==='necromancer'
  const burial=job==='necromancer'
  const cloth=burial?['#17181d','#21232a','#2e3037','#43434a','#646167']:
    job==='mage'?['#3a1823','#54202b','#742c36','#904047','#ab5859']:
    job==='bard'?ramp(mix(cloak,'#a59270',.69),'#241d24','#e0cca5'):
    ['#281c1c','#352625','#50372d','#704d38','#907257']
  const bone=['#7a746f','#88827b','#aaa397','#cec7b8','#e3daca']
  const binding=['#30213c','#453253','#634572','#84658b']
  const travellingCloak=!!(lining||worn.chest?.rarity>=2)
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
   const hose=job==='warrior'?cloth:['#202127','#303139','#3d3e43','#545050']
   p(hose[1],sign*4-4,-33+bob,sign*4+4,-33+bob,knee+4,ky,x+3,y-4,x-3,y-4,knee-4,ky)
   p(hose[3],sign*4-3,-32+bob,sign*4,-29+bob,knee-1,ky+1,knee-3,ky-2)
   p(hose[2],knee-3,ky-2,knee+1,ky,x,y-7,x-3,y-5)
   l(hose[2],knee-3,ky-7,knee+2,ky-4,.72)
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
   l(D[3],-2,-7,2,-6,.72)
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
   if(!robes)return
   at(0,bob)
   const drift=wind*.62-walk*.3
   // The longer cut shows boots beneath the ragged hem in every orientation.
   p(ink,-10,-49,11,-48,10,-35,15+drift,-11,12+drift,-7,8+drift,-9,4+drift,-6,0+drift,-10,-6+drift,-5,-9+drift,-9,-16+drift,-8,-12,-29)
   p(cloth[2],-9,-48,9,-47,9,-34,14+drift,-11,11+drift,-9,8+drift,-11,4+drift,-8,0+drift,-12,-6+drift,-7,-9+drift,-10,-15+drift,-9,-11,-29)
   p(cloth[3],-8,-45,-2,-44,-3,-30,-7+drift,-12,-13+drift,-9,-10,-33)
   p(cloth[1],4,-45,8,-42,9,-34,13+drift,-12,8+drift,-13,4+drift,-9,2,-25)
   p(cloth[0],-2,-42,1,-42,-1,-29,1+drift,-13,-4+drift,-10,-3,-27)
   l(cloth[4],-8,-26,-10+drift,-14,.8)
   l(cloth[1],-12+drift,-9,-9+drift,-11,.85)
   if(burial){
    p(bone[2],-1,-47,5,-46,3,-32,4+drift,-12,2+drift,-13,0+drift,-10,-1,-26)
    p(bone[3],.5,-44,2.5,-43,1.25,-30,2.3+drift,-15,.4+drift,-14)
    p(binding[2],-8,-37,8,-35,9,-33,-8,-34)
    p(binding[1],7,-36,10,-34,10+drift,-17,7+drift,-19,5+drift,-17)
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
   p(ink,-12,-53,-8,-59,8,-58,12,-52,8,-40,10-lean,-33,-11-lean,-33,-9,-42)
   p(cloth[1],-11,-54,-7,-58,8,-57,11,-52,7,-40,9-lean,-33,-10-lean,-34,-8,-42)
   p(cloth[3],-10,-53,-7,-57,-3,-57,1,-47,-3-lean,-35,-8-lean,-35)
   p(cloth[2],-3,-57,6,-56,9,-52,4,-49,1,-47)
   p(cloth[2],1,-47,8,-50,6,-42,4-lean,-34,-3-lean,-35)
   if(!robes){
    p(ink,-9-lean,-38,8-lean,-37,8-lean,-34,-9-lean,-35)
    l(D[3],-8-lean,-37,7-lean,-36,1.2)
    if(job==='warrior'){
     l(cloth[4],-7,-56,-1,-46,.76)
     l(cloth[1],-1,-46,6,-51,.76)
     l(cloth[4],-7,-42,4,-41,.8)
    }else{
     p(cloth[2],-9-lean,-35,8-lean,-34,12-lean,-25,4-lean,-28,-4-lean,-26,-11-lean,-27)
     p(cloth[3],-7-lean,-34,-1-lean,-34,-5-lean,-28,-9-lean,-28)
     p(cloth[0],.5-lean,-34,3-lean,-33,6-lean,-27,2-lean,-28)
    }
   }else if(burial){
    p(bone[3],-7,-57,-3,-58,5,-54,4,-49,-2,-49)
    p(bone[2],-2,-51,3,-52,6,-47,3-lean,-38,-1-lean,-38)
    p(binding[2],-8-lean,-39,7-lean,-38,8-lean,-35,-8-lean,-36)
   }else{
    p(cloth[4],-9,-55,-4,-58,4,-54,7,-51,1,-51)
    p(cloth[0],-4,-56,4,-53,6,-52,1,-53)
    l(cloth[4],-8-lean,-38,7-lean,-37,1.12)
   }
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
   if(job==='warrior'){
    l(ink,-10,-54,5-lean,-37,2.4)
    l(D[3],-9,-54,5-lean,-37,1.3)
    r(D[4],-1-lean,-36,3,2)
   }
   if(charm&&charm!=='hare'){
    at(0,bob)
    r(G[2],7,-34,1,5);stud(7,-28,2.3,charm==='oak'?gems.thorn:charm==='wolf'?M:gems.frost)
   }
  }
  function arm(sign){
   const left=sign===-1,shoulder=sign*(side?9:11)+lean,elbow=sign*15+lean-sway*sign
   const wrist=sign*((left?13:17)+round(power*5))+lean-(side?1:0)*sign*walk
   const hy=-34+(left?-3:-round(9*power))+round(walk*sign*.62)
   at(0,bob)
   const cuffX=wrist+(elbow-wrist)*.25,cuffY=hy+(-46-hy)*.25
   p(ink,shoulder-4,-55,shoulder+4,-56,elbow+3,-46,cuffX+3,cuffY,cuffX-3,cuffY,elbow-3,-45)
   p(cloth[2],shoulder-3,-54,shoulder+3,-54,elbow+2,-46,cuffX+2,cuffY,cuffX-2,cuffY,elbow-2,-45)
   p(cloth[3],shoulder-2,-54,shoulder+1,-53,elbow-1,-46,cuffX-1,cuffY)
   l(burial?bone[2]:cloth[4],cuffX-2,cuffY-1,cuffX+2,cuffY-1,1)
   l(ink,cuffX-1,cuffY-1,wrist-1,hy-1,4)
   l(S[2],cuffX-1,cuffY-1,wrist-1,hy-1,2.5)
   at(shoulder,bob-54)
   if(worn.chest?.material==='plate'){
    const {tone:q,trim:t}=dye(worn.chest)
    p(q[2],-5,-2,-2,-4,3,-4,5,0,5,3,0,5,-5,2)
    p(q[3],-5,-1,-2,-4,2,-4,4,-2,0,2,-5,1)
    l(q[4],-4,-2,-1,-4,1.3)
    l(t[4],-5,1,0,4);l(t[3],0,4,5,2)
    if(worn.chest.rarity>0)stud(0,0,2,t)
   }
   at(wrist,hy+bob)
   p(ink,-2.8,-3,1.6,-3.3,3,0,2,3,-2,2.7)
   p(S[3],-1.9,-2,1.1,-2.3,2,0,1.35,2,-1.7,1.7)
   r(S[4],-.9,-.5,1.5,1.1)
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
  // A raised heel and the back of each garment make the north pose readable.
  function rearLeg(sign){
   const stride=sign*walk
   const lift=Math.max(0,stride)*1.05
   const x=sign*(side?5:7)+stride*(side?.52:.18),y=-lift
   const hip=sign*4,knee=x+stride*.22,ky=y-18+lift*.44
   const q=worn.legs?dye(worn.legs).tone:(job==='warrior'?cloth:M)
   at(0,bob)
   p(ink,hip-4.7,-36,hip+4.7,-36,knee+4.4,ky,x+3.9,y-2,x-4.1,y-2,knee-4,ky)
   p(q[1],hip-3.9,-35,hip+3.8,-35,knee+3.5,ky,x+3.1,y-4,x-3.2,y-4,knee-3.1,ky)
   p(q[2],hip-2.8,-34,hip+.1,-35,knee+.2,ky-2,x+.3,y-5,x-2.6,y-5,knee-2.8,ky)
   l(q[3],knee-2.35,ky-2,x-2.25,y-6,.65)
   const boot=worn.feet?dye(worn.feet).tone:D
   at(x,y+bob)
   p(ink,-3.65,-11,3.45,-11,3.8,-2.5,3.05,.1,-2.82,.1,-3.85,-2)
   p(boot[1],-2.8,-10,2.7,-10,3,-2.4,2.25,-.9,-2.5,-.9,-2.9,-2.65)
   p(boot[2],-2.5,-9.9,.65,-9.9,.1,-6.6,2.55,-2.2,-2.55,-2.5)
   l(boot[3],-1.9,-9.6,-1.8,-4,.72)
   l(boot[0],-2.9,-2.25,2.5,-2.2,.83)
  }
  function rearTorso(){
   at(lean,bob)
   const shape='M-12.2 -54 L-7.5 -58.8 L-.7 -59.4 L8 -58.7 L12.2 -54.3 L9.3 -45.6 L8.4 -36.6 L10.5 -32.7 L-10.6 -32.7 L-8.1 -38 L-9.3 -45.6Z'
   const equipped=worn.chest?dye(worn.chest):null
   const q=equipped?.tone||cloth
   if(robes){
    const drift=wind*.65-walk*.42
    p(ink,-9.2,-39,8.9,-39,11.2,-25,15+drift,-9,9+drift,-8.5,7+drift,-5.5,2+drift,-8.4,-2+drift,-7.2,-6+drift,-10,-12+drift,-6.5,-14.6+drift,-9.3,-11,-24)
    p(cloth[2],-8.3,-38,8.1,-38,10.25,-25,14.2+drift,-9.6,8.6+drift,-9.15,6.8+drift,-6.5,2.2+drift,-9.15,-2+drift,-7.9,-6.2+drift,-10.8,-12+drift,-7.5,-13.8+drift,-9.5,-10.1,-24)
    p(cloth[3],-7.7,-37,-2.5,-34,-4.4,-20,-8+drift,-12,-12.2+drift,-8.6,-10.05,-22)
    p(cloth[1],1,-37,8.1,-37,13.7+drift,-10.2,8+drift,-10.2,3.45+drift,-10.9,2.2,-22)
    p(cloth[0],-1,-34,1.2,-33,3+drift,-10.8,1.4+drift,-8,-1.3+drift,-8.8,-3.5+drift,-11,-1.7,-25)
    l(cloth[3],1.3,-29,4+drift,-14,.66)
    if(burial){
     p(bone[1],-8,-34,-4.7,-34,-7.5,-20,-10.4+drift,-11,-11.1+drift,-15)
     p(binding[2],7.6,-37,10,-35,10+drift,-19,8+drift,-16,6.3+drift,-22)
     p(binding[3],7.1,-35,8.7,-35,8.2+drift,-20,7.1+drift,-22)
    }
   }else if(job==='bard'){
    p(ink,-8.8,-37,8.8,-37,11.8,-24.9,5.5,-26.6,-1.5,-25.4,-7.2,-24.8,-11.3,-27)
    p(cloth[2],-8,-36.2,8,-36.5,10.5,-26,5.3,-27.5,-1.1,-26.2,-7.3,-25.6,-10.5,-27)
    p(cloth[3],-8.5,-32,-1.5,-34,-4.3,-27,-9.7,-27.4)
    p(cloth[1],1,-35,3.2,-35,4.6,-27.1,-.8,-26.7)
   }
   cc.save();cc.translate(lean,bob)
   paint(shape,q[1],ink,1.15)
   cc.restore()
   p(q[3],-11.7,-53.8,-7.1,-58,-3.4,-56.3,-1,-49.6,-5.2,-46.4,-9.1,-47.1)
   p(q[2],-3.4,-56.3,.4,-56.4,6.3,-57.8,10.6,-53.3,8.4,-46.6,4.1,-46.2,-1,-49.6)
   p(q[2],-8.7,-46.8,-1,-49.6,.15,-43.6,-3.7,-35.6,-8.6,-33.9)
   p(q[0],-1,-49.6,1,-50,1.2,-42.2,-.55,-34.2,-3.2,-34.5,-.6,-42.3)
   p(q[2],1.2,-42.2,5.2,-45.5,8.3,-45.6,8.4,-37.3,9.4,-33.9,.12,-33.9)
   l(q[3],-8.2,-44.65,-6.2,-37.4,.83)
   if(equipped?.plate){
    l(q[4],-8.35,-52.3,-3.2,-49.45,.85)
    l(q[4],5.8,-50.9,8.9,-53.35,.71)
    l(equipped.trim[3],-8.15,-48,-2,-45.6,.74)
    l(q[0],1.2,-45.5,8.45,-47.6,.72)
    l(q[0],-7.62,-40.55,7.8,-40.55,1.02)
   }else if(burial){
    p(bone[2],-8.15,-57.95,-3,-58.7,1.7,-56.8,7.2,-58,8.8,-56,2.4,-52.4,-2.6,-52.6,-8.75,-55.5)
    p(bone[3],-8.15,-57.95,-3,-58.7,1.6,-56.85,-3.65,-54.7,-8.75,-55.5)
    l(binding[2],-8.6,-37.5,7.95,-36.45,1.55)
   }else if(job==='mage'){
    l(q[4],-7.9,-56.5,-2.45,-53.95,1.1)
    l(q[3],-2.45,-53.95,7.8,-56.35,1.1)
    l(q[4],-7.4,-37.45,7.15,-36.6,.88)
   }else if(job==='warrior'){
    l(q[4],-7.2,-52.2,-2.6,-49,.74)
    l(q[4],-8.15,-37.1,7.85,-36.7,1.24)
    for(let i=-7;i<=7;i+=3.5)l(q[3],i,-36.95,i+.55,-36.1,.57)
   }else{
    l(q[3],-8.28,-37.24,8.28,-36.37,.9)
    l(q[4],-7.15,-55,-2.15,-52.7,.79)
   }
  }
  function rearArm(sign){
   const swing=sign*walk*.56,shoulder=lean+sign*(side?8.8:10.7)
   const elbow=lean+sign*(side?10:13.4)+swing*.25,ey=-45+swing*.24
   const grip=lean+sign*(side?12:15)+swing
   const gy=-35+swing-(sign>0?power*13:0)
   const sleeve=worn.chest?dye(worn.chest).tone:cloth
   at(0,bob)
   p(ink,shoulder-3.9,-56,shoulder+3.9,-55,elbow+3.6,ey,grip+3.1,gy-.65,grip-2.8,gy-.65,elbow-3.37,ey)
   p(sleeve[2],shoulder-3.3,-55.25,shoulder+3.2,-54.3,elbow+2.9,ey,grip+2.5,gy-1.25,grip-2,gy-1.3,elbow-2.72,ey)
   p(sleeve[3],shoulder-3.1,-55.25,shoulder-.55,-54.8,elbow+.25,ey,grip-.15,gy-2,grip-1.8,gy-1.4,elbow-2.72,ey)
   if(worn.chest?.material==='plate'){
    const {tone:q,trim:t}=dye(worn.chest)
    at(shoulder,-53.8+bob)
    p(q[1],-4.9,-1.95,-1.1,-5,3.95,-4.25,5.8,-.15,5.2,2.75,-.2,4.3,-4.9,1.9)
    p(q[3],-4.4,-1.3,-1,-4.3,3.4,-3.7,4.9,-.5,-.2,2.4)
    l(t[4],-3.95,.9,0,2.8,.89)
   }
   at(grip,gy+bob)
   p(ink,-2.6,-2.8,2,-2.7,2.9,-.55,2.25,2.9,-1.75,2.3,-2.6,.7)
   p(worn.hands?dye(worn.hands).tone[2]:S[2],-1.8,-1.8,1.85,-1.9,2.14,-.2,1.55,2,-1.45,1.55)
   if(sign>0)blade()
  }
  function blade(){
   let an=strike?(back?-2.9+2.55*strike/11:side?-2.4+4.2*strike/11:-1+3.3*strike/11):1.02
   const c=Math.cos(an),s=Math.sin(an),u=(d,w)=>[c*d-s*w,s*d+c*w]
   function line(k,a,b,i,j,n){l(k,...u(a,b),...u(i,j),n)}
   if(back&&job==='bard'){
    l(ink,1,1,11,-15,3.4);l(D[3],1,1,11,-15,2.3)
    p(ink,-5,2,-2,-2,3.8,-3,7.8,-1,9,5,5.2,10.2,-1.55,9,-5.5,6)
    p(D[3],-4.4,2,-1.65,-1.4,3.55,-2.35,7.2,-.68,8.35,4.8,4.92,9.4,-1.25,8.3,-4.8,5.5)
    p(D[4],-3.6,1.5,-1,-.82,3.6,-2.05,5.7,-.8,1.35,.52,-1.9,6,-3.95,5.9)
    p(D[2],4.85,-.8,7,.1,8.25,4.94,4.86,9.2,1.67,8.3,2.9,4.05)
    l(D[1],-2.31,5.35,2.55,-1.12,.65);l(D[2],.26,7.2,4.23,-.7,.57)
    l(D[4],8.68,-12.8,11.6,-15.65,.79)
    if(weapon!=='steel'){stud(10.5,-14.73,1.8,J);l(J[3],2.8,8.3,6.7,6,.8)}
    return
   }
   if(weapon==='steel'&&!temper){
    if(job==='warrior'){
     line(ink,-3,0,3,0,2.6);line(D[3],-3,0,3,0,1.46)
     p(ink,...u(2,2),...u(2,-2),...u(16,-1.45),...u(21,0),...u(16,1.45))
     p(M[3],...u(3,1.3),...u(3,-1.3),...u(16,-.8),...u(20,0),...u(15,.8))
     line(M[5],4,-.4,18,0,.62);line(M[2],2,-3,2,3,1.55)
    }else if(job==='bard'){
     l(ink,0,3,11,-13,3.4);l(D[3],0,3,11,-13,2)
     p(ink,-5,2,-2,-2,3,-3,7,-1,9,5,5,10,-1,9,-5,6)
     p(D[4],-4,2,-1,-1,3,-2,6,-.25,8,5,4,9,-1,8,-4,5)
     p(D[3],-4,5,-1,7,4,8,8,5,4,9,-1,9)
     r(D[1],1,2,2.5,2)
     l(bone[2],2,5,11,-12,.64)
    }else{
     const tip=job==='mage'?D[4]:bone[2]
     l(ink,-2,17,6,-29,3.1)
     l(job==='mage'?D[3]:'#645a56',-2,17,6,-29,1.8)
     l(tip,2,-8,6,-29,.76)
     p(tip,5,-27,6,-30,7.4,-29,6.4,-26)
     if(burial){l(binding[2],4,-23,7,-22,1.7);l(bone[2],3.8,-26,7,-25,1.2)}
    }
    return
   }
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
  // Portraits and field poses use one set of profile and lighting planes.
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
   cc.save();cc.translate(lean,bob-71.5);cc.scale(.58,.64)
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
   const {bones,eyes,nose,mouth,detail}=models[model]
   const [temple,cheek,jaw,chin,end]=bones
   const [spacing,eyeWidth,eyeY,tilt,brow]=eyes
   const [noseWidth,noseEnd,profile,hook]=nose
   const [lipWidth,lipTilt]=mouth
   const [hw,hh]=headFrames[model]
   const light=mix(skin,'#f2d7ae',.37)
   const half=mix(skin,'#865a48',.24)
   const warm=mix(skin,'#9a614c',.29)
   const shadow=mix(skin,'#573a3e',.55)
   const deep=mix(skin,'#352a30',.79)
   const strand=mix(hair,'#c5a07d',.25)
   const roots=mix(hair,'#271f23',.64)
   const mouthShade=mix(shadow,'#592e32',.42)
   cc.save()
   cc.translate(lean*.94+(side?1.2:0),bob-69.65)
   cc.scale(.49*(hw*.62+.38),.53*(hh*.64+.36))
   // Small washes follow the form of the forehead, cheek and eye socket.
   function glaze(x,y,rx,ry,color,strength,angle=0){
    cc.save()
    cc.translate(x,y)
    cc.rotate(angle)
    cc.scale(rx,ry)
    const wash=cc.createRadialGradient(0,0,0,0,0,1)
    wash.addColorStop(0,color)
    wash.addColorStop(1,color+'00')
    cc.globalAlpha*=strength
    oval(0,0,1,1,wash)
    cc.restore()
   }
   const hairWash=wash(-11,-13,10,7,strand,hair,roots)
   const skull=side
    ?'M-12 5 C-16 -5 -12 -14 -5 -16 C3 -20 11 -15 11 -8 Q10 1 3 9 Q-5 13 -12 5Z'
    :`M${-temple-2} 6 C${-temple-6} -3 ${-temple-3} -14 -5 -16 C5 -20 ${temple+4} -14 ${temple+2} -4 Q${temple+2} 4 ${jaw} 10 Q-1 14 ${-jaw} 10Z`
   paint(skull,hairWash,roots,.65)
   if(back){
    for(let i=-2;i<=2;i++){
     const x=i*3.5
     stroke(`M${x-2} -13 Q${x+2} -10 ${x+3} -5 Q${x+4} .5 ${x+2} 5`,strand+'73',.48)
    }
    if(worn.head)helm(worn.head)
    cc.restore()
    return
   }
   const earX=side?-7.8:-cheek
   function ear(x){
    cc.save()
    cc.translate(x,1.3)
    const inner=wash(-2,-3,1,4,light,half,shadow)
    paint('M1 -3 C-2.6 -4 -3.2 -1.9 -2.1 .5 Q-1.6 3.5 .7 3.8 Q2.1 2.8 1 -3Z',inner,shadow,.4)
    glaze(-.65,.9,1.05,2.2,deep,.45,-.24)
    stroke('M-1.5 .2 Q-2 -1.9 -.5 -2.3',light+'9e',.35)
    cc.restore()
   }
   if(!side){ear(earX);ear(cheek)}
   const chinY=end-.35
   const lipY=Math.min(end-3.1,noseEnd+3)
   const face=side
    ?`M-9 -6 C-7 -12 2 -14.2 7 -10 C8.6 -8.4 8.05 -4.7 ${8.6+hook*.3} -2.3 Q${8.9+hook*.6} .2 ${8+profile} ${noseEnd-1.1} Q${8+profile*1.07} ${noseEnd-.12} 9.25 ${noseEnd+.18} Q7.8 ${noseEnd+.6} 8.25 ${lipY-1} Q10 ${lipY-.35} 8.5 ${lipY+.6} Q9.2 ${lipY+1.3} 8.1 ${lipY+1.9} Q8.4 ${end-1.6} 5 ${chinY} Q1 ${end+.7} -4 ${end-2.25} Q-7.6 ${end-4} -8.2 5 Q-11 .1 -9 -6Z`
    :`M${-temple} -6.7 C${-temple+.6} -13 -3 -14.2 1 -13.2 Q7 -13 ${temple} -6.5 Q${cheek+.7} -2 ${cheek-.45} 3.4 Q${cheek-.9} 6 ${jaw} ${end-4.3} Q${jaw-1} ${end-1.6} ${chin} ${chinY} Q0 ${end+1} ${-chin} ${chinY} Q${-jaw+1} ${end-1.75} ${-jaw} ${end-4.3} Q${-cheek-.8} 4 ${-cheek+.1} 0 Q${-temple-.35} -3 ${-temple} -6.7Z`
   paint(face,wash(-9,-11,10,end,light,skin,half,shadow),shadow,.48)
   cc.save()
   cc.clip(new Path2D(face))
   const cheekShade=wash(-4.8,2,8.4,5,shadow+'00',shadow+'38',deep+'81')
   paint(`M${cheek+1} -.9 L5.4 1.4 L3.95 4.3 L5.85 8.9 L${chin} ${chinY} L14 16Z`,cheekShade,null)
   paint(`M${-cheek} 2.05 Q-6.8 .98 -4.46 1.55 L-2.95 3.65 L-5.92 5.54 L${-cheek} 4.75Z`,
    wash(-8,2,-4,6,light+'20',light+'68',light+'00'),null)
   paint('M-12 -8 L-7.05 -13.2 L1.5 -14.2 Q-1.26 -10.4 -2.49 -5.1 L-7.54 -4.13Z',
    wash(-8,-12,.35,-4,light+'54',light+'39',light+'00'),null)
   glaze(-3.9,-7,8.1,5.6,light,.62,-.2)
   glaze(-1.8,12.9,5,2.3,light,.34)
   glaze(-1.5,end+1.2,10,3,deep,.66)
   glaze(cheek-.6,1.3,4.1,10.7,shadow,.77,-.2)
   glaze(-cheek+.9,7.1,4.6,5.1,shadow,.49,.34)
   glaze(-4.8,3.3,4.2,2.3,light,.49,-.25)
   glaze(side?4.4:5.2,4.1,3.5,2.2,warm,.45,.27)
   glaze(-4.6,5.3,4.5,3.1,warm,.42,.33)
   // Sockets recede into the same wash as the brow and the nose bridge.
   for(const sign of side?[-1]:[-1,1]){
    cc.save()
    cc.translate(side?4.4:sign*spacing,eyeY)
    cc.rotate(sign*tilt*.64)
    const width=eyeWidth*(side?.92:.95)
    const open=detail==='hooded'?.56:.73
    glaze(.1,-.6,width+1.65,2.5,deep,.64)
    glaze(.1,-2.2,width+1.35,1.25,shadow,.57)
    glaze(-.6,-2.75,width+.6,.83,light,.35,.06)
    glaze(.25,1.25,width+1.25,1.1,warm,.58,.1)
    const lid=`M${-width} 0 Q${-.9-width*.12} ${-open-1} .28 ${-open} Q${width*.7} ${-open+.12} ${width} -.04`
    if(!blink){
     const eye=wash(-width,-1,width,.5,shadow,mix(light,'#a69b91',.49),mix(light,'#c8bbae',.49),warm)
     paint(lid+` Q.3 ${open+.54} ${-width} 0Z`,eye,null)
     oval(side?.44:.07,-.25,.75,.73,'#4c4940')
     oval(side?.47:.09,-.27,.46,.57,'#352e2a')
     if(bust)oval(side?.31:-.06,-.50,.15,.11,'#d1c2ab')
     stroke(lid,deep,.55)
    }else stroke(`M${-width} -.04 Q-.4 .35 ${width} -.12`,shadow,.52)
    const browWidth=width+.33
    paint(`M${-browWidth} -2.3 Q-.1 ${-2.35-brow*.62} ${browWidth} -2.39 Q.35 -2.15 ${-browWidth+.38} -1.94Z`,mix(roots,shadow,.22),null)
    cc.restore()
   }
   const noseX=side?7.75:.04
   glaze(noseX+noseWidth*.92,noseEnd*.40,noseWidth+1.06,noseEnd*.85,shadow,.62,-.19)
   glaze(noseX-.52,noseEnd*.18,1.4,noseEnd*.9+1.9,light,.62,-.12)
   glaze(noseX-.28,noseEnd-.6,noseWidth+.36,1.53,light,.48,-.12)
   glaze(noseX,noseEnd+.67,noseWidth+1.04,.88,deep,.45)
   oval(noseX-noseWidth*.51,noseEnd+.03,.48,.35,deep+'cf')
   if(!side)oval(noseX+noseWidth*.49,noseEnd-.05,.43,.29,deep+'bf')
   const lipX=side?7.2:.05
   glaze(lipX,lipY-1.3,.65,1.19,shadow,.40)
   glaze(lipX+.02,lipY+1.62,lipWidth+.61,.8,deep,.40)
   if(['stubble','beard','age','moustache'].includes(detail)){
    const facialHair=mix(roots,shadow,.33)
    const beard=detail==='beard'
    const age=detail==='age'
    if(beard){
     paint(`M${-cheek-.5} 3 Q${-jaw+1} 8 -3 ${lipY-1.45} Q-.4 ${lipY-2} 2.45 ${lipY-1.4} Q${jaw-1} 8 ${cheek+.5} 3 L14 18 L-14 18Z`,wash(-8,6,5,end,strand+'91',roots,facialHair),null)
     glaze(lipX,lipY,lipWidth+.52,1.32,half,.86)
    }else if(age)glaze(lipX,lipY+3,2.2,2.45,facialHair,.78)
    if(detail==='moustache'||beard){
     paint(`M${lipX-3.7} ${lipY+.1} Q${lipX-2} ${lipY-1.94} ${lipX} ${lipY-1.28} Q${lipX+2.6} ${lipY-2.12} ${lipX+3.85} ${lipY+.18} Q${lipX+1.4} ${lipY-.13} ${lipX} ${lipY-.65} Q${lipX-2} ${lipY-.12} ${lipX-3.7} ${lipY+.1}Z`,wash(-3,lipY-1,3,lipY+1,strand,facialHair),null)
    }
    for(let i=0;i<69;i++){
     const x=(i*59%197)/12-8.1,y=5+(i*67%91)/9.6
     if(y<lipY+1.9&&Math.abs(x)<lipWidth+.75)continue
     if(age&&Math.abs(x)>2.7||detail==='moustache')continue
     const grain=beard?strand+'66':facialHair+'55'
     stroke(`M${x} ${y} l.10 ${beard?.58:.26}`,grain,.18)
    }
   }
   cc.save()
   cc.translate(lipX,lipY)
   const lipScale=side?.60:1
   cc.scale(lipScale,1)
   const upper=mix(skin,'#814f48',.46),lower=mix(skin,'#c69378',.39)
   paint(`M${-lipWidth} ${lipTilt} Q-1.1 -1.09 0 -.58 Q1.12 -.95 ${lipWidth} ${lipTilt-.18} Q.06 .49 ${-lipWidth} ${lipTilt}Z`,wash(0,-1,0,.47,half,upper,mouthShade),null)
   paint(`M${-lipWidth} ${lipTilt} Q-.18 .5 ${lipWidth} ${lipTilt-.18} Q1.32 1.25 -.13 1.2 Q-1.82 1.17 ${-lipWidth} ${lipTilt}Z`,wash(0,.16,0,1.2,upper,lower,warm),null)
   stroke(`M${-lipWidth+.46} ${lipTilt+.11} Q-.93 .31 .16 .22 Q1.34 .31 ${lipWidth-.41} ${lipTilt-.09}`,mouthShade,.30)
   cc.restore()
   if(detail==='freckles'){
    for(let i=0;i<23;i++){
     const x=(i*29%119)/7.6-7.8,y=1.9+(i*13%47)/14.5+Math.abs(x)*.07
     if(side&&x<.8)continue
     oval(x,y,.13+(i%3)*.05,.14,shadow+'84')
    }
   }
   if(detail==='scar'){
    stroke('M-8.4 -1.9 Q-6.85 .15 -7.65 2.4 L-7.2 5.45',light+'a3',.47)
    stroke('M-8.14 -1.68 Q-6.57 .23 -7.38 2.64 L-6.95 5.38',shadow+'a4',.21)
   }
   if(detail==='age'||detail==='hooded'||detail==='smile'){
    const fold=detail==='age'?shadow+'8f':shadow+'5c'
    stroke('M-7.4 2.65 Q-6.15 3.8 -5.35 3.7 M5.25 3.76 Q6.35 3.55 7.25 2.75',fold,.32)
    stroke('M-5.3 5.8 Q-6.65 7.06 -5.6 8.65 M5.7 6.05 Q6.7 7.37 5.81 8.59',fold,.29)
   }
   cc.restore()
   if(side)ear(-7.4)
   // Hair is lit as a layered mass, with a few fine strokes along its grain.
   const cuts=[
    'M-12 .8 C-16 -7 -11 -15 -5 -16 C-.5 -19 8 -16.3 11 -12.4 Q14 -7 10.9 -3 L9 -5.8 Q7.3 -7.8 6.6 -10.4 C1.8 -8 -.5 -4.7 -6.7 -5.4 L-10 -2.35Z',
    'M-12 10 C-16 2 -15 -8 -11 -13 C-6 -18 6 -18 12 -12 Q16 -5 12.7 8 L11.1 10.7 C11.9 4.3 10 -4.2 7.2 -7.6 Q5.1 -8.1 2.8 -11.1 Q-1.1 -6.9 -5.4 -6.4 C-8.6 -4.6 -9.2 2.5 -9.95 6.1Z',
    'M-11 -1.2 C-14 -7 -11.5 -11.9 -7 -14 Q-2.4 -17 4 -15.75 C9.3 -15 13 -12.5 13 -8 L11.7 -3.3 L9.3 -6.2 Q7.5 -8.3 4.2 -6.5 Q.4 -7.1 -2.4 -6.35 Q-7.8 -6.7 -10 -3.3Z',
    'M-12 1.2 C-15.7 -4 -14 -11.75 -9 -14.6 C-4 -18.1 4.8 -18.3 10.7 -12.6 Q14.1 -8.9 11.8 -3 L9.7 -5.1 Q4.15 -7.2 3.2 -10.5 C-1.7 -8.4 -6.9 -6.9 -8.7 -4.22 L-10.6 -1.8Z'
   ]
   const cut=new Path2D(cuts[style]||cuts[0])
   cc.save()
   if(side){cc.translate(-.75,0);cc.scale(.96,1)}
   paint(cut,hairWash,roots,.48)
   cc.clip(cut)
   glaze(-4.4,-13,8.2,4.4,strand,.55,-.31)
   glaze(8.7,-5,6.2,6.9,roots,.61)
   paint('M-13 -7 Q-8.15 -16.1 2.5 -16.4 C-.1 -14.7 -.72 -11.8 -5.9 -10.1 L-8.94 -6Z',
    wash(-8,-14,-1,-6,strand+'99',strand+'53',roots+'00'),null)
   paint('M10.3 -13.2 Q6.5 -15.6 1.72 -16.4 Q4.52 -14.5 5.99 -11.8 L10.16 -9 L12.91 -6.1Z',
    wash(4,-15,11,-8,strand+'72',hair+'45',roots+'2e'),null)
   for(let i=0;i<9;i++){
    const x=-11.6+i*1.42
    stroke(`M${x} -5.2 C${x+1.6} -10.9 ${x+4.7} -13.5 ${x+7} -15.3`,strand+(i%3===0?'72':'39'),.27)
   }
   cc.restore()
   if(worn.head)helm(worn.head)
   cc.restore()
  }
  cc.save();cc.scale(.94,1.018)
  if(back){
   rearLeg(walk>0?-1:1);rearLeg(walk>0?1:-1)
   rearArm(-1)
   rearTorso()
   rearArm(1)
   if(travellingCloak){cape();ribbon()}
   at(lean,bob)
   p(S[1],-3.8,-67.5,3.9,-67.5,4.8,-60.15,1.25,-58.8,-4.3,-60.75)
   p(S[2],-3.05,-66.9,.5,-65.95,-.2,-60.15,-3.45,-60.8)
   locks()
  }else{
   if(travellingCloak)cape()
   leg(walk>0?1:-1);leg(walk>0?-1:1)
   raiment()
   if(travellingCloak)ribbon()
   locks()
   cc.save();cc.translate(lean,bob)
   paint('M-3.4 -66.8 Q-.3 -67.4 2.45 -67 L3.6 -59.1 Q2.07 -58.05 -.35 -58.45 L-3.5 -60.1Z',
     wash(-3,-60,3,-65,S[2],S[1],S[0]),S[1],.6)
   cc.restore()
   if(side)arm(-1)
   torso()
   if(!side)arm(-1)
   arm(1)
   if(travellingCloak)scarf()
   if(worn.chest?.rarity>=2)regalia()
   if(worn.chest?.material==='plate'){
    const {tone:q,trim:t}=dye(worn.chest)
    at(lean,bob)
    for(const i of [-1,1]){
     p(q[2],i*7,-56,i*12,-59,i*16,-55,i*15,-52,i*11,-51)
     p(q[4],i*7,-56,i*12,-59,i*15,-56,i*10,-55)
     l(t[4],i*8,-55,i*11,-52)
     stud(i*12,-55,1.8,t)
    }
   }
  }
  cc.restore()
  head()
  cc.globalCompositeOperation='source-atop'
  const ambient=cc.createLinearGradient(-21,-72,19,-7)
  ambient.addColorStop(0,'#dcc7a12a');ambient.addColorStop(.33,'#d5c4a009')
  ambient.addColorStop(.56,'#20283a19');ambient.addColorStop(1,'#111d3051')
  cc.fillStyle=ambient;cc.fillRect(-70,-88,140,104)
  fillLight(-10+lean,-55+bob,12,'#ffe39136')
  fillLight(-6+lean,-75+bob,7,'#e1c3a016')
  fillLight(-9,-20+bob,8,'#99b9c416')
  cc.globalCompositeOperation='source-over'
  cc.resetTransform()
  // Render a fine ink contour outside the entire figure.
  const rim=document.createElement('canvas');rim.width=layer.width;rim.height=layer.height
  const g=rim.getContext('2d')
  for(const [x,y] of [[1,0],[0,-1],[0,2],[-1,0]])g.drawImage(layer,x,y)
  g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,rim.width,rim.height)
  g.globalCompositeOperation='source-over';g.drawImage(layer,0,0)
  if(!bust)Triumph.shade(rim,job)
  return bust?HiBit.bake(rim,56):HiBit.bake(rim,84,61)
 }
 function draw(c,x,y,t=0,moving=false,dir=Math.PI/2,attack=0,appearance={},gear={},height=46){
  const {hair='#80412a',skin='#e99d68',cloak='#168471',style=0}=appearance||{}
  const model=modelFor(appearance)
  const {weapon='steel',level=1,charm='',lining=0,temper=0}=gear||{}
  const dx=Math.cos(dir),side=Math.abs(dx)>.78,back=Math.sin(dir)<-.58
  const phase=Math.floor(t*22)%12
  let walk=moving?[0,2,4,5,4,2,0,-2,-4,-5,-4,-2][phase]:0
  const bob=moving?[0,-.5,-1,-.5,0,0,0,-.5,-1,-.5,0,0][phase]:0
  let wind=round(Math.sin(t*(moving?11:4))*1.5),swing=attack>0?clamp(1,10,round(attack*10)):0
  const args=[hair,skin,cloak,+style,model,weapon,level,charm,lining,temper,side,back,walk,bob,wind,swing,t%4.3>4.17,gear?.job||'warrior']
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
  c.translate(x,y)
  c.scale(...models[model].frame)
  const z=height/80
  if(dx<-.01)c.scale(-1,1)
  c.imageSmoothingEnabled=false
  c.fillStyle='#1713274d'
  c.beginPath();c.ellipse(0,0,18*z,4*z,0,0,7);c.fill()
  c.drawImage(cache.get(key),-round(O*z),-round(F*z),round(W*z),round(H*z))
  c.restore()
 }
 function bust(look,gear,blink){
  return sprite(look.hair,look.skin,look.cloak,+look.style,modelFor(look),gear.weapon||'steel',gear.level||1,gear.charm||'',gear.lining||0,gear.temper||0,false,false,0,0,0,0,blink,gear.job||'warrior',true,gear.worn||{})
 }
 return {draw,bust,models,modelFor}
})();
