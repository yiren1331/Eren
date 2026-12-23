'use strict';
const T=THREE,$=s=>document.querySelector(s),scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.1,200)
const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
document.body.append(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.03
renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xf3ecd7)
scene.fog=new T.FogExp2(0xc7d9ce,.024)
let seed=218,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {sin,cos,PI}=Math,clock={value:0},V=T.Vector3
function add(o,x=0,y=0,z=0,parent=scene){parent.add(o);o.position.set(x,y,z);return o}
function mat(color,other={}){return new T.MeshStandardMaterial({color,...other})}
function mesh(g,m,...args){return add(new T.Mesh(g,m),...args)}
function paint(m,code,pre=''){
 m.onBeforeCompile=s=>{
 s.uniforms.elapsed=clock
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
 s.fragmentShader='varying vec3 wp; uniform float elapsed;\n'+pre+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)
 }
 m.customProgramCacheKey=()=>code+pre
 return m
}
add(new T.HemisphereLight(0xfff9ec,0x92aaa1,1.66))
const light=add(new T.DirectionalLight(0xffdeb0,2.55),12,21,-9)
Object.assign(light.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:60})
light.shadow.normalBias=.035
// Seamless height, normal and roughness fields for the stone flags and timber
const N=256,data=new Uint8Array(N*N*4),normal=new Uint8Array(data.length)
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 let k=(j*N+i)*4,h=171+10*sin(i*.09817+sin(j*.049)*4)+9*cos(j*.049+i*.02454)+rand()*32
 data.set([h,h,h,255],k)
}
for(let i=0;i<data.length;i+=4)normal.set([128+data[i]-data[(i+4)%data.length],128+data[i]-data[(i+4*N)%data.length],250,255],i)
function tex(d){let t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
const noise=tex(data),norm=tex(normal)
function loadGate(base,parent){
 const a=Uint8Array.from(atob(base),c=>c.charCodeAt(0)),len=new DataView(a.buffer).getUint32(12,true)
 const j=JSON.parse(new TextDecoder().decode(a.subarray(20,20+len)))
 function attr(i){let ac=j.accessors[i],v=j.bufferViews[ac.bufferView],A=ac.componentType===5126?Float32Array:ac.componentType===5123?Uint16Array:Uint32Array
 return new A(a.buffer,28+len+(v.byteOffset||0)+(ac.byteOffset||0),ac.count*(ac.type==='VEC3'?3:1))}
 for(let n of j.nodes){
 const p=j.meshes[n.mesh].primitives[0],v=attr(p.attributes.POSITION),g=new T.BufferGeometry(),uv=[]
 for(let i=0;i<v.length;i+=3)uv.push(v[i]*.33+v[i+1]*.1,v[i+2]*.33+v[i+1]*.6)
 g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(attr(p.indices),1));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const geo=g.toNonIndexed();geo.computeVertexNormals()
 const m=mat(new T.Color(...j.materials[p.material].pbrMetallicRoughness.baseColorFactor),{side:T.DoubleSide,map:noise,normalMap:norm,roughnessMap:noise})
 // Analytic occlusion under rails, columns and overhanging eaves
 paint(m,`float ao=1.-.5*exp(-4.*abs(abs(wp.x)-2.88))-.38*exp(-2.*length(vec2(abs(wp.x)-2.1,abs(wp.z+11.)-1.4)));
 diffuseColor.rgb*=max(.35,ao)*(1.-.27*exp(-abs(wp.y-4.31)*2.));`)
 m.normalScale.setScalar(.45);let o=mesh(geo,m);o.castShadow=o.receiveShadow=true;o.name=n.name;if(parent===null){
  const obj=/^(Night|Gold|Azure)/.test(n.name)?bell:bird
  obj.add(o)
  if(/^(Azure|Amber)/.test(n.name))m.emissive.setHex(n.name.startsWith('Azure')?0x20dbff:0xff7117)
 }else parent.add(o);if(n.name.startsWith('Flame'))m.emissive.setHex(0xff8200)
 }
}
const gate=add(new T.Group()),beast=add(new T.Group(),0,0,-31),bell=add(new T.Group(),0,0,-31),bird=add(new T.Group(),0,0,-31);let lion=beast
loadGate('MODEL_BASE64',gate)
loadGate('LION_DATA',lion)
loadGate('TWINS_DATA',null)
function canvasMap(draw){
 let c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new T.CanvasTexture(c)
}
const halo=canvasMap(c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.27,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)})
function sprite(map,color,x,y,z,w,h,opacity=1,blend=T.NormalBlending){
 let o=add(new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:blend})),x,y,z)
 o.scale.set(w,h,1);return o
}
const plaque=canvasMap(c=>{c.fillStyle='#ffdc89';c.font='bold 75px KaiTi,serif';c.fillText('青岚关',14,152)})
mesh(new T.PlaneGeometry(2.8,2.6),new T.MeshBasicMaterial({map:plaque,transparent:true}),0,4.69,-8.84)
const sun=mesh(new T.CircleGeometry(4.25,72),new T.MeshBasicMaterial({color:0xdb6341,fog:false,toneMapped:false}),24,23,-48)
const clouds=[],rocks=[],leaf=[],stem=[],mist=[]
function batch(g,m,arr){
 let o=new T.InstancedMesh(g,m,arr.length),dummy=new T.Object3D()
 arr.forEach(([x,y,z,w,h,d,a=0,b=0,c=0],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(a,b,c);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)})
 scene.add(o);return o
}
for(let i=0;i<95;i++){
 let a=i*2.4,r=51+rand()*32,h=6+rand()*29
 if(cos(a)<-.75)h*=.55
 let g=new T.CylinderGeometry(.15,1,1,14,10),p=g.attributes.position
 for(let k=0;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.13*sin(x*16+z*6+y*4)+.085*cos(z*21-y*8)
 p.setXYZ(k,x*f+.23*sin(y*4+i),y,z*f)}
 g.computeVertexNormals()
 mesh(g,mat(i%2?0x28474a:0x456461,{flatShading:true}),sin(a)*r,h/2-6,cos(a)*r).scale.set(9,h,8)
}
for(let i=0;i<64;i++){
 let a=i*2.4,r=40+rand()*22
 clouds.push(sprite(halo,0xfffbea,sin(a)*r,rand()*8-1,cos(a)*r,22+rand()*24,3+rand()*6,.67))
}
for(let i=0;i<220;i++){
 let x=-4.4-rand()*10,z=rand()*36-16
 rocks.push([x,-1.55,z,2,1.6+rand(),2,0,rand()*4])
 if(i>85)continue
 let h=5+rand()*10,w=.045+rand()*.075,tilt=(rand()-.5)*.29
 stem.push([x,h/2,z,w,h,w,0,0,tilt])
 for(let j=1;j<h;j++){
 let u=x-(j-h/2)*sin(tilt)
 stem.push([u,j,z,w*1.26,.07,w*1.26,0,0,tilt])
 if(j<2)continue
 let side=rand()<.5?1:-1
 for(let k=0;k<6;k++)leaf.push([u+side*(k*.19),j+.25*sin(k*.6),z+rand()*.48,.49,.054,.104,rand(),rand()-.5,side*(rand()*1.4-.74)])
 }
}
for(let i=0;i<85;i++)rocks.push([11.6+rand()*7,-2,-13+rand()*19,2,4+rand()*7,2,0,rand()*5])
batch(new T.DodecahedronGeometry(),mat(0x405958,{flatShading:true}),rocks)
batch(new T.CylinderGeometry(.68,1,1,7),mat(0x31553c),stem).castShadow=true
const leaves=batch(new T.OctahedronGeometry(),mat(0x42663c),leaf)
const pool=mesh(new T.PlaneGeometry(150,150),paint(mat(0x397677),`
vec2 p=wp.xz*3.;float t=elapsed;
float c=abs(sin(p.x+1.7*sin(p.y+t))+cos(p.y*1.4+sin(t+p.x)));
diffuseColor.rgb+=vec3(.28,.45,.33)*exp(-18.*c);`),0,-1.25,0)
pool.rotation.x=-PI/2
const mirror=add(new Reflector(new T.PlaneGeometry(110,110),{textureWidth:512,textureHeight:512,color:0x437c78,multisample:0}),0,-.85,0)
mirror.rotation.x=-PI/2;mirror.material.transparent=true;mirror.material.uniforms.time=clock
for(let i=0;i<9;i++)mesh(new T.DodecahedronGeometry(1),mat(0x354f4e),9.75+i*.3,4.56,-5+i*.6).scale.set(2,2,1.6)
const falls=paint(mat(0xc2f0eb,{side:T.DoubleSide,transparent:true,opacity:.86}),`
float y=wp.y+elapsed*6.;
float flow=sin(36.*wp.z+sin(y*1.35+wp.z*4.))+.7*sin(17.*wp.z+y*.9);
diffuseColor.rgb*=.76+.22*flow;diffuseColor.a*=.84+.16*flow;`)
for(let i=0;i<19;i++){
 let h=6.2+rand()*.24
 let o=mesh(new T.PlaneGeometry(.34,h+1),falls,7.55+i*.128+rand()*.12,(h-1)/2,-5+i*.26)
 o.rotation.y=-1.12
}
for(let i=0;i<25;i++)mist.push(sprite(halo,0xe6ffff,8-rand(),0,-5+rand()*5,2.6,2.4,.68))
const drums=[],glows=[],pegs=[],posts=[],caps=[]
let rim=mat(0xa52e1e,{emissive:0xff4712,emissiveIntensity:.32})
rim.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=vec3(.32,.64,.73)*pow(1.-max(dot(normal,normalize(vViewPosition)),0.),4.);
#include <opaque_fragment>`)
for(let z of [10,0,-15]){
 let x=z===0?-1.55:1.55
 let body=mesh(new T.CylinderGeometry(.52,.43,.84,32),rim,x,.44,z)
 body.castShadow=true
 let top=mesh(new T.CylinderGeometry(.54,.54,.09,32),mat(0xffd18a),x,.9,z)
 for(let k=0;k<16;k++)pegs.push([x+.51*cos(k*PI/8),.79,z+.51*sin(k*PI/8),.039,.039,.039])
 drums.push(top)
}
for(let z of [-15,-8,-3,3,9,15])for(let s of [-1,1]){
 let x=2.9*s
 posts.push([x,1.47,z,1,1,1])
 const bulb=mesh(new T.SphereGeometry(.224,16,12),mat(0xf58534,{emissive:0xff6515,emissiveIntensity:2.3}),x,2.22,z)
 bulb.scale.y=1.44
 for(let y of [1.92,2.52])caps.push([x,y,z,1,1,1])
 glows.push(sprite(halo,0xff8a30,x,2.22,z,2.7,2.7,.66,T.AdditiveBlending))
}
batch(new T.SphereGeometry(1,6,4),mat(0xf3b949),pegs)
batch(new T.CylinderGeometry(.047,.054,1.4,8),mat(0x26170d),posts)
batch(new T.CylinderGeometry(.145,.145,.08,12),mat(0x361b12),caps)
const ring=mesh(new T.RingGeometry(.57,.61,48),new T.MeshBasicMaterial({color:0xffcc58,side:T.DoubleSide,transparent:true}))
ring.rotation.x=-PI/2
let q=$('#quality'),level=matchMedia('(pointer:coarse)').matches?1:2
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.45,2][level]))
 renderer.setSize(innerWidth,innerHeight)
}
function quality(i){
 level=q.selectedIndex=i;resize()
 mirror.visible=i>=2;mirror.getRenderTarget().setSize(...[256,512,768,1280].map(n=>[n,n])[i])
 renderer.shadowMap.enabled=light.castShadow=i>0
 light.shadow.mapSize.setScalar([512,1024,2048,3072][i])
 if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null}
 leaves.count=Math.floor(leaf.length*[.35,.65,.86,1][i])
 glows.forEach(o=>o.visible=i>0)
}
q.onchange=()=>quality(q.selectedIndex);quality(level);onresize=resize
const keys=new Set(),joy={x:0,y:0},pad=$('#pad')

