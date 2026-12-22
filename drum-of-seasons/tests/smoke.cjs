const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=html.split('<script>')[1].split('</script>')[0];
const takes=Array.from(html.matchAll(/<script id="(take[0-3]-[0-9]+)" type="application\/octet-stream">([a-zA-Z0-9+\/=]+)<\/script>/g));
assert.equal(takes.length,27);
const saved={'drumBest1':'18.52'};
function boot(tests){
 const mock=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
 const nodes={},events={},node=()=>({clientWidth:86,dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){},add(){}},setPointerCapture(){},getBoundingClientRect(){return {width:100,height:100,left:40,top:40}},querySelector(){return node()},querySelectorAll(){return []},getContext:()=>mock,focus(){},blur(){},setAttribute(){},addEventListener(){}});
 const doc={getElementById:id=>nodes[id]??=node(),createElement:node,body:node(),documentElement:node(),querySelector:node,addEventListener(){}};
 doc.getElementById('reader').hidden=true;
 for(const [,id,data] of takes)doc.getElementById(id).textContent=data;
 const m={document:doc,atob,matchMedia:()=>({matches:true}),console,assert,navigator:{maxTouchPoints:5},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},Path2D:class{moveTo(){} lineTo(){} arc(){} closePath(){}},requestAnimationFrame(){},addEventListener(k,f){events[k]=f},events,innerWidth:844,innerHeight:390,devicePixelRatio:2,performance};
 return vm.runInNewContext(source+'\n'+tests,m)
}
boot(`
assert.equal(journey.bests[0],18.52);
assert(verses.every(p=>p.lines.length===4&&p.lines.every(l=>l.length===7)));
let seed=421;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);const counts=[0,0,0,0];for(let i=0;i<100000;i++)counts[verses[pickVerse([],rng)].tier]++;
console.log('100k fresh draws',counts); counts.forEach((v,i)=>assert.ok(Math.abs(v/1000-grades[i].weight)<.75));
let used=[];for(let i=0;i<24;i++)pickVerse(used);assert.equal(new Set(used).size,24);pickVerse(used);assert.equal(used.length,1);
assert.deepEqual([4,5,9,10,20,25,60,70].map(rankOf),[0,1,1,2,4,5,12,12]);
for(let i=0;i<3;i++){
 const [x,y]=onRoad(i,1);
 assert(insideRealm(i,x+.062,y));assert(!insideRealm(i,x+.064,y));
 assert(!insideRealm(i,x,y+.057));assert(insideRealm(i,x,y+.055));
}
const paths=new Set();
let log=[];
for(let i=0;i<3;i++)for(let w=0;w<4;w++){
 enterWorld();walkTo(i);assert.equal(mode,'map');for(let j=0;j<45;j++)walk(.01);assert.equal(mode,'map');
 for(let j=0;j<230&&mode==='map';j++){walk(.01);if(j%31===0)drawMap()}
 assert.equal(mode,'play');assert.equal(stage,i);switchWeapon(w);held=true;
 const hits=[];const orig=impact;impact=(wave)=>{const v=verses[S.poem];assert.equal(wave.ch,v.lines[floor(S.progress/7)][S.progress%7]);hits.push(wave.ch);orig(wave)}
 let prev=0,cut=0;
 for(let j=0;j<7000&&mode==='play';j++){
  for(let a of attacks){
   paths.add(a.kind);
   if(!a.done&&atRisk(a)&&warning(a)<=.225)dodge()
  }
  if(S.fin)cut++;
  tick(.01);if(j%29===0)fightDraw();
  assert(S.combo>=prev);prev=S.combo
 }
 impact=orig;
 log.push([stage,w,S.max,S.cards.length,P.hp,cut,S.won]);
 assert.equal(mode,'end');assert.ok(S.won);assert(cut>220);
 assert.equal(S.cards.length,floor(hits.length/28));assert.equal(S.cards.length,new Set(S.cards.map(c=>c.id)).size);
 for(let j=0;j<S.cards.length;j++)assert.equal(S.cards[j].original.map(l=>l.slice(0,7)).join(''),hits.slice(j*28,j*28+28).join(''));
 const before=JSON.stringify(journey),total=S.cards.length;
 replay();for(let j=0;j<900&&mode==='play';j++)tick(.01);assert.equal(mode,'end');assert.equal(JSON.stringify(journey),before);assert.equal(S.cards.length,total)
}
console.log('boss,weapon,hits,poems,health,slow ticks,win',JSON.stringify(log));console.log('patterns',Array.from(paths));
assert.equal(paths.size,10);
assert.equal(feats.earned.still,undefined);
for(const id of ['regular','wind','clean','tour','sky','double','drummer','deep','sing','petals'])assert(feats.earned[id],id);
assert.deepEqual(feats.victories,[5,4,4]); // includes legacy lion time

assert.equal(journey.mask,7);newRoute();assert.equal(journey.mask,7);let joy=$('joy');joy.onpointerdown({pointerId:20,clientX:90,clientY:44,preventDefault(){}});assert(joyZ>.8);
for(let i=0;i<200&&mode==='map';i++)walk(.01);assert.equal(stage,1);assert.equal(mode,'play');
let pad=$('pad');pad.onpointerdown({currentTarget:pad,button:0,pointerId:5,clientX:720,clientY:284,preventDefault(){}});
for(let i=0;i<160;i++)tick(.01);
pad.onpointermove({pointerId:5,clientX:720,clientY:230});assert.ok(P.dash&&held);assert.equal(S.inputs,1);
let was=weapon;pad.onpointermove({pointerId:5,clientX:720,clientY:284});pad.onpointermove({pointerId:5,clientX:720,clientY:335});assert.notEqual(weapon,was);
for(let j=0;j<4800&&mode==='play';j++){if(j%47===0)switchWeapon((weapon+1)%4);tick(.01)}
assert.equal(S.won,false);assert(S.max>28);assert(feats.earned.band);assert(!feats.earned.still);console.log('undodged',S.max,P.hp,S.cards.length);
start(0);let n=journey.history.length;held=true;while(S.combo<12)tick(.01);held=false;for(let j=0;j<260;j++)tick(.01);assert.equal(S.combo,0);assert.equal(journey.history.length,n);
start(0);held=true;while(S.combo<27)tick(.01);B.hp=80;
for(let j=0;j<900&&mode==='play';j++)tick(.01);
assert.equal(S.cards.length,1);assert(S.won);assert.equal(S.cards[0].original.length,4);
const before=journey.history.length;replay();for(let j=0;j<900&&mode==='play';j++)tick(.01);assert.equal(journey.history.length,before);assert.equal(S.cards.length,1);
console.log('lethal poem OK');
const p=verses[0];collectPoem(p);let first=journey.archive[p.id].first,n0=journey.archive[p.id].count;
collectPoem(p);assert.equal(journey.archive[p.id].first,first);assert.equal(journey.archive[p.id].count,n0+1);
assert.equal(journey.archive[p.id].title,p.name);assert.equal(journey.archive[p.id].rarity,'史诗');
for(let i=0;i<24;i++){
 start(0);S.poem=i;S.used=[i];held=true;const record=journey.history.length;
 while(!S.pages)tick(.01);
 assert.equal(journey.history.length,record+1);assert.equal(S.cards[0].id,verses[i].id);
 const c=S.cards[0];assert.equal(c.original.map(s=>s.slice(0,7)).join(''),verses[i].lines.join(''));
 assert.equal(c.author,verses[i].author);assert.equal(c.dynasty,'唐');assert.equal(c.title,verses[i].name);
}
assert.equal(Object.keys(journey.archive).length,24);
assert(feats.earned.poet);

innerWidth=390;innerHeight=844;resize();assert.equal(W,844);assert.equal(H,390);
assert.deepEqual(localPoint({clientX:375,clientY:28}),[28,15]);

`)
boot(`assert(journey.history.length>10);assert.equal(Object.values(journey.archive).reduce((n,a)=>n+a.count,0),journey.history.length);console.log('restored',Object.keys(journey.archive).length,journey.history.length);gallery();settings();home();`)
// Independent old-format save. Test migration, all inputs and real rematches.
// This in-memory storage fixture is never connected to browser data.
saved.fourSeasonsV4=JSON.stringify({next:0,mask:7,bests:[24,23,22],instrument:1,archive:{},history:[]});
boot(`
assert.equal(feats.victories.join(','),'1,1,1');assert(feats.earned.tour);
assert.equal(weapon,1);assert.equal(journey.bests[0],24);
assert.equal(medals.length,16);
for(const f of ['icon','color','id','title','rule','motif'])assert.equal(new Set(medals.map(m=>m[f])).size,16);
assert.equal(new Set(medals.map(m=>[m.voiceKey,m.notes,m.interval].join())).size,16);
const data=arsenal.map((a,i)=>sculptVoice(i)),signatures=new Set();
for(const samples of data){
 let power=0,cross=0;
 for(let j=0;j<samples.length;j++){
  assert(Number.isFinite(samples[j])&&abs(samples[j])<=1.001);
  power+=samples[j]**2;if(samples[j]*samples[j-1]<0)cross++
 }
 assert(sqrt(power/samples.length)>.03);signatures.add(cross)
}
assert.equal(signatures.size,4);
newRoute();assert.equal(journey.mask,7);
for(let i=0;i<3;i++){
 enterWorld();let [x,y]=onRoad(i,1);
 mapTap({clientX:x*W,clientY:y*H,preventDefault(){}});
 for(let j=0;j<300&&mode==='map';j++)walk(.01);
 assert.equal(mode,'play');assert.equal(stage,i);
 if(i===0)events.keydown({code:'Space',preventDefault(){}});
 if(i===1)$('evade').onpointerdown({preventDefault(){}});
 if(i===2)game.onpointerdown({pointerType:'mouse',button:2});
 assert.equal(S.inputs,1);assert(P.dash>0);
 P.cd=.5;dodge();assert.equal(S.inputs,2); // pressed in cooldown
 P.cd=.06;dodge();for(let j=0;j<9;j++)tick(.01);
 assert.equal(S.inputs,3);assert(!P.queue);
 B.hp=1;held=true;
 for(let j=0;j<1000&&mode==='play';j++)tick(.01);
 assert(S.won);assert.equal(feats.victories[i],2);assert(!feats.earned.still)
}
assert(!feats.earned.regular);
start(0);for(let i=0;i<3100&&mode==='play';i++)tick(.01);
assert(!S.won&&feats.earned.silent&&!feats.earned.still);
let stationary=0,walkOnly=0,heals=0,blocks=0,fast=0,slams=0;
const originalImpact=impact;
impact=w=>{
 const before=baseDamage(w,S.combo+1);
 if(w.kind===1&&w.skill){assert.equal(before-baseDamage({...w,skill:false},S.combo+1),18);slams++}
 originalImpact(w)
};
for(let i=0;i<3;i++)for(let k=0;k<4;k++)for(const move of [false,true]){
 newRoute();assert.equal(journey.mask,7);switchWeapon(k);
 walkTo(i);for(let j=0;j<250&&mode==='map';j++)walk(.01);
 assert.equal(mode,'play');held=true;
 const prev=feats.victories[i];let lastCombo=0;
 for(let j=0;j<6800&&mode==='play';j++){
  if(move){joyX=cos(S.t*1.23);joyZ=sin(S.t*1.23)}
  const g=S.guard,hp=P.hp;
  tick(.01);assert(S.combo>=lastCombo);lastCombo=S.combo;
  if(g>.02&&!S.guard)blocks++;
  if(P.hp>hp)heals++;
  if(S.rapid&&P.cdHit>.11&&P.cdHit<.15)fast++;
  if(j%167===0)fightDraw()
 }
 assert.equal(S.inputs,0);assert.equal(mode,'end');assert.equal(feats.victories[i],prev+Number(S.won));
 if(S.won){
  if(move)walkOnly++;else stationary++;
  assert(feats.earned.still);
  assert(feats.earned.regular);
  const old=JSON.stringify(journey),wonIds=S.awards.join();
  replay();for(let n=0;n<900&&mode==='play';n++)tick(.01);
  assert.equal(JSON.stringify(journey),old);assert.equal(S.awards.join(),wonIds)
 }
}
console.log('stationary, moving, blocks, slams, heals, rapid ticks',stationary,walkOnly,blocks,slams,heals,fast);
assert(heals&&blocks&&slams&&fast);assert(walkOnly>stationary);assert(feats.earned.last);
start(0);switchWeapon(0);held=true;
for(let i=0;i<5000&&mode==='play';i++){
 if(S.combo===6)switchWeapon(1);if(S.combo===11)switchWeapon(2);if(S.combo===15)switchWeapon(3);
 for(const a of attacks)if(!a.done&&atRisk(a)&&warning(a)<=.225)dodge();
 tick(.01)
}
assert(feats.earned.wind&&feats.earned.band);
for(let j=0;j<verses.length;j++)if(!journey.archive[verses[j].id]){
 start(0);S.poem=j;S.used=[j];held=true;
 while(!S.pages)tick(.01)
}
assert(feats.earned.poet);
home();assert(!switchRun);
for(let i=0;i<4;i++)$('audio').onclick();
settings();$('sfx').oninput({target:{value:58}});$('loopBgm').onchange({target:{checked:false}});
assert(!switchRun);assert(!feats.earned.switch);
`)
boot(`
assert(!switchRun);assert.equal(sound.sfx,58);
settings();$('unmute').onchange({target:{checked:true}});$('unmute').onchange({target:{checked:false}});
$('stopBgm').onclick();$('stopBgm').onclick();home();$('audio').onclick();
assert.equal(switchRun.count,1);assert(!feats.earned.switch);
for(let j=0;j<8;j++)$('audio').onclick();
assert.equal(switchRun.count,9);assert(!feats.earned.switch);
$('audio').onclick();assert(feats.earned.switch);const earned=feats.earned.switch;
$('audio').onclick();$('audio').onclick();assert.equal(feats.earned.switch,earned);
assert.equal(honorQueue.filter(m=>m.id==='switch').length,1);honorTick(500);assert(!$('trophyToast').hidden);
honors();for(let m of medals){$('badge'+m.index).onclick();assert($('relic').innerHTML.includes(m.rule));$('hear').onclick()}
assert.equal(Object.keys(feats.earned).length,16);
`)
boot(`assert.equal(Object.keys(feats.earned).length,16);assert(!switchRun);assert.equal(journey.mask,7);console.log('16 achievements and replay persistence OK')`)
// The four arrangements ship inside index.html, including for file:// play.
const musicParts=[...html.matchAll(/<script id="music(\d)" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/g)];
assert.equal(musicParts.length,4);
musicParts.forEach(([,id,raw],i)=>{
 assert.equal(i,Number(id));
 const bytes=Buffer.from(raw,'base64');
 assert(bytes.length>65000&&(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255));
});
boot(`
 assert.equal(activeAudio,false);
 assert.equal(part,null);
 assert.equal(wantedCue(),0);
 settings();assert($('track').textContent.includes('关山晚渡'));
 enterWorld();assert.equal(wantedCue(),0);
 start(1);assert.equal(wantedCue(),1);
 S.phase=2;assert.equal(wantedCue(),2);
 pauseGame();assert.equal(wantedCue(),2);resume();
 S.won=true;assert.equal(wantedCue(),3);
 mode='end';assert.equal(wantedCue(),3);
 home();assert.equal(wantedCue(),0);
 console.log('Four embedded arrangements, cue transitions and gesture gate OK')
`);
// New sound bank and the two motion settings. No Web Audio device required.
assert.equal(new Set(takes.map(t=>t[2])).size,27);
boot(`
 let n=0;
 for(let k=0;k<4;k++)for(let i=0;i<takePitch[k].length;i++){
  const x=sculptVoice(k,i);
  assert(x.length>voiceRate*.5&&x.length<voiceRate*.81);
  assert.equal(x[0],0);assert.equal(x[x.length-1],0);
  let peak=0,sum=0;
  for(const s of x){peak=max(peak,abs(s));sum+=s*s}
  assert(peak<.92&&peak>.18&&sqrt(sum/x.length)>.03);n++
 }
 assert.equal(n,27);
 for(const low of [true,false]){
  reduced=low;
  for(let k=0;k<4;k++){
   start(2);switchWeapon(k);held=true;
   let skill=false,fast=false,progress=new Set();
   for(let i=0;i<1100&&S.landed[k]<(k===0?25:arsenal[k].cycle+5);i++){
    tick(.01);
    for(const w of waves){
     assert.equal(w.kind,k);assert.equal(abs(w.hand),1);
     progress.add(w.term);fast||=w.rapid;
     for(const d of [-1,0,1]){
      const [x,y]=wavePoint(w,1,d),[bx,by]=project(B.x,2.43,B.z-1);
      assert(hypot(bx-x,by-y)<.001);
      assert(wavePoint(w,.5,d).every(Number.isFinite))
     }
    }
    if(i%7===0)paintWaves();
    if(S.skillTime){
     if(!skill){assert.equal(S.skillKind,k);assert.equal(S.bursts.some(f=>f.skill),!low)}
     skill=true
    }
    if(low)assert.equal(S.bursts.length,0)
   }
   assert(skill);if(k===0)assert.equal(progress.size,24);assert.equal(fast,k===3);
   start(1);switchWeapon(k);held=true;
   for(let i=0;i<45&&!waves.length;i++)tick(.01);
   assert.equal(waves.length,1);held=false;switchWeapon((k+1)%4);
   for(let i=0;i<80;i++)tick(.01);
   assert.equal(S.landed[k],1);assert.equal(S.combo,1);
  }
 }
 console.log('27 voices, four trajectories, skills, in-flight swaps and reduced motion OK')
`);
// Run the actual movement loop across the new court with both input paths.
boot(`
 const corners=[[-12,-6],[-12,8],[12,-6],[12,8]];
 function advance(n){for(let j=0;j<n;j++)tick(.01)}
 function aimAt(x,z){
  P.x=x;P.z=z;P.vx=P.vz=0;S.next=100;
  advance(75)
 }
 for(let b=0;b<3;b++)for(const [x,z] of corners){
  start(b);S.next=100;
  const xc=x>0?'KeyD':'KeyA',zc=z>0?'KeyW':'KeyS';
  if(b===0){keys[xc]=keys[zc]=true}
  else{const stick=$('joy');stick.onpointerdown({pointerId:18,clientX:90+Math.sign(x)*35,clientY:90-Math.sign(z)*35,preventDefault(){}})}
  advance(340);
  assert.equal(P.x,x);assert.equal(P.z,z);release();
  advance(24);fightDraw();
  const [px,py]=ground(x,z),[bx,by]=ground(B.x,B.z);
  assert(px>W*.18&&px<W*.82&&py>H*.54&&py<H*.8);
  assert(bx>W*.26&&bx<W*.74&&by<py);
  assert(hypot(x,z-court.center)<court.rim-1.2);
  dodge([Math.sign(x),Math.sign(z)]);advance(30);
  assert(abs(P.x)<11&&abs(P.z-z)>1);assert(P.safe>0)
 }
 start(0);S.next=100;keys.KeyD=true;advance(105);assert(P.x>6);
 dodge([1,0]);assert(P.dx>0);
 start(1);S.next=100;keys.KeyW=true;advance(87);assert(P.z>4.2);
 dodge([0,1]);assert(P.dz>0);
 // Retreat to a distant corner and stay there until impact. A protected corner
 // would let the player ignore the attack indefinitely.
 for(let phase of [1,2])for(const [x,z] of corners){
  start(0);aimAt(x,z);B.x=-Math.sign(x)*1.75;S.phase=phase;S.index=phase===2?0:2;warn();
  let a=attacks[0];assert.equal(a.kind,2);
  const eta=warning(a);
  advance(Math.floor(eta*100)-2);assert.equal(P.hp,5);advance(6);assert.equal(P.hp,4);
  start(2);aimAt(x,z);S.phase=phase;S.index=phase===2?3:2;warn();a=attacks[0];
  assert.equal(a.kind,9);assert(distanceTo(a,x,z)<0);
  assert(abs(a.x)+1.96<court.side&&a.z-1.96>court.back&&a.z+1.96<court.front);
  for(let j=0;j<170;j++){
   const d=hypot(a.x-P.x,a.z-P.z);
   joyX=(a.x-P.x)/max(d,.8);joyZ=(a.z-P.z)/max(d,.8);tick(.01)
  }
  assert(distanceTo(a,P.x,P.z)>0);assert.equal(P.hp,5);
  start(2);aimAt(x,z);S.phase=phase;S.index=0;warn();
  assert.equal(attacks.length,3);assert.equal(attacks[0].x,x);assert.equal(attacks[0].z,z);
  for(const f of attacks)assert(abs(f.x)<=12&&f.z>=-6&&f.z<=8);
 }
 for(let [width,height] of [[320,640],[844,390],[1024,768],[1440,900],[680,680]]){
  innerWidth=width;innerHeight=height;resize();
  start(1);S.next=100;
  for(let [x,z] of corners){
   aimAt(x,z);fightDraw();
   const [px,py]=ground(P.x,P.z),[sx,sy]=ground(P.x-1.08,P.z+.23);
   assert(min(px,sx)>W*.13&&max(px,sx)<W*.87&&py>H*.56&&py<H*.8&&sy<H*.8)
  }
 }
 console.log('24 x 14 court, keyboard, stick, edge dashes, corner hits, safe zones and five aspect ratios OK')
`)

