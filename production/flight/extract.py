from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':900,'height':580})
 p.set_default_timeout(180000)
 p.on('pageerror',lambda e:print(e,flush=True))
 p.on('console',lambda m:print(m.text[:260],flush=True) )
 def route(r):
  n=r.request.url.split('?')[0].split('/')[-1] or 'index.html'
  if Path(n).is_file():r.fulfill(path=n)
  else:r.abort()
 p.route('**/*',route)
 p.goto('https://localhost/?drawing=0')
 p.wait_for_function("window.ready",timeout=120000)
 with p.expect_download() as d:p.evaluate("extract()")
 d.value.save_as("scene.bin")
 import base64
 from PIL import Image
 open('idol.png','wb').write(base64.b64decode(p.evaluate("pic").split(',')[1]))
 im=Image.open('idol.png').convert('RGB');open('tex','wb').write(('%s %s\n'%im.size).encode()+im.tobytes())