// A raised courtyard, with 24 by 18 playable metres.
const ground=mesh(new T.BoxGeometry(25,1.2,19),mat(0x7f9890,{map:noise,normalMap:norm}),0,-.61,-27)
ground.receiveShadow=true
const gold=mat(0xe8b457),ink=mat(0x18323b),red=mat(0xad2415),cloth=mat(0x236063)
function band(r,w,color,x,y,z,parent=scene){
 const m=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true})
 let o=mesh(new T.RingGeometry(r-w,r,96),m,x,y,z,parent)
 o.rotation.x=-PI/2;return o
}
for(let r of [2.8,3,7.9,8.1])band(r,.055,0xf1c777,0,.012,-27)
const rimMarks=[]
for(let i=0;i<24;i++){
 const a=i*PI/12
 rimMarks.push([7.45*sin(a),.01,-27+7.45*cos(a),.088,.018,i%3?.38:.86,0,a])
}
batch(new T.BoxGeometry(),gold,rimMarks)
for(let s of [-1,1]){
 mesh(new T.BoxGeometry(.1,.025,18),gold,s*12,.02,-27)
 mesh(new T.BoxGeometry(24,.025,.1),gold,0,.02,-27+s*9)
 for(let z of [-35,-27,-19]){
  let x=12.25*s
  mesh(new T.CylinderGeometry(.18,.26,5,8),red,x,2.5,z)
  mesh(new T.BoxGeometry(2.6,.11,.13),gold,x,4.8,z)
  mesh(new T.BoxGeometry(1.15,2.9,.08),ink,x,3.32,z)
  let emblem=mesh(new T.TorusGeometry(.37,.044,6,32),gold,x,3.65,z+.07)
  mesh(new T.OctahedronGeometry(.19),gold,x,3.65,z+.07)
 }
}
const hero=add(new T.Group()),p=hero.position
function part(g,m,x,y,z,parent=hero){
 let o=mesh(g,m,x,y,z,parent);o.castShadow=true;return o
}
const legs=[],arms=[]
for(let s of [-1,1]){
 let leg=add(new T.Group(),s*.14,.62,0,hero);legs.push(leg)
 part(new T.CylinderGeometry(.124,.095,.55,8),ink,0,-.26,0,leg)
 part(new T.BoxGeometry(.206,.15,.31),ink,0,-.53,-.04,leg)
 let arm=add(new T.Group(),s*.32,1.29,0,hero);arms.push(arm)
 part(new T.CylinderGeometry(.105,.154,.51,9),cloth,0,-.23,0,arm)
 part(new T.CylinderGeometry(.035,.021,.65,7),gold,0,-.47,-.22,arm).rotation.x=1.27
}
part(new T.CylinderGeometry(.31,.42,.86,12),cloth,0,.94,0)
part(new T.CylinderGeometry(.37,.38,.13,12),red,0,.91,0)
part(new T.SphereGeometry(.235,16,10),ink,0,1.55,0)
part(new T.ConeGeometry(.56,.35,24),mat(0xc69b59),0,1.86,0)
part(new T.CylinderGeometry(.566,.57,.035,24),ink,0,1.687,0)
part(new T.TorusGeometry(.264,.074,7,20),red,0,1.38,0).rotation.x=PI/2
const scarf=part(new T.BoxGeometry(.16,.055,.89),red,.15,1.22,.52)

