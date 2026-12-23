import bpy,os
from math import sin,cos,pi
root=os.path.dirname(os.path.abspath(__file__))
win=bpy.context.window
old=win.scene
scene=bpy.data.scenes.new('Guardian')
parts={}
def bulb(name,x,y,z,w,h,d,roll=0,n=12):
 v,f=parts.setdefault(name,([],[]))
 off=len(v)
 for j in range(9):
  a=pi*(j/8-.5)
  for i in range(n):
   b=2*pi*i/n
   u=w*cos(a)*sin(b)
   t=h*sin(a)
   v.append((x+u*cos(roll)-t*sin(roll),-z-d*cos(a)*cos(b),y+u*sin(roll)+t*cos(roll)))
   if j:
    k=off+(j-1)*n+i
    l=off+(j-1)*n+(i+1)%n
    f.append((k,l,l+n,k+n))
try:
 win.scene=scene
 bulb('Jade',0,1.58,-.56,1.36,1.39,1.53)
 bulb('Jade',0,2.84,.23,1.49,1.34,1.27)
 bulb('Vermilion',0,1.77,.14,1.46,.24,1.2)
 bulb('Brass',0,1.43,1.25,.31,.34,.28)
 for i in range(17):
  t=i*2*pi/17
  x=1.52*sin(t)
  y=2.94+1.38*cos(t)
  bulb('Mane',x,y,.11,.46,.49,.59,t)
  bulb('Jade',x,y,.58,.27,.28,.17)
  bulb('Mane',x+.06,y,.735,.125,.14,.06)
 for s in [-1,1]:
  bulb('Mane',s*1.37,3.99,0,.43,.67,.33,-s*.65)
  bulb('Brass',s*1.4,4.05,.31,.23,.39,.09,-s*.65)
  bulb('Jade',s*.86,.93,.15,.52,.94,.55)
  bulb('Jade',s*1.12,.82,-1.02,.72,.81,.98)
  for k in [-1,0,1]:
   bulb('Pale',s*.87+k*.32,.31,.69,.235,.28,.44)
  bulb('Mane',s*.62,3.11,1.27,.52,.49,.29)
  bulb('Flame',s*.62,3.09,1.51,.31,.3,.14)
  bulb('Mane',s*.59,3.08,1.64,.11,.2,.04)
  bulb('Pale',s*.7,3.48,1.48,.71,.18,.19,s*.4)
  bulb('Jade',s*.47,2.66,1.39,.6,.32,.35)
  bulb('Pale',s*.62,2.31,1.57,.11,.23,.11)
 bulb('Mane',0,2.93,1.72,.42,.22,.22)
 bulb('Mane',0,2.34,1.29,.93,.31,.25)
 bulb('Pale',0,2.12,1.2,.94,.2,.36)
 bulb('Brass',0,3.86,1.04,.19,.19,.09)
 for key,col in dict(Mane='162934',Jade='426769',Pale='bec6ac',Flame='ffac28',Brass='d6933d',Vermilion='9b2716').items():
  me=bpy.data.meshes.new(key)
  v,f=parts[key];me.from_pydata(v,[],f);me.update()
  o=bpy.data.objects.new(key,me);scene.collection.objects.link(o)
  m=bpy.data.materials.new(key);m.use_nodes=True
  m.diffuse_color=[(int(col[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
  m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
  me.materials.append(m)
 bpy.data.libraries.write(os.path.join(root,'Guardian.blend'),{scene},compress=True)
 bpy.ops.export_scene.gltf(filepath=os.path.join(root,'Guardian.glb'),export_format='GLB',use_active_scene=True,export_normals=False,export_texcoords=False)
finally:
 win.scene=old
 bpy.data.scenes.remove(scene)
