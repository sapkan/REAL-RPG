// Residents stay within their own yards so the land index can use their home block.
const Townsfolk=(()=>{
 const roster=[
  ['tere','Tere the baker','Ada',754,390,'baker',false,
    'I’ve got two loaves left. The darker one will keep another day.',
    'How early do you bake?',
    'Before the watch changes. My bread’s cold by the time they remember to pay.'],
  ['bran','Bran Holdfast','Knight',674,390,null,false,
    'If you’re waiting on someone inside, stand a little clear of the gate.',
    'Do they open it again tonight?',
    'Only to bring in the watch. I’ll be on this side till morning.'],
  ['elis','Elis the seamster','Kit',831,407,null,true,
    'Stand on the dry stones. Mud takes longer to get out of wool than blood does.',
    'What are you mending?',
    'My sister’s coat. I promised her I’d stop putting it off.'],
  ['berit','Berit Shaw','Fen',796,484,null,false,
    'Hold that side of the sack a moment. No, the other side. There.',
    'What’s in it?',
    'Oats. I’m keeping the good stuff for the mare. She’s the one pulling us home.'],
  ['mara','Mara Reed','Ada',1624,1003,'cook',true,
    'There’s room by the stove if you’re eating. Leave the wet coat outside.',
    'Who taught you to cook?',
    'My first husband. He burned everything. I learned what to take off the fire and when.'],
  ['tavin','Tavin Sedge','Fen',1485,872,null,false,
    'This water’s up another finger. I put a nail in the post yesterday.',
    'Are you worried about the mill?',
    'I’m worried about the flour down on the floor. The stone isn’t going anywhere.'],
  ['nella','Nella the carter','Kit',1806,902,null,true,
    'One of my wheels goes quiet just before it splits. I wish it would squeak like the other one.',
    'Do you travel much?',
    'Only as far as I can walk back with a broken wheel. I found that out the hard way.'],
  ['willem','Willem Ash','Kit',1928,880,null,false,
    'I’m trying to keep the nails straight. The last barrel came apart before it reached the bridge.',
    'Who ordered the barrel?',
    'The miller. Paid me half in advance, which is how I know he meant the good wood.'],
  ['iona','Iona Bell','Ada',1778,1150,null,true,
    'If you see a dog with burrs in his ears, bring him here. He won’t sit still for anyone else.',
    'Is that your dog?',
    'They’re never anybody’s dog when there’s a hole in the fence.'],
  ['sil','Sil the orchard keeper','Fen',1545,661,'farm',false,
    'Bruised ones are cheaper. Cut the soft away and the rest’s perfectly good.',
    'How was the harvest?',
    'Enough for us. Whether it’s enough for the clerk is a different question.'],
  ['tess','Tess Alder','Izzy',1774,661,null,false,
    'Don’t tug that branch. I spent half yesterday getting it tied up straight.',
    'Why bother saving it?',
    'My father planted this row. I can spare ten minutes for a branch.'],
  ['oslac','Oslac Penn','Granden',1518,561,null,true,
    'Someone’s taken the small ladder again. If you find it, I’m behind this wall.',
    'Where does it usually turn up?',
    'In the next field. People remember where they climbed up and forget where they climbed down.'],
  ['merrit','Merrit Vale','Kit',3294,1871,'cook',false,
    'There’s stew. Tell me if you’ll need a bowl tomorrow and I’ll put some aside.',
    'How long have you been cooking out here?',
    'Long enough to know which tent leaks. I carry the bowls there first.'],
  ['lucan','Lucan the lamplighter','Fen',3300,862,null,true,
    'Wait till the wick catches. This lane’s black as a cellar if I leave it too soon.',
    'Do you light all of them?',
    'The ones people use. There’s nobody in the last house anymore.']
 ]
 const clothes=[
   'a7977c 685945 392d2c','818c8f 4c585f 262c31','877993 51465d 302732',
   '9e795d 624834 322622','8e9b79 516442 2c372e','70999c 416469 293c42',
   'a78f64 6e593f 342c26','837c72 504441 2c2527','aa857e 744b51 39282b',
   '9a9b57 5d6035 343625','a06d52 6b4236 35282a','7b8b86 49615d 2b3739',
   'b48663 7c5946 3f2d29','818fa1 4c5a6d 292e40'
 ]
 const greetings=[
   'Back again? The rye’s better if you warm it by the fire.',
   'Evening. You can stand here with me, if you’ve nowhere to be.',
   'Mind the needle. I keep losing it in this light.',
   'The mare’s had hers. If you’re hungry, try the baker.',
   'Go on, sit by the stove. The bench is dry.',
   'The nail’s still showing. I’ll take that as good news.',
   'I put a fresh wedge in the wheel. We’ll see how long it holds.',
   'Careful there. Those hoops are only resting on it.',
   'He came back with twice as many burrs. I ought to shear him.',
   'There are some good eating apples at the bottom of that basket.',
   'This branch held through the wind. I think it’ll be all right.',
   'I’ve started keeping the ladder indoors. Now no one can find it, including me.',
   'You can eat here if you like. It’s warmer than the road.',
   'I saved a little oil for this lane. Keep to it if you’re walking late.'
 ]
 const guarded=new Set(['bran','elis','tavin','sil','lucan'])
 const residents=[]
 const roamLimit=110
 let escort
 // If a prop occupies a yard, look for the nearest open place in the same area.
 function findHome(x,y){
   const area=zone(x,y)
   const busy=things.filter(o=>o.label&&dist(o,{x,y})<180)
   const open=(a,b)=>!solid(a,b,12)&&zone(a,b)===area&&busy.every(o=>dist(o,{x:a,y:b})>68)
   if(open(x,y))return {x,y}
   for(let d=12;d<=96;d+=12){
     for(let i=0;i<12;i++){
       const a=x+Math.cos(i*TAU/12)*d,b=y+Math.sin(i*TAU/12)*d
       if(open(a,b))return {x:a,y:b}
     }
   }
   return null
 }
 function init(){
   if(residents.length)return
   for(const [i,[id,label,portrait,x,y,vendor,welcoming,first,ask,answer]] of roster.entries()){
     const home=findHome(x*4,y*4)
     if(!home)continue
     const shifts=[]
     const heading=(i*.63+1.65)%TAU
     for(const turn of [0,-1.22,1.1,Math.PI]){
       const a=heading+turn
       const work={x:home.x+Math.cos(a)*73,y:home.y+Math.sin(a)*73,dir:a}
       if(!solid(work.x,work.y,12)&&clear(home,work))shifts.push(work)
     }
     actor.resident(label,portrait,clothes[i].split(' ').map(hex=>'#'+hex))
     residents.push(add(label,home.x,home.y,{
       resident:true,residentId:id,flat:true,person:true,label,home,shifts,vendor,voice:portrait,
       personalSpace:guarded.has(id)?22:welcoming?10:14,
       welcoming,first,ask,answer,greeting:greetings[i],atWork:false,nextShift:10+(i%6)*3,shiftIndex:0,
       dir:heading,moving:false
     }))
   }
 }
 function step(dt){
   if(G.below||box.open)return
   for(const o of residents){
     const range=dist(o.home,p)
     if(range>1690||intent===o){o.moving=false;continue}
     if(escort?.o===o&&(time>escort.until||range>roamLimit||danger()))escort=null
     if(time>=o.nextShift){
       o.atWork=!o.atWork
       if(o.atWork)o.work=o.shifts[o.shiftIndex++%Math.max(1,o.shifts.length)]
       o.nextShift=time+(o.atWork?16:22)+(o.seed%9)
     }
     let target=o.atWork&&o.work?o.work:o.home
     if(!clear(o,target))target=o.home
     if(o.yieldTo&&dist(o,p)>38)o.yieldTo=null
     if(!o.yieldTo&&dist(o,p)<o.personalSpace){
       const a=dist(o,p)<.01?o.dir+Math.PI:Math.atan2(o.y-p.y,o.x-p.x)
       const aside={x:o.x+Math.cos(a)*21,y:o.y+Math.sin(a)*21}
       if(!solid(aside.x,aside.y,10)&&clear(o,aside)&&dist(o.home,aside)<roamLimit)o.yieldTo=aside
     }
     if(o.yieldTo)target=o.yieldTo
     else if(escort?.o===o&&!solid(p.x,p.y)&&clear(o,p)){
       if(dist(o,p)<48){o.moving=false;continue}
       target=p
     }
     const d=dist(o,target)
     o.moving=false
     if(d<=2||!clear(o,target))continue
     const vx=target.x-o.x,vy=target.y-o.y
     const length=Math.min(d,dt*(escort?.o===o?51:27))
     const x=o.x,y=o.y
     const next={x:x+vx/d*length,y:y+vy/d*length}
     if(dist(o.home,next)>roamLimit)continue
     move(o,next.x-x,next.y-y)
     const travelled=Math.hypot(o.x-x,o.y-y)
     if(travelled<=.01)continue
     o.dir=Math.atan2(o.y-y,o.x-x);o.moving=true
   }
 }
 function talk(o){
   const seen=G.residentVisits??={}
   const visits=seen[o.residentId]||0
   seen[o.residentId]=Math.min(2,visits+1)
   save()
   o.dir=Math.atan2(p.y-o.y,p.x-o.x);o.moving=false
   const actions=[]
   if(o.vendor)actions.push(['Buy food',()=>TownFood.shop(o)])
   const reply=()=>{
     const linger=o.welcoming?()=>{escort={o,until:time+8}}:()=>{}
     speech(o.type,o.answer,[...actions,['Good day',linger]],null,o.voice)
   }
   speech(o.type,visits?o.greeting:o.first,[[o.ask,reply],...actions,['Good day',()=>{}]],null,o.voice)
 }
 return {init,step,talk}
})()
