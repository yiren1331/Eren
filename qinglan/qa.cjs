const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
for(const mobile of [false,true]){
const p=await b.newPage({viewport:{width:mobile?740:880,height:mobile?360:480},hasTouch:mobile,isMobile:mobile})
p.on('pageerror',e=>console.log('ERR',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-550))})
let errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.addInitScript(()=>window.requestAnimationFrame=f=>window.tick=f)
await p.goto(require('url').pathToFileURL(process.cwd()+'/outputs/Qinglan-V2.1.html').href)
await p.evaluate(()=>{
 const render=renderer.render.bind(renderer)
 window.run=(n,draw=false)=>{
  for(let i=0;i<n;i++){
   renderer.render=draw&&i===n-1?render:()=>{}
   frame(last+50)
  }
  return [state,count,p.x,p.z,hits,hp,combo,turn]
 }
 run(1,true)
})
const run=(n=1,draw=false)=>p.evaluate(([n,d])=>window.run(n,d),[n,draw])
const snap=async name=>{await run(1,true);await p.screenshot({path:name+'.jpg'})}
const check=require('assert').ok
if(!mobile){
await snap('path21')
await p.keyboard.down('w')
for(let [steps,k] of [[13,1],[36,2],[53,3]]){
 let a=await run(steps)
 if(k===3)await snap('gate21')
 await p.keyboard.press('j')
 console.log('drum',a,await run(0));check((await run(0))[1]===k)
}
await run(16);await p.keyboard.up('w')
check((await run(0))[0]==='battle')
await run(3);await snap('fight21');await run(15);await snap('roar21')
await p.keyboard.down('d');await run(32);await p.keyboard.up('d');check((await run(0))[2]===12)
await snap('edge21')
await p.keyboard.press('Space');check((await run(3))[2]<12)
let a=await run(320);console.log('damage',a);check(a[0]==='lost')
await p.keyboard.press('j');await p.keyboard.down('j')
for(let i=0;i<400;i++){
 a=await run()
 if(a[0]!=='battle')break
 if(await p.evaluate(()=>clock.value-start>.84&&clock.value-start<.9))await p.keyboard.press('Space')
}
await p.keyboard.up('j');console.log('victory',a);check(a[0]==='win')
await snap('win21')
check(await p.evaluate(()=>round.length===2&&round[0]!==round[1]&&poems.every(p=>p[2].length===28)))
await p.evaluate(()=>document.querySelector('#shelf').click())
check(await p.locator('details[open]').count()===2)
await p.screenshot({path:'poems21.jpg'})
await p.evaluate(()=>document.querySelector('#close').click())
await p.keyboard.press('j');check((await run())[4]===0)
await p.keyboard.press('r');check((await run())[0]==='path')
for(let i of [3,0,1,2]){await p.selectOption('select',{index:i});await run(1,true)}
await p.reload();check(await p.evaluate(()=>archive.wins===1&&archive.counts.reduce((a,b)=>a+b)===2));console.log('save OK')
}else{
const cdp=await p.context().newCDPSession(p)
let touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const point=async(s,id,dy=0)=>{let r=await p.locator(s).boundingBox();return {id,x:r.x+r.width/2,y:r.y+r.height/2+dy}}
let pad=await point('#pad',1,-40),hit=await point('#hit',2)
await touch('touchStart',pad)
for(let n of [14,36,53]){
 await run(n);await touch('touchStart',pad,hit);await touch('touchEnd',hit)
}
await run(16);await touch('touchEnd')
console.log('touch route',await run());check((await run(0))[0]==='battle')
await touch('touchStart',hit);await run(8);await touch('touchStart',hit,await point('#dash',3))
await snap('mobile21');check(await p.evaluate(()=>hits>=2&&used))
await touch('touchEnd')
}
console.log('errors',errors.length);check(!errors.length)
await p.close()
}
}finally{await b.close()}
})()