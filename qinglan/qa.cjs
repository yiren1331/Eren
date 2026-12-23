const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
for(const mobile of [false,true]){
const p=await b.newPage({viewport:{width:mobile?740:880,height:mobile?360:480},hasTouch:mobile,isMobile:mobile})
p.on('pageerror',e=>console.log('ERR',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-550))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/outputs/Qinglan.html').href)
await p.waitForTimeout(900)
console.log('start',mobile,await p.locator('#task').textContent())
await p.screenshot({path:mobile?'phone.jpg':'play.jpg',timeout:15000})
if(!mobile){
for(let i of [3,0,1,2,0]){await p.selectOption('select',{index:i});await p.waitForTimeout(200);console.log(await p.evaluate(()=>[level,renderer.info.render.calls,renderer.info.render.triangles]))}
await p.mouse.move(400,240);await p.mouse.down();await p.mouse.move(500,240);await p.mouse.up()
console.log('look',await p.evaluate(()=>yaw));await p.keyboard.press('r')
await p.keyboard.down('w')
for(let z of [10,0,-13]){
await p.waitForFunction(z=>camera.position.z<z+1.4,z,{timeout:25000})
await p.keyboard.up('w');await p.keyboard.press('Space')
console.log(await p.evaluate(()=>[camera.position.z,count]))
await p.keyboard.down('w')}
await p.keyboard.up('w');await p.keyboard.press('r');console.log('reset',await p.evaluate(()=>count))
}else{
let r=await p.locator('#pad').boundingBox(),cdp=await p.context().newCDPSession(p)
let touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
await touch('touchStart',r.x+48,r.y+7)
await p.waitForFunction(()=>camera.position.z<11.5)
await touch('touchEnd');await p.tap('#hit');console.log('touch',await p.evaluate(()=>[count,joy]))
}
await p.close()
}
}finally{await b.close()}
})()