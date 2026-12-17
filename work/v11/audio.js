// Mystery at Hand · A Light Beyond the Ford
// Original chamber score played with recorded acoustic instruments.
const lowRoadScore=(()=>{
 let ac,bus,effects,echo,noise,tick,next,step=0,running=false,area='Thornwall Gate',combat=false
 let effectGain=.83,score,strings,clarinets,danger,harps,horns,windTime=0,volume=.8
 let titleBar=0
 const hz=n=>440*2**((n-69)/12), random=Math.random,played={}
 // Low outdoor sound beds stay with effects, separate from the chamber score.
 const airBeds={
  'Thornwall Gate':[.45,.06],'Milkweed Road':[.32,.24],
  'The Old Weald':[.6,.13],'Cinder Quarry':[.41,0],
  'The Floodlands':[.65,.9],Reedwater:[.4,.88],
  'The Bellworks':[.23,.15],Applecross:[.31,.18],Willowbrook:[.26,.57],
  Briarwood:[.48,.14],'The Crooked Parish':[.43,.17],'Drowned Archive':[.12,.72]
 }
 let profile=airBeds[area],wantedArea=area,areaSince=0,wantedCombat=false,combatSince=0
 let mixed=[]
 function musicLevel(n){
  if(Number.isFinite(n))volume=Math.max(0,Math.min(1,n))
  if(score)score.gain.setTargetAtTime(volume,ac.currentTime,.047)
  return volume
 }
 function effectsLevel(n){
  if(Number.isFinite(n))effectGain=Math.max(0,Math.min(1,n))
  if(effects)effects.gain.setTargetAtTime(effectGain,ac.currentTime,.033)
 }
 function blend(immediate=false,at=ac?.currentTime){
  if(!score)return
  const voices=fordScore.regions[area]
  const levels=[...voices,combat?.50:0]
  ;[strings,clarinets,harps,horns,danger].forEach((section,i)=>{
   const gain=filmBus?0:levels[i]
   if(mixed[i]===gain&&!immediate)return
   mixed[i]=gain
   if(immediate)section.gain.value=gain
   else{
     section.gain.cancelScheduledValues(at)
     section.gain.setTargetAtTime(gain,at,filmBus?.15:2.75)
   }
  })
 }
 function audioZone(name,fighting){
  const now=ac?.currentTime||0
  if(name&&fordScore.regions[name]&&wantedArea!==name){
    wantedArea=name
    areaSince=now
  }
  if(wantedCombat!==!!fighting){
    wantedCombat=!!fighting
    combatSince=now
  }
  if(!ac){
    area=wantedArea
    profile=airBeds[area]
  }
 }
 function commitArrangement(at){
  let dirty=false
  if(wantedArea!==area&&at-areaSince>=2.2){
    area=wantedArea;profile=airBeds[area];dirty=true
  }
  if(wantedCombat!==combat&&at-combatSince>=3){
    combat=wantedCombat;dirty=true
  }
  if(dirty)blend(false,at)
 }
 function orchestra(){
  score=ac.createGain();score.gain.value=volume;score.connect(bus)
  const send=ac.createGain();send.gain.value=.22
  // Short chamber tail with two early reflections gives the dry samples a room.
  const hall=ac.createConvolver()
  const impulse=ac.createBuffer(2,Math.round(ac.sampleRate*1.52),ac.sampleRate)
  for(let channel=0;channel<2;channel++){
   const samples=impulse.getChannelData(channel)
   for(let i=Math.round(ac.sampleRate*.018);i<samples.length;i++){
     const sec=i/ac.sampleRate
     samples[i]=(random()*2-1)*Math.min(1,(sec-.018)*36)*Math.exp(-sec*5.3)
   }
   samples[Math.round(ac.sampleRate*(.027+channel*.011))]+=.73
   samples[Math.round(ac.sampleRate*(.048-channel*.006))]+=.41
  }
  hall.buffer=impulse
  const wool=ac.createBiquadFilter()
  wool.frequency.value=4300;wool.Q.value=-3
  send.connect(hall).connect(wool).connect(score)
  function section(cutoff){
   const gain=ac.createGain()
   let out=gain
   if(cutoff){
    out=ac.createBiquadFilter()
    out.type='lowpass';out.frequency.value=cutoff;out.Q.value=-3
    gain.connect(out)
   }
   out.connect(send);out.connect(score)
   return gain
  }
  strings=section(2700)
  clarinets=section(1550)
  harps=section(2050)
  horns=section(2200)
  danger=section(1500)
  blend(true)
 }
 function setup(){
  let AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return false
  try{ac=new AC()}catch{return false}
  // Mobile Safari may interrupt the graph after backgrounding. Retry on focus
  // and on the next real gesture, without overriding an explicit mute.
  for(const ev of ['focus','pageshow','pointerup','keydown','touchend'])
   window.addEventListener(ev,wake,{capture:true,passive:true})
  document.addEventListener('visibilitychange',wake)
  ac.onstatechange=()=>{
   schedule()
   window.dispatchEvent(new Event('road-audio-state'))
  }
  const limit=ac.createDynamicsCompressor()
  limit.threshold.value=-13;limit.ratio.value=5;limit.attack.value=.006;limit.release.value=.25
  bus=ac.createGain();bus.gain.value=0;bus.connect(limit).connect(ac.destination)
  effects=ac.createGain();effects.gain.value=effectGain;effects.connect(bus)
  echo=ac.createDelay(1);echo.delayTime.value=.292
  let tail=ac.createGain(),damp=ac.createBiquadFilter()
  tail.gain.value=.19;damp.frequency.value=1860
  echo.connect(damp).connect(tail);tail.connect(effects);tail.connect(echo)
  orchestra()
  noise=ac.createBuffer(1,ac.sampleRate*12,ac.sampleRate)
  let d=noise.getChannelData(0)
  for(let j=0;j<d.length;j++)d[j]=random()*2-1
  return true
 }
 // A single envelope for oscillators and filtered noise. One-shot nodes stop themselves.
 function voice(t,f,len,vol,type='sine',attack=.005,end=f,pan=0,room=true){
  if(vol<=0)return
  let noiseSource=type==='air',src=noiseSource?ac.createBufferSource():ac.createOscillator(),amp=ac.createGain(),pitch
  if(noiseSource){
   src.buffer=noise
   let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8
   src.connect(filter).connect(amp);pitch=filter.frequency
  }else{src.type=type;src.connect(amp);pitch=src.frequency}
  pitch.setValueAtTime(f,t);pitch.exponentialRampToValueAtTime(end,t+len)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+attack)
  amp.gain.exponentialRampToValueAtTime(.00001,t+len)
  let out=amp
  if(pan&&ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=pan;amp.connect(out)}
  out.connect(effects);if(room)out.connect(echo)
  if(noiseSource)src.start(t,random()*Math.max(0,noise.duration-.01-len));else src.start(t)
  src.stop(t+len+.015)
 }
 function pluck(t,n,v){
  let f=hz(n)
  voice(t,f,1.32,v,'triangle',.008,f*.999,-.23)
  voice(t,f*2.003,.49,v*.51,'sine',.004,f*2,.16)
  voice(t,f*3,.19,v*.22)
  voice(t,2050,.087,v*.26,'air',.003,690,-.18,false)
 }
 function chime(t,n,v){
  let f=hz(n)
  voice(t,f,2.45,v,'sine',.007)
  voice(t,f*2.008,1.31,v*.47)
  voice(t,f*2.69,.68,v*.16)
  voice(t,f*.5,1.38,v*.48)
 }
 function ambience(t){
  const [wind,water]=profile
  voice(t,225,6.1,.023*wind,'air',2.15,285,-.26,false)
  voice(t,860,6.1,.017*water,'air',2.1,975,.33,false)
 }
 let samples,decoding=false,decodeFailed=false
 function readyInstruments(){
  if(samples||decoding||decodeFailed)return
  if(typeof library==='undefined'){decodeFailed=true;return}
  decoding=true
  const fail=()=>{decoding=false;decodeFailed=true;schedule()}
  try{
   const bytes=Uint8Array.from(atob(library),c=>c.charCodeAt(0))
   ac.decodeAudioData(bytes.buffer,buffer=>{decoding=false;samples=buffer;schedule()},fail)?.catch(fail)
  }catch{fail()}
 }
 // Keep the same written music on engines that cannot decode the recordings.
 function fallbackNote(kind,n,t,dur,v,section){
  const tone=ac.createOscillator(),envelope=ac.createGain(),level=envelope.gain
  const plucked=kind==='harp'||kind==='pizz'||kind==='bell'
  tone.type=kind==='wood'||kind==='bell'?'sine':'triangle'
  tone.frequency.value=hz(n)
  const peak=v*(kind==='wood'?.18:plucked?.10:.065)
  const end=t+dur
  level.setValueAtTime(0,t)
  level.linearRampToValueAtTime(peak,t+Math.min(plucked?.014:.16,dur*.26))
  level.setTargetAtTime(plucked?.00001:peak*.57,t+dur*.34,Math.max(.025,dur*.25))
  level.setTargetAtTime(0,t+dur*.76,Math.max(.015,dur*.07))
  tone.connect(envelope)
  envelope.connect(section)
  tone.start(t)
  tone.stop(end+.02)
 }
 function playNote(kind,n,t,dur,v,pan,section,soft=false){
  if(!samples){if(decodeFailed&&dur>.04&&v>0)fallbackNote(kind,n,t,dur,v,section);return}
  const struck=kind==='harp'||kind==='bell'||kind==='pizz'
  const bank=chairs[kind]
  const sample=bank.reduce((a,b)=>Math.abs(a[0]-n)<=Math.abs(b[0]-n)?a:b)
  const [pitch,start,len,balance]=sample
  const trim=sampleTuning[kind]?.[bank.indexOf(sample)]||0
  const src=ac.createBufferSource(),env=ac.createGain(),gain=env.gain
  src.buffer=samples
  const speed=2**((n-pitch-trim/100)/12)
  src.playbackRate.value=speed
  const span=Math.min((len-.026)/speed,dur)
  if(span<.06)return
  const end=t+span
  v*=balance
  gain.setValueAtTime(.00001,t)
  if(struck){
   gain.linearRampToValueAtTime(v,t+(soft?.045:.011))
   gain.exponentialRampToValueAtTime(Math.max(.00002,v*.72),t+span*.67)
   gain.linearRampToValueAtTime(0,end)
  }else{
   const bowed=kind==='cello'||kind==='fiddle'||kind==='horn'
   const rise=Math.min(span*(soft?.40:.31),soft?(bowed?.32:.16):(bowed?.19:.055))
   const release=Math.min(span*(soft?.34:.22),soft?(bowed?.34:.23):(bowed?.24:.13))
   gain.linearRampToValueAtTime(v,t+rise)
   gain.setValueAtTime(v,end-release)
   gain.linearRampToValueAtTime(0,end)
  }
  src.connect(env)
  if(ac.createStereoPanner){
   const pos=ac.createStereoPanner();pos.pan.value=pan;env.connect(pos).connect(section)
  }else env.connect(section)
  src.start(t,start);src.stop(end+.005)
 }
 function titleMusic(t){
  const bar=titleBar++%8
  const [key,...melody]=fordScore.bars[bar]
  const [root,fifth,third]=fordScore.harmony[key]
  const unit=bar===7?.34:.305
  const crest=[.96,.89,1,.91,1.05,.98,1.08,.94][bar]
  function note(kind,pitch,beat,length,gain,pan,desk){
   playNote(kind,pitch,t+beat*unit,length*unit,gain*crest,pan,desk)
  }
  // A lilting six-eight pulse under the familiar opening phrase.
  note('cello',root,0,5.55,.174,-.18,strings)
  note('pizz',root+12,0,.84,.142,-.22,strings)
  note('pizz',fifth-12,3,.72,.105,.19,strings)
  note('fiddle',third,0,5.75,.104,.16,strings)
  note('horn',bar===7?root+12:fifth,.12,bar===7?5.8:3.7,.105,.26,horns)
  for(const [beat,pitch] of [[0,root+12],[1,third],[2,fifth],[3,third],[4,fifth]]){
   note('harp',pitch,beat,.94,beat%3===0?.094:.064,-.29,harps)
  }
  if(bar===0||bar===7)note('bell',root+24,0,3.8,.055,.25,harps)
  let beat=0
  for(let i=0;i<melody.length;i+=2){
   const pitch=melody[i],length=melody[i+1]
   if(pitch){
    note('wood',pitch,beat+.025,length-.08,beat===0?.232:.196,.03,clarinets)
    if(length>=2)note('fiddle',pitch,beat+.10,length-.18,.130,-.16,strings)
   }
   beat+=length
  }
  return unit*6
 }
 function music(t){
  if(document.querySelector('#welcome:not([hidden]), #creator:not([hidden])'))return titleMusic(t)
  commitArrangement(t)
  const bar=step%fordScore.bars.length,measure=bar%8
  const [key,...melody]=fordScore.bars[bar]
  const [bass,fifth,inner]=fordScore.harmony[key]
  const unit=measure===7?.492:.461
  const dynamics=[.96,1,.98,.94,1,.98,.95,.92][measure]
  function note(kind,n,offset,length,vol,pan,desk){
   playNote(kind,n,t+offset*unit,length*unit,vol*dynamics,pan,desk,true)
  }

  // Keep the harmony in the lower register with almost no rhythmic emphasis.
  note('cello',bass,0,6.1,.176,-.17,strings)
  note('cello',fifth,.10,5.93,.096,.16,strings)
  note('fiddle',inner,.17,5.84,.071,-.24,strings)
  note('horn',fifth,.28,5.74,.048,.24,horns)
  note('harp',inner,.22,5.57,.059,-.34,harps)

  // Play the written air alone. Its rests stay empty above the sustained bed.
  let beat=0
  for(let i=0;i<melody.length;i+=2){
   const n=melody[i],length=melody[i+1]
   if(n){
    const repeated=melody[i+2]===n
    const span=Math.min(6-beat-.03,length+(repeated?-.055:.08))
    note('wood',n,beat+.018,span,beat===0?.234:.223,.028,clarinets)
   }
   beat+=length
  }

  // Danger adds a sustained bottom note. It never interrupts the air.
  note('cello',bass,.08,5.94,.055,-.22,danger)
  step++
  return 6*unit
 }
 // Under the Seal. Follow the film clock, including pauses and replays.
 let filmBus=null, cueIndex=0
 const cues=[]
 function cue(at,kind,pitch,length,level,pan=0){cues.push({at,kind,pitch,length,level,pan})}
 // The first eight seconds give Randios room to knock before the chase.
 // The bell at 14.73 lands with the gate, the higher one with the writ.
 for(const [at,root,third,top,len] of [
  [0,38,53,69,4.2],[4.16,36,52,67,3.1],
  [8.26,38,53,69,3.2],[11.48,34,50,65,1.6],[13.1,31,46,62,1.5],
  [14.73,33,52,64,2.6],[17.42,34,50,65,3.1],[20.52,36,52,67,2.5],
  [23.04,31,46,70,3.4],[26.52,38,53,69,3.1]
 ]){
  cue(at,'cello',root,len,.21,-.17)
  cue(at+.06,'horn',third,len*.91,.144,.25)
  cue(at+.17,'fiddle',top,len*.87,.088,-.36)
 }
 for(let i=0;i<16;i++){
  const at=8.26+i*.403
  cue(at,'pizz',[38,34,31][i<8?0:i<12?1:2]+(i%4===3?12:0),.61,.128+i*.006,.1)
 }
 for(const [at,n,d] of [
  [.54,62,1.52],[2.08,65,1.6],[4.25,64,1.63],[5.94,60,.9],
  [8.61,62,1.36],[9.98,65,.85],[10.89,64,.54],[11.6,62,1.41],[13.22,58,1.31],
  [14.73,61,2.33],[17.6,62,2.6],[20.64,64,1.6],[23.12,67,1.78],
  [24.96,64,1.37],[26.6,65,1.17],[27.82,62,1.8]
 ])cue(at,'fiddle',n,d,.157,.13)
 cue(14.73,'bell',57,2.8,.158)
 cue(14.73,'pizz',33,1.6,.31)
 cue(17.42,'bell',74,3,.085)
 for(const [i,n] of [50,57,62,65,69].entries())cue(26.55+i*.29,'harp',n,1.95,.123,-.23)
 cues.sort((a,b)=>a.at-b.at)
 function filmScore(t){
  if(t==null){
   if(!filmBus)return
   const old=filmBus
   old.gain.setTargetAtTime(0,ac.currentTime,.077)
   setTimeout(()=>old.disconnect(),600)
   filmBus=null;blend()
   return
  }
  if(!score||!running)return
  if(!filmBus){
   filmBus=ac.createGain();filmBus.connect(score)
   cueIndex=0;blend()
  }
  while(cueIndex<cues.length&&cues[cueIndex].at<=t+.14){
   const a=cues[cueIndex++]
   if(a.at>=t-.15)playNote(a.kind,a.pitch,ac.currentTime+Math.max(.006,a.at-t),a.length,a.level,a.pan,filmBus)
  }
 }
 function schedule(){
  if(!running||ac.state!=='running')return
  let now=ac.currentTime
  if(next<now)next=now+.018
  if((samples||decodeFailed)&&!filmBus)while(next<now+.23)next+=music(next)
  if(!filmBus&&windTime<now+.22){
   ambience(now+.04)
   windTime=now+2.18
  }
 }
 function wake(){
  if(!running||!ac||document.hidden)return
  if(ac.state==='suspended'||ac.state==='interrupted'){
   try{Promise.resolve(ac.resume()).then(schedule).catch(()=>{})}catch{}
  }
  else schedule()
 }
 function sound(event){
  if(event==='off'){
   running=false;clearInterval(tick)
   if(bus)bus.gain.setTargetAtTime(0,ac.currentTime,.018)
   return
  }
  if(event==='on'){
   if(!ac&&!setup())return
   if(running)return wake()
   running=true;next=Math.max(next||0,ac.currentTime+.014)
   bus.gain.setTargetAtTime(1.64,ac.currentTime,.012)
   wake()
   tick=setInterval(schedule,75)
   if(ac.state==='running')window.dispatchEvent(new Event('road-audio-state'))
   // Keep decoding work out of the trusted touch event that resumes audio.
   setTimeout(readyInstruments,0)
   return
  }
  if(!running)return
  if(ac.state!=='running')return
  const t=ac.currentTime+.003
  if(t-(played[event]??-2)<({hit:.07,foot:.16,water:.18,talk:.1,click:.055}[event]||.035))return
  played[event]=t
  switch(event){
   case 'swing':voice(t,980+random()*240,.20,.069,'air',.038,325,-.1,false);break
   case 'hit':
    voice(t,1460+random()*620,.18,.145,'air',.004,370,-.1,false)
    voice(t+.008,436,.24,.33,'air',.005,144,.08,false)
    voice(t+.015,143+random()*33,.21,.083,'sine',.003,56,0,false)
    break
   case 'roll':voice(t,1370,.43,.25,'air',.085,190,-.1,false);break
   case 'death':[57,53,50,38].forEach((n,i)=>voice(t+i*.245,hz(n),2.3,.105,'triangle',.07,hz(n-1)));break
   case 'loot':case 'level':
    ;(event==='loot'?[69,72,77]:[50,57,62,65,69,74]).forEach((n,i)=>chime(t+i*.112,n,.044))
    break
   case 'talk':pluck(t,62,.083);break
   case 'click':
    voice(t,1010,.094,.09,'air',.004,541,0,false)
    voice(t+.006,392,.133,.029,'sine',.004,268,0,false)
    break
   case 'foot':{
    const pan=random()*.46-.23,dirt=1+random()*.3
    voice(t,394*dirt,.167,.104,'air',.012,98,pan,false)
    voice(t+.013,1840*dirt,.128,.031,'air',.025,905,pan,false)
    break
   }
   case 'water':
    voice(t,930,.32,.165,'air',.028,1930,.09,false)
    voice(t+.065,310+random()*80,.125,.032,'sine',.01,720)
    break
   case 'bell':case 'low':case 'middle':case 'high':chime(t,({bell:62,low:55,middle:62,high:69})[event],.123);break
  }
 }
 return {filmScore,sound,audioZone,musicLevel,effectsLevel,audible:()=>running&&ac?.state==='running',effectsBus:()=>running&&ac?.state==='running'?effects:null}
})()
function sound(event){lowRoadScore.sound(event)}
function audioZone(area,fighting){lowRoadScore.audioZone(area,fighting)}
function musicLevel(n){return lowRoadScore.musicLevel(n)}
