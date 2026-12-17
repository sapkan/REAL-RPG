// The title and dressing room run independently of the simulation.
const initialLook={hair:'#78402d',skin:'#eda16e',cloak:'#607354',style:0,model:0}
const wardrobe=[
 ['skin','Skin',{'Porcelain':'#ffcfac','Peach':'#eda16e','Amber':'#d38a5f','Bronze':'#b16b46','Umber':'#8c503c','Chestnut':'#663d32','Ebony':'#493133'}],
 ['style','Hair',['Swept','Long','Cropped','Tied']],
 ['hair','Hair color',{'Raven':'#282438','Walnut':'#78402d','Auburn':'#ac4020','Honey':'#dda04f','Silver':'#d9dae3','Plum':'#793464','Forest':'#234b52'}],
 ['cloak','Cloak',{'Garnet':'#b53136','Ochre':'#c57532','Moss':'#608942','Jade':'#168471','Sapphire':'#295fb6','Iris':'#7a4dab','Midnight':'#2c324e'}]
]
let migrating=false,job="warrior",editing=false,draft,turnTo=1,future=false,previewFrame,entering=false
const safeName=s=>Array.from(String(s||'').normalize().replace(/[^\p{L}\p{M} '\u2019-]/gu,'').replace(/\s+/g,' ').trim()).slice(0,16).join('').trim()
const personal=s=>String(s).replace(/\bRowan\b/g,()=>G.heroName||'Rowan')
G.heroName=safeName(G.heroName)||'Rowan'
G.look={...initialLook,...G.look,model:HeroArt.modelFor(G.look||initialLook)}
function paintIdentity(){
 const n=$('name')
 n.textContent=G.heroName
 n.style.fontSize=Math.min(1.35,14/G.heroName.length)+'em'
 Portrait.draw($('face').getContext('2d'),'Rowan',G.look)
}
function switchScreen(id){
 for(const section of ['welcome','creator','prologue'])$(section).hidden=id!==section
 $('front').hidden=!id
 if(id==='welcome')Stage.showTitle()
 document.body.classList.toggle('playing',!id)
}
function selectModel(index){
 draft.model=index
 for(const b of $('modelOptions').children)b.setAttribute('aria-pressed',String(Number(b.dataset.model)===index))
 const {name,description}=HeroArt.models[index]
 const title=document.createElement('strong')
 title.textContent=name
 $('modelDetail').replaceChildren(title,' · '+description)
}
function modelTiles(){
 for(const b of $('modelOptions').children){
  const tile=b.firstElementChild
  Portrait.draw(tile.getContext('2d'),'Rowan',{...draft,model:Number(b.dataset.model)},0,false,{job:'warrior'})
 }
}
for(const [index,model] of HeroArt.models.entries()){
 const button=document.createElement('button'),tile=document.createElement('canvas'),name=document.createElement('span')
 button.type='button'
 button.className='modelChoice'
 button.dataset.model=index
 button.title=model.name
 button.onclick=()=>{selectModel(index);sound('click')}
 tile.width=tile.height=120
 tile.setAttribute('aria-hidden','true')
 name.textContent=model.name
 button.append(tile,name)
 $('modelOptions').append(button)
}
function wardrobeRows(){
 const root=$('editor')
 root.innerHTML=''
 for(const [key,label,choices] of wardrobe){
  const row=document.createElement('div'),opt=document.createElement('div'),name=document.createElement('span')
  name.textContent=label;row.className='editrow'
  row.append(name,opt);root.append(row)
  const button=(desc,fn)=>{
   const b=document.createElement('button')
   b.type='button';b.title=desc;b.setAttribute('aria-label',desc)
   b.onclick=()=>{sound('click');fn()};opt.append(b);return b
  }
  if(Array.isArray(choices)){
   opt.className='arrows'
   const name=document.createElement('span')
   const step=d=>{
    draft[key]=(draft[key]+d+choices.length)%choices.length
    name.textContent=choices[draft[key]]
    if(d)modelTiles()
   }
   button('Previous '+label,()=>step(-1)).textContent='‹'
   opt.append(name)
   button('Next '+label,()=>step(1)).textContent='›'
   step(0)
  }else{
   opt.className='swatches'
   for(const [tone,color] of Object.entries(choices)){
    const b=button(label+' · '+tone,()=>{
     for(const child of opt.children)child.setAttribute('aria-pressed',String(child===b))
     draft[key]=color
    if(key!=='cloak')modelTiles()
    })
    b.style.backgroundColor=color;b.setAttribute('aria-pressed',String(draft[key]===color))
   }
  }
 }
}
function dyeVisibility(){
 const row=$('editor').lastElementChild
 if(!row)return
 row.hidden=job!=='bard'&&!future&&(!editing||!(G.lining||G.worn?.chest?.rarity>=2))
 row.firstElementChild.textContent=job==='bard'&&!future?'Cloth dye':'Cloak'
}
const lateOutfits={}
function futureOutfit(job){
 if(!lateOutfits[job]){
  const material={warrior:'plate',mage:'cloth',bard:'leather',necromancer:'leather'}[job]
  const worn={}
  for(const item of Armory.catalog){
   if(item.tier!==3||item.material!==material)continue
   if(worn[item.slot]&&job!=='necromancer')continue
   worn[item.slot]={...item,rarity:3,level:40}
  }
  lateOutfits[job]={job,worn,weapon:'frost',charm:'wolf',temper:3,lining:2,level:40}
 }
 return lateOutfits[job]
}
function previewHero(ms){
 if($('creator').hidden)return
 const t=ms/1000,ctx=$('preview').getContext('2d')
 const kit=future?futureOutfit(job):editing?G:{job}
 Portrait.draw($('headshot').getContext('2d'),'Rowan',draft,t,false,kit)
 ctx.clearRect(0,0,540,498)
 HeroArt.draw(ctx,267,453,t,false,turnTo*Math.PI/2,0,draft,{...kit,job},408)
 previewFrame=requestAnimationFrame(previewHero)
}
function selectClass(id){
 job=id
 const s=schools[job]
 for(const button of $('classes').children)button.setAttribute('aria-pressed',String(button.dataset.job===job))
 $('classNote').innerHTML='<b>'+s.moves[0][0]+' &nbsp; · &nbsp; '+s.moves[1][0]+'</b><br>'+s.summary
 dyeVisibility()
}
for(const [id,s] of Object.entries(schools)){
 const btn=document.createElement('button')
 btn.type='button';btn.dataset.job=id
 btn.innerHTML='<img alt="" src="'+spellIcon(id,1)+'">'+s.name
 btn.onclick=()=>{selectClass(id);sound('click')}
 $('classes').append(btn)
}
function customize(existing=false,imported=false){
 migrating=imported
 $('paths').hidden=existing
 $('creator').classList.toggle('editing',existing)
 selectClass(existing?G.job:'warrior')

 editing=existing
 draft={...(editing||migrating?G.look:initialLook)}
 turnTo=1;future=false
 $('outfit').textContent='Preview late gear'
 $('yourName').value=editing||migrating?G.heroName:'Rowan'
 $('yourName').setCustomValidity('')
 $('embark').textContent=editing?'Save changes':migrating?'Continue':'Begin'
 wardrobeRows();dyeVisibility();selectModel(draft.model);modelTiles();switchScreen('creator')
 $('creator').scrollTop=0
 cancelAnimationFrame(previewFrame);previewFrame=requestAnimationFrame(previewHero)
}
$('leave').onclick=()=>{sound('click');switchScreen(editing?null:'welcome');if(editing)bag()}
$('leftlook').onclick=()=>{turnTo=(turnTo+1)%4;sound('click')}
$('rightlook').onclick=()=>{turnTo=(turnTo+3)%4;sound('click')}
$('outfit').onclick=()=>{future=!future;$('outfit').textContent=future?(editing?'Current gear':'Starting gear'):'Preview late gear';dyeVisibility();sound('click')}
$('randomize').onclick=()=>{
 for(const [k,,set] of wardrobe){
   const picks=Array.isArray(set)?set.map((v,i)=>i):Object.values(set)
   draft[k]=picks[Math.floor(Math.random()*picks.length)]
 }
 selectModel(Math.floor(Math.random()*HeroArt.models.length))
 wardrobeRows();dyeVisibility();modelTiles();sound('click')
}
$('yourName').oninput=()=>{ $('yourName').setCustomValidity('') }
$('yourName').onfocus=e=>e.target.select()
function wearIdentity(name){
 G.job=job;G.heroName=name;G.look={...draft}
}
$('tailor').onsubmit=e=>{
 e.preventDefault()
 const name=safeName($('yourName').value)
 if(!/\p{L}/u.test(name)){
  $('yourName').setCustomValidity('Use at least one letter in your name.')
  $('yourName').reportValidity();return
 }
 if(migrating){wearIdentity(name);enterGame();return}
 if(editing){
  wearIdentity(name);paintIdentity();save();switchScreen(null);paint();bag();return
 }
 function begin(){
  const fresh=JSON.parse(emptyGame)
  for(const key in G)delete G[key]
  for(const key in p)delete p[key]
  Object.assign(G,fresh.G);Object.assign(p,fresh.p)
  wearIdentity(name);audioButton()
  enterGame(true)
 }
 if(hasAdventure)modal('Start a new journey?',G.heroName+' is at level '+G.level+'. Starting over will replace this browser’s saved adventure.',[['Keep my save',()=>{}],['Replace save and begin',begin]],'panel')
 else begin()
}
function prologue(replay=false){
 switchScreen('prologue')
 document.body.classList.add('playing','storyStart')
 $('opening').innerHTML='<h2>Find Randios</h2><p>Granden, the milkman in the red hood, saw the wagon leave. Ask him which road it took.</p><button class="gold">Talk to Granden</button>'
 $('opening').querySelector('button').onclick=()=>{finishOpening();go(points.Granden,true)}
 Stage.start(replay)
}
function finishOpening(){
 if($('prologue').hidden)return
 const replay=Stage.stop()
 document.body.classList.remove('storyStart')
 if(replay){switchScreen('welcome');$('replay').focus({preventScroll:true});return}
 G.openingSeen=true;switchScreen(null);save()
}
$('replay').onclick=()=>prologue(true)
$('replay').textContent=hasAdventure?'Replay intro':'Watch intro'
function enterGame(opening=false){
 if(entering)return
 entering=true
 document.body.classList.add('preparing')
 requestAnimationFrame(()=>setTimeout(()=>{
  boot()
  const intro=opening||G.openingSeen===false
  if(intro){
   G.openingSeen=false
   prologue()
  }else switchScreen(null)
  document.body.classList.remove('preparing')
  save()
 },45))
}
$('skip').onclick=finishOpening
$('resume').hidden=!hasAdventure
$('resume').onclick=()=>schools[G.job]?enterGame():customize(false,true)
$('createNew').onclick=()=>{sound('click');customize()}
$('prefs').onclick=settings
$('credits').onclick=()=>modal('Mystery at Hand','<b>Chapter I &nbsp;·&nbsp; Find Randios</b><br>Written and built for Vibe Coded.<br><br><b>Music</b><br>“A Light Beyond the Ford” and “Under the Seal”<br>Original score for clarinet, flute, strings, horn, harp and bells.<br><small>Instrument samples from VSCO 2 Community Edition by Sam Gossner and Simon Dalzell, edited by Elan Hickler (CC0).</small><br><br><b>Type</b><br>Grenze Gotisch, Cinzel, Cormorant Garamond, Almendra and IM Fell English.<br><br>Art, music and dialogue play locally in your browser.',[['Return to title',()=>{}]],'panel')
$('frontSound').onclick=()=>{if(!unlocked&&!muted)roadMixer.activate();else toggleSound()}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}
}
if(!document.fullscreenEnabled)$('full').hidden=true
const lead=$(hasAdventure?'resume':'createNew')
lead.classList.add('primary')
lead.innerHTML='<span>'+lead.textContent+'</span>'
audioButton()
Stage.showTitle()
