"""Run against the served game. Check travel, partial waves and exactly-once payment."""
from qa_start import begin
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    begin(page)
    page.evaluate("""()=>{
      const hunter=things.find(o=>o.hunt&&o.job===0)
      const tap=t=>[...box.querySelectorAll('button')].find(b=>b.textContent.includes(t)).click()
      relocate(hunter);use(hunter);tap('Bounty ·');tap('Accept')
      const foes=enemies.filter(e=>e.pack==='bounty')
      fallen(foes[0]);tick(1/60)
      foes[1].hp=73
      relocate(points.Granden);tick(1/60)
      if(enemies.some(e=>e.pack==='bounty')||!Hunt.entries()[0].status.includes('Paused'))throw Error('Expected pause')
    }""")
    begin(page,resume=True)
    pay_before,tonics_before=page.evaluate("""()=>{
      const hunter=things.find(o=>o.hunt&&o.job===0)
      const foes=()=>enemies.filter(e=>e.pack==='bounty')
      loadMobs();tick(1/60)
      if(foes().length||G.hunt.paused?.wave!==0)throw Error('Spawned away from hunter')
      relocate(hunter);tick(1/60);tick(1/60)
      if(foes().length!==1||foes()[0].hp!==73||!foes()[0].howled)throw Error('Lost partial wave')
      fallen(foes()[0]);tick(1/60)
      relocate(points.Granden);tick(1/60)
      if(G.hunt.paused?.wave!==1)throw Error('Lost wave number')
      relocate(hunter);tick(1/60);Hunt.step(3)
      if(foes().length!==3)throw Error('Wrong final wave')
      // Simulate leaving on the same frame as the last killing blow.
      relocate(points.Granden)
      for(const foe of foes())fallen(foe)
      const before=[Money.balance(),G.tonics]
      tick(1/60)
      if(!box.textContent.includes('Contract paid'))throw Error('No completion')
      return before
    }""")
    begin(page,resume=True)
    assert page.evaluate("""()=>{
      const tap=t=>[...box.querySelectorAll('button')].find(b=>b.textContent.includes(t)).click()
      const hunter=things.find(o=>o.hunt&&o.job===0)
      relocate(hunter);tick(1/60)
      if(!Hunt.entries()[0].status.includes('Completed')||G.hunt.live||G.hunt.paused)throw Error('Completion forgotten')
      use(hunter);tap('Bounty ·');tap('Accept')
      if(G.hunt.live?.wave!==0||enemies.filter(e=>e.pack==='bounty').length!==2)throw Error('Repeat hunt did not start cleanly')
      return [G.hunt.wins0,Money.balance(),G.tonics]
    }""")==[1,pay_before+36,tonics_before+1]
    assert not errors,errors
    print('Hunt travel, reload, partial wave, payment and optional repeat passed.')
