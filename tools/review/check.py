from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 b.set_default_timeout(240000) if False else None
 p=b.new_page(viewport={'width':900,'height':580})
 p.set_default_timeout(180000)
 p.on('pageerror',lambda e:print(e,flush=True))
 p.on('console',lambda m:print(m.text[:260],flush=True) if m.type=='error' else None)
 def route(r):
  n=r.request.url.split('?')[0].split('/')[-1] or 'index.html'
  if Path(n).is_file():r.fulfill(path=n)
  else:r.abort()
 p.route('**/*',route)
 p.goto('https://localhost/?drawing=0')
 p.wait_for_timeout(4000);print(p.locator('#load').inner_text(),flush=True)
 p.wait_for_selector('#drawing canvas',timeout=90000)
 p.wait_for_timeout(1800)
 for i in [0,2,1,3,4,5,6,7]:
  if i:p.select_option('#drawing select',str(i))
  with p.expect_download() as dl:p.get_by_text('Save PNG',exact=True).click()
  dl.value.save_as(str(i)+'.png')
  print(i,flush=True)
 p.get_by_text('Box',exact=True).click()
 p.mouse.move(500,400);p.mouse.down();p.mouse.move(660,510,steps=5);p.mouse.up()
 p.wait_for_timeout(500)
 print(p.evaluate("localStorage.getItem('dham.site.r31')"))
 p.get_by_text('Undo',exact=True).click()
 print(p.evaluate("localStorage.getItem('dham.site.r31')"))
 b.close()
