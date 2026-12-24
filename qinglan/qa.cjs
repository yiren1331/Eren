const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({downloadsPath:require('path').resolve('work'),channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
for(const mobile of [false,true]){
const p=await b.newPage({viewport:{width:mobile?740:880,height:mobile?360:480},hasTouch:mobile,isMobile:mobile})
p.on('pageerror',e=>console.log('ERR',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-550))})
let errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.addInitScript(()=>window.requestAnimationFrame=f=>window.tick=f)
await p.goto(require('url').pathToFileURL(process.cwd()+'/outputs/Guming-V2.3.1.html').href)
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
check(await p.evaluate(()=>lobby&&!document.querySelector('#menu').hidden))
await snap('lobby23')
await p.evaluate(()=>document.querySelector('#start').click());await run(1,true)
if(!mobile){
await snap('path22')
await p.keyboard.down('w')
for(let [steps,k] of [[13,1],[36,2],[53,3]]){
 let a=await run(steps)
 if(k===3)await snap('gate22')
 await p.keyboard.press('j')
 console.log('drum',a,await run(0));check((await run(0))[1]===k)
}
await run(16);await p.keyboard.up('w')
check((await run(0))[0]==='battle')
await run(3);await snap('fight22');await run(15);await snap('roar22')
await p.keyboard.down('d');await run(32);await p.keyboard.up('d');check((await run(0))[2]===12)
await snap('edge22')
await p.keyboard.press('Space');check((await run(3))[2]<12)
let a=await run(320);console.log('damage',a);check(a[0]==='lost')
await p.keyboard.press('j');await p.keyboard.down('j')
for(let i=0;i<400;i++){
 a=await run()
 if(a[0]!=='battle')break
 if(await p.evaluate(()=>clock.value-start>.84&&clock.value-start<.9))await p.keyboard.press('Space')
}
await p.keyboard.up('j');console.log('victory',a);check(a[0]==='win')
await snap('win22')
check(await p.evaluate(()=>round.length===Math.ceil(hits/28)&&new Set(round).size===round.length&&poems.every(p=>p[2].length===28)))
await p.evaluate(()=>openBook())
const complete=await p.evaluate(()=>Math.floor(hits/28));check(await p.locator('details[open]').count()===complete)
await p.screenshot({path:'poems22.jpg'})
await p.evaluate(()=>document.querySelector('#bookClose').click())
await p.keyboard.press('j');check((await run())[4]===0)
await p.keyboard.press('r');check((await run())[0]==='path')
await p.evaluate(()=>settings());for(let i of [3,0,1,2]){await p.selectOption('select',{index:i});await run(1,true)}
await p.reload();check(await p.evaluate(n=>archive.wins===1&&archive.counts.reduce((a,b)=>a+b)===n,complete));console.log('save OK')
const [download]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>{openBook();document.querySelector('#exportSave').click()})])
let file
try{file=await download.path();console.log('download OK')}catch{
 console.log('download unavailable, validating JSON transfer in memory')
 file={name:'Guming-save.json',mimeType:'application/json',buffer:Buffer.from(await p.evaluate(()=>backup()))}
}
await p.evaluate(()=>{archive.counts.fill(0);archive.wins=0;archive.clears.fill(0);save()})
for(let t=0;t<2;t++){
 await p.setInputFiles('#saveFile',file)
 await p.waitForFunction(()=>document.querySelector('#saveFile').value==='',null,{polling:50})
 check(await p.evaluate(n=>archive.wins===1&&archive.counts.reduce((a,b)=>a+b)===n,complete))
}
check(await p.evaluate(()=>{let b=backup();try{mergeSave('{}')}catch{return b===backup()}return false}));console.log('backup OK')
await p.evaluate(()=>{localStorage.setItem(slot,JSON.stringify({wins:2,counts:[1,1,0,0,0,0,0,0],brave:true}))})
await p.reload()
check(await p.evaluate(()=>archive.clears[0]===2&&archive.brave&&unlocked))
await p.evaluate(()=>{
 const render=renderer.render.bind(renderer)
 window.run=(n,draw=false)=>{
  for(let i=0;i<n;i++){renderer.render=draw&&i===n-1?render:()=>{};frame(last+50)}
 }
})

await p.evaluate(()=>{document.querySelector('#bookClose').click();startGame()})
for(let i=0;i<3;i++){
 await p.evaluate(i=>{document.querySelector('#atlas').click();document.querySelectorAll('#roads button')[i].click()},i)
 await run(23);await snap('realm'+i)
check(await p.evaluate(i=>document.querySelector('#task').textContent.includes(['狮吼','钟摆','火羽'][i]),i))
const checks=await p.evaluate(i=>{
 let results=[]
 for(let k=0;k<(i===1?3:4);k++){
  fight();turn=k;start=clock.value;run(2)
  const visible=[lane.visible,danger.visible,blast.visible,bars[0].visible,bars[1].visible,feathers[0].visible,safe.visible]
  const expected=[[0,1,0,2],[3,4,3],[5,0,5,6]][i][k]
  let valid=visible[expected]&&(i!==1||k!==2||visible[4])
  run(i===2&&k===3?33:i===0&&k===3?31:20)
  results.push(valid&&hp===4)
 }
 return results
},i)
console.log('hazards',i,checks);check(checks.every(Boolean))
if(i===2){await p.evaluate(()=>{fight();turn=3;start=clock.value;run(12);p.copy(safeSpot)});await snap('safe22');check(await p.evaluate(()=>{run(21);return hp===5}))}
 for(let w=0;w<4;w++){
  await p.keyboard.press(String(w+1))
  let result=await p.evaluate(()=>{
   fight();held=true
   const signals=new Set()
   for(let n=0;n<430&&state==='battle';n++){
    let a=clock.value-start
    if(region===2&&turn%4===3&&a>.05&&a<1.55){const dx=safeSpot.x-p.x,dz=safeSpot.z-p.z,r=Math.max(.4,Math.hypot(dx,dz));joy.x=dx/r;joy.y=dz/r}
    else{joy.x=joy.y=0;if(a>.82&&a<.9)dodge()}
    run(1);signals.add(turn)
   }
   held=false;release()
   return [region,weapon,state,hits,hp,signals.size,clips[weapon]?.length]
  })
  console.log('match',result.join('/'));check(result[2]==='win'&&result[6]>10000)
 }
}
check(await p.evaluate(()=>{fight();equip(1);strike();run(6);equip(2);strike();return hits===2&&combo===2&&stacks[1]===1&&stacks[2]===1}))

}else{
const cdp=await p.context().newCDPSession(p)
let touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
const point=async(s,id,dy=0)=>{let r=await p.locator(s).boundingBox();return {id,x:r.x+r.width/2,y:r.y+r.height/2+dy}}
let pad=await point('#joy',1,-32),hit=await point('#pad',2)
await touch('touchStart',pad)
for(let n of [14,36,53]){
 await run(n);await touch('touchStart',pad,hit);await touch('touchEnd',hit)
}
await run(16);await touch('touchEnd')
console.log('touch route',await run());check((await run(0))[0]==='battle')
await touch('touchStart',hit);await run(8);await touch('touchStart',hit,await point('#evade',3))
await snap('mobile22');check(await p.evaluate(()=>hits>=2&&used))
await touch('touchEnd')
await p.evaluate(()=>document.querySelector('#gear1').click());check(await p.evaluate(()=>weapon===1))
}
console.log('errors',errors.length);check(!errors.length)
await p.close()
}
}finally{await b.close()}
})()