// This fixture only uses the mock browser's in-memory storage.
delete saved.drumBest1;
delete saved.fourSeasonsV4;
boot(`
 start(2);switchWeapon(3);held=true;
 for(let j=0;j<4000&&mode==='play'&&S.pages<2;j++){
  for(const a of attacks)if(!a.done&&atRisk(a)&&warning(a)<.215)dodge();
  tick(.01);
  if(S.combo===27)assert.equal(JSON.parse(localStorage.getItem(saveKey)).history.length,0)
 }
 assert.equal(S.pages,2);assert(!S.finish);assert(feats.earned.double);
 const disk=JSON.parse(localStorage.getItem(saveKey));
 assert.equal(disk.history.length,2);assert.equal(disk.feats.earned.double,feats.earned.double);
 // No pagehide or end screen before the next boot.
`);
const exported=saved.fourSeasonsV4;
boot(`
 assert.equal(saveCounts().join(','),'2,1,0');
 assert.equal($('startText').textContent,'继续征途');assert.equal(weapon,3);
 const d=decodeProgress(packed(),true);
 assert.equal(d.history[1].original.length,4);assert.equal(d.earned.double,feats.earned.double);
 mergeImport(d);mergeImport(d);events.pagehide();events.pageshow({persisted:true});
 assert.equal(journey.history.length,2);assert.equal(saveCounts().join(','),'2,1,0');
 assert(!decodeProgress('broken',true));assert(!decodeProgress('{"format":"other","bests":[]}',true));
 assert(!decodeProgress({mask:{toString:null},archive:{}}));
 assert(!decodeProgress({history:[["not-a-poem",1]],archive:{},bests:[]},true));
`);
// Older records with damaged cursors should still keep their rewards.
saved.fourSeasonsV4=JSON.stringify({next:24,mask:1,instrument:2,archive:{tang01:{first:11,count:4}},
 history:[{id:'tang01',at:20}],feats:{earned:{still:22},toggles:9}});
