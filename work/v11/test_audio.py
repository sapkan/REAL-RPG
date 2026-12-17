"""python test_audio.py [http://localhost:3000] [mute-css-selector].
Without URL test only the score with explicitly supplied gesture bindings.
No speaker or platform mixer is required. Meter reads the final browser mix.
"""
from pathlib import Path
from qa_start import begin
import base64, sys, shutil
from playwright.sync_api import sync_playwright

probe = """
(() => {
 const connect=AudioNode.prototype.connect
 window.meters=[];window.events=[];window.starts=[];window.blends=[]
 const blend=AudioParam.prototype.setTargetAtTime
 AudioParam.prototype.setTargetAtTime=function(value,at,seconds){
   blends.push([value,seconds])
   return blend.call(this,value,at,seconds)
 }
 AudioNode.prototype.connect=function(target,...args){
   const res=connect.call(this,target,...args)
   if(target===this.context.destination){
     const analyser=this.context.createAnalyser()
     analyser.fftSize=2048
     connect.call(this,analyser)
     window.meters.push(analyser)
   }
   return res
 }
 for(const type of [OscillatorNode,AudioBufferSourceNode]){
   const start=type.prototype.start
   type.prototype.start=function(...args){
     if(this.frequency)window.musicContext=this.context
     starts.push([this.constructor.name,args[0],this.frequency?.value,this.buffer?.duration,args[1],this.playbackRate?.value])
     return start.apply(this,args)
   }
 }
 for(const ev of ['visibilitychange','blur','focus','freeze','resume']){
   window.addEventListener(ev,e=>events.push(ev+':'+document.visibilityState),true)
 }
 window.level=()=>{
   const samples=new Float32Array(2048)
   let peak=0,rms=0
   for(const node of meters){
     node.getFloatTimeDomainData(samples)
     for(const x of samples){rms+=x*x;peak=Math.max(peak,Math.abs(x))}
   }
   return [Math.sqrt(rms/samples.length),peak]
 }
})()
"""
harness = """
let muted=false
function startAudio(){if(!muted)sound('on')}
addEventListener('keydown',e=>{
 startAudio()
 if(e.key==='d')sound('foot')
 if(e.key==='1'){audioZone('The Bellworks',true);sound('hit')}
 if(e.code==='Space')sound('roll')
})
document.querySelector('#mute').onclick=()=>{muted=!muted;sound(muted?'off':'on')}
"""

