// The tongue of the road. A tiny source/filter speech synthesizer.
// A pulse train from a model of the vocal folds excites three moving
// vocal-tract resonances. No recordings, remote services or platform voices.
const ChatVoice=(()=>{
 const rate=24000, turn=Math.PI*2
 const vowels={
  a:[780,1240,2550],e:[505,1890,2560],i:[315,2220,2980],
  o:[505,890,2510],u:[330,830,2230],y:[420,1550,2600],
  w:[265,680,2190],m:[265,1100,2110],l:[385,1310,2690],
  r:[390,1240,1670],d:[345,1700,2610],g:[345,1400,2160]
 }
 // Fundamental, vocal tract multiplier, inflection, breath, pace, preferred sounds.
 const cast={
  Rowan:[153,1.06,.93,.044,1.03,'aeiouy','blrdwtn'],
  Granden:[105,.93,.8,.118,.89,'aoaue','grmblh'],
  Dobby:[94,.89,1.23,.085,.88,'ouoau','bwwgrm'],
  Bilbo:[126,.92,1.08,.043,.82,'oumoua','wmmbln'],
  Cokie:[217,1.23,1.32,.073,1.22,'eyoua','rrbgdt'],
  Mystery:[142,.96,.51,.22,.77,'eyoiu','hslmn'],
  Sprinks:[262,1.27,1.55,.091,1.32,'iaeey','kstglp'],
  Izzy:[186,1.12,.95,.057,1.09,'aeaoi','drltgb'],
  Nodles:[174,1.08,1.34,.082,1.09,'uoeia','nlbwd'],
  Warden:[84,.81,.58,.09,.78,'aou','grdbr'],
  Mother:[192,1.09,.71,.142,.86,'aeiu','lwhnm'],
  Narrator:[119,.99,.55,.126,.88,'aoei','wlrdnh'],
  Fen:[138,1.04,1,.046,1.07,'aoeu','dtbl'],
  Kit:[199,1.15,1.08,.065,1.15,'iaoey','glrwt'],
  Ada:[178,1.12,.9,.089,.94,'ouea','lrmnb'],
  Randios:[221,1.15,1.1,.054,1,'ayie','nlbwt']
 }
 function hash(s){
   let v=137
   for(const ch of s)v=Math.imul(v^ch.charCodeAt(0),16777619)
   return v>>>0
 }
 function score(text,seconds,profile,rand){
   // Keep each syllable tied to the typewriter position. Borrow a little time
   // from each side of a punctuation mark for a breath.
   const units=[],speed=seconds/text.length
   for(const m of text.matchAll(/[^,!?;:.…—]+[,!?;:.…—]*/gu)){
     const phrase=m[0],mark=phrase.match(/[,!?;:.…—]+$/u)?.[0]||''
     const letters=phrase.replace(/[,!?;:.…—]+$/u,'').trim()
     if(!letters)continue
     let start=(m.index+phrase.indexOf(letters))*speed
     let span=(m.index+phrase.length)*speed-start
     if(mark)span-=Math.min(span*.24,mark.includes(',')?.087:.15)
     if(span<.038)continue
     const count=Math.max(1,Math.min(Math.ceil(letters.length/2),Math.round(span*5.65*profile[4])))
     const pick=str=>str[Math.floor(rand()*str.length)]
     const lengths=Array.from({length:count},(_,i)=>(i===count-1?1.22:i%2?.84:1)+rand()*.32)
     const total=lengths.reduce((a,b)=>a+b,0)
     const rising=mark.includes('?'),excited=mark.includes('!')
     let last
     for(let i=0;i<count;i++){
       const len=span*lengths[i]/total
       let v=pick(profile[5])
       if(v===last)v=pick('aeiou')
       const consonant=pick(profile[6]),glide=rand()<.37?pick('aiou'):v
       const stress=i===0||i%3===2
       const final=i===count-1
       let cents=(rand()-.5)*420+(stress?96:-82)+110*Math.sin(i*.97)-152*i/count
       if(excited)cents+=212
       let bend=final?(rising?485:excited?-490:-257):(rand()-.54)*430
       units.push({start,len,v,consonant,glide,cents,bend,stress,final})
       last=v;start+=len
     }
   }
   return units
 }
 const clip=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>x*x*(3-2*x)
 function synth(who,text,seconds){
   let seed=hash(who+' '+text)
   const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   const profile=Object.hasOwn(cast,who)?cast[who]:[126+hash(who)%100,1.04,.98,.068,1,'aoieyu','gmlbrtw']
   const [base,size,emotion,breath]=profile
   const samples=new Float32Array(Math.ceil(seconds*rate))
   const units=score(text,seconds,profile,random)
   const polar=[85,126,173].map(b=>Math.exp(-Math.PI*b/rate))
   let phase=0,jitter=1
   for(const u of units){
     let {start,len,v,consonant:k,glide,cents,bend,stress,final}=u
     const nasal='mn'.includes(k),stop='bpdtkg'.includes(k),hiss='sthkp'.includes(k)
     const onset=vowels[k]||(nasal?vowels.m:('bp'.includes(k)?vowels.w:vowels.d))
     const nucleus=vowels[v],end=vowels[glide]
     const begin=Math.floor(start*rate),n=Math.min(samples.length-begin,Math.floor(len*rate*(final?.99:.964)))
     if(n<1)continue
     const a=[0,0,0],b=[0,0,0],res=[0,0,0],mag=[0,0,0]
     let f0=base,previous=0,total=0,prevNoise=0
     for(let i=0;i<n;i++){
       const t=i/n
       if((i&15)===0){
         const open=smooth(clip((t-.085)/.32)),close=smooth(clip((t-.58)/.4))
         const intonation=cents+bend*(t-.22)+156*Math.sin(t*3.65)-98*Math.cos(t*5)
         f0=base*2**(emotion*intonation/1200)
         for(let m=0;m<3;m++){
           const target=nucleus[m]+close*(end[m]-nucleus[m])
           const hz=(onset[m]+open*(target-onset[m]))*size
           const w=turn*hz/rate
           res[m]=2*polar[m]*Math.cos(w)
           mag[m]=2*(1-polar[m])*Math.sin(w)
         }
       }
       phase+=f0*jitter/rate
       if(phase>=1){phase-=1;jitter=.986+.028*random()}
       // Asymmetric opening and closure of the glottis, differentiated for lip radiation.
       const fold=phase<.43?.38*Math.sin(phase*Math.PI/.43):phase<.59?-Math.sin((phase-.43)*Math.PI/.16):0
       const noise=random()*2-1
       const pressure=stop?smooth(clip((t-.117)/.115)):nasal?.5+.5*clip(t*3.2):1
       const onsetNoise=stop?Math.exp(-Math.abs(t-.124)*58)*.94:hiss?.29*clip(1-t*3.3):0
       let src=(fold+breath*noise)*pressure+onsetNoise*noise
       if(k==='r'&&t<.26)src*=.65+.35*Math.sin(turn*i*29/rate)
       for(let m=0;m<3;m++){
         const value=mag[m]*src+res[m]*a[m]-polar[m]*polar[m]*b[m]
         b[m]=a[m];a[m]=value
       }
       let value=a[0]+(.9*a[1]+.5*a[2])*(nasal?clip(t*3.6):1)
       if(hiss)value+=(noise-prevNoise)*.025*clip(1-t*4)
       prevNoise=noise
       const env=smooth(clip(i/(.009*rate)))*smooth(clip((n-i)/(.024*rate)))*(1-.27*t)
       previous=previous*.22+value*.78
       samples[begin+i]=previous*env
       total+=samples[begin+i]**2
     }
     // Normalize per syllable to keep open and closed vowels intelligible over the score.
     const level=(stress?.102:.082)/Math.max(.015,Math.sqrt(total/n))
     for(let i=begin;i<begin+n;i++)samples[i]=.59*Math.tanh(samples[i]*level/.59)
   }
   return samples
 }
 let ctx,bus,voice,volumeLevel=.85
 function unlock(){
   if(!ctx){
     const AC=window.AudioContext||window.webkitAudioContext
     if(!AC)return
     try{
       ctx=new AC()
       bus=ctx.createGain()
       bus.gain.value=volumeLevel
       bus.connect(ctx.destination)
     }catch{ctx=null;return}
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function volume(n){
   volumeLevel=clip(Number(n)||0)
   if(bus)bus.gain.setTargetAtTime(volumeLevel,ctx.currentTime,.009)
 }
 function stop(){
   if(!voice)return
   const {source,gain}=voice,now=ctx.currentTime
   gain.gain.setTargetAtTime(0,now,.003)
   source.stop(now+.018)
   voice=null
 }
 // A call consists of connected pitch gestures and a moving jaw. Cats move
 // from a closed nasal hum into an open vowel, then purse the jaw. Dogs
 // have a shorter, noisier onset and greater cycle-to-cycle variation.
 function animal(who,text){
   const cat=who==='Mystery',bear=who==='Dobby',pup=who==='Bilbo'
   const afraid=cat&&(typeof G==='undefined'||G.answers?.Mystery==null)
   let seed=hash(text+who)
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
   const length=cat?(afraid?.516:.473):bear?.435:pup?.347:.383
   const samples=new Float32Array(Math.ceil(length*rate))
   const pitchScale=.948+.1*rand()
   function call(at,duration,contour,volume){
     const start=Math.round(at*rate),n=Math.min(samples.length-start,Math.round(duration*rate))
     const band=cat?[175,270,395]:bear?[155,240,365]:[245,370,520]
     const radii=band.map(w=>Math.exp(-Math.PI*w/rate))
     const a=[0,0,0],b=[0,0,0],m=[0,0,0],k=[0,0,0]
     let phase=0,jitter=1,noise=0,breath=0,last=0,pitch=0,open=0
     for(let i=0;i<n;i++){
       const x=i/n,t=i/rate
       if(!(i%12)){
         const z=x*(contour.length-1),j=Math.floor(z)
         pitch=pitchScale*(contour[j]+(contour[j+1]-contour[j])*smooth(z-j))
         open=smooth(clip(x/(cat?.43:bear?.33:.16)))*smooth(clip((1-x)/(cat?.48:.68)))
         const peaks=cat?[410+517*open,2390-720*open-470*x,3600-550*x]:
           bear?[274+167*open,737+285*open,1760-100*x]:
           pup?[340+315*open,985+330*open,2250-295*x]:
           [603+336*open,1530+407*open,3040-530*x]
         for(let j=0;j<3;j++){
           const w=turn*peaks[j]/rate
           k[j]=2*radii[j]*Math.cos(w)
           m[j]=2*(1-radii[j])*Math.sin(w)
         }
       }
       const flutter=cat?(afraid?.042:.013):bear?.094:.051
       phase+=pitch*jitter*(1+flutter*Math.sin(turn*t*(cat?10.3:24.7)))/rate
       if(phase>=1){phase-=1;jitter=1+(rand()-.5)*(cat?.025:.115)}
       const h=turn*phase
       const vocal=Math.sin(h)+(.35+.23*open)*Math.sin(2*h+.23)+.21*Math.sin(3*h-.55)+.105*Math.sin(4*h)
       noise=.65*noise+.35*(rand()*2-1)
       breath=.93*breath+.07*noise
       const aspiration=cat?.18+.3*(1-open):bear?1.15:pup?.88:1.03
       const src=vocal+(noise-breath)*aspiration
       for(let j=0;j<3;j++){
         const v=m[j]*src+k[j]*a[j]-radii[j]*radii[j]*b[j]
         b[j]=a[j];a[j]=v
       }
       const attack=smooth(clip(t/(cat?.042:bear?.033:.011)))
       const decay=cat?smooth(clip((1-x)/.43)):Math.pow(1-x,bear?.68:1.27)
       const tremor=bear?.74+.24*Math.sin(turn*28*t):afraid?.88+.11*Math.sin(turn*14*t):1
       const closing=cat?.5+.5*open:1
       const tone=(cat?.28:.19)*vocal+.86*a[0]+.56*a[1]+.29*a[2]+.12*noise
       last=.25*last+.75*tone
       samples[start+i]+=volume*attack*decay*tremor*closing*Math.tanh(last*1.38)
     }
   }
   if(cat)call(0,length,afraid?[565,742,716,789,665,552,455,404]:[424,505,602,619,576,478,385,334],.17)
   else if(bear)call(0,length,[114,156,141,99,91,94,78],.235)
   else if(pup)call(0,length,[202,311,273,229,193,176,141],.215)
   else{
     call(0,.166,[306,481,435,321,270],.167)
     call(.194,.189,[341,451,388,307,241],.15)
   }
   return samples
 }
 function say(who,line,msDuration){
   stop()
   const text=String(line||'').replace(/<[^>]*>/g,'').trim()
   if(!volumeLevel||!text)return
   unlock()
   if(!ctx)return
   const duration=Math.min(.56,Math.max(.18,text.length*.022),(Number(msDuration)||560)/1000)
   const data=['Mystery','Dobby','Bilbo','Cokie'].includes(who)?animal(who,text):synth(String(who||'Narrator'),text.slice(0,20),duration)
   const buffer=ctx.createBuffer(1,data.length,rate)
   buffer.copyToChannel(data,0)
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer
   source.connect(gain).connect(bus)
   voice={source,gain}
   source.onended=()=>{
     if(voice?.source===source)voice=null
     source.disconnect();gain.disconnect()
   }
   source.start()
 }
 return {unlock,say,stop,volume,channel(){if(volumeLevel>0){unlock();return bus}}}
})()
