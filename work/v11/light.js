// Shade each new pose once at sprite resolution. Silhouette samples pick up
// overhead sunlight on the left and reflected class colours on the right.
const Triumph=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let born=-10
 function shade(canvas,job){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,im=g.getImageData(0,0,w,h),a=im.data
  const rgb=schools[job].color.slice(1).match(/../g).map(v=>parseInt(v,16))
  const off=4*(w*5+4)
  for(let i=0;i<a.length;i+=4){
   if(!a[i+3])continue
   const sun=1-(a[i-off+3]||0)/255,edge=1-(a[i+4*6+3]||0)/255
   const lum=(a[i]*.3+a[i+1]*.56+a[i+2]*.14)
   const gloss=Math.max(0,(lum-125)/130)**2*38
   for(let ch=0;ch<3;ch++){
    const base=a[i+ch]*.94+lum*.05+gloss*.63
    a[i+ch]=base+sun*(ch===2?102:ch===1?104:113)+edge*rgb[ch]*.36
   }
  }
  g.putImageData(im,0,0)
 }
 function star(x,y,r){
  c.beginPath()
  for(let i=0;i<8;i++){const k=i%2?r*.22:r;c.lineTo(x+cos(i*TAU/8)*k,y+sin(i*TAU/8)*k*1.38)}
  c.closePath();c.fill()
 }
 function hero(){
  const x=Math.round(p.x),y=Math.round(p.y),col=school().color
  const t=reduced.matches?0:time,age=t-born
  const peak=age<1.75?sin(Math.PI*age/1.75):0
  const rank=Object.values(G.worn||{}).reduce((n,o)=>n+(o?o.rarity+1:0),0)
  c.save()
  c.translate(x,y)
  c.globalCompositeOperation='screen'
  const size=34+rank*.54+peak*23+3*sin(t*2)
  const aura=c.createRadialGradient(0,-20,1,0,-20,size)
  aura.addColorStop(0,col+'54');aura.addColorStop(.56,col+'20');aura.addColorStop(1,col+'00')
  c.fillStyle=aura;c.fillRect(-size,-20-size,size*2,size*2)
  if(peak){
   c.globalAlpha=peak
   const rays=c.createLinearGradient(0,0,0,-96)
   rays.addColorStop(0,'#ffc336ef');rays.addColorStop(.55,'#ffdc7166');rays.addColorStop(1,'#ffe18700')
   c.fillStyle=rays
   for(let i=-4;i<=4;i++){
    const q=i*17+sin(t*3+i)*6
    c.beginPath();c.moveTo(i*2,1);c.lineTo(q-6,-100);c.lineTo(q+6,-100);c.fill()
   }
   c.lineWidth=1.7*peak;c.strokeStyle='#ffe396'
   c.beginPath();c.ellipse(0,0,18+age*28,7+age*10,0,0,TAU);c.stroke()
   c.fillStyle='#fffac2'
   for(let j=-2;j<=2;j++)star(j*10,-62+Math.abs(j)*4-age*6,(j?2:5)*peak)
  }
  c.restore()
  HeroArt.draw(c,x,y,time,p.moving,Sight.facing,p.attack,G.look,G,51)
  if(reduced.matches||age>=1.75)return
  c.save()
  for(let i=0;i<5+rank*.3;i++){
   const u=(t*.42+i*.618)%1
   c.globalAlpha=sin(u*Math.PI)*peak*.68
   c.fillStyle=i%2?col:'#fff6b7'
   star(x+(i%2?1:-1)*(10+6*sin(i*31+t*2)+6*u),y-2-45*u,1.6+sin(i*31+t*4)*.7)
  }
  c.restore()
 }
 function living(o){
  const {type:n,x,y,seed:s}=o
  if(reduced.matches||G.below)return
  if(treeTypes.includes(n)&&n!=='dead'){
   const u=(time*.21+s*.37)%1
   if(s%3)return
   c.save()
   c.translate(x-15+u*33+sin(u*17+s)*9,y-64+u*72)
   c.rotate(s+u*10);c.globalAlpha=sin(u*Math.PI)*.9
   c.fillStyle=n==='maple'?'#b18863':n==='pink'?'#b18a91':'#9c9b72'
   c.beginPath();c.ellipse(0,0,2.6,.6+Math.abs(cos(u*15)),0,0,TAU);c.fill();c.restore()
  }else if(n==='fire'||n==='torch'){
   c.save()
   for(let j=0;j<9;j++){
    const u=(time*.38+j/9)%1
    c.fillStyle=j%3?'#ffdf70':'#ecdbbf';c.globalAlpha=(1-u)*(j%3?.93:.23)
    c.beginPath();c.arc(x+8*sin(s+u*8+j)*u+u*u*18,y-(n==='fire'?10:21)-u*54,j%3?1:2+7*u,0,TAU);c.fill()
   }
   c.restore()
  }else if((n==='bush'||n==='shrine'||n==='sign')&&s%3!==1){
   const t=time+s,X=x+cos(t*1.28)*22,Y=y-19+sin(t*2.3)*8
   c.save();c.translate(X,Y);c.rotate(sin(t*4)*.5)
   for(const k of [-1,1]){
    c.fillStyle=s%2?'#b6a480':'#90a2ab';c.strokeStyle='#472c35';c.lineWidth=.62
    const w=1+Math.abs(sin(t*13))*2
    c.beginPath();c.ellipse(k*w*.75,0,w,2.6,k*.6,0,TAU);c.fill();c.stroke()
   }
   c.restore()
  }
 }
 return {shade,hero,living,rise(){born=time},sway(o){return reduced.matches?0:.013*sin(time*1.69+o.x*.012)*(.8+sin(time*.85+o.y*.01)*.5)}}
})()
