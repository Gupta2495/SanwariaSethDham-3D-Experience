from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 p.on('pageerror',lambda e:print(e))
 p.route('**/*',lambda r:r.fulfill(path='joy.html'))
 p.goto('https://localhost/')
 c=p.context.new_cdp_session(p)
 q=p.locator('#pad').bounding_box()
 x=q['x']+q['width']/2;y=q['y']+q['height']/2
 def touch(t,*pts):
  c.send("Input.dispatchTouchEvent",{'type':'touch'+t,'touchPoints':[dict(x=a,y=b,id=i) for i,(a,b) in enumerate(pts)]})
  p.wait_for_timeout(120)
 def pos():return p.evaluate('control.position()')
 touch('Start',(x,y));assert pos()==[0,0]
 touch('Move',(x,y-50));assert pos()[0]<0
 touch('Move',(x,y+50));a=pos();p.wait_for_timeout(120);assert pos()[0]>a[0]
 touch('Move',(x+50,y));assert pos()[1]>0
 touch('Move',(x-50,y));a=pos();p.wait_for_timeout(120);assert pos()[1]<a[1]
 touch('Start',(x-50,y),(300,360));touch('Move',(x,y-50),(200,355));a=pos();p.wait_for_timeout(140);assert pos()[1]>a[1]
 touch('End');a=pos();p.wait_for_timeout(160);assert a==pos()
 print('pass',q)
 b.close()
