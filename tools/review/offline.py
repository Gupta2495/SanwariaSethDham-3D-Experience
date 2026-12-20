from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1400,'height':850})
 p.on('pageerror',lambda e:print(e,flush=True))
 p.on('console',lambda m:print(m.text[:260],flush=True) if m.type=='error' else None)
 p.route('**/*',lambda r:r.fulfill(path='/workspace/shared/Drawing-desk.html'))
 p.goto('https://localhost/')
 p.wait_for_selector('#drawing canvas',timeout=7000)
 for t in ['Road','Boundary','Box','Arrow','Pen']:
  p.get_by_text(t,exact=True).click()
  p.mouse.move(460,370);p.mouse.down();p.mouse.move(600,430,steps=4);p.mouse.up()
 p.get_by_text('+',exact=True).click()
 p.select_option('#drawing select','1')
 p.get_by_text('Save marks',exact=True).click()
 print(p.evaluate("JSON.parse(localStorage.getItem('dham.site.r31')).map(m=>m.tool)"))
 b.close()