const instruments=['节令鼓','倍大提琴','大提琴','琵琶']
const names=['青岚关','暮钟城','赤霞台'],bosses=['镇山石狮','永夜钟使','离火朱雀']
const colors=[0xffd773,0xf3a84a,0xb79cff,0xff78ba]
let region=0,weapon=0,shield=0,fast=0,stacks=[0,0,0,0],power=0,proc='',until=0,unlocked=false
const kit=instruments.map(()=>add(new T.Group(),0,0,0,hero))
part(new T.CylinderGeometry(.38,.35,.46,20),red,0,1,-.53,kit[0])
for(let h of [.77,1.23])part(new T.CylinderGeometry(.39,.39,.048,20),gold,0,h,-.53,kit[0])
for(let i=1;i<4;i++){
 const k=kit[i],wood=mat([0,0x743416,0xc66528,0xf4c272][i])
 k.position.set(.42,.15,-.29);k.rotation.z=-.27
 if(i===1)k.scale.setScalar(1.19)
 if(i===3)k.scale.setScalar(.86)
 for(let [y,w,h] of [[.47,.32,.39],[.92,i===3?.18:.265,.29]]){
  const body=part(new T.SphereGeometry(1,18,14),wood,0,y,0,k);body.scale.set(w,h,.19)
 }
 part(new T.BoxGeometry(.12,1.17,.11),ink,0,1.27,0,k)
 part(new T.BoxGeometry(.25,.052,.11),gold,0,.51,-.195,k)
 for(let j=0;j<4;j++){
  part(new T.BoxGeometry(.009,1.27,.009),gold,j*.03-.045,1.11,-.2,k)
  part(new T.SphereGeometry(.051,7,5),gold,j%2?.1:-.1,1.82-j*.07,0,k)
 }
 if(i<3)part(new T.BoxGeometry(1.18,.035,.04),gold,-.19,.78,-.26,k).rotation.z=-.32
 else for(let j=0;j<9;j++)part(new T.BoxGeometry(.24,.022,.025),red,0,.65+j*.081,-.19,k)
}
function equip(i){
 weapon=i;kit.forEach((o,j)=>o.visible=j===i)
 $('#equip').textContent=instruments[i]+' ↻'
}
equip(0)
$('#equip').onclick=()=>equip((weapon+1)%4)
let ac,muted=false
const clips=[]
function unlock(){
 if(muted||!window.AudioContext)return
 try{
  if(!ac)ac=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{$('#sound').textContent='静音';muted=true}
}
addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true)
function sound(i){
 if(!ac||muted)return
 if(!clips[i]){
  const pcm=new Int16Array(Uint8Array.from(atob(takes[i]),c=>c.charCodeAt(0)).buffer)
  clips[i]=ac.createBuffer(1,pcm.length,24000)
  clips[i].copyToChannel(Float32Array.from(pcm,x=>x/32768),0)
 }
 const s=ac.createBufferSource(),gain=ac.createGain()
 s.buffer=clips[i];gain.gain.value=.32
 s.connect(gain).connect(ac.destination);s.start()
}
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'静音':'有声';unlock()}
const ward=band(1.18,.082,0xffda44,0,.14,0,hero)
function perform(t){
 sound(weapon)
 const n=++stacks[weapon]
 attackAt=t+(weapon===3&&fast>0?.1476:.246)
 if(weapon===3&&fast>0)fast--
 let word=''
 if(weapon===0&&n%12===0){shield=t+1.5;word='金钟护体'}
 if(weapon===1&&n%3===0){power+=18;word='破甲 +18'}
 if(weapon===2&&n%16===0){hp=Math.min(5,hp+1);word='双弦回春'}
 if(weapon===3&&n%8===0){fast=4;word='飞花轮指'}
 if(word){proc=word;until=t+1.1}
 power+=10
}
for(let [parent,r] of [[hero,.79],[lion,2.6]]){
 const o=mesh(new T.PlaneGeometry(2*r,2*r),new T.MeshBasicMaterial({map:halo,color:0x001b20,transparent:true,opacity:.86,depthWrite:false}),0,.036,0,parent)
 o.rotation.x=-PI/2
}
const danger=band(1,.073,0xff3b13,0,.065,0),blast=band(1,.11,0xffdc82,0,.1,0)
const lane=mesh(new T.PlaneGeometry(2.9,60),new T.MeshBasicMaterial({color:0xc13215,transparent:true,opacity:.6,side:T.DoubleSide}),0,.04,0)
lane.rotation.order='YXZ';lane.rotation.x=-PI/2
const rock=mesh(new T.DodecahedronGeometry(1.5),ink)
const dart=mesh(new T.SphereGeometry(.18,9,8),new T.MeshBasicMaterial({color:0xffd773}))
const pulse=band(1,.09,0xffd773,0,.12,0)
const clamp=T.MathUtils.clamp,aim=new V(),dir=new V(),dashDir=new V(),target=new V(),shot=new V()
let count,yaw,pitch,wave,state,hp,hits,combo,attackAt,hitAt,inv,endDash,ready,turn,start,impact,held=false,walk=0,used=false

