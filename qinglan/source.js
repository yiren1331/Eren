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
function loadGate(base){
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
 m.normalScale.setScalar(.45);let o=mesh(geo,m);o.castShadow=o.receiveShadow=true;o.name=n.name
 }
}
loadGate('MODEL_BASE64')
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
 let a=i*2.4,r=29+rand()*40,h=6+rand()*29
 if(cos(a)<-.75)h*=.55
 let g=new T.CylinderGeometry(.15,1,1,14,10),p=g.attributes.position
 for(let k=0;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=1+.13*sin(x*16+z*6+y*4)+.085*cos(z*21-y*8)
 p.setXYZ(k,x*f+.23*sin(y*4+i),y,z*f)}
 g.computeVertexNormals()
 mesh(g,mat(i%2?0x28474a:0x456461,{flatShading:true}),sin(a)*r,h/2-6,cos(a)*r).scale.set(9,h,8)
}
for(let i=0;i<64;i++){
 let a=i*2.4,r=16+rand()*22
 clouds.push(sprite(halo,0xfffbea,sin(a)*r,rand()*8-1,cos(a)*r,22+rand()*24,3+rand()*6,.67))
}
for(let i=0;i<220;i++){
 let x=-4.4-rand()*10,z=rand()*42-22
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
for(let z of [10,0,-13]){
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
let yaw=0,pitch=.025,count=0,wave=-10,near=false
function reset(){
 camera.position.set(0,1.72,14);yaw=0;pitch=.025;count=0;wave=-10
 drums.forEach(o=>o.material.emissive.setHex(0))
}
reset()
function strike(){
 let d=drums[count]
 if(!d||camera.position.distanceTo(d.position)>2.65)return
 d.material.emissive.setHex(0x91641e);wave=clock.value;count++
}
onkeydown=e=>{if(e.repeat)return
 if(e.code==='Space'){e.preventDefault();strike()}
 if(e.code==='KeyR')reset()
 keys.add(e.code)}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();release()}
$('#hit').onclick=()=>count===3?reset():strike()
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
screen3d.onpointermove=e=>{if(screen3d.hasPointerCapture(e.pointerId)){
 yaw-=e.movementX*.005;pitch=T.MathUtils.clamp(pitch-e.movementY*.004,-1.2,1.18)}}
let last=performance.now()
function frame(now){
 let dt=Math.min(.1,(now-last)/1000);last=now
 let t=clock.value+=dt,x=joy.x+keys.has('KeyD')-keys.has('KeyA'),z=joy.y+keys.has('KeyS')-keys.has('KeyW')
 let speed=dt*4.3/Math.max(1,Math.hypot(x,z)),p=camera.position
 p.x=T.MathUtils.clamp(p.x+speed*(cos(yaw)*x+sin(yaw)*z),-2.52,2.52)
 p.z=T.MathUtils.clamp(p.z+speed*(cos(yaw)*z-sin(yaw)*x),-18.5,15.85)
 if(Math.abs(p.z+11)<1.85)p.x=T.MathUtils.clamp(p.x,-1.66,1.66)
 for(let d of drums){
 let a=p.x-d.position.x,b=p.z-d.position.z,r=Math.hypot(a,b)
 if(r<.76&&r){p.x=d.position.x+a*.76/r;p.z=d.position.z+b*.76/r}
 }
 camera.rotation.set(pitch,yaw,0,'YXZ')
 leaves.position.x=.095*sin(t*1.6)
 clouds.forEach((o,i)=>o.position.x+=sin(i+t*.21)*dt*.38)
 mist.forEach((o,i)=>o.position.y=-.58+.46*sin(i+t*2.8))
 let d=drums[count],age=t-wave
 if(age<1||d){
 ring.visible=true;ring.position.copy((age<1?drums[count-1]:d).position);ring.position.y+=.09
 ring.scale.setScalar(age<1?1+age*6:1.12+.1*sin(t*4))
 ring.material.opacity=age<1?1-age:.92
 }else ring.visible=false
 let label='三鼓齐鸣 · 青岚关已通关'
 if(d){
 let dist=p.distanceTo(d.position)
 label=count+' / 3　'+(dist<=2.65?'现在击鼓':((d.position.z-p.z)*cos(yaw)+(d.position.x-p.x)*sin(yaw)>0?'转身寻鼓':'寻第'+'一二三'[count]+'面鼓')+' · '+Math.ceil(dist)+' m')
 }
 if($('#task').textContent!==label){$('#task').textContent=label;$('#hit').textContent=d?'击鼓':'重游'}
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
