// Preferences belong to the browser, independent of the current character.
const roadMixer=(()=>{
 const key='thornwall.audio.v1'
 let prefs
 function read(){
   if(prefs)return prefs
   let raw
   try{raw=JSON.parse(localStorage.getItem(key))}catch{}
   const pct=(v,fallback)=>Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):fallback
   prefs={silent:typeof raw?.silent==='boolean'?raw.silent:G.silent===true,
          effects:pct(raw?.effects,83),music:pct(raw?.music,80),dialogue:pct(raw?.dialogue,85)}
   return prefs
 }
 function write(){
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
 }
 function mix(){
   musicLevel(prefs.music/100)
   lowRoadScore.effectsLevel(prefs.effects/100)
   ChatVoice.volume(prefs.silent?0:prefs.dialogue/100)
 }
 function sync(){
   G.silent=muted=read().silent
   mix()
   for(const id of ['frontSound','audio','mixSwitch']){
     const b=$(id)
     if(!b)continue
     const action=muted?'Enable sound':'Mute sound'
     b.title=action
     b.setAttribute('aria-label',action)
     b.setAttribute('aria-pressed',String(!muted))
     b.innerHTML=ico(muted?'mute':'sound')
     if(id==='frontSound'){
       if(muted||!lowRoadScore.audible()){
         const play=muted?'Enable sound':'Play theme'
         b.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 17V5L20 3V15M9 7L20 5"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/></svg>'+play
         b.setAttribute('aria-label',play);b.title=play
         b.setAttribute('aria-pressed','false')
       }else b.innerHTML='<i></i><i></i><i></i><i></i> A Light Beyond the Ford'
     }
     if(id==='mixSwitch')b.append('  Sound · '+(muted?'Off':'On'))
   }
 }
 function activate(){
   unlocked=true
   sync()
   if(muted){
     ChatVoice.stop();sound('off')
   }else{
     sound('on');ChatVoice.unlock()
   }
 }
 function toggle(){
   read().silent=!prefs.silent
   activate();write()
 }
 function level(id,label){
   const v=read()[id]
   return '<label style="display:grid;grid-template-columns:1fr auto;align-items:center;margin:.65em .2em 0">'+
     '<b>'+label+'</b><span id="'+id+'Value" style="font-variant-numeric:tabular-nums">'+v+'%</span>'+
     '<input type="range" min="0" max="100" value="'+v+'" id="'+id+'Level" aria-label="'+label+'" '+
     'style="grid-column:1/-1;accent-color:#f6c066;cursor:pointer;width:100%;height:1.5em;margin:0;touch-action:none"></label>'
 }
 function panel(){
   const guide='<details style="margin-top:.75em"><summary style="color:#ffdc90;cursor:pointer">Controls</summary>'+
    '<b>Travel</b> · Move with WASD or arrows. Hold Shift to sprint. Click the ground to walk or tap a person or object. Press F to interact or advance dialogue.<br>'+
    '<b>Combat</b> · Aim with the mouse while moving. Hold 1 or click an enemy to attack. Use 2 for your specialty. Learn 3, 4, 5, E and R as you level up. Roll with Space and heal with Q. At a fire, brew Kingfoil into a tonic.<br>'+
    '<b>M</b> map　 <b>B</b> backpack　 <b>C</b> armour　 <b>L</b> quest log<br>Use the wheel or + / − to zoom. Progress saves on this browser.</details>'
   const body='<button type="button" id="mixSwitch"></button>'+level('music','Music')+level('effects','Effects')+level('dialogue','Dialogue')+guide
   const actions=[]
   if(started){
     actions.push(
       [G.keyboardAim?'Aim with mouse':'Aim with movement keys',()=>{G.keyboardAim=!G.keyboardAim;save();panel()}],
       ['Camera · '+(G.scale>1?'Far':G.scale<1?'Close':'Wide'),()=>{zoom(G.scale===1?1.28:G.scale>1?.74:1);panel()}],
       [G.free?'Show the main objective':'Hide the quest tracker',()=>{G.free=!G.free;G.tracking=null;save();panel()}],
       ['Save and return to title',()=>{save();location.reload()}]
     )
   }
   actions.push(['Back',()=>{}])
   modal('Settings',body,actions,'panel')
   sync()
   $('mixSwitch').onclick=toggle
   for(const id of ['music','effects','dialogue']){
     const slider=$(id+'Level')
     slider.oninput=()=>{
       prefs[id]=slider.valueAsNumber
       $(id+'Value').textContent=prefs[id]+'%'
       mix();write()
     }
     if(id==='effects')slider.onchange=()=>{if(!muted)sound('loot')}
     if(id==='dialogue')slider.onchange=()=>{
       if(!muted&&prefs.dialogue)ChatVoice.say('Granden','Well met, lad!',670)
       else ChatVoice.stop()
     }
   }
 }
 return {sync,toggle,activate,panel}
})()
function audioButton(){roadMixer.sync()}
function unlock(e){
 if(e?.target?.closest?.('#audio,#frontSound,#mixSwitch'))return
 // Touch starts are not activation gestures in WebKit. Tap release and
 // click run here too, including on screens that use only touch controls.
 if(e?.type==='pointerdown'&&e.pointerType!=='mouse')return
 if(!unlocked)roadMixer.activate()
 else if(!muted&&!lowRoadScore.audible()){sound('on');ChatVoice.unlock()}
}
for(const event of ['pointerup','touchend','click'])window.addEventListener(event,unlock,{capture:true,passive:true})
window.addEventListener('road-audio-state',audioButton)
function toggleSound(){roadMixer.toggle()}
function settings(){roadMixer.panel()}