const poems=[
 ['山行','杜牧','远上寒山石径斜白云生处有人家停车坐爱枫林晚霜叶红于二月花'],
 ['早发白帝城','李白','朝辞白帝彩云间千里江陵一日还两岸猿声啼不住轻舟已过万重山'],
 ['望庐山瀑布','李白','日照香炉生紫烟遥看瀑布挂前川飞流直下三千尺疑是银河落九天'],
 ['枫桥夜泊','张继','月落乌啼霜满天江枫渔火对愁眠姑苏城外寒山寺夜半钟声到客船'],
 ['凉州词','王翰','葡萄美酒夜光杯欲饮琵琶马上催醉卧沙场君莫笑古来征战几人回'],
 ['芙蓉楼送辛渐','王昌龄','寒雨连江夜入吴平明送客楚山孤洛阳亲友如相问一片冰心在玉壶'],
 ['出塞','王昌龄','秦时明月汉时关万里长征人未还但使龙城飞将在不教胡马度阴山'],
 ['从军行','王昌龄','青海长云暗雪山孤城遥望玉门关黄沙百战穿金甲不破楼兰终不还']
]
const ranks=['普通','稀有','史诗','传说'],tints=['#e2eee7','#74edd0','#dfadff','#ffcd5e']
const slot='guming.qinglan.3d.v1'
let archive={wins:0,counts:Array(8).fill(0),brave:false},round=[],saveMsg='本机自动保存',blocked=false
try{
 const saved=JSON.parse(localStorage.getItem(slot))
 if(saved){
  if(!validSave(saved))throw Error()
  archive=saved
 }
}catch{blocked=true;saveMsg='无法读取原存档，本局仅暂存'}
function save(){
 if(blocked)return
 try{localStorage.setItem(slot,JSON.stringify(archive));saveMsg='已自动保存'}
 catch{saveMsg='无法写入，本局仅暂存'}
}
function drawPoem(){
 let n=Math.random(),tier=n<.05?3:n<.15?2:n<.4?1:0
 let i=tier*2+Math.floor(Math.random()*2)
 return round.includes(i)?i^1:i
}
function inscribe(){
 if((hits-1)%28===0)round.push(drawPoem())
 const i=round[round.length-1],n=(hits-1)%28+1
 $('#verse').textContent=poems[i][2].slice(Math.floor((n-1)/7)*7,n)
 $('#verse').style.color=tints[i>>1]
 if(n===28){
  archive.counts[i]++
  
  save()
 }
}
function openBook(){
 keys.clear();held=false;release()
 const box=$('#pages')
 box.replaceChildren()
 const line=(str)=>{const el=document.createElement('p');el.textContent=str;box.append(el)}
 line('三境 · '+archive.wins+' 胜　｜　'+saveMsg)
 line((archive.clears[0]?'已达成':'未达成')+' · 初破青岚　击败镇山石狮')
 line((archive.brave?'已达成':'未达成')+' · 人生不需要闪避　全场未尝试闪避并获胜')
 line('诗藏　'+archive.counts.filter(Boolean).length+' / 8　·　每 28 击完成一首')
 const recent=round.filter((_,j)=>hits>=(j+1)*28)
 for(let i of new Set([...recent,...poems.keys()])){
  if(!archive.counts[i])continue
  let [name,author,body]=poems[i],el=document.createElement('details'),title=document.createElement('summary')
  title.textContent=(recent.includes(i)?'本局 · ':'')+ranks[i>>1]+'　'+name+'　唐 · '+author+'　×'+archive.counts[i]
  title.style.color=tints[i>>1];el.append(title)
  el.open=recent.includes(i)
  let verse=document.createElement('p');verse.textContent=body.match(/.{7}/g).join('\n');el.append(verse);box.append(el)
 }
 if(!$('#book').open){$('#note').textContent='';$('#book').showModal()}
}
$('#shelf').onclick=openBook
$('#close').onclick=()=>$('#book').close()


