// Three stops per story. The middle stop is a deduction from physical evidence.
// The last is a disposition of the find. Both choices survive a reload.
function travellerSpeech(o,line,actions){
 speech(o.type,line,[...actions,['Trade',()=>Treats.shop(o.giver||o.label)],['Farewell',()=>{}]])
 box.querySelector('h2').textContent=o.giver||o.label
}
const Extras=(()=>{
 const tales=[
 {
 title:'The Miller’s Wager',
 route:[[2636,2772,'Oswin the miller','Northeast of the broken cart','Granden'],[1828,3396,'The steward’s tally','East edge of the western roadside camp'],[3432,2876,'The butter crock','On the eastern bend of Milkweed Road']],
 start:'I put my last copper on a beetle called Sir Butter. Laugh all you like. The steward paid out, but the lad who collected for me has gone missing. Will you check the tally at the western camp?',
 hint:'Look for the race tally at the camp. Find my winnings and I’ll split them with you.',
 thanks:'Sir Butter’s retired. The wife’s threatened to race me next.',
 clue:'Three lads raced a snail, a flea and Sir Butter. The snail came last. Sir Butter finished between the other two. A blot of ale hides the names on the tally.',
 ask:'Where did Sir Butter finish?',
 answers:['First','Second','Third'],correct:1,
 miss:'Three runners. One on either side of the beetle.',
 reveal:'Under the second peg hangs a note in a boy’s hand. “Uncle Oswin, I hid the silver in the butter crock on the eastern bend. I’ve gone to fetch a bigger box.”',
 find:'You find a purse of silver and a little wooden box with holes bored in the lid. Something inside scratches at your thumb.',
 choices:[['Set Sir Butter loose in the hedge','He crawls out onto a hazel leaf. You put Oswin’s half of the purse aside. The lad races up with a box big enough for a rabbit.'],['Take him back to the miller','The miller counts out your share. His wife takes one look at the box and points him towards the barn.']]
 },
 {
 title:'The Unmarked Row',
 route:[[2736,4848,'Edric the mason','North of the fork into the Old Weald','Nodles'],[1700,5520,'Chisel marks','North of the three graves west of the pond'],[2160,6816,'A stone drawer','South of the two graves below the pond']],
 start:'The king paid me to cut three names off the stones west of the pond. Two families came back to carve theirs again. Will you find out who lies under the last stone?',
 hint:'I left a mark on each stone. A man ought to be remembered for the work of his hands.',
 thanks:'I keep my chisel sharp these days. I only cut names into stone now.',
 clue:'The three stones face south. From west to east, their carvings show a spoon, a boot and a spindle. On a scrap of paper tucked between the stones you read “Ivo made shoes. Maud served the stew. Our Linn could spin silk from thistles.”',
 ask:'Who lies furthest east?',
 answers:['Maud','Ivo','Linn'],correct:2,
 miss:'Read the tools from left to right on the map. Look for the spinner.',
 reveal:'The spindle turns in its socket. Behind it is a note. “I cut her likeness before I struck out her name. My stone drawer lies south of the pond.”',
 find:'Inside is a small carving of Linn with her sleeves rolled up. The stonecutter even caught the gap between her front teeth.',
 choices:[['Set the carving on her grave','A blue thread catches on her thumb. A traveller stops to look at her face.'],['Send it to her family','Her brother recognises the gap in her teeth. He starts to thank you, then asks if he can sit with her a while.']]
 },
 {
 title:'A Loaf for the River',
 route:[[5520,3524,'Toll guard Orra','Southwest of the Willowbrook mill','Knight'],[6728,2748,'A flour sack','Between the Applecross houses and the little pond'],[7036,5296,'A floury handprint','South of Willowbrook, just east of the road']],
 start:'The king takes his share of the flour. So does the mill. Now the clerk wants a share for the river. Ever seen a river eat bread? Follow the flour north and see where it goes.',
 hint:'Start by the pond at Applecross. A cart shed half its load there.',
 thanks:'I put my share of the flour in the oven this morning. My first loaf could have sunk a boat.',
 clue:'A sack holds twelve scoops. The baker got six. The mill and the crown got two each. A little pocket stitched into the lining is marked RIVER.',
 ask:'How many scoops fit the secret pocket?',
 answers:['Two','Four','Six'],correct:0,
 miss:'Take the baker’s six, then another four for the mill and crown together.',
 reveal:'You empty the pocket. Beneath the flour, a child has drawn a path south through the village. It ends at a bread oven.',
 find:'Three children are baking bread for families struck from the parish rolls. “The clerk says we’re to call it the river’s share,” says the eldest. “Will you tell on us?”',
 choices:[['Tell Orra the river eats well','Orra nods gravely. Next morning she puts a jar of honey beside the ford.'],['Ask Orra to feed the families openly','She demands a public count. By noon the baker is setting out an extra tray for anyone who asks.']]
 },
 {
 title:'A Fox at Confession',
 route:[[9472,3952,'Hobb the poultryman','Northwest of Sprinks in Briarwood','Fen'],[11400,5148,'Henhouse testimony','South of the pond beneath Cokie’s road'],[12232,3964,'The tithe box','Southwest of Nodles at the parish border']],
 start:'Seven hens gone in a night! My boy blames the fox. I’ve yet to meet a fox that can lift a latch. Take a look at the tracks by my henhouse, will you?',
 hint:'The henhouse is south of the pond, on the far side of Briarwood. Mind the rooster.',
 thanks:'All seven home. Six eggs this morning. I’ll be taking one to the priest.',
 clue:'Three trails leave the henhouse. A paw trail comes in over the mud and goes out under the gate. A bare footprint fills with rain. A trail of hobnailed church boots runs to the east. Beside the prints, a scrape swings from left to right and back again.',
 ask:'Which trail would a swinging cage leave?',
 answers:['The pawprints','The church boots','The bare feet'],correct:1,
 miss:'Look for scrapes where the cage struck the ground.',
 reveal:'A feather clings to the key of the parish tithe box. You find it in the mud beside a boot print.',
 find:'Seven hens spill out of the box. The priest has been selling their eggs at market. Across the lane, a red fox sits watching.',
 choices:[['Bring the hens back to the farmer','Hobb sends his son to fetch the priest. He wants a word about the eggs.'],['Open the box after Sunday prayers','The whole parish sees the priest chasing hens in his best vestments. By supper the village children have made a game of it.']]
 },
 {
 title:'The Well’s Last Wish',
 route:[[13732,4308,'Bess the gardener','Southeast of the parish wishing well','Ada'],[11948,1968,'A bent bucket','Northwest corner of the parish graveyard'],[14048,3024,'The dry spring','Upper east bend beyond the parish graves']],
 start:'The spring’s dry and the beans are wilting. My gran swore a cup of well water could set it running again. I left my bucket by the graves. Will you try?',
 hint:'There’s a little water in the trough by the graves. All you need is a cupful.',
 thanks:'Hear that? Frogs! Never thought I’d be so glad to hear the little devils.',
 clue:'The bucket has three holes, marked SORROW at the rim, HUNGER halfway up and THIRST in the bottom. There is a cork on a string.',
 ask:'Which hole must you plug to keep even a cupful overnight?',
 answers:['Sorrow','Hunger','Thirst'],correct:2,
 miss:'Water will find the lowest hole.',
 reveal:'You dip the bucket into the trough. A cup of water stays put. Your reflection points southeast, towards a dry spring. It keeps pointing after you put the bucket down.',
 find:'When you pour the cup into the hollow, water rises through a bed of tarnished pennies. The spring sighs. “You’re the first person to give me a drink.”',
 choices:[['Dig a runnel to the gardens','A clear thread of water reaches the beans. You catch yourself wishing them luck.'],['Make a drinking trough','By sundown a shepherd has brought his whole flock down to drink.']]
 },
 {
 title:'The Bell Diver',
 route:[[12240,7200,'Diver Moss','West of the Lanternbound camp towards the river','Kit'],[10400,7620,'A diving slate','Northwest of the ferry barrels on the marsh path'],[7400,9560,'A sunken locker','South of the easternmost bell, below the road']],
 start:'We hauled a cracked bell out of the marsh. There was a child’s shoe inside. My partner left a slate up by the ferry. I can’t bring myself to read it. Will you go?',
 hint:'We used knocks to signal from below. She’d scratch the pattern into her slate.',
 thanks:'I saw a child in the lane yesterday, hopping along in one shoe. I had to sit down.',
 clue:'“A long knock means pull. A short one means wait. Never move during a silence.” Underneath is a pattern cut by a shaking hand. Short, short, long, silence, long.',
 ask:'How many pulls will open the locker?',
 answers:['Two','Three','Five'],correct:0,
 miss:'Count only the long knocks. The silence has no command.',
 reveal:'The cord comes loose. In a hollow behind the slate you find a key wrapped in wool. Its tag reads EAST BELL.',
 find:'There are dozens of tiny shoes in the locker. A name and a birth date are sewn inside each tongue. The midwives hid a second record of the births here, beyond the king’s reach.',
 choices:[['Send copies home in the shoes','Moss stitches the soles back on. For the first time in years, the parents have proof their children were born here.'],['Leave the names with the midwives','The midwives teach Moss to read their private marks. He takes the first watch at the locker.']]
 }
 ]
 const state=i=>G.side?.['trail'+i]||0
 const pos=(i,j)=>tales[i].route[j]
 function bearing(i,j){
  const [x,y,name,place]=pos(i,j),dx=x-p.x,dy=y-p.y
  if(G.below)return '<b>'+name+'</b> · '+place+'<br><small>Return to the surface.</small>'
  const dir=['east','southeast','south','southwest','west','northwest','north','northeast'][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8]
  return '<b>'+name+'</b> · '+place+'<br><small>'+(inRange(tales[i].markers[j])?'Within reach':Math.ceil(Math.hypot(dx,dy)/32)+' strides '+dir)+'</small>'
 }
 function init(){
  tales.forEach((t,i)=>{
    t.markers=t.route.map(([x,y,label,place,type],j)=>add(type||'sign',x,y,{label,side:true,person:!!type,trail:i,stop:j}))
  })
 }
 function record(i,value){
  G.side=G.side||{}
  G.side['trail'+i]=value
  save()
 }
 function use(o){
  const i=o.trail,j=o.stop,t=tales[i],k=state(i)
  if(j===0){
   if(!o.person||!inRange(o))return
   const actions=[]
   if(!k)actions.push(['Accept · '+t.title,()=>{
    if(state(i)||!inRange(o))return
    record(i,1)
    modal(t.title,t.hint+'<br><br>'+bearing(i,1),[['Quest log',journal]])
   }])
   else if(k<3)actions.push(['Where do I go?',()=>modal(t.title,(k===1?t.hint:t.reveal)+'<br><br>'+bearing(i,k))])
   return travellerSpeech(o,k>=3?t.thanks:k===2?'Found a lead? Tell me how it ends when you get back.':k===1?t.hint:t.start,actions)
  }
  if(!k)return modal(o.label,'You can’t tell who left this here.')
  if(k>=3)return modal(t.title,t.choices[k-3][1]+'<br><br>Treasure claimed.')
  if(j!==k)return modal(t.title,(j<k?t.reveal:'You’ll need another clue before you can make sense of this.')+'<br><br>'+bearing(i,k))
  if(k===1){
   const puzzle=wrong=>modal(t.title,t.clue+'<br><br><b>'+t.ask+'</b>'+(wrong?'<br><br>'+t.miss:''),t.answers.map((a,index)=>[a,()=>{
    if(state(i)!==1)return
    if(index!==t.correct)return puzzle(true)
    record(i,2)
    modal(t.title,t.reveal+'<br><br>'+bearing(i,2))
   }]))
   return puzzle(false)
  }
  modal(t.title,t.find,t.choices.map(([choice,end],idx)=>[choice+'<br><small>'+(idx?'35 Silv':'18 Silv and a tonic')+'</small>',()=>{
   if(state(i)!==2)return
   Money.credit(idx?35:18)
   if(!idx)G.tonics++
   gain(95);record(i,3+idx)
   sound('loot')
   modal(t.title,end+'<br><br>Received '+(idx?'35 Silv.':'18 Silv and a tonic.'))
  }]))
 }
 function entries(){
  const rows=[]
  tales.forEach((t,i)=>{
   const k=state(i)
   if(!k)return
   const live=k<3,giver=t.route[0][2]
   const status=live?'Side quest · '+k+' / 2 · '+t.route[k][2]:'Completed · '+giver
   rows.push({title:t.title,live,status,open:()=>{
    const actions=[]
    if(live&&!G.below){
     const marker=t.markers[k]
     actions.push([(inRange(marker)?'Inspect ':'Walk to ')+marker.label,()=>go(marker,true)])
    }
    actions.push(['Quest log',journal])
    modal(t.title,'<b>'+giver+'</b><br><br>'+(live?(k===1?t.hint:t.reveal)+'<br><br>'+bearing(i,k):t.choices[k-3][1]),actions)
   }})
  })
  return rows
 }
 function log(){
  return tales.map((t,i)=>{
   const k=state(i)
   if(!k)return ''
   return '<b>'+(k>=3?'✓ ':'')+t.title+'</b> · '+t.route[0][2]+'<br>'+(k>=3?t.choices[k-3][1]:(k===2?t.reveal+'<br>':'')+bearing(i,k))
  }).filter(Boolean).join('<br><br>')||'No errands yet. Talk to travellers with a violet star and accept a request.'
 }
 let cooldown=0
 const seen=new Set()
 function step(dt){
  cooldown-=dt
  if(cooldown>0)return
  cooldown=.4
  for(let i=0;i<tales.length;i++){
   const k=state(i),key=i+'_'+k
   if(!k||k>2||seen.has(key))continue
   const [x,y,name]=pos(i,k)
   if(Math.hypot(p.x-x,p.y-y)<86){
    seen.add(key);cooldown=4
    toast(tales[i].title+' · '+name+' nearby')
    break
   }
  }
 }
 return {init,use,log,step,entries}
})()
