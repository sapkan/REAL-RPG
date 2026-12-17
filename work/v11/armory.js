// Static patterns are shared by all classes. A find has its own immutable roll identity.
const Armory=(()=>{
 const slots=['head','chest','hands','legs','feet']
 const fabrics=['cloth','leather','plate']
 const schools={warrior:fabrics,bard:['leather'],necromancer:['cloth','leather'],mage:['cloth']}
 const bounds=[[1,20],[21,30],[31,40]]
 // One row per workshop. Columns run from head to foot. The mixed workshops
 // rotate their materials so each region has a complete wardrobe for every job.
 const patterns=[
  [1,'CCCCC','#607887','haste','Dyer’s Wimple','Milkweed Smock','Inkblot Cuffs','Darned Flannels','Choir Slippers'],
  [1,'LLLLL','#986342','speed','Kestrel Cap','Toll Keeper’s Jerkin','Orchard Grips','Bramble Chaps','Poacher’s Treads'],
  [1,'PPPPP','#899097','crit','Quarry Sallet','Gatehouse Harness','Riveter’s Fists','Bridge Guard’s Cuisses','Cinder Sabatons'],
  [1,'CLPCL','#667249','leech','Sexton’s Veil','Tanner’s Folly','Hinge Breakers','Thistle Weave','Ferry Waders'],
  [1,'LPCLP','#94584c','crit','Foxbridge Mask','Copper Kettle Jack','Red Thread Mitts','Rookery Breeks','Oxheel Plates'],

  [2,'CCCCC','#735683','leech','Veil of Unsaid Names','Ash Scribe’s Cassock','Pallbearer’s Wraps','Vesper Leggings','Soft Steps of Lent'],
  [2,'LLLLL','#577168','crit','Marsh Falcon Hood','Salted Hide Coat','Lantern Snuffers','Floodplain Striders','Hushwater Boots'],
  [2,'PPPPP','#82766a','haste','Iron Cantor’s Helm','Bellfounder’s Breastplate','Clapper Gauntlets','Furnace Tassets','Brazen Spurs'],
  [2,'PCLPC','#476984','speed','Ledger Guard’s Visor','Wax Seal Mantle','Counterfeit Fingers','Gaoler’s Lames','Blue Shroud Shoes'],

  [3,'CCCCC','#9485ab','haste','Hood of the Ninth Witness','Shroud of the Last Census','Mercy’s Stitches','Swanfall Silks','Slippers of the Pale Choir'],
  [3,'LLLLL','#984955','leech','Red Hart Cowl','Oathskin Brigandine','Bloodletter’s Gloves','Widowmaker’s Leathers','Hind of the Hunt'],
  [3,'PPPPP','#ac9368','crit','Crown of the Empty Bench','Judgement Cuirass','Fists of the Silent Court','Sundown Legguards','Kingbreaker’s Heels'],
  [3,'CLPCL','#527f86','speed','Blind Ferryman’s Scarf','Undertow Hauberk','Chain Diver’s Claws','Siltspinner Tights','Glasswater Stride'],
  [3,'PCLPC','#7f788e','leech','Mask of the Second Hand','Vestment of Lost Hours','Clockmaker’s Grasp','Midnight Faulds','Footfalls of Tomorrow']
 ]
 const catalog=patterns.flatMap(([tier,mix,color,perk,...names],row)=>names.map((name,i)=>({
  id:'arm-'+(row*slots.length+i+1),name,slot:slots[i],material:fabrics['CLP'.indexOf(mix[i])],tier,
  minLevel:bounds[tier-1][0],maxLevel:bounds[tier-1][1],color,perk
 })))
 const byId=new Map(catalog.map(t=>[t.id,t]))
 const attrs=['life','power','guard','crit','haste','leech','speed']
 const perks=attrs.slice(3)
 const labels=['life','power','guard','crit','haste','leech','speed']
 const caps=[130,30,32,30,25,10,25]
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 const integer=(v,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(v)||0)))
 const permitted=(job,item)=>!!item&&schools[job]?.includes(item.material)===true
 const canWear=item=>permitted(G.job||'warrior',item)&&(G.level||1)>=item.level
 const zeros=()=>Object.fromEntries(attrs.map(k=>[k,0]))
 let serial=0
 const appraisal=(level,rarity)=>3+Math.floor(level*.32)+[0,2,6,12][rarity]
 function roll(level,source,minimumRarity=0){
  level=integer(level,1,40)
  source=String(source?.name||source||'Thornwall')
  const t=pick(catalog.filter(v=>level>=v.minLevel&&level<=v.maxLevel))
  const bonus=/warden|boss|tomb|bounty/i.test(source)?.085:/chest|cache|elite/i.test(source)?.03:0
  const luck=Math.random()+bonus
  const rarity=Math.max(integer(minimumRarity,0,3),luck>=.975?3:luck>=.82?2:luck>=.49?1:0)
  const uid='mail-'+Date.now().toString(36)+'-'+(++serial).toString(36)+'-'+Math.random().toString(36).slice(2,10)
  const price=appraisal(level,rarity)
  const item={...t,uid,source,level,rarity,price,...zeros()}
  const index=slots.indexOf(t.slot)
  const scale=(.14+.86*level/40)*(.91+.085*rarity)
  const variance=()=>.9+Math.random()*.2
  const armor=t.material==='plate'?1.16:t.material==='cloth'?.86:1
  item.life=Math.max(1,Math.round([14,24,10,20,12][index]*scale*variance()*Math.sqrt(armor)))
  item.power=Math.max(1,Math.round([4,4,5,3,2][index]*scale*variance()/Math.sqrt(armor)))
  item.guard=Math.max(1,Math.round([4,6,3,4,3][index]*scale*variance()*armor))
  // The quarry changes the odds of an affix, never the pool of wearable pieces.
  const quarry=/hound|wolf|hare/i.test(source)?'speed':/wisp|mage|scribe/i.test(source)?'haste':
   /knight|guard|archer/i.test(source)?'crit':/warden|shade|dead|tomb/i.test(source)?'leech':pick(perks)
  const affinity={plate:'crit',cloth:'haste',leather:'speed'}[t.material]
  const chances=[quarry,quarry,t.perk,affinity,...perks]
  const count=rarity===3?3:rarity===2?2:1
  for(let i=0;i<count;i++){
   const key=pick(chances.filter(k=>!item[k]))
   const strength=(.55+.45*level/40)*(1+rarity*.16)*(.86+.28*Math.random())
   item[key]=Math.max(1,Math.round((key==='leech'?1.45:3.6)*strength))
  }
  return item
 }
 function init(){
  const saved=G.worn||{},seen=new Map()
  for(const item of Array.isArray(G.armor)?G.armor:[]){
   const t=byId.get(item?.id)
   if(!t||typeof item.uid!=='string'||seen.has(item.uid))continue
   Object.assign(item,t);item.price=appraisal(item.level,item.rarity)
   seen.set(item.uid,item)
  }
  G.armor=[...seen.values()]
  G.worn={}
  for(const slot of slots){
   const old=saved[slot],item=seen.get(old?.uid||old)
   G.worn[slot]=item?.slot===slot&&canWear(item)?item:null
  }
 }
 function owned(item){return item&&G.armor.find(o=>o.uid===item.uid)}
 function add(item){
  if(!item?.uid||!byId.has(item.id))return false
  if(!Array.isArray(G.armor)||!G.worn)init()
  if(owned(item))return false
  G.armor.push(item)
  return true
 }
 function wear(item){
  const found=owned(item)
  if(!found||!canWear(found)||G.worn[found.slot]?.uid===found.uid)return false
  G.worn[found.slot]=found
  return true
 }
 function remove(slot){
  if(!slots.includes(slot)||!G.worn[slot])return false
  G.worn[slot]=null
  return true
 }
 function sell(item){
  const found=owned(item)
  if(!found||slots.some(k=>G.worn[k]?.uid===found.uid))return false
  G.armor.splice(G.armor.indexOf(found),1)
  Money.credit(found.price)
  return true
 }
 function stats(){
  const out=zeros()
  for(const slot of slots){
   const piece=G.worn?.[slot]
   if(!piece)continue
   for(let i=0;i<attrs.length;i++){
    const key=attrs[i]
    out[key]=Math.min(caps[i],out[key]+integer(piece[key],0,caps[i]))
   }
  }
  return out
 }
 function describe(item){
  if(!item)return ''
  return attrs.map((k,i)=>item[k]?'+'+item[k]+(i>=2?'%':'')+' '+labels[i]:'').filter(Boolean).join(' · ')
 }
 return {catalog,roll,add,init,wear,remove,sell,canWear,stats,describe,slots,materials:job=>schools[job]||[]}
})()