const city=add(new T.Group()),crater=add(new T.Group())
const lantern=mat(0xffc454,{emissive:0xff8a28,emissiveIntensity:1.5})
for(let i=-3;i<=3;i++){
 const z=-41-Math.abs(i%2)*2,x=i*4.6
 for(let j=0;j<2+Math.abs(i%3);j++){
  part(new T.BoxGeometry(2.6,2.9,2.6),ink,x,j*3, z,city)
  const roof=part(new T.ConeGeometry(3.25,1.35,4),ink,x,j*3+1.88,z,city)
  roof.rotation.y=PI/4
  part(new T.BoxGeometry(1.9,.54,.1),lantern,x,j*3+.41,z+1.32,city)
 }
}
for(let i=0;i<22;i++){
 const x=(i%2?1:-1)*(5+(i%11)*1.3),z=-39-(i%4)
 part(new T.CylinderGeometry(.4,1.9,4+(i%5)*1.8,6),mat(0x632d30),x,-.3,z,crater).rotation.z=x*.028
}
const disc=mesh(new T.CircleGeometry(5,64),new T.MeshBasicMaterial({color:0xffb442,fog:false}),0,5,-45,crater)
const arc=mesh(new T.TorusGeometry(3.4,.075,10,80),lantern,0,3,-34,crater)
const sigils=[]
for(let i=0;i<12;i++){
 let a=i*PI/6
 sigils.push(part(new T.OctahedronGeometry(.23),lantern,sin(a)*3.4,3+cos(a)*3.4,-34,crater))
}
const warningMat=new T.MeshBasicMaterial({color:0x6899ff,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide})
const bars=[0,1].map(i=>{let o=mesh(new T.PlaneGeometry(i?24:3.4,i?3.4:18),warningMat);o.rotation.x=-PI/2;return o})
const safe=mesh(new T.CircleGeometry(2.8,64),new T.MeshBasicMaterial({color:0x18ef99,transparent:true,opacity:.81}),0,.09,-26)
safe.rotation.x=-PI/2
const zone=mesh(new T.PlaneGeometry(24,18),new T.MeshBasicMaterial({color:0xf6380d,transparent:true,opacity:.42}),0,.055,-27)
zone.rotation.x=-PI/2
const feathers=[-1,0,1].map(()=>band(2.35,.24,0xff5816,0,.085,0))
const effects=[...bars,safe,zone,...feathers]
function palette(i){
 region=i
 const ctx=plaque.image.getContext('2d')
 ctx.clearRect(0,0,256,256);ctx.fillText(names[i],14,152);plaque.needsUpdate=true
 lion=[beast,bell,bird][i]
 ;[beast,bell,bird].forEach((o,j)=>o.visible=i===j)
 city.visible=i===1;crater.visible=i===2
 scene.background.setHex([0xf3ecd7,0x16244b,0xffb16a][i])
 scene.fog.color.setHex([0xc7d9ce,0x213058,0xdb7055][i])
 ground.material.color.setHex([0x7f9890,0x414d78,0x904639][i])
 light.color.setHex([0xffdeb0,0x91c8ff,0xffad6f][i])
 pool.material.color.setHex([0x397677,0x172256,0xb33313][i])
 mirror.material.uniforms.color.value.setHex([0x437c78,0x202e57,0x983004][i])
 $('header b').textContent=names[i];$('header i').textContent='壹贰叁'[i]
}
const map=$('#map')
archive.clears??=[archive.wins,0,0]
unlocked=!!archive.open||archive.wins>0
$('#atlas').onclick=()=>{
 keys.clear();held=false;release()
 document.querySelectorAll('#roads button').forEach((btn,i)=>{
  btn.lastElementChild.textContent=archive.clears[i]+' 胜'
  btn.onclick=()=>{map.close();palette(i);if(unlocked){count=3;fight()}else reset()}
 })
 map.showModal()
}
$('#back').onclick=()=>map.close()
const safeSpot=new V()
function newAttack(k,age,b){
 if(region===1){
  let form=turn%3
  bars[0].position.set(aim.x,.07,-27);bars[1].position.set(0,.071,aim.z)
  bars[0].visible=age>=0&&form!==1;bars[1].visible=age>=0&&form!==0
  warningMat.opacity=age<1?.38+.18*sin(age*16):.91
  return age>=1&&((form!==1&&Math.abs(p.x-aim.x)<1.7)||(form!==0&&Math.abs(p.z-aim.z)<1.7))
 }
 if([0,2].includes(k)){
  feathers.forEach((o,i)=>{
   o.visible=age>=0;o.position.set(aim.x+(i-1)*3.4,.08,aim.z+(i-1)*(k?2:-2))
   o.material.opacity=age>=1?1:.72
  })
  return age>=1&&feathers.some(o=>o.position.distanceTo(p)<2.35)
 }
 if(k===1){
  lane.visible=age>=0;lane.position.set(b.x,.07,b.z);lane.rotation.y=lion.rotation.y
  lane.material.color.setHex(0xff6b18);lane.scale.x=1.45;lane.material.opacity=age>=1?.95:.55
  return age>=1&&Math.abs((p.x-b.x)*target.z-(p.z-b.z)*target.x)<2.11
 }
 safeSpot.set(aim.x+(aim.x>0?-5:5),0,aim.z+(aim.z>-27?-2:2))
 if(safeSpot.distanceTo(b)<3.5)safeSpot.z=-26
 safe.position.set(safeSpot.x,.11,safeSpot.z);safe.visible=zone.visible=age>=0
 zone.material.opacity=.35+.18*sin(age*13)
 return age>=1.6&&p.distanceTo(safeSpot)>2.8
}
function animateRealm(t){
 const a=t-start
 for(let o of bird.children){
  if(/^(East|West)/.test(o.name))o.rotation.z=(o.name.startsWith('East')?1:-1)*.13*sin(t*5)
 }
 bird.position.y=.45+.16*sin(t*3)
 if(region===2&&state==='battle'&&turn%4===1){const d=clamp((a-.68)/.55,0,1);bird.rotation.x=.45*sin(d*PI)}else bird.rotation.x=0
 bell.rotation.z=.14*sin(t*2)
 for(let o of sigils)o.rotation.y=t*2
 ward.visible=state==='battle'&&shield>t
 $('#skill').textContent=state==='battle'?(t<until?proc:ward.visible?'护盾':fast&&weapon===3?'轮指 ×'+fast:''):''
}

