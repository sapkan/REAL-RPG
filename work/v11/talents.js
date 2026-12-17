// Each path reads from the stem to its final talent. See talentLevels below for point milestones.
const branches={
 warrior:[
 ['Duelist','#f8a578',[
 ['reach','Long Guard','cut','Your normal strikes reach 12 steps farther.'],
 ['rend','Deep Cut','fire','A third strike wounds its target for 3 seconds.'],
 ['flurry','Quick Draw','bolt','Your first two cuts recover 20% faster.'],
 ['execution','Last Word','skull','Deal 50% more damage to enemies below one third life.']]],
 ['Bastion','#7dcfeb',[
 ['iron','Iron Will','heart','Gain 22 maximum life.'],
 ['stand','Steadfast','shield','Iron Guard waits up to 7 seconds for a hit.'],
 ['retort','Riposte','cut','Your counterstrike has twice the reach and hits 50% harder.'],
 ['rampart','Living Wall','stars','After a successful block, ignore all damage for 2 more seconds.']]],
 ['Tempest','#f7d27e',[
 ['sweep','Wide Arc','whirl','Whirlwind reaches 30% farther.'],
 ['stagger','Bell Ringer','stars','Whirlwind stuns ordinary enemies for 1.5 seconds.'],
 ['spin','Second Wind','heart','Heal 5 life per enemy caught in Whirlwind.'],
 ['fury','Battle Rhythm','bolt','Third strikes take 3 seconds off Whirlwind instead of 1.']]]],
 mage:[
 ['Ember','#ff9762',[
 ['coals','Live Coals','fire','Fire Bolt burns for 4 seconds instead of 2.'],
 ['flare','Flashpoint','stars','Fire Bolt hits burning enemies 25% harder.'],
 ['sear','Hot Ash','bolt','Fire Bolt burns for twice as much damage each tick.'],
 ['wildfire','Wildfire','whirl','Every third Fire Bolt splashes nearby foes for a full hit.']]],
 ['Frost','#89e1ff',[
 ['cold','Chill','snow','Star Volley slows each target for 2 seconds.'],
 ['rime','Frost Line','whirl','Winter Ring reaches 40% farther.'],
 ['glaze','Ice Mirror','shield','Hit a foe with Winter Ring to become invulnerable for 1.5 seconds.'],
 ['shatter','Shatter','stars','All spells deal 40% more direct damage to chilled enemies.']]],
 ['Astral','#d0a0ff',[
 ['far','Far Sight','moon','Fire Bolt, Star Volley and Chain Lightning reach 20% farther.'],
 ['comet','Fourth Star','stars','Star Volley launches one extra dart.'],
 ['surge','Bright Current','bolt','Chain Lightning recharges 4 seconds sooner.'],
 ['skyfall','Nightfall','fire','Star Volley fires two more darts, for six in total.']]]],
 bard:[
 ['Ballads','#ffae78',[
 ['stage','Big Stage','notes','Cutting Chord reaches farther, covering a wider arc.'],
 ['crescendo','Crescendo','harp','Your third chord hits for double damage.'],
 ['rhythm','Perfect Time','bolt','Keep your chord combo alive for 3 seconds between attacks.'],
 ['encore','Encore','stars','Every third chord hits each target a second time at half strength.']]],
 ['Anthems','#88dfb1',[
 ['mend','Familiar Tune','heart','Inspiring Refrain heals 30 life instead of 15.'],
 ['breath','Catch Breath','whirl','Inspiring Refrain also restores all stamina.'],
 ['verse','Long Verse','notes','The faster attacks from Inspiring Refrain last 6 seconds.'],
 ['harmony','Harmony','harp','While inspired, each enemy hit by Cutting Chord restores 3 life.']]],
 ['Nocturnes','#a8bfff',[
 ['hush','Hush','moon','Lullaby lasts 5 seconds, including its slow on the Warden.'],
 ['echo','Echo Chamber','whirl','Thunder Chorus recharges 3 seconds sooner.'],
 ['dream','Daydream','heart','Lullaby restores 7 life per enemy affected.'],
 ['wake','Rude Awakening','bolt','Thunder Chorus deals double damage to sleeping or slowed enemies.']]]],
 necromancer:[
 ['Blood','#ff8e91',[
 ['sip','Red Thread','heart','Grave Touch drains 5 life instead of 3.'],
 ['hunger','Hunger','skull','Grave Touch deals 35% more damage below half of your own life.'],
 ['reap','Reaping','moon','Soul Harvest doubles its damage below 70% enemy life.'],
 ['overflow','Full Veins','fire','Grave Touch hits 40% harder while above 85% life.']]],
 ['Spirits','#c4a2ff',[
 ['linger','Lingering Soul','ghost','Your shade stays for 10 seconds.'],
 ['fang','Spirit Fang','cut','Your shade strikes for full power instead of 74%.'],
 ['haunt','Haunting','moon','Your shade can strike foes 35% farther away.'],
 ['twins','Twin Souls','stars','Raise a second shade that attacks beside the first.']]],
 ['Bones','#81dac8',[
 ['marrow','Marrow','skull','Gain 18 maximum life.'],
 ['shell','Long Vigil','shield','Bone Mantle lasts up to 12 seconds.'],
 ['knit','Knit Bone','heart','Each Bone Mantle block restores 8 life.'],
 ['splinter','Splinter','stars','Whenever a bone breaks, damage all nearby enemies for twice your power.']]]]
}
const lesson=id=>G.talents.includes(id)
const talentLevels=[2,3,4,5,6,7,8,15,25,35]
const pointsEarned=(level=G.level)=>talentLevels.filter(n=>level>=n).length
const lessonsLeft=()=>Math.max(0,pointsEarned()-G.talents.length)
const pathsFor=()=>branches[G.job]||branches.warrior
function migrateLessons(){
 // Old shared upgrades are exchanged for a full set of unspent class points.
 const list=G.talents||[]
 G.talents=[]
 for(const [,,row] of pathsFor())for(const [key] of row){
   if(!list.includes(key)||!lessonsLeft())break
   G.talents.push(key)
 }
 p.hp=Math.min(p.hp,maxLife())
}
// A miniature of the valley above Thornwall, painted behind the controls.
function talentValley(){
 let trees='',stars=''
 for(let i=0;i<102;i++){
  const x=(i*337)%960,y=(i*i*17+i*5)%178,r=i%6?.68:1.38
  stars+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
 }
 for(let layer=0;layer<3;layer++){
  trees+='<g fill="'+['#253f56','#152d44','#0a192c'][layer]+'">'
  for(let i=0;i<52;i++){
   let x=i*19+(layer*7)%19,y=212+26*layer-96*Math.abs(Math.cos(x/960*Math.PI))+(i*13)%18
   const h=(.24+((i*17+7*layer)%23)/30)*(1+layer*.47)
   trees+='<path transform="translate('+x+' '+y+') scale('+h+')" d="M0 -64L-9 -40 -4 -42 -15 -25 -8 -28 -22 -8 -12 -11 -27 6 -12 4 -25 17 -12 14 -22 26 -2 22 -2 64H2V22L23 26 13 14 26 17 12 3 27 6 11 -12 20 -9 9 -28 15 -25 5 -43 9 -40Z"/>'
  }
  trees+='</g>'
 }
 return `<svg class="treeSky" viewBox="0 0 960 305" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="valleySky" x2="0" y2="1"><stop stop-color="#07152c"/><stop offset=".39" stop-color="#304667"/><stop offset=".63" stop-color="#dc926d"/><stop offset="1" stop-color="#12293c"/></linearGradient>
 <linearGradient id="valleyFog" x2="0" y2="1"><stop stop-color="#031324" stop-opacity=".12"/><stop offset=".4" stop-color="#091627" stop-opacity=".18"/><stop offset="1" stop-color="#091627"/></linearGradient>
 </defs>
 <path fill="url(#valleySky)" d="M0 0H960V305H0Z"/>
 <g fill="#ffebbc">${stars}<path d="M169 23a34 34 0 1 0 26 49A31 31 0 0 1 169 23"/></g>
 <path fill="#59728b" d="M0 169L100 95 143 121 203 77 249 117 275 107 343 159 390 130 456 183 582 110 645 134 734 68 760 101 790 88 893 160 960 131V305H0Z"/>
 <path fill="#b9b5aa" d="M176 97l27 -20 35 30 -30 -15 -6 6 2 -13Zm513 5 45 -34 26 33 -25 -19 -18 15 8 -13Z"/>
 <path fill="#2c445d" d="M0 94L88 139 160 124 235 164 281 150 400 202 476 174 536 190 677 122 731 145 879 96 960 116V305H0Z"/>
 <path fill="#15253c" d="M718 171v-44h19v-18h8V86h-4l14-31 12 31h-4v27h5v-11h8V67h-4l13-42 14 42h-5v52h7V94h-3l11-26 11 26h-4v27h11v35Z"/>
 <path stroke="#ffcf79" stroke-width="3" d="M754 94v6m30-21v8m0 5v5m26 4v6"/>
 ${trees}<path fill="url(#valleyFog)" d="M0 0H960V305H0Z"/>
 </svg>`
}
function roadTalents(){
 const tree=pathsFor()
 modal(school().name+' talents',talentValley()+'<div id="treeTop"></div><div id="grove"></div><section id="trait" aria-live="polite"></section><div id="treeBottom"><button id="toBag">Backpack</button><button id="resetTree">Refund all</button></div>',[],'tree')
 const grove=$('grove')
 let selected=[0,0],confirm=false
 // Place focus at the first open tip of a partially learned branch.
 for(let i=0;i<3;i++){
   const j=tree[i][2].findIndex(([id])=>!lesson(id))
   if(j>0){selected=[i,j];break}
 }
 function refresh(){
   const left=lessonsLeft(),total=pointsEarned()
   let pips=''
   for(let i=0;i<talentLevels.length;i++)pips+='<i class="'+(i<G.talents.length?'spent':i<total?'available':'')+'"></i>'
   $('treeTop').innerHTML='<span>Level '+G.level+'</span><span class="treePips" aria-hidden="true">'+pips+'</span><b>'+left+' point'+(left===1?'':'s')+' available</b>'
   $('resetTree').disabled=!G.talents.length
   $('resetTree').textContent=confirm?'Confirm refund':'Refund all'
   for(const [i,arm] of [...grove.children].entries()){
     const n=tree[i][2].filter(([id])=>lesson(id)).length
     arm.classList.toggle('lit',n>0)
     arm.querySelector('h3 small').textContent=n+' / 4'
   }
   for(const btn of grove.querySelectorAll('button')){
     const {x,y}=btn.dataset,i=+x,j=+y,row=tree[i][2],node=row[j],on=lesson(node[0])
     const ready=!j||lesson(row[j-1][0])
     btn.className=(on?'learned':ready?'ready':'locked')+(j===3?' crown':'')
     btn.setAttribute('aria-pressed',String(i===selected[0]&&j===selected[1]))
     btn.setAttribute('aria-label',node[1]+(on?', learned':!ready?', locked':', available to inspect'))
     btn.querySelector('small').textContent=on?'✓':ready&&left?'+':''
   }
   const [i,j]=selected,[branch,color,row]=tree[i],[key,name,symbol,description]=row[j]
   const learned=lesson(key),child=j<3&&lesson(row[j+1][0])
   const ready=!j||lesson(row[j-1][0])
   const why=learned?(child?'Refund '+row[j+1][1]+' first':'Refund point'):!ready?'Learn '+row[j-1][1]+' first':left?'Learn talent':G.level<35?'Next point at level '+talentLevels[pointsEarned()]:'Refund a point first'
   const canTake=learned?!child:ready&&left
   $('trait').innerHTML='<div class="crest">'+emblem(symbol,color)+'</div><div><small>'+branch+' · '+(learned?'Learned':!ready?'Locked':'Tier '+(j+1))+'</small><h3>'+name+'</h3><p>'+description+'</p></div><button id="takeTrait" '+(canTake?'':'disabled')+'>'+why+'</button>'
   $('takeTrait').onclick=()=>{
     if(learned)G.talents=G.talents.filter(id=>id!==key)
     else if(ready&&left)G.talents.push(key)
     changed()
     const next=$('takeTrait')
     if(!next.disabled)next.focus({preventScroll:true})
   }
 }
 function changed(){
   confirm=false
   p.hp=Math.min(maxLife(),p.hp)
   hudKey='';save();sound('loot');refresh()
 }
 for(const [i,[branch,color,row]] of tree.entries()){
   let arm=document.createElement('section')
   arm.style.setProperty('--tone',color)
   arm.innerHTML='<h3>'+branch+' <small></small></h3>'
   for(const [j,[id,name,symbol,desc]] of row.entries()){
     let btn=document.createElement('button')
     btn.type='button';btn.title=name+' • '+desc;btn.dataset.x=i;btn.dataset.y=j
     btn.innerHTML='<span class="talentOrb">'+emblem(symbol,color)+'<small></small></span><span class="talentName">'+name+'</span>'
     btn.onclick=()=>{selected=[i,j];confirm=false;refresh();sound('click')}
     btn.onkeydown=e=>{
       const delta={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
       if(!delta)return
       e.preventDefault()
       const next=grove.querySelector('button[data-x="'+(i+delta[0])+'"][data-y="'+(j+delta[1])+'"]')
       if(next){next.focus();next.click()}
     }
     arm.append(btn)
   }
   grove.append(arm)
 }
 $('toBag').onclick=bag
 $('resetTree').onclick=()=>{if(confirm){G.talents=[];changed()}else{confirm=true;refresh()}}
 refresh()
}
function attackRange(){
 return G.job==='warrior'?(lesson('reach')?62:50):G.job==='bard'?(lesson('stage')?153:118):G.job==='mage'?(lesson('far')?218:182):134
}
