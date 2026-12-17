// Progress survives stepping away from an unfinished puzzle. All four use the
// ordinary quest dialogue and the same interaction controls as the rest of town.
function sequence(id){Trials.open(id)}
function mechanism(o){
 const id=o.id
 if((id==='cards'||id==='bell')&&G.riddles?.[id])return sequence(id)
 if((id==='jail'||id==='ledger')&&!G['solved'+id])return Trials.open(id)
 return dialogue()
}
const Trials=(()=>{
 const designs={
  Moth:'M22 20Q5 0 3 11Q1 21 14 26Q4 29 10 40Q21 40 22 27M26 20Q43 0 45 11Q47 21 34 26Q44 29 38 40Q27 40 26 27M24 15V36M18 8L24 15L30 8M9 15L17 21M39 15L31 21',
  Crown:'M6 15L16 23L24 8L32 23L42 15L37 34H11ZM12 38H36M24 20L21 25L24 30L27 25Z',
  Key:'M15 25A10 10 0 1 1 25 15A10 10 0 0 1 15 25ZM22 22L41 41M37 37L41 33M32 32L36 28M13 16A3 3 0 1 1 16 13',
  Hart:'M16 22L13 29L18 28L21 40H27L30 28L35 29L32 22L26 24H22ZM20 23L12 17L11 9L16 4M12 17L5 12L4 5M28 23L36 17L37 9L32 4M36 17L43 12L44 5M21 31H22M26 31H27',
  Tower:'M13 39H35L33 20L38 17V7H32V12H27V7H21V12H16V7H10V17L15 20ZM15 20H33M21 39V32A3 3 0 0 1 27 32V39M24 23V26',
  Moon:'M30 5A19 19 0 1 0 42 34Q25 37 21 23Q19 11 30 5ZM35 13L36 19L42 20L36 21L35 27L34 21L28 20L34 19Z',
  Raven:'M39 16L46 20L38 21Q39 33 28 34L22 39M32 40H19M29 34L5 40L15 29Q14 20 28 19Q31 8 39 16ZM35 17H34M12 33L26 25L20 32'
 }
 const spec={
  cards:{
   title:'The clerk’s chest',lead:'“A moth in the candle, a crown in the fire, a key in the hand of a liar.”',
   task:'Lay the three cards in the order of the rhyme.',
   pieces:['Key','Moth','Crown'],solution:[1,2,0],hints:['Read the three images in the rhyme. The first has wings.','The crown belongs between the moth and the key.']
  },
  bell:{
   title:'The quarry bells',lead:'Kit’s tune goes high, low, middle. The ropes cross above your head.',
   task:'Trace each rope from the bell to the handle. Pull them in order.',
   pieces:['Left','Centre','Right'],solution:[2,1,0],hints:['Follow the smallest bell’s rope all the way across. It passes over both of the others.','Start on the right. The heavy, low bell hangs from the centre rope.']
  },
  jail:{
   title:'The needle lock',lead:'Five brass wheels. The teeth on each wheel catch the one to its right.',
   task:'Line up the five diamonds in the middle row. A turn moves both marks down one place. The bottom wraps to the top.',
   pieces:[1,2,3,4,5],hints:['Start at the left. Once a mark sits in the middle, work to its right and leave it alone.','A mark at the top needs one turn. A mark at the bottom needs two. The last wheel turns alone.']
  },
  ledger:{
   title:'The Warden’s clasp',lead:'Through Izzy’s lens, four lines of ink show on the rim.',
   task:'Fit the five seals into the clasp from left to right.',
   pieces:['Moon','Tower','Raven','Hart','Key'],solution:[3,1,4,0,2],
   clues:['The key lies in the middle.','The raven comes just after the moon.','The tower stands at neither end.','The hart comes before the raven.'],
   hints:['The moon and raven must sit together on the same side of the key.','Put them on the left and there’s no room for the hart before the raven.','The tower must be beside the key. Only the second place is free.']
  }
 }
 function seal(name){
   return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+designs[name]+'"/></svg>'
 }
 function ropes(){
   let art='<svg class="braid" viewBox="0 0 300 105" aria-hidden="true">'
   for(const [i,size] of [.69,.84,1].entries()){
    art+='<g transform="translate('+(50+100*i)+' 34) scale('+size+')" stroke="#81492a" stroke-width="1.8" fill="#d89747"><path d="M-18 0Q-12 -4 -12 -14Q-11 -26 0 -26T12 -14Q12 -4 18 0Z"/><path stroke="#ffe19b" d="M-11 -6H11M-8 -12L-6 -20M-17 0H17"/><circle cy="4" r="4"/></g>'
   }
   for(const line of ['M150 42C150 78 50 54 50 104','M250 42C250 99 150 57 150 104','M50 42C50 68 250 48 250 104']){
    for(const [color,width] of [['#180f0b',9],['#b6804f',4],['#ffe3a0',1]])art+='<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
   }
   return art+'</svg>'
 }
 function finish(id){
  delete G.riddles[id]
  G['solved'+id]=true
  sound('loot');save()
  if(id==='jail'||id==='ledger')return dialogue()
  const cards=id==='cards'
  speech('Narrator',cards?'The deed names the Warden of Cinder Quarry as the buyer. Under the price a pawprint marks the receipt. “Payment delivered by Cokie, parish courier. East road.”':'The cover lifts. You wedge the felt under the clapper. The sluice slams shut. The path to the cells is clear.',[['Continue',()=>complete()]],cards?'The buyer':'Silence')
 }
 function open(id){
   if(G.step!==chapter(id))return
   G.riddles??={}
   if(G['solved'+id])return finish(id)
   const d=spec[id],wheel=id==='jail',bells=id==='bell',n=d.pieces.length
   const state=G.riddles[id]??={moves:[],help:0}
   const clues=d.clues?'<ul>'+d.clues.map(line=>'<li>'+line+'</li>').join('')+'</ul>':''
   const bellsArt=bells?'<div class="strikes"><span>High</span><span>Middle</span><span>Low</span></div>'+ropes():''
   const controls=d.pieces.map((name,i)=>'<button type="button" data-piece="'+i+'">'+(bells||wheel?'':seal(name))+'<span>'+name+'</span></button>').join('')
   modal(d.title,'<section data-riddle="'+id+'"><div class="testimony">'+d.lead+'</div>'+clues+'<div class="instruction">'+d.task+'</div>'+bellsArt+'<div class="inlay" style="--places:'+n+'">'+controls+'</div><div class="inscription" aria-live="polite"></div><div class="bench"><button type="button" data-undo>Undo</button><button type="button" data-hint>Hint</button></div><div class="guidance" role="status"></div></section>',[],'trial')
   const root=box.querySelector('[data-riddle]'),pieces=[...root.querySelectorAll('[data-piece]')]
   const undo=root.querySelector('[data-undo]'),help=root.querySelector('[data-hint]')
   const moves=state.moves
   function paint(){
    root.dataset.moves=moves.length
    const positions=[0,1,2,2,1]
    if(wheel)for(const i of moves){
     positions[i]=(positions[i]+1)%3
     if(i<4)positions[i+1]=(positions[i+1]+1)%3
    }
    const mismatch=wheel?positions.findIndex(x=>x!==1):moves.findIndex((m,i)=>m!==d.solution[i])
    if(wheel?mismatch<0:moves.length===n&&mismatch<0)return finish(id)
    for(let i=0;i<n;i++){
     const el=pieces[i]
     if(wheel){
       const r=positions[i]
       el.setAttribute('aria-label','Wheel '+(i+1)+', diamond at '+['top','centre','bottom'][r])
       el.innerHTML=[0,1,2].map(row=>'<span class="'+(row===r?'mark':'')+'">'+(row===r?'◆':'·')+'</span>').join('')
     }else{
       el.disabled=moves.includes(i)
       el.classList.toggle('placed',el.disabled)
     }
    }
    const message=root.querySelector('.inscription')
    if(wheel)message.textContent=positions.filter(x=>x===1).length+' of 5 aligned'
    else message.textContent=d.pieces.map((_,i)=>moves[i]==null?'—':bells?['Middle','Low','High'][moves[i]]:d.pieces[moves[i]]).join('  ·  ')
    undo.disabled=!moves.length
    const out=root.querySelector('.guidance')
    let advice=''
    if(!wheel&&moves.length===n)advice='It won’t turn. Use Undo to lift the last piece.'
    if(state.help>0)advice=d.hints[state.help-1]
    if(state.help>d.hints.length){
      if(wheel)advice='Turn wheel '+(mismatch+1)+(positions[mismatch]===0?' once.':' twice.')
      else if(mismatch>=0)advice='Undo to position '+(mismatch+1)+'. '+d.pieces[d.solution[mismatch]]+' goes there.'
      else advice='Next comes '+d.pieces[d.solution[moves.length]]+'.'
    }
    help.textContent=state.help===0?'Hint':state.help<d.hints.length?'Another hint':'Show next move'
    out.textContent=advice
    save()
   }
   pieces.forEach((b,i)=>b.onclick=()=>{
    if(!wheel&&moves.includes(i))return
    moves.push(i)
    sound(bells?['middle','low','high'][i]:'click')
    paint()
   })
   undo.onclick=()=>{moves.pop();sound('click');paint()}
   help.onclick=()=>{state.help=Math.min(state.help+1,d.hints.length+1);paint()}
   paint()
 }
 return {open}
})()