// Ink motes and instrument-specific trails use a single instanced draw.
const drops=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0x13272e}),36)
drops.frustumCulled=false;scene.add(drops)
const marker=new T.Object3D()
function inkTrail(age,t){
 drops.visible=state==='battle'&&age>=0&&age<.26&&hits>0
 if(!drops.visible)return
 const major=combo%5===0
 drops.material.color.setHex(major?0x13272e:colors[weapon])
 drops.count=major?36:16
 for(let i=0;i<drops.count;i++){
  const u=clamp((age-i*.003)*5,0,1),a=i*2.4
  marker.position.copy(shot).lerp(new V(0,2.5,-31),u)
  if(major){
   const radius=age*(7+i%5)
   marker.position.set(radius*sin(a),2.5+radius*cos(a),-31+.1*(i%6))
  }else if(weapon===0){
   marker.position.x+=sin(a)*.4;marker.position.y+=cos(a)*.4
  }else if(weapon===1){
   marker.position.x+=(i-8)*.13;marker.position.y+=(i-8)*.13
  }else if(weapon===2){
   marker.position.x+=(i%2?1:-1)*sin(10*u)*.6;marker.position.y+=cos(10*u)*.42
  }else{
   marker.position.x+=(i-8)*.31*sin(PI*u);marker.position.y+=.8*sin(PI*u)
  }
  marker.scale.setScalar(.045+.014*(i%5));marker.scale.y*=major?2.4:1
  marker.rotation.z=-a;marker.updateMatrix();drops.setMatrixAt(i,marker.matrix)
 }
 drops.instanceMatrix.needsUpdate=true
}

function validSave(s){
 const ok=n=>Number.isSafeInteger(n)&&n>=0
 return s&&ok(s.wins)&&Array.isArray(s.counts)&&s.counts.length===8&&s.counts.every(ok)&&typeof s.brave==='boolean'&&
 (s.open===undefined||typeof s.open==='boolean')&&
 (s.clears===undefined||(Array.isArray(s.clears)&&s.clears.length===3&&s.clears.every(ok)&&s.clears.reduce((a,b)=>a+b,0)===s.wins))
}
function backup(){return JSON.stringify({game:slot,version:1,archive})}
$('#exportSave').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([backup()],{type:'application/json'}))
 a.download='Guming-save.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#importSave').onclick=()=>$('#saveFile').click()
function mergeSave(text){
 const data=JSON.parse(text),s=data.archive
 if(blocked||data.game!==slot||data.version!==1||!validSave(s))throw Error()
 const union=(a,b)=>a.map((v,i)=>Math.max(v,b[i]))
 const clears=union(archive.clears,s.clears||[s.wins,0,0])
 const next={counts:union(archive.counts,s.counts),clears,wins:clears.reduce((a,b)=>a+b,0),brave:archive.brave||s.brave,open:unlocked||!!s.open||s.wins>0}
 if(!validSave(next))throw Error()
 localStorage.setItem(slot,JSON.stringify(next))
 archive=next;unlocked=next.open;saveMsg='已自动保存'
}
$('#saveFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>32768)throw Error()
  mergeSave(await file.text())
  openBook();$('#note').textContent='已合并。各项取较高值，重复导入不会叠加。'
 }catch{$('#note').textContent='导入失败，请检查存档格式或浏览器存储权限。原记录保留。'}
 e.target.value=''
}

