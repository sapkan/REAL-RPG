// Movement and facing are separate. Target selection reads the current mouse
// ray immediately, while the body turns the short way through discrete poses.
const Sight=(()=>{
 let selected=null
 let x=0,y=0,active=false,held=false,angle=null,body=null
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function reset(){active=false;held=false;hover=null;selected=null}
 function mouse(e,click=false){
   if(e.pointerType!=='mouse'||!started||!$('front').hidden||box.open){reset();return}
   if(!click&&!e.movementX&&!e.movementY&&!active)return
   if(click||x!==e.clientX||y!==e.clientY)selected=null
   x=e.clientX;y=e.clientY;active=true
 }
 function ray(){
   if(!active||box.open||!$('front').hidden||G.keyboardAim||path.length)return null
   const dx=(x/innerWidth-.5)*worldW,dy=(y/innerHeight-.5)*worldH+18
   return dx*dx+dy*dy<11*11?null:Math.atan2(dy,dx)
 }
 function pick(list,fallback){
   const a=ray()
   if(selected&&list.includes(selected))return selected
   if(a===null)return fallback
   const X=(x/innerWidth-.5)*worldW+p.x,Y=(y/innerHeight-.5)*worldH+p.y
   let best=null,score=Infinity
   for(const e of list){
    const d=dist(e,p),delta=Math.abs(wrap(Math.atan2(e.y-p.y,e.x-p.x)-a))
    const miss=Math.hypot(e.x-X,e.y-(e.name==='Warden'?24:15)-Y)
    if(miss>19&&delta>(d<37?1.16:.8))continue
    const value=miss<19?miss-200:delta*100+miss*.22
    if(value<score){score=value;best=e}
   }
   return best
 }
 function canAttack(){
   const r=attackRange(),near=enemies.filter(e=>e.hp>0&&dist(e,p)<=r&&clear(p,e))
   return !!pick(near,near[0])
 }
 function engage(e){
   selected=e
   p.dir=Math.atan2(e.y-p.y,e.x-p.x)
   Combat.action('j')
   selected=null
 }
 function step(dt){
   const aim=ray()
   if(aim!==null&&!Combat.locked()&&p.attack<.1)p.dir=aim
   if(angle===null){angle=p.dir;body=p.dir}
   const d=wrap(p.dir-angle),limit=(p.attack>0?29:18)*dt
   angle=wrap(angle+clamp(d,-limit,limit))
   // Hysteresis through the vertical axis prevents rapid left/right flips.
   if(Math.abs(wrap(angle-body))>Math.PI*.16)body=Math.round(angle*4/Math.PI)*Math.PI/4
 }
 function dodge(){
   const dx=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))
   const dy=Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))
   return dx||dy?Math.atan2(dy,dx):ray()??p.dir
 }
 function paint(){
   const a=ray()
   if(a===null)return
   const r=attackRange(),near=enemies.filter(e=>e.hp>0&&dist(e,p)<r+92)
   if(!near.length)return
   const target=pick(near.filter(e=>dist(e,p)<=r&&clear(p,e)),null)
   c.save()
   if(target){
    c.translate(target.x,target.y+2)
    for(const sign of [-1,1]){
     c.beginPath();c.ellipse(0,0,16,6,0,sign*1.56-.98,sign*1.56+.98)
     c.lineWidth=3;c.strokeStyle='#321711b0';c.stroke();c.lineWidth=1.4;c.strokeStyle='#ffe89b';c.stroke()
    }
   }else{
    c.translate(p.x,p.y-17);c.rotate(a)
    c.beginPath();c.moveTo(27,-3);c.lineTo(31,0);c.lineTo(27,3)
    c.strokeStyle='#48211b';c.lineWidth=3;c.stroke();c.strokeStyle='#ffe5a4';c.lineWidth=1.3;c.stroke()
   }
   c.restore()
 }
 window.addEventListener('pointerup',()=>held=false)
 window.addEventListener('pointercancel',reset)
 window.addEventListener('blur',reset)
 return {mouse,reset,ray,pick,canAttack,engage,step,dodge,paint,get facing(){return body??p.dir},get firing(){return held&&active},hold(){held=active}}
})()
