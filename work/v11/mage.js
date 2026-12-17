// All spell voices share the effects mixer and its master limiter.
// Two quiet, low-passed reflections give the short transients some space.
const MageAudio=(()=>{
 let output,air,room
 const random=(lo,hi)=>lo+(hi-lo)*Math.random()
 const pitch=n=>440*2**((n-69)/12)
 function setup(bus){
   output=bus
   const ac=bus.context
   air=ac.createBuffer(1,Math.ceil(ac.sampleRate*2.5),ac.sampleRate)
   const d=air.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=random(-1,1)
   room=ac.createBiquadFilter()
   room.type='lowpass';room.frequency.value=1760
   for(const [delay,level,pan] of [[.073,.15,-.42],[.142,.074,.45]]){
     const tap=ac.createDelay(.2),send=ac.createGain()
     tap.delayTime.value=delay;send.gain.value=level
     room.connect(tap).connect(send)
     if(ac.createStereoPanner){
       const side=ac.createStereoPanner();side.pan.value=pan;send.connect(side).connect(bus)
     }else send.connect(bus)
   }
 }
 function play(key,points=[],stage=1){
   const bus=lowRoadScore.effectsBus()
   if(!bus)return
   if(bus!==output)setup(bus)
   const ac=bus.context,now=ac.currentTime+.006
   // One spatial path per missile, from the hand to its point of contact.
   function path(dx=0,flight=.21){
     const node=ac.createStereoPanner?ac.createStereoPanner():ac.createGain()
     if(node.pan){
       node.pan.setValueAtTime(0,now)
       node.pan.linearRampToValueAtTime(Math.max(-.62,Math.min(.62,dx/320)),now+flight)
     }
     node.connect(bus);node.connect(room)
     return node
   }
   function voice(dest,t,len,vol,hz,end,attack=.003,q=0){
     let src,pitchParam
     const env=ac.createGain(),at=now+t
     if(q){
       src=ac.createBufferSource();src.buffer=air
       const band=ac.createBiquadFilter();band.type='bandpass';band.Q.value=q
       pitchParam=band.frequency;src.connect(band).connect(env)
     }else{
       src=ac.createOscillator();pitchParam=src.frequency;src.connect(env)
     }
     pitchParam.setValueAtTime(hz,at);pitchParam.exponentialRampToValueAtTime(end,at+len)
     env.gain.setValueAtTime(0,at)
     env.gain.linearRampToValueAtTime(vol,at+attack)
     env.gain.exponentialRampToValueAtTime(vol*.21,at+attack+(len-attack)*.31)
     env.gain.exponentialRampToValueAtTime(.00001,at+len)
     env.connect(dest)
     if(q)src.start(at,random(.01,.6));else src.start(at)
     src.stop(at+len+.008)
   }
   // Slightly stretched upper partials and an airy finger attack.
   function glass(dest,t,n,amp,length){
     const f=pitch(n)*random(.9985,1.0015)
     voice(dest,t,length,amp,f*.996,f,.011)
     voice(dest,t+.003,length*.8,amp*.42,2.006*f,2.001*f,.015)
     voice(dest,t,length*.43,amp*.18,2.73*f,2.72*f,.004)
     voice(dest,t,.083,amp*.87,1450,710,.002,1.25)
   }
   function weight(dest,t,v){
     const f=random(151,179)
     voice(dest,t,.28,v*.76,f,54,.004)
     voice(dest,t,.18,v*.35,f*1.62,106,.002)
     voice(dest,t,.34,v*1.9,510,145,.004,.68)
   }
   function flecks(dest,t,count,v){
     for(let i=0;i<count;i++){
       const f=random(1100,2950)
       voice(dest,t+random(0,.24),random(.029,.078),v*random(.42,1),f,f*.49,.001,1.1)
     }
   }
   const dx=points[0]||0
   if(key==='j'){
     const trail=path(dx),v=stage===3?1.13:.94
     const strike=random(.193,.222)
     // Flint, a flare of hot air, then a low impact under the settling coals.
     voice(trail,0,.073,.22,random(1780,2280),770,.001,.85)
     voice(trail,.004,.14,.082,242,91)
     voice(trail,.011,.27,.44*v,random(360,490),1450,.104,.78)
     voice(trail,.03,.31,.27,710,121,.14,1.4)
     weight(trail,strike,.183*v)
     voice(trail,strike,.52,.33*v,1150,225,.009,.76)
     flecks(trail,strike-.024,stage===3?8:5,.095)
     if(stage===3)voice(trail,strike+.03,.46,.078,92,56,.023)
   }else if(key==='k'){
     const melody=[62,65,69,72,74,77],v=1/Math.sqrt(Math.max(1,points.length))
     const hand=path()
     glass(hand,0,50,.069,.93)
     voice(hand,0,.27,.14,415,1940,.091,.91)
     points.forEach((x,i)=>{
       const t=i*.034,n=melody[i],trail=path(x+(i%2?28:-28))
       const hit=.198+i*.021
       glass(trail,t,n,.102*v,.86)
       voice(trail,t,hit-t+.16,.18*v,pitch(n)*.87,pitch(n)*2.19,.077,3.8)
       glass(trail,hit,n+12,.048*v,1.33)
       voice(trail,hit,.145,.142*v,825,325,.003,1)
     })
     weight(hand,.213,.087)
   }else if(key==='r'){
     for(const sign of [-1,1]){
       const frost=path(sign*193,.36)
       voice(frost,0,1.23,.24,301,1950,.185,.73)
       voice(frost,.14,1.16,.145,2080,697,.16,1.2)
       flecks(frost,.147,6,.105)
       const notes=sign===1?[57,65,74]:[50,60,69]
       notes.forEach((n,i)=>glass(frost,.05+i*.094+sign*.02,n,.054,1.69))
     }
     weight(path(),.112,.126)
   }else if(key==='t'){
     const body=path(dx,.08)
     voice(body,0,.193,.172,610,2460,.05,1.5)
     points.forEach((x,i)=>{
       const arc=path(x,.08+i*.041),at=.049+i*.041
       voice(arc,at,.089,.34,random(1950,2730),405,.001,.68)
       voice(arc,at+.012,.153,.26,930,296,.002,.65)
     })
     weight(body,.067,.201)
     voice(body,.093,1.35,.68,254,73,.077,.51)
     voice(body,.146,.98,.33,441,105,.16,1.3)
     voice(body,.098,.84,.095,94,46,.054)
   }else if(key==='hurt'){
     const thump=path()
     weight(thump,0,.15)
     voice(thump,0,.16,.195,1320,382,.004,.83)
   }
 }
 return {play}
})()
