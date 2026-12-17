// Individual silhouettes carved at 48px. Reuse the encoded sprite for every slot.
const relicIcon=(()=>{
 const cache=new Map()
 return function relicIcon(name,size=48){
  size=Math.max(1,Math.min(512,Math.round(Number(size)||48)))
  const key=name+'-'+size
  if(cache.has(key))return cache.get(key)
  function surface(n){const b=document.createElement('canvas');b.width=b.height=n;return b}
  const layer=surface(48),c=layer.getContext('2d'),sprite=surface(48),g=sprite.getContext('2d')
  const ink='#211428',white='#ffffee',gold=['#55243a','#933e28','#d8732f','#ffb83c','#ffec85',white],
   metal=['#302546','#555075','#8789a4','#afc5d6','#e1f3ff',white],
   bark=['#391d33','#693037','#a84a2a','#d77835','#f7b962','#ffe4a0'],
   leaf=['#133439','#156046','#209656','#6fda5e','#ccfc61','#fbffc6'],
   ruby=['#550f37','#85173c','#ca2441','#ff4946','#ff9676','#fff2c0'],
   flame=['#7e173b','#d32228','#fc5021','#ff9b22','#ffe050','#fffbcf'],
   ice=['#213463','#2357a1','#218eca','#32d7f9','#96ffff',white],
   soul=['#342351','#693caa','#b265ed','#ef94ff','#ffe0ff',white]
  const hue=({steel:metal,thorn:leaf,ember:flame,frost:ice,hare:gold,oak:leaf,wolf:ruby,echo:soul})[name]||gold
  function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function l(x,y,u,v,k,s=1){
   let n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
   for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,s,s,k)
  }
  function o(x,y,w,h,k){
   for(let j=-h;j<=h;j++){let d=Math.round(w*Math.sqrt(1-j*j/h/h));r(x-d,y+j,d*2+1,1,k)}
  }
  function poly(pts,k){
   for(let y=0;y<48;y++){
    let xx=[]
    for(let i=0;i<pts.length;i+=2){
     let j=(i+2)%pts.length,x0=pts[i],y0=pts[i+1],x1=pts[j],y1=pts[j+1]
     if((y0<=y&&y1>y)||(y0>y&&y1<=y))xx.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)))
    }
    xx.sort((a,b)=>a-b)
    for(let i=0;i<xx.length;i+=2)r(xx[i],y,xx[i+1]-xx[i]+1,1,k)
   }
  }
  function jewel(x,y,n,h){
   for(let j=-n;j<=n;j++){
    let w=n-Math.abs(j)
    r(x-w,y+j,2*w+1,1,h[0]);r(x-w,y+j,w+1,1,h[j<0?4:2]);r(x,y+j,w+1,1,h[j<0?3:1])
    if(w>1)r(x-1,y+j,2,1,h[j<1?5:3])
   }
   r(x-1,y-1,1,1,white)
  }
  function star(x,y,k,n=2){r(x-n,y,n*2+1,1,k);r(x,y-n,1,n*2+1,k);r(x,y,1,1,white)}
  if(['steel','thorn','ember','frost'].includes(name)){
   if(name==='ember'){
    poly([15,28,18,18,20,19,22,9,24,16,28,13,33,4,32,12,39,10,38,17,45,16,37,25,31,24,24,29],flame[1])
    poly([17,27,22,16,23,20,31,10,30,15,36,14,36,20,40,18,35,23,25,28],flame[3])
    r(18,12,2,3,flame[2]);r(34,28,2,2,flame[3])
   }
   if(name==='frost'){
    poly([17,28,21,12,23,17,29,8,32,15,40,15,33,23,41,23,29,28],ice[1])
    poly([18,27,21,13,21,24,29,9,25,24,40,23,22,28],ice[4])
    l(24,26,36,24,ice[2])
   }
   for(let y=2;y<=44;y++)for(let x=2;x<=45;x++){
    let u=(x-y+46)/2,v=x+y-47,k
    if(u<15){
     if(Math.abs(v)>4||u<5)continue
     k=v>=3?bark[0]:v<-2?bark[4]:((x+2*y)%8<3?bark[1]:bark[2])
     if(u<7||u>13)k=gold[v>=1?1:4]
    }else{
     const d=u-15
     let w=name==='steel'?Math.min(7,(27-d)*.65):name==='frost'?Math.min(6,(28-d)*.46):name==='thorn'?Math.min(5,(28-d)*.66):Math.min(7,(28-d)*.67)
     if(name==='thorn'&&d%5<1.5&&d<17)w+=2
     if(name==='steel'&&v< -3)continue
     if(Math.abs(v)>w)continue
     let light=(u>27&&u<31)||(u>37&&u<40)
     k=v<0?hue[light?5:4]:v===0?hue[3]:v>w-1.7?hue[5]:hue[light?2:1]
     if(v===-1)k=white
     if(v<-w+1)k=hue[2]
     if(name==='steel'&&v<0)k=metal[light?4:3]
     if(name==='steel'&&d<3)k=metal[1]
    }
    if(k)r(x,y,1,1,k)
   }
   if(name==='thorn'){
    for(let [x,y,a] of [[22,22,-1],[26,20,1],[31,13,-1],[32,16,1]]){
     poly([x,y,x+2*a,y+6*a,x+8*a,y+8*a,x+6*a,y+2*a],leaf[1])
     l(x,y,x+7*a,y+7*a,leaf[3],2);l(x,y,x+6*a,y+6*a,leaf[4])
    }
    l(20,26,29,23,leaf[0],2);l(20,26,29,23,leaf[4])
   }
   let trim=name==='frost'?metal:gold
   l(7,23,22,38,ink,3);l(8,22,23,37,trim[1],3)
   l(8,22,23,37,trim[3],2);l(8,22,23,37,trim[5])
   if(name!=='steel'){
    for(let [x,y] of [[9,23],[24,38]]){
     l(x,y,x+4,y-4,trim[2],2);l(x,y,x+3,y-3,trim[4])
    }
   }
   jewel(16,31,5,trim);jewel(16,31,3,name==='steel'?ruby:hue)
   jewel(5,42,3,trim)
   star(39,7,hue[4],3);star(13,15,hue[3],1);star(33,31,hue[4],1)
  }else if(name==='hare'){
   poly([14,10,34,8,31,20,29,29,21,36,17,31,11,28,16,19],bark[0])
   poly([16,10,31,9,26,28,17,32,12,27,17,18],bark[2])
   for(let i=0;i<3;i++){
    let y=14+5*i
    l(14-i,y,26-i,y-1,bark[1],4);l(15-i,y,27-i,y-1,bark[4])
    l(21-i,y,24-i,y+2,gold[4],2)
   }
   l(13,11,31,8,ink,5);l(13,10,31,7,gold[2],4);l(13,10,31,7,gold[4])
   poly([11,25,20,29,26,28,28,21,32,28,40,30,44,35,42,39,23,42,8,39],bark[0])
   poly([11,26,22,30,28,24,32,30,39,31,42,35,33,37,20,37,10,34],bark[2])
   poly([28,32,34,30,39,31,42,35,30,35,23,37],bark[3])
   r(34,31,5,2,bark[5]);l(10,36,22,39,gold[3],2);l(23,39,42,36,gold[4],2)
   for(let i=0;i<3;i++){
    let y=4+i*7
    poly([14,28,6,y+7,3,y,13,y+6,17,y+12,18,29],metal[1])
    poly([16,27,7,y+7,3,y,14,y+8],metal[4]);l(4,y+2,13,y+8,white)
   }
   jewel(17,28,6,gold);jewel(17,28,3,ice);star(36,16,white,3);star(40,24,gold[4],1)
  }else if(name==='oak'){
   o(23,9,6,6,gold[2]);o(23,9,4,4,gold[4]);c.clearRect(21,6,5,5)
   for(let off=0;off<3;off++){
    let n=off*2
    poly([23,15+n,13,10+n,5+n,14+n,3+n,24,9+n,33,23,45-n,38-n,32,43-n,22,41-n,14+n,33,10+n], [bark[0],gold[3],bark[1]][off])
   }
   l(23,22,22,35,bark[3],4);l(23,22,22,35,gold[4])
   for(let i of [-1,1]){
    l(23,32,23+i*11,22,bark[3],3);l(23,32,23+i*11,22,gold[4])
    l(23,33,23+i*6,36,gold[3],2)
   }
   for(let [x,y] of [[13,20],[34,19],[17,24],[29,23],[23,16]]){
    o(x,y,5,5,leaf[0]);o(x,y-1,4,4,leaf[2]);o(x-1,y-2,3,2,leaf[3]);r(x-3,y-4,3,2,leaf[4])
   }
   jewel(24,32,4,gold);jewel(24,32,2,leaf)
   star(9,14,white);star(40,34,leaf[4]);star(12,39,leaf[3],1)
  }else{
   let band=name==='wolf'?metal:gold
   for(let y=9;y<=44;y++)for(let x=6;x<=42;x++){
    let d=Math.hypot((x-24)/.93,y-27)
    if(d>17.8||d<10)continue
    let n=d<12?1:d>16.9?0:d<14?2:3
    if(x<16||x>27&&x<31)n++
    if(d>15.2&&d<16.3)n++
    r(x,y,1,1,band[n])
   }
   if(name==='wolf'){
    for(let i of [-1,1]){
     let u=n=>24+i*n
     poly([24,11,u(8),10,u(15),3,u(14),16,u(18),21,u(13),21,u(16),27,24,33],metal[0])
     poly([24,12,u(8),11,u(14),4,u(12),16,u(16),20,u(10),19,u(14),25,24,30],metal[2])
     poly([24,12,u(9),12,u(13),7,u(10),17,24,26],metal[4])
     l(u(3),22,u(11),16,ink,2);l(u(4),21,u(9),18,ruby[3],2)
     r(u(6),19,2,1,ruby[5]);l(u(3),25,u(10),22,white)
    }
    jewel(24,14,5,metal);jewel(24,14,3,ruby);jewel(24,27,3,metal);r(22,26,5,2,ink)
    star(13,11,white);star(39,30,ruby[4],2)
   }else{
    for(let [x,y,n] of [[11,20,7],[37,20,7],[24,12,11]]){
     jewel(x,y,n,gold);jewel(x,y,n-2,gold);jewel(x,y,n-3,x===24?soul:ice)
     star(x-2,y-2,white,2)
    }
    jewel(24,30,3,soul);star(36,9,soul[4],2);star(10,34,white,2)
   }
  }
  g.drawImage(layer,0,0)
  g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,48,48)
  const silhouette=surface(48);silhouette.getContext('2d').drawImage(sprite,0,0)
  g.globalCompositeOperation='source-over';g.clearRect(0,0,48,48)
  g.shadowColor=hue[2];g.shadowBlur=4;g.drawImage(layer,0,0);g.shadowBlur=0
  for(let [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[0,2]])g.drawImage(silhouette,x,y)
  g.drawImage(layer,0,0)
  const output=surface(size),dest=output.getContext('2d')
  dest.imageSmoothingEnabled=false;dest.drawImage(sprite,0,0,size,size)
  let src=output.toDataURL()
  cache.set(key,src);return src
 }
})()