boot(`
 assert.equal(journey.archive.tang01.count,4);assert.equal(journey.archive.tang01.first,11);
 assert.equal(feats.earned.still,22);assert.equal(weapon,2);assert.equal(feats.victories[0],1);
 $('audio').onclick();assert.equal(switchRun.count,1);assert(!feats.earned.switch);
 for(let i=0;i<9;i++)$('audio').onclick();assert(feats.earned.switch);
 const file=decodeProgress(${JSON.stringify(exported)},true);
 mergeImport(file);const count=journey.history.length;
 mergeImport(file);assert.equal(journey.history.length,count);assert.equal(weapon,2);
 assert(feats.earned.double&&feats.earned.still&&feats.earned.switch);
 assert.equal(journey.archive.tang01.first,11);
 const other={...JSON.parse(packed()),bests:[16,20,0],mask:3};
 other.feats.earned.clean=9;
 localStorage.setItem(saveKey,JSON.stringify(other));
 events.storage({key:saveKey,newValue:localStorage.getItem(saveKey)});
 assert.equal(feats.earned.clean,9);assert.equal(journey.mask,3);
 mergeImport(decodeProgress({...other,bests:[23,19,0]},true));
 assert.equal(journey.bests.join(','),'16,19');
`);
// Recover a missing or unreadable primary from an independent backup transaction.
const backupImage=saved.fourSeasonsV4;
for(const input of [undefined,'corrupt']){
 saved.fourSeasonsV4=input;
 boot(`
  const get={result:${JSON.stringify(backupImage)}},tx={objectStore(){return {get(){return get},put(){}}}};
  saveDB={transaction(){return tx}};
  backupProgress();get.onsuccess();tx.oncomplete();
  assert(restoreNotice&&backupOK&&localOK&&!storageFault);
  assert.equal(feats.earned.still,22);assert.equal(journey.archive.tang01.first,11);
  assert.equal(JSON.parse(localStorage.getItem(saveKey)).feats.earned.clean,9);
  assert.equal(journey.history.length,3);
 `)
}
boot(`
 const set=localStorage.setItem;
 localStorage.setItem=(key,value)=>{if(JSON.parse(value).history.length)throw Error('quota');set(key,value)};
 journey.instrument=3;saveJourney();assert(localOK&&!storageFault);
 assert.equal(JSON.parse(localStorage.getItem(saveKey)).history.length,0);
 localStorage.setItem=()=>{throw Error('denied')};
 journey.instrument=0;saveJourney();assert(storageFault);assert.equal($('saveLabel').textContent,'仅本次有效');
 assert(decodeProgress(packed(),true).earned.double);
 localStorage.setItem=set;events.pagehide();assert(!storageFault)
`);
boot(`
 assert(feats.earned.double&&feats.earned.switch);assert(!switchRun);
 assert.equal(journey.history.length,3);assert.equal(journey.archive.tang01.first,11);
 console.log('Autosave: mid-fight reload, migration, import, tab merge, recovery, quota and blocked storage OK')
`)

