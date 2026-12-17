"""Title-screen gestures shared by the Chromium integration tests."""
import os

def begin(page, *, resume=False, touch=False, url=None):
    if resume:
        page.reload()
    elif url:
        page.goto(url)
    else:
        page.goto(os.environ.get('GAME_URL','http://localhost:3000/'))
    page.locator('#welcome').wait_for(state='visible')
    for selector in (['#resume'] if resume else ['#createNew','#embark','#skip']):
        button=page.locator(selector)
        if touch:
            button.tap()
        else:
            button.click()
    page.wait_for_function('typeof started !== "undefined" && started === true')
    page.locator('#front').wait_for(state='hidden')
    page.wait_for_function('typeof p !== "undefined" && Number.isFinite(p.x) && Number.isFinite(p.y)')
