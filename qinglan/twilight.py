import bpy,os
from math import sin,cos,pi
root=os.path.dirname(os.path.abspath(__file__))
win=bpy.context.window
old=win.scene
scene=bpy.data.scenes.new('Dusk and Dawn')
parts={}
def bulb(name,x,y,z,w,h,d,roll=0,n=9):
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
 def bell(name,x,y,z,r,h):
  v,f=parts.setdefault(name,([],[]))
  k=len(v)
  for j,(a,b) in enumerate([(0,1),(.65,.85),(.83,.55),(.87,-.45),(1,-.85),(1,-1),(.8,-.82),(0,-.7)]):
   for i in range(24):
    q=i*pi/12;v.append((x+r*a*sin(q),-z-r*a*cos(q),y+b*h))
    if j:
     u=k+(j-1)*24+i;t=k+(j-1)*24+(i+1)%24
     f.append((u,u+24,t+24,t))
 bell('Night',0,2,0,1.46,1.55)
 for y,r in [(.56,1.46),(1.12,1.32),(2.55,1.29),(3,1.14)]:bell('Gold',0,y,0,r,.095)
 for i in range(14):
  a=i*pi/7
  bulb('Gold',1.24*sin(a),1.86,1.24*cos(a),.065,.65,.065)
  bulb('Azure',1.26*sin(a),1.94,1.26*cos(a),.12,.17,.12)
 bulb('Night',0,3.66,0,.74,.77,.67)
 bulb('Gold',0,4.12,0,.95,.18,.89)
 bulb('Azure',0,4.43,0,.14,.41,.14)
 for s in [-1,1]:
  bulb('Azure',s*.3,3.62,.6,.24,.074,.105,s*.25)
  bulb('Gold',s*.84,4.32,0,.12,.69,.14,-s*.85)
  bulb('Night',s*1.37,2.96,0,.83,.38,.45,s*.33)
  bell('Gold',s*2.04,2.27,.14,.48,.64)
  bulb('Azure',s*2.04,1.61,.14,.13,.17,.13)
 # Vermilion guardian, wings pivot at the breast.
 bulb('Ruby',0,2.26,0,.68,1.19,.72)
 bulb('Amber',0,2.37,.49,.46,.89,.37)
 bulb('Ruby',0,3.17,.43,.59,.64,.61)
 bulb('Amber',0,3.12,1.04,.27,.14,.48)
 for s in [-1,1]:
  bulb('Jet',s*.28,3.35,.92,.14,.105,.09,s*.33)
  bulb('Amber',s*.34,3.81,.07,.106,.75,.16,-s*.5)
  for j in range(3):
   bulb('Ruby' if j!=1 else 'Amber',s*(.32+.27*j),1,-.42,.19,1.2,.21,s*(.23+j*.21))
  for j in range(9):
   a=1.35-.075*j
   bulb(('East' if s>0 else 'West')+str(j%2),s*(1.53+j*.134),2.22+j*.194,-.1,.22,1.48+j*.056,.21,-s*a)
   bulb('Ruby',s*(.86+j*.064),2.29+j*.124,.14,.18,.84,.15,-s*a)
 for key,col in dict(Night='172244',Gold='c38d41',Azure='48e6ef',Ruby='aa2117',Amber='ffb721',Jet='170e1e',East0='ef5122',East1='ffae23',West0='ef5122',West1='ffae23').items():
  me=bpy.data.meshes.new(key)
  v,f=parts[key];me.from_pydata(v,[],f);me.update()
  o=bpy.data.objects.new(key,me);scene.collection.objects.link(o)
  o.location.x=-4 if key in ['Night','Gold','Azure'] else 4
  m=bpy.data.materials.new(key);m.use_nodes=True
  m.diffuse_color=[(int(col[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
  m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
  me.materials.append(m)
 bpy.data.libraries.write(os.path.join(root,'Twilight.blend'),{scene},compress=True)
 bpy.ops.export_scene.gltf(filepath=os.path.join(root,'Twilight.glb'),export_format='GLB',use_active_scene=True,export_normals=False,export_texcoords=False)
finally:
 win.scene=old
 bpy.data.scenes.remove(scene)