// The switch medal requires one live run. Only the award, never a partial
// run, may come from storage, an imported save or another tab.
const freshSwitch=()=>{for(const k of Object.keys(saved))delete saved[k]};
for(const oldCount of [1,8,9,10,100]){
 freshSwitch();
 saved.fourSeasonsV4=JSON.stringify({bests:[],history:[],archive:{},feats:{toggles:oldCount,earned:{still:42}}});
 boot(`
  assert(!feats.earned.switch);assert.equal(feats.earned.still,42);
  assert(!('toggles' in JSON.parse(packed()).feats));
  $('audio').onclick();assert.equal(switchRun.count,1);assert(!feats.earned.switch);
  mergeImport(decodeProgress({bests:[],history:[],archive:{},feats:{toggles:99,earned:{still:42}}},true));
  assert(!switchRun&&!feats.earned.switch)
 `)
}
freshSwitch();
saved.fourSeasonsV4=JSON.stringify({bests:[],archive:{},feats:{toggles:28,earned:{switch:12345}}});
boot(`
 for(let i=0;i<15;i++)$('audio').onclick();
 assert.equal(feats.earned.switch,12345);assert(!switchRun);assert.equal(honorQueue.length,0)
`);
for(const control of ['audio','unmute','stopBgm']){
 freshSwitch();
 boot(`
  let clock=100;globalThis.performance={now:()=>clock};
  const id='${control}';
  if(id!=='audio')settings();
  const tapSwitch=()=>id==='unmute'?$('unmute').onchange({target:{checked:!sound.mute}}):$(id).onclick();
  for(let i=1;i<=9;i++){
   tapSwitch();assert.equal(switchRun.count,i);assert(!feats.earned.switch);
   assert(switchRun.hint.textContent.includes(i+' / 10'));clock+=170
  }
  clock+=2001;tapSwitch();assert.equal(switchRun.count,1);assert(!feats.earned.switch);
  clock+=2001;honorTick(clock);assert(!switchRun);assert.equal(honorQueue.length,0);
  for(let j=1;j<=9;j++){
   clock+=2000;tapSwitch();assert.equal(switchRun.count,j);assert.equal(honorQueue.length,0)
  }
  assert(!feats.earned.switch);assert(!JSON.parse(packed()).feats.earned.switch);
  clock+=2000;tapSwitch();assert(feats.earned.switch);assert(!switchRun);
  const when=feats.earned.switch;
  for(let i=0;i<10;i++)tapSwitch();
  assert.equal(feats.earned.switch,when);assert.equal(honorQueue.length,1);
  honorTick(clock);assert($('trophyToast').innerHTML.includes('连续切换 10 / 10'))
 `);
 boot(`assert(feats.earned.switch);assert.equal(honorQueue.length,0);assert(!switchRun)`)
}
freshSwitch();
boot(`
 for(let j=0;j<9;j++)$('audio').onclick();
 assert.equal(switchRun.count,9);events.pagehide();assert(!switchRun);
 assert(!JSON.parse(localStorage.getItem(saveKey)).feats.earned.switch)
`);
boot(`
 $('audio').onclick();assert.equal(switchRun.count,1);
 for(let j=0;j<8;j++)$('audio').onclick();
 events.blur();assert(!switchRun);
 $('audio').onclick();assert.equal(switchRun.count,1);
 settings();assert(!switchRun);
 const mute=()=> $('unmute').onchange({target:{checked:!sound.mute}});
 for(let i=0;i<9;i++)mute();
 $('unmute').onchange({target:{checked:sound.mute}});
 assert.equal(switchRun.count,9);
 $('stopBgm').onclick();assert.equal(switchRun.count,1);assert(!feats.earned.switch);
 $('stopBgm').onclick();assert.equal(switchRun.count,2);
 sound.playing=false;updatePlayer();assert(!switchRun);
 for(let i=0;i<5;i++){mute();$('stopBgm').onclick()}
 assert.equal(switchRun.count,1);assert(!feats.earned.switch);
 $('bgm').oninput({target:{value:'35'}});assert(!switchRun);
 mute();$('loopBgm').onchange({target:{checked:true}});assert(!switchRun);
 mute();home();assert(!switchRun);$('audio').onclick();assert.equal(switchRun.count,1);
 checkSwitchInput({target:{closest:()=>({id:'guide'})}});assert(!switchRun);
 assert(!feats.earned.switch);
 mergeImport(decodeProgress({bests:[],history:[],archive:{},feats:{earned:{switch:56789}}},true));
 assert.equal(feats.earned.switch,56789);assert.equal(honorQueue.length,0)
`);
console.log('Switch streak OK: three controls, exact tenth, timeout, interruptions, reload, imports and legacy awards')

