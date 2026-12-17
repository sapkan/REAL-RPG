const $=id=>document.getElementById(id),box=$('box'),screenCanvas=$('world'),c=screenCanvas.getContext('2d',{alpha:false})
const G={survey:4,skillEra:2,level:1,xp:0,weapon:'steel',charm:'',pet:'',aid:[],favor:false,gold:0,tonics:2,items:['steel'],open:[],step:0,talents:[],slain:[],ways:['wy0'],side:{},answers:{},hunt:{},harvest:{},tracking:null,scale:1,checkpoint:{x:2880,y:1448}}
const p={name:'Hero',x:2880,y:1448,dir:Math.PI/2,moving:false,attack:0,hp:100,sp:100}
let time=0,enemies=[],bg,buddy,autoSave=0,timer,started=false,lastZone='',lastAudio=0,muted=true,worldW,worldH,cx,cy
const emptyGame=JSON.stringify({G,p})
let hasAdventure=false
const saveName='thornwall.road.v2'
try{
 const data=JSON.parse(localStorage.getItem(saveName))
 if(data?.G&&data.p){
   Object.assign(G,data.G);Object.assign(p,data.p)
   if(data.G.survey!==4){
     // Save locations are world coordinates, unlike levels, item IDs or quest state.
     for(const a of [p,G.checkpoint,G.tracking,G.chain])if(a){
       const gate=a.x===720&&a.y===440
       a.x*=4;a.y=gate?1448:a.y*4
     }
     G.survey=4;delete G.gSites;delete G.gTaken;G.harvest={}
   }
   if(!data.G.skillEra){G.legacySkills=[1,1,2,4,5,6,7].filter(l=>G.level>=l).length;G.skillEra=2}
   if(G.answers?.Nell!=null){G.answers.Randios??=G.answers.Nell;delete G.answers.Nell}
   if(data.G.trailVersion<9&&G.level<=8)G.xp=Math.min(G.xp,Math.floor(xpNeed()*G.xp/(100+50*G.level)))
   hasAdventure=!!(G.heroName||G.step||G.xp||G.slain.length||G.open.length||G.intro||G.below||p.x!==2880||p.y!==1448)
   if(G.trailVersion!==10||G.dialogue>=beats[G.step]?.lines.length) G.dialogue=0
 }
}catch{}
function save(){
 if(!started)return
 Spoils.watch()
 try{localStorage.setItem(saveName,JSON.stringify({G:{...G,trailVersion:10},p:{x:p.x,y:p.y,dir:p.dir,hp:p.hp,sp:p.sp}}))}
 catch{toast('This browser blocked local saving.')}
}
const goalObj=()=>G.below?null:points[beats[G.step]?.id]
const current=()=>G.below?null:G.tracking||(!G.free&&goalObj())
const chapter=id=>beats.findIndex(o=>o.id===id)
const guarded=o=>o?.id&&enemies.some(e=>e.pack===o.id||e.id===o.id)
const combatants=()=>[...enemies,...livingRabbits()]
const door=o=>['mill','forge','jail'].includes(o.type)
const reach=o=>['house','forge','mill','jail'].includes(o.type)?84:o.person?39:44
function inRange(o){if(door(o))return p.y>o.y&&dist(p,o)<47&&clear(p,{x:o.x,y:o.y+8});return Math.hypot(o.x-p.x,o.y-p.y)<reach(o)&&clear(p,nearEdge(o))}
function nearEdge(o){
 if(o.l==null)return o
 const dx=p.x-o.x,dy=p.y-o.y
 const t=Math.min(1,Math.max(Math.abs(dx)>0?(o.r-o.x+8)/Math.abs(dx):Infinity,0),dy>0?6/dy:dy<0?(o.y-o.u+5)/(-dy):Infinity)
 return {x:o.x+dx*t,y:o.y+dy*t}
}
function toast(str){str=personal(str);$('toast').textContent=str;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3000)}
function spawnEnemy(name,x,y,id,pack,hp){
 if(G.slain.includes(id))return
 let start=landing(x,y)
 let e={...start,homeX:start.x,homeY:start.y,dir:Math.PI/2,attack:0,moving:false,name,id,pack,hp,max:hp}
 Spoils.scale(e);enemies.push(e);return e
}
function landing(x,y){
 if(!solid(x,y))return {x,y}
 for(let r=5;r<160;r+=4)for(let a=0;a<TAU;a+=.3){
 let X=Math.round(x+cos(a)*r),Y=Math.round(y+sin(a)*r);if(!solid(X,Y))return {x:X,y:Y}}
 return {x:2880,y:1448}
}
function loadMobs(){
 for(let m of mobs){
 if(m.name==='Warden'&&G.step<chapter('Warden'))continue
 if(enemies.some(e=>e.id===m.id))continue
 let hp={Knight:174,Hound:105,Wisp:102,Scribe:133,Warden:2450}[m.name]
 spawnEnemy(m.name,m.x,m.y,m.id,m.pack,m.name==='Warden'?hp:Math.floor(hp*(m.y>6400?1.35:m.x>8280?1.18:1)))
 }
}
function fallen(e){
 if(e.type==='Hare'){
   const respawns=G.rabbitRespawns??={}
   if(respawns[e.id])return
   respawns[e.id]=Date.now()+120000
   if(Math.random()<.5)Spoils.rabbitHide()
   else save()
   return
 }
 G.slain.push(e.id);enemies=enemies.filter(a=>a!==e);Spoils.reward(e)
 if(e.pack&&!guarded(points[e.pack])&&e.pack!=='bounty')toast('The way is clear.')
 if(e.name==='Warden'){Triumph.rise();points.Warden.x=e.x;points.Warden.y=e.y;G.chain={x:e.x,y:e.y};indexLand();toast('Break the Warden’s chain.')}
 save()
}
function relocate(pos){
 stop();buddy=null;Object.assign(p,landing(pos.x,pos.y),{moving:false,attack:0})
 if(typeof resetMotion==='function')resetMotion()
 Combat.reset()
}
function died(){
 if(G.below){G.below=false;Nav.build()}relocate(G.checkpoint);p.hp=maxLife();p.sp=100;G.tonics=Math.max(1,G.tonics)
 enemies=enemies.filter(a=>a.pack==='bounty');loadMobs();save()
 modal('A second breath','You wake at your last safe stop. You still have your gear and quest progress. Roll clear of the red marks and strike while your foe recovers.')
}
function ico(n){return '<img class="ico" src="'+(reliefIcon(n)||drawGlyph(n).toDataURL())+'" alt="">'}
function modal(title,body,actions=[],style=''){
 stop();Sight.reset();keys={};joy=null;resetStick();p.moving=false
 ChatVoice.stop();finishLine=()=>false
 box.className=style
 box.innerHTML='<h2>'+personal(title)+'</h2><div class="copy">'+personal(body)+'</div>'
 for(let [txt,fn] of actions){
 let b=document.createElement('button');b.innerHTML=personal(txt);b.onclick=()=>{box.close();fn()};box.append(b)}
 const back=document.createElement('button');back.className='close';back.setAttribute('aria-label','Close');back.textContent='×';back.onclick=()=>box.close();box.append(back)
 if(!style||style==='end'){let b=document.createElement('button');b.className='back';b.textContent='Back to the road';b.onclick=()=>box.close();box.append(b)}
 if(!box.open)box.showModal()
 box.scrollTop=0;box.focus({preventScroll:true})
}
const extras={Dobby:'Map recovered · Dobby will trade with you',well:'Dobby now guards you · 20% less damage',Bilbo:'Bilbo knows a shortcut · Faster travel on safe roads',forge:'Blue lens found · Forge unlocked',Cokie:'Cokie can now travel with you',Nodles:'Nodles sharpened your knife · +1 power',Randios:'Passage to Thornwall restored'}
function complete(choice){
 const b=beats[G.step],id=b.id
 if(choice!==undefined)G.answers[id]=choice
 if(id==='Bilbo')G.pet='Bilbo'
 if(id==='well')G.pet='Dobby'
 if(id==='Nodles')G.sharp=true
 if(id==='Mystery'&&choice>0&&G.answers.Dobby>0&&G.answers.Sprinks>0){G.favor=true;extras.Mystery='Unspoken Favor · Heal on every cut'}
 if(['lantern','ferry','rebel'].includes(id)&&(choice===0||choice===2)){G.aid.push(id);extras[id]={lantern:'Lanternbound · +15 maximum life',ferry:'Mirefolk · Recover life over time',rebel:'Unscripted · Rolls cost less'}[id]}
 justVisited=goalObj()
 G.step++;G.dialogue=0;G.checkpoint={x:p.x,y:p.y}
 if(id==='jail'){p.hp=maxLife();G.tonics=Math.max(G.tonics,2);loadMobs()}
 if(id==='Randios'&&!G.ways.includes('wy5'))G.ways.push('wy5')
 gain(G.step<7?38:G.step<14?72:110);p.hp=Math.min(maxLife(),p.hp+10);sound('level');save()
 if(id==='mother')return ending()
 if(id==='Granden'||id==='cart'||id==='mill'||id==='Dobby')return
 if(id==='Randios')return modal('The road home','Randios lights the waystone. Through the flame you see the gates of Thornwall.',[['Return to Thornwall Gate',()=>warp(shrines[0])]])
 if(extras[id])toast(extras[id])
}
function ending(){modal('Mystery at Hand',epilogues[G.answers.Randios??0]+'<br><br>By dawn, everyone from the quarry has a bed at Ada’s camp. There’s no sign of Mystery.<br><br><b>Chapter I complete</b><br>You can still explore the valley, follow side quests and hunt for bounties.',[['Quest log',journal]],'end')}
function dialogue(k=G.dialogue||0){
 const b=beats[G.step],id=b.id
 G.dialogue=k;save()
 if(k===b.lines.length&&(id==='cards'||id==='bell'))return sequence(id)
 let [speaker,line]=b.lines[k]
 if(id==='well'&&speaker==='Dobby'&&G.answers.Dobby===1)line='The bandage held. Stay close. I’ll guard you.'
 if(id==='mother'&&speaker==='Narrator'&&line.includes('Two knocks')&&!muted)motif('knock')
 let last=k===b.lines.length-1,actions=last&&b.choices?b.choices.map(([label,response],i)=>[label,()=>speech(points[id].label,response,[['Continue',()=>complete(i)]])]):[[last?(id==='cards'?'Lay out the cards':id==='bell'?'Pull the ropes':'Continue'):'Next  ›',()=>last&&id!=='cards'&&id!=='bell'?complete():dialogue(k+1)]]
 if(k===0&&points[id].person&&!last)actions.push(['Trade',()=>Treats.shop(points[id])])
 speech(speaker,line,actions,b.title)
}
function warp(o){relocate({x:o.x,y:o.y+32});G.checkpoint={x:p.x,y:p.y};save();sound('level')}
function waypoint(o){
 if(!G.ways.includes(o.key)){G.ways.push(o.key);sound('level');gain(20)}
 G.checkpoint={x:p.x,y:p.y};save()
 modal(o.name,'You can travel here from any lit waystone. If you fall in battle, you’ll wake here.',shrines.filter(a=>a!==o&&G.ways.includes(a.key)).map(a=>['Travel to '+a.name,()=>warp(a)]))
}
function use(o){
 if(!o||!inRange(o))return
 if(o.id==='Bilbo'&&!bilboSafe(o))return
 stop()
 if(o.hp!==undefined){if(combatants().includes(o))Sight.engage(o);return}
 if(o.below)return Below.use(o)
 if(o.resident)return Townsfolk.talk(o)
 if(o.hunt)return Hunt.use(o)
 if(o.silver)return Windfalls.take(o)
 if(o.resource)return Forage.use(o)
 if(o.side)return Extras.use(o)
 if(o.reward)return loot(o)
 if(o.type==='shrine'){if(danger())return toast('Clear the area before using the stone.');return waypoint(o)}
 if(o.type==='sign')return modal('Waypost',o.text.split('|').join('<br>'))
 if(o.type==='fire'){
  if(danger())return toast('Lose your pursuers before resting.')
  p.hp=maxLife();p.sp=100;G.checkpoint={x:p.x,y:p.y};save()
  return modal('Campfire','You rest and recover your strength. This is now your last safe stop.',[['Cook at the fire',Forage.craft]])
 }
 if(guarded(o))return toast('Clear the guards first · use 1 to attack and 2 for your specialty')
 if(o===goalObj()){if(o.person)p.dir=Math.atan2(o.y-p.y,o.x-p.x);return mechanism(o)}
 if(o.id==='forge'&&G.step>=7)return forge()
 if(o.id==='mother')return G.step===beats.length?ending():modal('Sealed by the Crown','The king’s seal is set deep in the oak. Above you, a sentry turns his back.')
 if(o.id==='Dobby'&&G.step>=3)return Treats.shop()
 let b=beats[chapter(o.id)]
 if(o.person&&chapter(o.id)>=G.step&&o.id!=='Granden'){
  let aside={Dobby:'Mind my paw. Stay there.',Bilbo:'I know that smell! Been in the castle pantry again?',Izzy:'If we’ve met before, you’ll have to remind me. It’s been a long morning.',Sprinks:'Is that a pack of cards in your pocket? Take it outside, for pity’s sake.',Cokie:'Salut. If the postmaster asks, you saw a very handsome dog headed the other way.',Nodles:'Look who’s come to pick the crust off my pie. Get yourself a plate.',Mystery:'Stop. I want to see both hands.',lantern:'There’s broth for strangers too. Bring a bowl.',ferry:'New to the marsh? Keep your boots on. The leeches here are big enough to saddle.',rebel:'I don’t know you. Keep your hands where I can see them.',Randios:'Will you look for my page? I don’t dare read it alone.'}
  if(aside[o.id])return speech(o.label,aside[o.id],[['Trade',()=>Treats.shop(o)],['Leave',()=>{}]])
 }
 if(o.person&&chapter(o.id)<G.step){
   const after={Granden:G.step===1?'Southwest down Milkweed Road, lad. Look under the jug in the cart with the broken wheel.':G.step>=22?'You found her, lad. I knew you would.':'I’ll keep an eye on the gate.',Dobby:G.step<12?'Go on. I’ll watch.':'I’m here.',Bilbo:'I found your other glove! Well. Half of it.',Mystery:G.step===beats.length?'I told you to leave me be.':'Keep your name to yourself. You’ll live longer.',Izzy:'You can use my forge. There’s coal enough for both of us.',Sprinks:'You left the cards in the chest, didn’t you?',Cokie:'Ça suffit. No more royal errands. If you’ve got work, tell me who’s paying first.',Nodles:'Another bowl? Go on, then.',lantern:'We’ve made up the beds. Bring them home.',ferry:'I’ll keep the crossing open.',rebel:G.step<18?'High, low, middle. Then the felt.':'Funny how quiet it gets when the bells stop.',Randios:'Let’s play one more time. You draw the door.'}
   const gossip={
     Granden:['What keeps the rats out of your barn?', 'The fear of Mystery. I painted two white paws on the door last spring. Haven’t lost a grain since.'],
     Sprinks:['Why do you deal with the windows shut?', 'Last time I drew a king, a tax collector climbed in.'],
     Izzy:['Does Mystery ever pay her debts?', 'In mice. I’ve asked her twice to stop.'],
     Nodles:['What’s in the stew?', 'A secret. And if you find a brass button, that’s mine.'],
     ferry:['Did you grow up here?', 'I used to be an outsider like you, till she took a dagger to my heart.'],
     rebel:['What’s the worst part of keeping watch?', 'The geese. They know the password.'],
     Cokie:['What happened at the butcher’s?', 'He says I stole a sausage. Moi? I caught it before it hit the mud. Ungrateful, that man.'],
     Bilbo:['Have you seen my other boot?', 'Yes! Shall I dig it up?']
   }[o.id]
  const roamers=mobs.filter(m=>!m.pack&&m.name!=='Warden'&&G.slain.includes(m.id)&&dist(m,p)>185)
  const huntAgain=()=>{
    const ids=new Set(roamers.map(m=>m.id))
    G.slain=G.slain.filter(id=>!ids.has(id));loadMobs();save()
    toast('Fresh tracks · '+roamers.length+' enemies have returned to the wilds.')
  }
   const leave=['Leave',()=>{}]
   const options=[['Trade',()=>Treats.shop(o)],...(o.id==='Izzy'&&G.step>=7?[['Forge',forge]]:[]),...(roamers.length&&['Granden','Izzy','Nodles','lantern','ferry','rebel'].includes(o.id)?[['Hunt again · Bring back '+roamers.length+' wild enemies',huntAgain]]:[]),leave]
   return speech(o.label,after[o.id],gossip?[[gossip[0],()=>speech(o.label,gossip[1],o.id==='ferry'?[['Mystery?',()=>speech(o.label,'Aye. Right through the heart I’d carved in the ferry rail. I’d put my initials beside hers. She made her feelings plain.',[leave])],leave]:[leave])],...options]:options)
 }
 if(chapter(o.id)<G.step)return modal(o.label,b.note)
 modal(o.label,({Dobby:'A dog-bear shields a scrap of paper with her paws.',cart:'There’s milk all over the road. Granden’s cart has lost a wheel.',jail:'A red thread seals the iron lock. You can hear breathing inside.',well:'You hear a voice in the water, too faint to understand.',grave:'A corner of green wool sticks out beneath a loose stone.',cards:'A voice from the trees yells, “Don’t touch the cards!”',ledger:'The clasp is bound with a heavy chain.',mill:'Dry linen hangs beside the miller’s press.'})[o.id]||({forge:'A corner of parchment sticks out from beneath the bellows.'}[o.id]||'There’s nothing more to see here.'))
}
function journal(){
 if(box.open&&box.classList.contains('speech'))return
 const b=beats[G.step],target=points[b?.id]
 const log=beats.slice(0,G.step).reverse().map(a=>'<b>'+a.title+'</b><br>'+a.note).join('<br><br>')
 const note=G.step?beats[G.step-1].note:'They took Randios at dawn and shut the gates behind me. Granden saw which road the wagon took.'
 const actions=[]
 const jobs=[...Hunt.entries(),...Extras.entries()]
 const row=j=>['<span class="questEntry'+(j.live?'':' closed')+'"><b>'+j.title+'</b><small>'+j.status+'</small></span>',j.open]
 actions.push(...jobs.filter(j=>j.live).map(row))
 if(G.below)actions.push(['View the underground map',atlas])
 else if(target)actions.push([(inRange(target)?(target.person?'Talk to ':'Inspect '):'Walk to ')+target.label,()=>{G.tracking=null;G.free=false;go(target,true);save()}])
 if(b&&(G.free||G.tracking))actions.push(['Track the main story',()=>{G.free=false;G.tracking=null;save()}])
 if(G.step)actions.push(['Story so far',()=>modal('Story so far',log,[['Quest log',journal]])])
 if(!b)actions.push(['Read the ending',ending])
 actions.push(['Other adventures',sideJournal])
 actions.push(...jobs.filter(j=>!j.live).map(row))
 modal('Quest log',b?'<b>'+b.goal+'</b><br>'+zone(target.x,target.y)+'<br><br>'+note:epilogues[G.answers.Randios??0],actions)
}
function sideJournal(){
 modal('Other adventures','Travellers offer work and guild hunters pay bounties. Your log only lists jobs you’ve heard about.',[
 ['Side quests',()=>modal('Side quests',Extras.log(),[['Other adventures',sideJournal]])],
 ['Bounties',Hunt.menu],
 ['The Drowned Archive',()=>modal('The Drowned Archive','Find black stair marks near the Old Weald, Briarwood or Cinder Quarry. Leave an offering at each of the three shrines, then search the central tomb.<br><br>Names restored · '+(G.keysFound?.length||0)+' / 3'+(G.crest?'<br>Ring recovered.':''),[['Other adventures',sideJournal]])],
 ['World map',atlas],['Quest log',journal]])
}
