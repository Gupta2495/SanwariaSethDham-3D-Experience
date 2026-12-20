from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
 p=b.new_page(viewport={'width':390,'height':844})
 p.goto('https://sanwariasethdham-3d-experience.gupta-nikhilesh24.workers.dev/flight.html',wait_until='domcontentloaded')
 print(p.title(),flush=True)
 p.locator('video').evaluate('(v)=>{v.muted=true;v.play()}')
 p.wait_for_function('document.querySelector("video").currentTime>0.1', timeout=30000)
 print(p.locator('video').evaluate('(v)=>[v.videoWidth,v.videoHeight,v.duration,v.clientWidth,v.clientHeight]'),flush=True)
 p.locator('video').evaluate('(v)=>{v.currentTime=34}')
 p.wait_for_function('document.querySelector("video").currentTime>34.1', timeout=30000)
 print('Seek OK')
 b.close()