// Mobile gestures at both physical display orientations. No graphics or device storage needed.
boot(`
 function pane(id,h=1200){
  const zone={id,isConnected:true,scrollTop:0,scrollHeight:h,clientHeight:180,
    contains(el){return el===this||el===this.child},setPointerCapture(i){this.pin=i}};
  zone.child={closest:()=>zone};
  return zone
 }
 function listTestPoint(zone,x,y,t=0,id=7){
  return {button:0,target:zone.child,clientX:x,clientY:y,pointerId:id,timeStamp:t,isPrimary:true,cancelable:true,preventDefault(){this.stopped=true}}
 }
 function listSwipeTest(zone,from,to){
  beginListDrag(listTestPoint(zone,...from));moveListDrag(listTestPoint(zone,...to,20));
  endListDrag({...listTestPoint(zone,...to,24),type:'pointerup'})
 }
 function eaten(zone,detail=1){
  const click={target:zone.child,detail,preventDefault(){this.stopped=true},stopImmediatePropagation(){this.blocked=true}};
  preventListClick(click);return !!click.blocked&&!!click.stopped
 }
 for(const name of ['cards','badges','relic','article']){
  const zone=pane(name);
  reduced=true;rotated=false;
  listSwipeTest(zone,[50,170],[50,60]);assert.equal(zone.scrollTop,110);assert.equal(zone.pin,7);
  assert(!listGlide);assert(!eaten(zone,0));assert(eaten(zone));
  listSwipeTest(zone,[52,75],[53,151]);assert.equal(zone.scrollTop,34);
  listSwipeTest(zone,[51,90],[53,93]);assert.equal(zone.scrollTop,34);assert(!eaten(zone));
  rotated=true;
  listSwipeTest(zone,[40,205],[160,209]);assert.equal(zone.scrollTop,154);assert(eaten(zone));
  listSwipeTest(zone,[160,210],[40,216]);assert.equal(zone.scrollTop,34);
  listSwipeTest(zone,[110,307],[109,207]);assert.equal(zone.scrollTop,134);
  rotated=false;beginListDrag(listTestPoint(zone,40,140));moveListDrag(listTestPoint(zone,40,55,10,8));assert.equal(zone.scrollTop,134);
  endListDrag({...listTestPoint(zone,40,55,18),type:'pointercancel'});assert(!listDrag&&!listGlide);
  reduced=false;listSwipeTest(zone,[50,170],[50,100]);assert(listGlide);
  glideList(listGlide.last+16);assert(zone.scrollTop>204);stopListScroll();assert(!listGlide)
 }
 const list=$('badges');list.scrollHeight=1200;list.clientHeight=200;list.scrollTop=0;
 listSwipeTest(pane('relic',180),[50,110],[50,30]);assert.equal(list.scrollTop,80);
 beginListDrag({button:0,target:{closest:()=>null}});assert(!listDrag&&!listGlide);
 console.log('Mobile list swipes: both orientations, locked cards, taps, cancellation, momentum and details fallback OK')
`)
