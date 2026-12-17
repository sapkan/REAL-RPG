// Windfalls are fixed per save. A collected coin never reappears after reloading.
const Windfalls=(()=>{
 function init(){
  G.pickedSilv??=[]
  if(!G.coinSites){
    const sites=[],busy=things.filter(o=>o.label).concat(mobs)
    // Pick from road verges, not a uniform scatter through inaccessible woods.
    for(const r of trails){
      let gap=230+Math.random()*1420
      for(let j=3;j<r.length;j+=2){
        const dx=r[j]-r[j-2],dy=r[j+1]-r[j-1],len=Math.hypot(dx,dy)
        while(gap<len){
          const a={x:r[j-2]+dx*gap/len,y:r[j-1]+dy*gap/len}
          for(let k=0;k<4;k++){
            const d=(Math.random()<.5?1:-1)*(r[0]*.6+Math.random()*47)
            const o={x:Math.round(a.x+dy*d/len),y:Math.round(a.y-dx*d/len)}
            if(solid(o.x,o.y,11)||solid(a.x,a.y)||!clear(a,o)||bridgeAt(o.x,o.y,-18))continue
            if(busy.some(v=>dist(o,v)<64)||sites.some(v=>dist(o,v)<1300))continue
            sites.push({...o,amount:1+Math.floor(Math.random()*4)});break
          }
          gap+=1800+Math.random()*1800
        }
        gap-=len
      }
    }
    G.coinSites=Forage.spread(sites,12)
  }
  const coins=G.coinSites.map((o,i)=>({...o,i}))
  for(const {x,y,amount,i} of coins.length>12?Forage.spread(coins,12):coins){
    add('silv',x,y,{flat:true,label:'Pick up Silv',silver:true,amount,i})
  }
 }
 function take(o){
  if(G.pickedSilv.includes(o.i))return
  G.pickedSilv.push(o.i);Money.credit(o.amount);sound('loot')
  toast('+'+Money.label(o.amount)+' · '+Money.purse()+' held'+(G.pickedSilv.length===1?' · '+Money.exchange:''));save()
 }
 function draw(o){
  const {x,y}=o
  c.save();c.translate(x,y-3)
  c.fillStyle='#15152c70';c.beginPath();c.ellipse(0,2,7,3,0,0,TAU);c.fill()
  for(const [r,h,col] of [[5,4,'#353341'],[4.3,3.2,'#b4ebfc'],[3,2,'#708ca6']]){
    c.fillStyle=col;c.beginPath();c.ellipse(0,0,r,h,-.3,0,TAU);c.fill()
  }
  const glow=Math.max(0,sin(time*2.7+o.i))**4
  c.fillStyle='#fff';c.fillRect(-1,-2,1,4);c.globalAlpha=glow
  c.fillRect(-8,-3,11,1);c.fillRect(-3,-9,1,12);c.restore()
 }
 return {init,take,draw}
})()