palette(0)
function fight(){
 power=shield=fast=until=0;stacks.fill(0)

 round=[];$('#verse').textContent='';aim.locked=false;held=false
 state='battle';hp=5;combo=hits=turn=0;used=false;attackAt=inv=endDash=ready=0;hitAt=-20
 p.set(0,0,-20);yaw=0;lion.position.set(0,0,-31)
 start=clock.value+.7;impact=false
}
function reset(){
 round=[];hits=combo=0;$('#verse').textContent=''
 count=0;state='path';p.set(0,0,14);yaw=0;pitch=.26;wave=hitAt=-20;held=false
 lion.position.set(0,0,-31);lion.rotation.y=0;hero.rotation.y=0
 drums.forEach(o=>o.material.emissive.setHex(0))
}
reset()
function strike(){
 const t=clock.value
 if(state==='path'){
  const d=drums[count]
  if(!d||p.distanceTo(d.position)>2.65)return
  d.material.emissive.setHex(0x91641e);wave=t;count++;sound(0);if(count===3){archive.open=unlocked=true;save()}return
 }
 if(state!=='battle'||t<attackAt)return
 perform(t);hitAt=t;hits++;combo++;inscribe();shot.copy(p);shot.y=1.33
 if(power>=560){
  state='win';archive.wins++;archive.clears[region]++;if(!used)archive.brave=true;save()
 }
}
function dodge(){
 let t=clock.value
 if(state!=='battle')return
 used=true;if(t<ready)return
 ready=t+1.08;inv=t+.42;endDash=t+.23
 dashDir.copy(dir)
 if(dashDir.lengthSq()<.04)dashDir.set(p.x>0?-1:1,0,0)
 dashDir.normalize()
 if(Math.abs(p.x+dashDir.x*3)>12)dashDir.x*=-1
 if(Math.abs(p.z+27+dashDir.z*3)>9)dashDir.z*=-1
}
function action(){
 if(state==='win'||state==='lost'){fight();return}
 held=state==='battle'&&!keys.has('KeyJ');strike()
}
onkeydown=e=>{
 if(e.repeat||$('#book').open||map.open)return
 if(/^Digit[1-4]$/.test(e.code))equip(Number(e.key)-1)
 keys.add(e.code)
 if(e.code==='KeyR')reset()
 if(e.code==='KeyJ')action()
 if(e.code==='Space'||e.code.startsWith('Shift')){e.preventDefault();if(state==='path')strike();else dodge()}
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();release();held=false}
$('#hit').onpointerdown=e=>{e.preventDefault();$('#hit').setPointerCapture(e.pointerId);action()}
$('#hit').onlostpointercapture=()=>held=false
$('#dash').onpointerdown=dodge
function stick(e){
 let r=pad.getBoundingClientRect(),x=e.clientX-r.left-48,y=e.clientY-r.top-48,h=Math.max(34,Math.hypot(x,y))
 joy.x=x/h;joy.y=y/h
 pad.firstElementChild.style.transform='translate('+joy.x*34+'px,'+joy.y*34+'px)'
}
function release(){joy.x=joy.y=0;pad.firstElementChild.style.transform=''}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)}
pad.onlostpointercapture=release
let screen3d=renderer.domElement
screen3d.onpointerdown=e=>screen3d.setPointerCapture(e.pointerId)
screen3d.onpointermove=e=>{if(state==='path'&&screen3d.hasPointerCapture(e.pointerId)){
 yaw-=e.movementX*.005;pitch=T.MathUtils.clamp(pitch-e.movementY*.004,.03,.59)}}