def run():
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    context=browser.new_context()
    context.add_init_script(probe)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if len(sys.argv)>1:
        print('Integration test',sys.argv[1])
        begin(page,url=sys.argv[1])
        page.wait_for_function("typeof lowRoadScore==='object'")
    else:
        print('Isolated score test, harness handles input')
        page.set_content('<button id=mute>Mute</button>')
        if not page.evaluate('!!window.meters'):page.add_script_tag(content=probe)
        score_dir = Path(__file__).parent
        bank = base64.b64encode((score_dir / 'chamber.mp3').read_bytes()).decode()
        page.add_script_tag(content=(score_dir / 'instruments.js').read_text().replace('@library',bank))
        page.add_script_tag(path=str(score_dir / 'score.js'))
        page.add_script_tag(path=str(score_dir / 'audio.js'))
        page.add_script_tag(content=harness)
    selector=sys.argv[2] if len(sys.argv)>2 else ('#audio' if len(sys.argv)>1 else '#mute')
    page.evaluate("""() => {
       window.calls=[];window.synthesized=[]
       const originalPlay=lowRoadScore.sound
       lowRoadScore.sound=function(evt){
         calls.push(evt)
         const n=starts.length
         originalPlay(evt)
         if(starts.length>n)synthesized.push(evt)
       }
    }""")
    def check(name,on=True):
        levels=page.evaluate("""async()=>{const a=[];for(let i=0;i<12;i++){
          await new Promise(r=>setTimeout(r,20));a.push(level())}return a}""")
        rms=sum(s[0] for s in levels)/len(levels)
        peak=max(s[1] for s in levels)
        state=page.evaluate("meters.map(n=>n.context.state)")
        print(name,'RMS %.6f peak %.6f'%(rms,peak),state,flush=True)
        assert not errors,errors
        assert (rms>.00035 and peak>.002 and 'running' in state) if on else peak<.00001,name
    if len(sys.argv)==1:
        check('Before input',False)
        page.keyboard.press('Enter')
        page.wait_for_function('starts.some(note=>note[3]>120)')
    page.keyboard.down('d')
    page.wait_for_timeout(130)
    check('First movement')
    page.keyboard.up('d')
    page.wait_for_timeout(3260)
    check('Ambient')
    assert page.evaluate('starts.some(note=>note[0]==="AudioBufferSourceNode"&&note[3]>120)'), 'No acoustic sample played'
    # Let this test drive zones directly while the real movement loop runs.
    parts=page.evaluate('''()=>{
      if(typeof lastAudio!=='undefined')lastAudio=time+120
      const tones=starts.filter(n=>n[3]>120).flatMap(n=>{
        const index=chairs.wood.findIndex(sample=>Math.abs(sample[1]-n[4])<.0001)
        if(index<0)return []
        const pitch=chairs.wood[index][0]+sampleTuning.wood[index]/100+12*Math.log2(n[5])
        return [Math.round(pitch)]
      })
      const opening=fordScore.bars[0].slice(1).filter((_,i)=>i%2===0)
      const returnMatches=JSON.stringify(fordScore.bars[0])===JSON.stringify(fordScore.bars[8])
        &&JSON.stringify(fordScore.bars[0])===JSON.stringify(fordScore.bars[24])
      blends.length=0
      audioZone('Cinder Quarry',true)
      return {opening,tones,returnMatches}
    }''')
    assert parts['opening']==[62,62,69,65,64] and parts['returnMatches'],parts
    assert any(parts['tones'][i:i+5]==parts['opening'] for i in range(len(parts['tones']))),parts
    page.wait_for_timeout(720)
    page.evaluate("audioZone('Thornwall Gate',false)")
    assert not page.evaluate('blends.length'), 'A brief boundary or combat change must not fade the score'
    page.evaluate("audioZone('Milkweed Road',false)")
    page.wait_for_function("blends.length>=3",timeout=9000)
    road=page.evaluate("blends.splice(0)")
    page.evaluate("audioZone('Drowned Archive',false)")
    page.wait_for_function("blends.length>=3",timeout=9000)
    archive=page.evaluate("blends.splice(0)")
    assert len(road)==len(archive)==3 and all(ramp==2.75 for _,ramp in road+archive),(road,archive)
    assert road[1][0]>archive[1][0] and road[-1][0]<archive[-1][0],(road,archive)
    print('Original refrain played at its written pitches. Zone edges are debounced, with fixed melody volume.',flush=True)
    page.evaluate("audioZone('Thornwall Gate',false);if(typeof lastAudio!=='undefined'){lastAudio=time;enemies=[]}")
    page.keyboard.press('1')
    check('Strike')
    page.keyboard.press('Space')
    check('Roll')
    print('Synthesized events',page.evaluate("[...new Set(synthesized)]"))
    strike='swing' if len(sys.argv)>1 else 'hit'
    assert page.evaluate("strike=>[strike,'roll','foot'].every(s=>synthesized.includes(s))",strike)
    assert page.evaluate("starts.some(x=>x[0]==='AudioBufferSourceNode')&&starts.some(x=>x[0]==='OscillatorNode')")
    page.locator(selector).first.click(timeout=4000)
    page.wait_for_timeout(400)
    page.evaluate('synthesized.length=0')
    page.keyboard.press('1')
    check('Muted strike',False)
    assert page.evaluate("!synthesized.some(s=>s==='hit'||s==='swing')")
    page.locator(selector).first.click(timeout=4000)
    page.wait_for_timeout(440)
    check('Unmute')
    page.evaluate('events.length=0')
    channel=context.new_cdp_session(page)
    channel.send('Emulation.setFocusEmulationEnabled',{'enabled':False})
    with page.expect_popup() as popup:
        page.evaluate("()=>{window.open('about:blank','_blank')}")
    other=popup.value
    other.bring_to_front()
    other.wait_for_timeout(350)
    if not page.evaluate("events.some(e=>e.startsWith('visibilitychange:hidden'))"):
        print('Headless tabs visible; invoking Chromium lifecycle freeze/resume as well')
        channel.send('Page.setWebLifecycleState',{'state':'frozen'})
        other.wait_for_timeout(280)
        channel.send('Page.setWebLifecycleState',{'state':'active'})
    page.evaluate('musicContext.suspend()')
    page.bring_to_front()
    other.close()
    page.wait_for_timeout(740)
    print('Tab events',page.evaluate('events'),flush=True)
    if not page.evaluate("events.some(e=>e.startsWith('focus')||e.startsWith('visibilitychange:visible'))"):
        print('Headless focus event missing, dispatching focus explicitly')
        page.evaluate("window.dispatchEvent(new Event('focus'))")
        page.wait_for_timeout(340)
    check('Tab return')
    expected=page.evaluate('typeof ChatVoice!=="undefined" ? 2 : 1')
    assert page.evaluate('new Set(meters.map(n=>n.context)).size')==expected
    browser.close()

if __name__=='__main__':run()
