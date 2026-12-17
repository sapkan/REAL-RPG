// Sparse, weighted A*. A long journey uses wide spacing in open country,
// refining near both actors. No world-sized buffers or startup collision pass.
const Nav=(()=>{
 let cache=new Map()
 function build(){cache.clear()}
 function inside(x,y){return x>=0&&y>=0&&x<WW&&y<HH}
 function lane(a,b){
   const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/2)
   const diagonal=dx!==0&&dy!==0
   for(let i=1;i<=n;i++){
     const x=a.x+dx*i/n,y=a.y+dy*i/n
     if(solid(x,y)||diagonal&&(solid(x,y-2,9)||solid(x,y+2,9)))return false
   }
   return true
 }
 // Cardinal edges are shared in both directions and sampled between endpoints.
 function edge(x,y,u,v){
   const len=Math.abs(u-x)+Math.abs(v-y),dx=Math.sign(u-x),dy=Math.sign(v-y)
   const key=((Math.min(x,u)+WW*Math.min(y,v))*2+Math.abs(dy))*128+len
   const old=cache.get(key)
   if(old!==undefined)return old
   let ok=true
   for(let j=2;j<=len;j+=2)if(solid(x+dx*j,y+dy*j)){ok=false;break}
   if(cache.size>150000)cache.clear()
   cache.set(key,ok)
   return ok
 }
 function push(q,v){
   let i=q.length
   while(i){
     let j=(i-1)>>1
     if(q[j].f<=v.f)break
     q[i]=q[j];i=j
   }
   q[i]=v
 }
 function pop(q){
   const head=q[0],last=q.pop()
   if(q.length){
     let i=0
     while(i*2+1<q.length){
       let j=i*2+1
       if(j+1<q.length&&q[j+1].f<q[j].f)j++
       if(q[j].f>=last.f)break
       q[i]=q[j];i=j
     }
     q[i]=last
   }
   return head
 }
 function route(a,b,r=7){
   if(!a||!b||!inside(a.x,a.y)||!inside(b.x,b.y))return null
   const d=dist(a,b),exact=r<=7&&!solid(b.x,b.y),enemy=r===11
   if((exact&&d<260||enemy)&&lane(a,b))return [{x:b.x,y:b.y}]
   const q=[],visited=new Map()
   let best=null,D=Infinity
   const estimate=(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)
   function add(x,y,g,parent){
     const key=x+y*WW,old=visited.get(key)
     if(old&&(old.done||old.g<=g))return
     if(parent&&!edge(parent.x,parent.y,x,y))return
     const n={x,y,g,parent,key,f:g+1.32*estimate(x,y)}
     visited.set(key,n);push(q,n)
   }
   const x0=4+8*Math.floor(a.x/8),y0=4+8*Math.floor(a.y/8)
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     let x=x0+8*i,y=y0+8*j
     if(inside(x,y)&&!solid(x,y)&&lane(a,{x,y}))add(x,y,Math.hypot(x-a.x,y-a.y),null)
   }
   // A character can begin flush against a wall. Step out at right angles.
   if(!q.length)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
     let x=x0+8*i,y=y0+8*j
     if(!inside(x,y)||solid(x,y))continue
     for(const bend of [{x,y:a.y},{x:a.x,y}])if(lane(a,bend)&&lane(bend,{x,y})){
       add(x,y,Math.abs(x-a.x)+Math.abs(y-a.y),null)
       visited.get(x+y*WW).parent=bend
       break
     }
   }
   if(!q.length)return null
   function search(spacing,limit){
     let budget=limit
     while(q.length&&budget-->0){
       const n=pop(q),{x,y}=n
       if(visited.get(n.key)!==n)continue
       n.done=true
       const delta=(x-b.x)**2+(y-b.y)**2
       if(delta<D){best=n;D=delta}
       if(delta<=r*r&&(b.l!=null||clear(n,b))){best=n;D=delta;return true}
       const fine=delta<=spacing*spacing*3||(x-a.x)**2+(y-a.y)**2<=spacing*spacing*3
       const s=fine?8:spacing
       // Outside the fine neighborhoods snap to a shared mesh, never jumping over obstacles.
       const dx=(x-4)%s,dy=(y-4)%s
       for(let k=0;k<4;k++){
         let u=x,v=y
         if(!k)u+=s-dx
         if(k===1)u-=dx||s
         if(k===2)v+=s-dy
         if(k===3)v-=dy||s
         if(inside(u,v))add(u,v,n.g+Math.abs(u-x)+Math.abs(v-y),n)
       }
     }
     return false
   }
   const starts=q.slice()
   const spacing=d<330?8:d<900?16:WW>=10000?40:32
   if(!search(spacing,enemy?900:spacing>=32?30000:6500)&&spacing>8&&D>r*r&&!enemy){
     q.length=0;visited.clear()
     for(const n of starts){n.done=false;visited.set(n.key,n);push(q,n)}
     search(spacing===40?16:8,34000)
   }
   if(!best||D>Math.max(48,r)**2)return null
   const raw=[]
   for(let n=best;n;n=n.parent)raw.push({x:n.x,y:n.y})
   const path=[]
   let at=a
   for(let j=raw.length-1;j>=0;){
     let i=j
     while(i>0&&dist(at,raw[i-1])<240)i--
     while(i<j&&!lane(at,raw[i]))i+=Math.ceil((j-i)/2)
     at=raw[i];path.push(at);j=i-1
   }
   if(exact&&lane(at,b))path.push({x:b.x,y:b.y})
   return path
 }
 return {build,route}
})()
function steer(a,b,speed,dt){
 const x=a.x,y=a.y
 if(clear(a,b)){
  a.path=null
 }else{
  // Avoid copying a failed route into direct pursuit through the obstacle.
  if(a.path==null||time>=a.repath){
   const route=Nav.route(a,b,11)
   if(route?.length){
    a.path=route
    a.repath=time+.55
   }else{
    a.path=[]
    a.repath=time+.35
   }
  }
  while(a.path.length&&dist(a,a.path[0])<.35)a.path.shift()
  if(!a.path.length)return false
  b=a.path[0]
 }
 const distance=dist(a,b)
 if(distance<.001)return false
 const ratio=Math.min(1,speed*dt/distance)
 move(a,(b.x-x)*ratio,(b.y-y)*ratio)
 const moved=Math.abs(x-a.x)+Math.abs(y-a.y)>.001
 if(moved)a.travelHeading=Math.atan2(b.y-y,b.x-x)
 return moved
}
let path=[],intent=null,lastDistance=Infinity,stuck=0,keys={},joy=null
function stop(){path=[];intent=null;lastDistance=Infinity;stuck=0}
function go(b,interact=false){
 stop()
 let r=interact?Math.min(29,reach(b)-9):6
 if(interact&&inRange(b))return use(b)
 let result=Nav.route(p,interact&&door(b)?{x:b.x,y:b.y+14}:b,interact&&door(b)?6:r)
 if(!result)return toast('No clear path from here.')
 path=result;intent=interact?b:null
}
function walk(dt){
 let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)
 if(joy){x=joy.x;y=joy.y}
 p.moving=false
 if(x||y)stop()
 if(Combat.locked())return
 if(intent?.hp!==undefined){
   if(intent.hp<=0||!combatants().includes(intent))return stop()
   if(dist(p,intent)<=attackRange()&&clear(p,intent)){
     const target=intent;stop();return Sight.engage(target)
   }
 }
 if(intent&&inRange(intent)){let b=intent;stop();return use(b)}
 while(path.length&&dist(p,path[0])<.05){
   const exact=path.shift()
   p.x=exact.x;p.y=exact.y
 }
 let speed=dt*(1+Armory.stats().speed/100)*(G.pet==='Bilbo'&&bilboTravel()?144:120)*(G.buff==='swift'?1.3:1)*(keys.shift?1.42:1)
 if(path.length){
   let next=path[0],d=dist(p,next)
   if(d>lastDistance-.04)stuck+=dt;else stuck=0
   lastDistance=d
   if(stuck>.3){stop();return}
   x=next.x-p.x;y=next.y-p.y;speed=Math.min(speed,d)
 }else if(intent){stop();return}
 if(x||y){
   const mag=Math.hypot(x,y)
   let a=p.x,b=p.y
   if(p.attack<.1)p.dir=Math.atan2(y,x)
   move(p,x*speed/mag,y*speed/mag)
   p.moving=a!==p.x||b!==p.y
 }
}
