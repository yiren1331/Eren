const {chromium}=require('playwright'),check=require('node:assert/strict'),url=require('url').pathToFileURL(process.cwd()+'/outputs/Guming-V2.3.1.html').href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 for(const touch of [true,false]){
 const page=await browser.newPage({viewport:touch?{width:740,height:360}:{width:1100,height:620},isMobile:touch,hasTouch:touch})
 page.setDefaultTimeout(18000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await page.goto(url)
 await page.evaluate(()=>document.fonts.ready)
 const snap=name=>page.screenshot({path:name+'.jpg'})
 const hit=async sel=>touch?page.tap(sel):page.click(sel)
 const see=fn=>page.evaluate(fn)
 const wait=fn=>page.waitForFunction(fn,null,{polling:65})
 await snap(touch?'HomeMobile':'Home')
 for(const [btn,close] of [['#guide','#dismiss'],['#hall','#bookClose'],['#awards','#dismiss'],['#settings','#dismiss'],['#saveHub','#bookClose']]){
  await hit(btn);check.ok(await see(()=>!!document.querySelector('dialog[open]')))
  await hit(close)
 }
 await see(()=>quality(0));await hit('#start');await wait(()=>!lobby&&renderer.info.render.calls>0)
 console.log('menu OK',touch)
 if(!touch){
  await page.keyboard.down('ArrowUp');await wait(()=>p.z<=11.4);await page.keyboard.up('ArrowUp')
  await page.keyboard.press('Space');check.equal(await see(()=>count),0)
  await page.mouse.click(540,320)
  check.equal(await see(()=>count),1)
  await page.keyboard.press('p');check.ok(await see(()=>popup.open))
  await page.keyboard.press('p');check.ok(await see(()=>!popup.open))
  await see(()=>{count=3;fight()})
  await page.mouse.move(540,310);await page.mouse.down()
  await wait(()=>hits>=2)
  await page.mouse.down({button:'right'});await page.mouse.up({button:'right'})
  console.log('mouse chord',await see(()=>[hits,used,held]))
  check.ok(await see(()=>used&&held))
  const prior=await see(()=>hits);await page.waitForFunction(n=>hits>n,prior,{polling:65});await page.mouse.up();await wait(()=>!held)
  await page.keyboard.press('Shift');await page.keyboard.press('2')
  check.equal(await see(()=>weapon),1)
  await snap('Combat')
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'返回大厅'}).click()
  check.ok(await see(()=>lobby))
 }else{
  await see(()=>{count=3;fight()});await wait(()=>!evade.hidden)
  const cdp=await page.context().newCDPSession(page)
  const point=async(s,id)=>{const r=await page.locator(s).boundingBox();return {id,x:r.x+r.width/2,y:r.y+r.height/2}}
  const gesture=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  let joy=await point('#joy',1),a=await point('#pad',2)
  joy.x-=29
  await gesture('touchStart',joy);await gesture('touchStart',joy,a)
  await wait(()=>hits>=2)
  await gesture('touchMove',joy,{...a,y:a.y-50})
  await wait(()=>used);check.ok(await see(()=>dashDir.x<0&&held))
  await gesture('touchMove',joy,a);await gesture('touchMove',joy,{...a,y:a.y+40})
  await wait(()=>weapon===1)
  await gesture('touchEnd');await wait(()=>!held&&joy.x===0)
  console.log('swipe OK')
  await see(()=>{fight();equip(0)});await hit('#evade');await wait(()=>used)
  await hit('#gear3');check.equal(await see(()=>weapon),3)
  await snap('Touch')
  await hit('#pause');await page.getByRole('button',{name:'返回大厅'}).tap()
  check.ok(await see(()=>lobby))
 }
 check.deepEqual(errors,[])
 console.log('passed',touch)
 await page.close()
 }
 }finally{await browser.close()}
})()