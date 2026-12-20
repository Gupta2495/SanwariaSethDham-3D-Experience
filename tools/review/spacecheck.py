from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.route('**/*',lambda r:r.fulfill(path=r.request.url.split('/')[-1] or 'spaces.html'))
 for w,h in [(1366,820),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h));p.goto('https://localhost/')
  p.screenshot(path=str(w)+'.png',full_page=True)
 b.close()
