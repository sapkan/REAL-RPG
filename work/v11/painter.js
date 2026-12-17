// A close-up asks the original actor to redraw its lines at portrait scale.
// There is no separate set of faces to keep in step with outfit changes.
const Portrait=(()=>{
 const painted=new WeakMap()
 function draw(c,who,look,t=0,talking=false,kit=G){
  const hero=who==='Rowan',blink=t>0&&t%4.8>4.66&&!talking
  const key=who+blink+(hero?JSON.stringify([look,kit.job,kit.level,kit.weapon,kit.charm,kit.temper,kit.lining,kit.worn]):'')
  if(painted.get(c)===key)return
  const art=hero?HeroArt.bust(look,kit,blink):actor.bust(who,blink)
  const {width:w,height:h}=c.canvas
  c.clearRect(0,0,w,h)
  if(!art){c.canvas.hidden=true;return}
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(art,0,0,w,h)
  c.restore()
  painted.set(c,key)
 }
 return {draw,ready:true}
})()