function battle(t,dt){
 let age=t-start,k=turn%4,b=lion.position
 let warning=['狮吼 · 横移','落岩 · 离开红圈','裂地 · 躲开金线','震波 · 迎波闪避'][k]
 if(t-hitAt>1.85)combo=0
 if(held||keys.has('KeyJ'))strike()
 if(state!=='battle')return
 if(age<0||!aim.locked){
  aim.copy(p);aim.locked=true
  target.subVectors(aim,b);target.y=0
  if(target.lengthSq()<.001)target.z=1
  target.normalize()
 }
 lion.rotation.y=Math.atan2(target.x,target.z)
 let dangerNow=false,dist=p.distanceTo(b)
 if(region){
  warning=region===1?['钟摆 · 横移','钟鸣 · 前后移','十字钟阵 · 斜走'][turn%3]:['火羽 · 快走','俯冲 · 侧闪','火羽 · 快走','焚天 · 进绿圈'][k]
  dangerNow=newAttack(k,age,b)
 }else if(k===0||k===2){
  lane.visible=true;lane.position.set(b.x,.06,b.z);lane.rotation.y=lion.rotation.y
  lane.material.color.setHex(k===0?0xd83316:0xfda921)
  lane.material.opacity=age<0?0:age<1?.4+.18*sin(age*18):.88
  lane.scale.x=k===2?1.7:1
  dangerNow=age>=1&&Math.abs((p.x-b.x)*target.z-(p.z-b.z)*target.x)<1.45*lane.scale.x
 }else if(k===1){
  danger.visible=rock.visible=age>=0
  danger.position.set(aim.x,.07,aim.z);danger.scale.setScalar(2.62)
  rock.position.set(aim.x,1+Math.max(0,1-age)*9,aim.z)
  dangerNow=age>=1&&p.distanceTo(aim)<2.62
 }else{
  blast.visible=age>=0;blast.position.set(b.x,.11,b.z)
  let radius=Math.max(.1,(age-.42)*10)
  blast.scale.setScalar(radius);dangerNow=age>=.42&&Math.abs(dist-radius)<.87
 }
 if(dangerNow&&!impact){
  impact=true
  if(t>=inv&&shield>t){shield=0;proc='格挡';until=t+.6}else if(t>=inv){hp--;inv=t+.69;$('#vignette').style.opacity=1;if(!hp)state='lost'}
 }
 if(age>(region===2&&k===3?1.82:region===0&&k===3?2.65:1.21)){
  turn++;start=t+.64;impact=false;aim.locked=false
 }
 $('#hp').textContent=bosses[region]+'　'+Math.max(0,560-power)+' / 560　·　体力 '+hp+'/5'
 $('#boss').value=Math.max(0,560-power);$('#health').value=hp
 $('#dash').textContent=t>=ready?'闪避':(ready-t).toFixed(1)
 return (age<0?'蓄势':warning)+'　·　'+combo+' 连击'
}
let last=performance.now()
function frame(now){
 const dt=clamp((now-last)/1000,0,.1);last=now
 if($('#book').open||map.open){requestAnimationFrame(frame);return}
 const t=clock.value+=dt
 let x=joy.x+keys.has('KeyD')-keys.has('KeyA'),z=joy.y+keys.has('KeyS')-keys.has('KeyW')
 dir.set(cos(yaw)*x+sin(yaw)*z,0,cos(yaw)*z-sin(yaw)*x).clampLength(0,1)
 let active=state==='battle',route=state==='path'
 if(route||active){
  if(active&&t<endDash)p.addScaledVector(dashDir,dt*17)
  else p.addScaledVector(dir,dt*(active?7.8:5.6))
  walk+=dt*dir.length()*12
 }
 effects.forEach(o=>o.visible=false);danger.visible=rock.visible=lane.visible=blast.visible=false
 let label=''
 if(route){
  p.z=clamp(p.z,count===3?-18.6:-17.8,15.85)
  let limit=Math.abs(p.z+11)<1.95?1.52:2.37
  p.x=clamp(p.x,-limit,limit)
  for(let d of drums){
   let a=p.x-d.position.x,b=p.z-d.position.z,r=Math.hypot(a,b)
   if(r<.86&&r){p.x=d.position.x+a*.86/r;p.z=d.position.z+b*.86/r}
  }
  p.x=clamp(p.x,-limit,limit)
  if(dir.lengthSq()>.02)hero.rotation.y=Math.atan2(-dir.x,-dir.z)
  let d=drums[count],age=t-wave
  if(age<1||d){
   ring.visible=true;ring.position.copy((age<1?drums[count-1]:d).position);ring.position.y+=.09
   ring.scale.setScalar(age<1?1+age*6:1.12+.1*sin(t*4));ring.material.opacity=age<1?1-age:.92
  }else ring.visible=false
  label=d?count+' / 3　'+(p.distanceTo(d.position)<=2.65?'击鼓开关':((d.position.z-p.z)*cos(yaw)+(d.position.x-p.x)*sin(yaw)>0?'转身寻鼓':'寻第'+'一二三'[count]+'面鼓')+' · '+Math.ceil(p.distanceTo(d.position))+' m'):'踏入金线 · '+bosses[region]
  const r=4.45*cos(pitch)
  camera.position.set(p.x+r*sin(yaw),1.32+4.45*sin(pitch),p.z+r*cos(yaw))
  camera.lookAt(p.x,1.36,p.z)
  if(p.z<=-18.25)fight()
 }else{
  ring.visible=false
  let b=lion.position
  if(p.distanceTo(b)<2.25){
   const away=p.clone().sub(b)
   if(!away.lengthSq())away.z=1
   p.copy(b).addScaledVector(away.normalize(),2.25)
  }
  p.x=clamp(p.x,-12,12);p.z=clamp(p.z,-36,-18)
  hero.rotation.y=Math.atan2(p.x-b.x,p.z-b.z)
  if(active)label=battle(t,dt)
  if(state==='win'||state==='lost'){
   label=(state==='win'?'胜 · 诗藏 '+Math.floor(hits/28)+' 首':'体力耗尽')+' · '+(matchMedia('(pointer:coarse)').matches?'点重战':'按 J 重战')
   effects.forEach(o=>o.visible=false);danger.visible=rock.visible=lane.visible=blast.visible=false
  }
  let center=(b.z+p.z)/2
  let zoom=Math.max(1,1.64/camera.aspect)
  camera.position.set(p.x*.58,9.1*zoom,center+11.8*zoom)
  camera.lookAt(p.x*.5,.88,center)
 }
 animateRealm(t);const fighting=state!=='path'
 gate.visible=!fighting
 light.position.z=fighting?-36:-9
 light.target.position.z=fighting?-27:0;light.target.updateMatrixWorld()
 document.body.classList.toggle('battle',fighting);$('#status').hidden=state!=='battle'
 $('#dash').hidden=state!=='battle';$('#dash').style.visibility=state==='battle'?'visible':'hidden'
 $('#vignette').style.opacity=Math.max(0,Number($('#vignette').style.opacity)-dt*3)
 $('#task').textContent=label||'镇山石狮'
 $('#hit').textContent=route?'击鼓':state==='battle'?'连击':'重战'
 const a=t-hitAt,lift=active&&t<endDash
 hero.rotation.z=lift?.32:0;hero.position.y=0
 legs.forEach((o,i)=>o.rotation.x=(i?-1:1)*sin(walk)*.62*dir.length())
 arms.forEach((o,i)=>o.rotation.x=.58+(i===hits%2&&a<.21?.81*sin(a*15):0))
 scarf.rotation.x=.24+.16*sin(t*4)
 lion.scale.y=state==='win'?.36:1+.022*sin(t*4)+(a<.13?.045:0)
 const color=combo>=20?0x172b39:combo>=10?0xa346ff:combo>=5?0xffb812:colors[weapon]
 inkTrail(a,t);dart.visible=fighting&&a<.21
 if(dart.visible){dart.position.copy(shot).lerp(new V(0,2.7,-31),a/.21);dart.material.color.setHex(color)}
 pulse.visible=fighting&&a<.24
 if(pulse.visible){pulse.position.set(shot.x,.13,shot.z);pulse.scale.setScalar(.6+a*(combo%5?5:23));pulse.material.color.setHex(color)}
 leaves.position.x=.095*sin(t*1.6)
 clouds.forEach((o,i)=>o.position.x+=sin(i+t*.21)*dt*.38)
 mist.forEach((o,i)=>o.position.y=-.58+.46*sin(i+t*2.8))
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
