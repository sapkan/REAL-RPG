// Name, key art, recovery, description. The order also sets the default shortcut.
const schools={
 warrior:{name:'Warrior',color:'#ffab51',summary:'Chain strikes and scatter crowds. Wear plate, leather or cloth.',moves:[
 ['Threefold Cut','cut',.29,'Three close strikes. The last hits hard and shortens your next Whirlwind by a second.'],
 ['Whirlwind','whirl',5,'Spin through nearby enemies. Knock them back and interrupt ordinary foes.'],
 ['Iron Guard','shield',9,'Block the next blow within 4 seconds. Answer with a powerful shock wave.'],
 ['Rally','heart',16,'Catch your breath. Restore 35% life and refill stamina.']]},
 mage:{name:'Mage',color:'#68dcff',summary:'Cast fire and seeking stars from afar. Wear cloth.',moves:[
 ['Fire Bolt','fire',.43,'Scorch one enemy at long range. The embers keep burning for 2 seconds.'],
 ['Star Volley','stars',5,'Send three magical darts at nearby targets. All three can hit the same foe.'],
 ['Winter Ring','snow',8,'Freeze nearby foes for 2 seconds and slow them for 4. The Warden resists the freeze.'],
 ['Chain Lightning','bolt',11,'Lightning jumps between up to five enemies. The first takes the strongest hit.']]},
 bard:{name:'Bard',color:'#ffce67',summary:'Strike with chords and heal with song. Wear leather.',moves:[
 ['Cutting Chord','notes',.45,'A biting chord hits every enemy in a wide cone. Your third chord hits harder.'],
 ['Inspiring Refrain','harp',10,'Blast nearby foes with sound and heal 15 life. Play twice as fast for the next 4 seconds.'],
 ['Lullaby','moon',9,'Send nearby foes to sleep for 3 seconds. A hit wakes them. The Warden only slows.'],
 ['Thunder Chorus','whirl',10,'A thunderclap blasts enemies away and gives you 6 life for each one struck.']]},
 necromancer:{name:'Necromancer',color:'#bca1ff',summary:'Drain life and summon a spirit. Wear leather or cloth.',moves:[
 ['Grave Touch','skull',.47,'Siphon 3 life from a nearby foe. The third cast deals extra damage.'],
 ['Raise Shade','ghost',11,'Strike a foe and summon a shade for 8 seconds. It strikes a nearby enemy once each second.'],
 ['Bone Mantle','shield',12,'Three orbiting bones each absorb a hit. They last up to 7 seconds.'],
 ['Soul Harvest','moon',12,'Drain all visible foes in reach. Deals double damage below half life and heals 9 per target.']]}
}
for(const [job,moves] of Object.entries(advanced))schools[job].moves.push(...moves)
// Stable action identifiers are independent of the physical bindings.
const spellKeys=['j','k','r','t','v','e','u'],learnAt=[1,1,2,4,8,14,20]
const knowsSkill=i=>i<(G.legacySkills||0)||G.level>=learnAt[i]
const keyLabels=['1','2','3','4','5','E','R']
const actionKey=Object.fromEntries(keyLabels.map((label,i)=>[label.toLowerCase(),spellKeys[i]]))
const school=()=>schools[G.job]||schools.warrior
const spellFor=k=>school().moves[spellKeys.indexOf(k)]
// Keep timing and values in the ability book in sync with the current build.
function spellText(k){
 const base=spellFor(k)[3]
 if(G.job==='warrior'){
  if(k==='j'&&lesson('fury'))return base.replace('a second','3 seconds')
  if(k==='r'&&lesson('stand'))return base.replace('4 seconds','7 seconds')
 }
 if(G.job==='mage'){
  if(k==='j'&&lesson('coals'))return base.replace('2 seconds','4 seconds')
  if(k==='k'&&lesson('comet'))return 'Send '+(lesson('skyfall')?'six':'four')+' magical darts at nearby targets. All can hit the same foe.'
 }
 if(G.job==='bard'){
  if(k==='k')return 'Blast nearby foes with sound. Heal '+(lesson('mend')?30:15)+' life. Play twice as fast for the next '+(lesson('verse')?6:4)+' seconds.'
  if(k==='r'&&lesson('hush'))return base.replace('3 seconds','5 seconds')
 }
 if(G.job==='necromancer'){
  if(k==='j'&&lesson('sip'))return base.replace('3 life','5 life')
  if(k==='k')return 'Strike one foe and summon '+(lesson('twins')?'two shades':'a shade')+' for '+(lesson('linger')?10:8)+' seconds. Each shade strikes once a second.'
  if(k==='r'&&lesson('shell'))return base.replace('7 seconds','12 seconds')
  if(k==='t'&&lesson('reap'))return base.replace('below half life','below 70% life')
 }
 return base
}
function spellBook(){
 const {moves,name}=school()
 modal(name+' abilities','<div id="abilities">'+moves.map(([title],i)=>{
  const cd=Math.round(Combat.duration(spellKeys[i])*100)/100,desc=spellText(spellKeys[i])
  const locked=!knowsSkill(i)
  return '<div class="'+(locked?'sealed':'known')+'"><img class="ico" alt="" src="'+spellIcon(G.job,i)+'"><span><b>'+keyLabels[i]+' · '+title+'</b> <small>'+(locked?'Level '+learnAt[i]:cd+'s')+'</small><br>'+desc+'</span></div>'
 }).join('')+'<aside><b>Quick attacks</b><br>Tap your first ability or hold 1 on a keyboard. Each third hit helps the second ability recharge.</aside></div>',[['Backpack',bag]])
}
function updateBar(){
 for(const [i,k] of spellKeys.entries()){
   const b=$('skill-'+k)
   if(!b)continue
   const [title]=spellFor(k),desc=spellText(k),cd=Math.round(Combat.duration(k)*100)/100
   b.hidden=!knowsSkill(i)
   b.title=keyLabels[i]+' · '+title+' · '+desc+' ('+cd+'s)'
   b.setAttribute('aria-label',title)
   b.querySelector('img').src=spellIcon(G.job,i)
 }
}
