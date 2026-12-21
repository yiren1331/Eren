const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=html.split('<script>')[1].split('</script>')[0];
const saved={'drumBest1':'18.52'};
function boot(tests){
 const mock=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
 const nodes={},events={},node=()=>({clientWidth:86,dataset:{},style:{setProperty(){}},classList:{toggle(){},remove(){},add(){}},setPointerCapture(){},getBoundingClientRect(){return {width:100,height:100,left:40,top:40}},querySelector(){return node()},querySelectorAll(){return []},getContext:()=>mock,focus(){},blur(){},setAttribute(){},addEventListener(){}});
 const doc={getElementById:id=>nodes[id]??=node(),createElement:node,body:node(),documentElement:node(),querySelector:node,addEventListener(){}};
 doc.getElementById('reader').hidden=true;
 const m={document:doc,matchMedia:()=>({matches:true}),console,assert,navigator:{maxTouchPoints:5},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},Path2D:class{moveTo(){} lineTo(){} arc(){} closePath(){}},requestAnimationFrame(){},addEventListener(k,f){events[k]=f},events,innerWidth:844,innerHeight:390,devicePixelRatio:2,performance};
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
 journey.mask=0;enterWorld();walkTo(i);assert.equal(mode,'map');for(let j=0;j<45;j++)walk(.01);assert.equal(mode,'map');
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
journey.mask=0;enterWorld();let joy=$('joy');joy.onpointerdown({pointerId:20,clientX:90,clientY:44,preventDefault(){}});assert(joyZ>.8);
for(let i=0;i<200&&mode==='map';i++)walk(.01);assert.equal(stage,1);assert.equal(mode,'play');
let pad=$('pad');pad.onpointerdown({currentTarget:pad,button:0,pointerId:5,clientX:720,clientY:284,preventDefault(){}});
for(let i=0;i<160;i++)tick(.01);
pad.onpointermove({pointerId:5,clientX:720,clientY:230});assert.ok(P.dash&&held);
let was=weapon;pad.onpointermove({pointerId:5,clientX:720,clientY:284});pad.onpointermove({pointerId:5,clientX:720,clientY:335});assert.notEqual(weapon,was);
for(let j=0;j<4800&&mode==='play';j++){if(j%47===0)switchWeapon((weapon+1)%4);tick(.01)}
assert.equal(S.won,false);assert(S.max>28);console.log('undodged',S.max,P.hp,S.cards.length);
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
innerWidth=390;innerHeight=844;resize();assert.equal(W,844);assert.equal(H,390);
assert.deepEqual(localPoint({clientX:375,clientY:28}),[28,15]);

`)
boot(`assert(journey.history.length>10);assert.equal(Object.values(journey.archive).reduce((n,a)=>n+a.count,0),journey.history.length);console.log('restored',Object.keys(journey.archive).length,journey.history.length);gallery();settings();home();`)
