// Text is laid out in full before the first syllable so that the controls never move.
let finishLine=()=>false
box.addEventListener('close',()=>{if(!box.open){ChatVoice.stop();finishLine=()=>false}})
function speech(who,line,actions,heading,actorVoice=who){
 const narrator=who==='Narrator',voice=actorVoice==='The laundress'?'Randios':actorVoice,message=personal(line)
 const portrait=narrator?'':'<canvas id="speaker" width="320" height="320" aria-hidden="true"></canvas>'
 modal(narrator?heading:who,portrait+'<div id="words"><span></span><span aria-hidden="true"></span></div>',actions,'speech')
 const words=$('words'),face=$('speaker')?.getContext('2d')
 box.classList.toggle('narration',false)
 box.dataset.mode=narrator?'read':'talk'
 words.setAttribute('aria-label',message)
 const letters=Array.from(message),duration=Math.max(440,letters.length*20)
 let complete=false
 const show=n=>{
  words.firstChild.textContent=letters.slice(0,n).join('')
  words.lastChild.textContent=letters.slice(n).join('')
 }
 const finish=()=>{
   if(complete)return false
   complete=true;show(letters.length);ChatVoice.stop()
   return true
 }
 finishLine=finish
 words.onclick=finish
 if(!muted&&!narrator)ChatVoice.say(voice,message,duration)
 let start=performance.now()
 function animate(now){
   if(!box.open||!words.isConnected)return
   const amt=Math.min(1,Math.max(0,(now-start)/duration))
   if(!complete){
     show(Math.round(amt*letters.length))
     if(amt>=1)complete=true
   }
   if(face)Portrait.draw(face,narrator||who==='The laundress'?voice:who,G.look,now/1000,!complete&&now-start<540)
   if(!complete)requestAnimationFrame(animate)
 }
 animate(start)
}
