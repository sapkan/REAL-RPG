// The mark in Rowan's palm. Short acoustic events share the dialogue mixer.
function motif(ctxName){
 const bus=ChatVoice.channel()
 if(!bus)return
 const ctx=bus.context,base=ctx.currentTime+.012
 let noise
 function soundAt(t,f,d,peak,kind='sine',end=f,rise=.002,pan=0){
   const when=base+t
   let source,out,freq
   if(kind==='noise'){
     if(!noise){
       noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
       const data=noise.getChannelData(0)
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
     }
     source=ctx.createBufferSource();source.buffer=noise
     out=ctx.createBiquadFilter();out.type='bandpass';out.Q.value=.9
     source.connect(out);freq=out.frequency
   }else{
     source=out=ctx.createOscillator()
     source.type=kind;freq=source.frequency
   }
   freq.setValueAtTime(f,when);freq.exponentialRampToValueAtTime(end,when+d)
   const env=ctx.createGain()
   env.gain.setValueAtTime(0,when)
   env.gain.linearRampToValueAtTime(peak,when+rise)
   env.gain.exponentialRampToValueAtTime(.00001,when+d)
   out.connect(env)
   if(pan&&ctx.createStereoPanner){
     const panner=ctx.createStereoPanner();panner.pan.value=pan
     env.connect(panner).connect(bus)
   }else env.connect(bus)
   if(kind==='noise')source.start(when,Math.random()*.42)
   else source.start(when)
   source.stop(when+d+.015)
 }
 if(ctxName==='gate'){
   // The bolt catches, followed by the iron leaf and its courtyard reflection.
   soundAt(0,1150,.11,.39,'noise',284)
   soundAt(.018,362,.18,.1,'triangle',240)
   for(const [t,v,pan] of [[.104,1,0],[.318,.24,-.51],[.489,.095,.55]]){
     soundAt(t,124,.95,.34*v,'sine',37,.004,pan)
     soundAt(t,206,.42,.21*v,'triangle',129,.003,pan)
     soundAt(t,835,.51,.62*v,'noise',168,.002,pan)
     soundAt(t+.021,264,1.24,.31*v,'noise',87,.034,pan)
     for(const f of [323,489,818,1173])soundAt(t,f,1.27,.055*v,'sine',f*.987,.003,pan)
   }
   for(const [t,f,v] of [[.17,1284,1],[.221,1760,.85],[.34,1403,.78],[.437,1602,.53],[.63,1292,.44],[.75,1415,.26],[.935,1312,.15]]){
     soundAt(t,3850,.092,.26*v,'noise',2070)
     for(const ratio of [1,1.41,2.28])soundAt(t,f*ratio,.41,.047*v,'sine',f*ratio,.001,.36)
   }
 }else if(ctxName==='ink'){
   // Uneven quill strokes give way to a rising, slightly detuned fifth.
   for(const [t,f,d] of [[0,2970,.16],[.121,2020,.19],[.258,3850,.115],[.324,1950,.24]]){
     soundAt(t,f,d,.19,'noise',f*.56,d*.41,-.23)
     soundAt(t+.007,f*.48,d,.068,'noise',f*.95,d*.53,.18)
   }
   for(const [r,v] of [[1,.133],[1.008,.058],[1.5,.071],[2,.039]]){
     soundAt(.19,287*r,.56,v,'sine',626*r,.34)
     soundAt(.61,518*r,1.4,v*.73,'sine',523.25*r,.045)
   }
 }else if(ctxName==='knock'){
   for(const [t,f,pan] of [[0,377,-.21],[.303,342,.18]]){
     soundAt(t,1600,.057,.39,'noise',885,.001,pan)
     soundAt(t,f,.19,.226,'sine',f*.77,.001,pan)
     soundAt(t,f*1.63,.111,.12,'triangle',f*1.54,.001,pan)
     soundAt(t,f*.49,.24,.153,'sine',f*.4,.003,pan)
     soundAt(t+.057,f,.23,.028,'sine',f*.94,.008,-pan)
   }
 }
}
