// Reusable stonework for the quarry, cells and exile seal.
function ruin(c,type,x,y,t=0,active=false){
 const ink='#201c31',plum='#41374e',iron='#494860',pewter='#8792a2',pale='#cdd0bf',rust='#ac5d3d',gold='#ffc058',sun='#fff5af'
 const rocks=['#343049','#4c455e','#6b6176','#8b7b87','#ac9690','#d1b295','#efd3ab','#ffe2b2']
 let ctx=c
 const r=(a,b,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.floor(a),Math.floor(b),w,h)}
 const dot=(a,b,color)=>r(a,b,1,1,color)
 const diamond=(a,b,w,color)=>{for(let j=-w;j<=w;j++){let u=w-Math.abs(j);r(a-u,b+j,u*2+1,1,color)}}
 c.save()
 c.translate(Math.round(x),Math.round(y))
 c.imageSmoothingEnabled=false
 if(type==='seal'){
  const phase=.5+.5*Math.sin(t*3),a=active?'#4cffe9':'#ff8f23',b=active?'#cdfff0':sun
  const glow=c.createRadialGradient(0,-15,0,0,-15,15)
  glow.addColorStop(0,active?'#39feed77':'#ff682385')
  glow.addColorStop(1,'#ff790000')
  r(-15,-30,30,30,glow)
  c.globalAlpha*=.75+phase*.25
  for(let j=0;j<72;j++){
   let theta=Math.PI*j/36
   dot(Math.round(11*Math.cos(theta)),-15+Math.round(11*Math.sin(theta)),a)
   if(j%18>3&&j%18<14)dot(Math.round(13*Math.cos(theta)),-15+Math.round(13*Math.sin(theta)),b)
  }
  for(let k of [-1,1]){
   diamond(k*11,-15,2,a);diamond(k*11,-15,1,b)
   diamond(0,-15+k*11,2,a);diamond(0,-15+k*11,1,b)
   for(let i=0;i<6;i++){
    r(k*i,-22+i,1,2,b);r(k*i,-9-i,1,2,b)
    r(k*(7-i),-20+i,1,2,a)
   }
  }
  r(0,-21,1,13,a);diamond(0,-15,2,b)
  c.restore();return
 }
 const variant=type==='wall'?Math.abs(Math.floor(x/32)*13+Math.floor(y/23)*3)%7:Number(active)
 const id=type+variant
 const cache=ruin.cache||(ruin.cache={})
 if(!cache[id]){
  const tile=type==='wall',img=document.createElement('canvas')
  img.width=tile?32:135;img.height=tile?23:65
  ctx=img.getContext('2d');ctx.translate(tile?16:67,img.height-1)
  let seed=37+variant*317
  const rand=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647)
  function rock(a,b,w,h,s){
   r(a,b,w,h,ink);r(a+1,b,w-2,h-1,rocks[s-2]);r(a,b+1,w-1,h-3,rocks[s])
   r(a+1,b,w-3,1,rocks[s+1]);r(a,b+2,1,h-4,rocks[s+1])
   r(a+w-3,b+2,2,h-4,rocks[s-1]);r(a+2,b+1,rand(w-4)+1,1,rocks[s+1])
   r(a+1,b+h-3,rand(w-4)+1,1,rocks[s-1])
   for(let i=0;i<3;i++)r(a+1+rand(w-4),b+2+rand(h-4),1+rand(2),1,rocks[s+rand(3)-1])
  }
  if(tile){
   r(-16,-22,32,23,ink)
   let split=9+rand(12)
   rock(-16,-14,split,8,3);rock(split-16,-14,32-split,8,2+rand(2))
   let q=14+rand(8)
   rock(-16,-7,q,8,2);rock(q-16,-7,32-q,8,2+rand(2))
   q=10+rand(10)
   rock(-16,-22,q,9,5);rock(q-16,-22,32-q,9,4+rand(2))
   for(let i=0;i<3;i++){
    let a=rand(30)-15,b=-21+rand(4)
    r(a,b,2,1,rocks[3]);r(a,b+1,2,1,rocks[6])
   }
   if(variant%2){
    let a=rand(17)-11
    for(let i=0;i<7;i++){
     let u=a+rand(5),v=-18+rand(7)
     r(u,v,4,3,'#264346');r(u,v,3,2,'#49734d');r(u,v,2,1,'#8ea651')
    }
   }
  }else{
   r(-67,-58,135,59,ink)
   r(-53,-51,107,48,'#151328')
   // Cool reflected light at the back of the passage.
   for(let i=-3;i<=3;i++){
    r(i*13-6,-35,12,25,'#252138')
    r(i*13-6,-35,2,25,'#312942')
    for(let j=0;j<4;j++)r(i*13-6,-34+j*6,12,1,ink)
   }
   for(let j=0;j<4;j++)r(-41-j*3,-10+j*2,83+j*6,2,rocks[Math.floor(j/2)])
   function bars(a,w){
    r(a,-52,w,50,'#20162c66')
    for(let i=a;i<a+w;i+=8){
     r(i,-53,5,51,ink);r(i+1,-53,3,50,iron);r(i+1,-51,1,46,pewter)
     r(i+1,-49,3,6,plum);r(i+1,-9,2,4,'#805043')
    }
    for(let b of [-47,-31,-11]){
     r(a,b,w,6,ink);r(a,b+1,w,3,iron);r(a,b+1,w,1,pewter)
     for(let i=a+2;i<a+w;i+=8){diamond(i,b+2,1,plum);dot(i,b+2,pale)}
    }
   }
   bars(-52,29);bars(24,29)
   for(let k of [-1,1]){
    for(let b=-53;b<-7;b+=9)rock(k*59-7,b,15,9,3+rand(3))
    rock(k*58-9,-10,19,11,3)
    r(k*20-3,-53,7,53,ink);r(k*20-2,-52,4,51,iron);r(k*20-2,-47,1,46,pewter)
   }
   if(!active){
    bars(-16,33)
    r(-17,-50,35,4,ink)
    r(-17,-6,35,5,ink)
    r(6,-30,11,12,ink);r(8,-29,6,6,pewter);r(9,-28,4,5,ink)
    r(6,-25,10,7,rust);r(6,-25,10,2,gold)
    diamond(11,-22,1,ink);r(11,-22,1,3,ink)
   }else{
    bars(-16,7)
    for(let i=-2;i<=2;i++)r(i*6,-4,5,1,rocks[3])
   }
   r(-67,-62,135,13,ink)
   for(let i=-3;i<=3;i++)rock(19*i-9,-61,19,11,4+rand(2))
   r(-67,-64,135,4,ink);r(-66,-63,133,2,rocks[6])
   rock(-11,-63,23,15,5)
   diamond(0,-57,5,plum);diamond(0,-57,3,iron);diamond(0,-57,1,pale)
   for(let k of [-1,1]){
    for(let i=0;i<9;i++){
     let u=k*(53+rand(10)),v=-60+rand(12)
     r(u,v,4,4,'#253843');r(u,v,3,2,'#3b724e');r(u,v,2,1,'#8ca64c')
    }
   }
  }
  cache[id]=img
 }
 let image=cache[id]
 c.drawImage(image,-Math.floor(image.width/2),1-image.height)
 c.restore()
}
