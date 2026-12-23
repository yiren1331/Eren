import bpy,os,math,random
from math import sin,cos,pi
root=os.path.dirname(os.path.abspath(__file__))
sc=bpy.data.scenes.new('Qinglan Pass')
win=bpy.context.window
old=win.scene
win.scene=sc
parts={}
def face(k,*pts):
 v,f=parts.setdefault(k,([],[]))
 f.append(tuple(range(len(v),len(v)+len(pts))))
 v.extend((x,-z,y) for x,y,z in pts)
def box(k,x,y,z,w,h,d):
 p=[(x+i*w/2,y+j*h/2,z+l*d/2) for j in [-1,1] for i,l in [(-1,1),(1,1),(1,-1),(-1,-1)]]
 for a in [(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]:face(k,*[p[i] for i in a])
def roof(y,w,d):
 for side in [-1,1]:
  def pt(i,j):
   u=i/8
   return (u*(w-1.5*j),y+1.9*j**1.7+1.05*u**6*(1-j),-11+side*d*(1-j))
  for i in range(-8,8):
   for j in range(4):
    a,b,c,e=pt(i,j/4),pt(i+1,j/4),pt(i+1,(j+1)/4),pt(i,(j+1)/4)
    face('Tile',*([a,b,c,e] if side==1 else [e,c,b,a]))
   a,b=pt(i,0),pt(i+1,0)
   face('Gilt',a,b,(b[0],b[1]-.13,b[2]),(a[0],a[1]-.13,a[2]))
 box('Tile',0,y+1.94,-11,w*2-2,.24,.28)
try:
 for z in range(-19,17):
  for i in range(3):
   box('Stone',2*i-2,-.42,z,1.985,.84,.987)
 for s in [-1,1]:
  for z in range(-18,17,2):
   box('Ink',s*2.91,.44,z,.19,.96,.19)
   box('Gilt',s*2.91,.94,z,.24,.07,.24)
  for h in [.28,.76]:box('Wood',s*2.91,h,-1,.13,.11,35)
  for x in [2.1,4.7]:
   for z in [-9.6,-12.4]:
    box('Wood',x*s,2.6,z,.42,5.2,.42)
    box('Ink',x*s,.43,z,.7,.86,.7)
    box('Gilt',x*s,4.35,z,.58,.18,.58)
  box('Plaster',s*3.45,2.3,-11,2.6,4.6,2.5)
  for j in range(7):box('Ink',s*(2.45+j*.33),2.8,-9.72,.09,2.5,.18)
 for y in [4.4,5.05]:box('Wood',0,y,-11,11,.36,3.6)
 box('Ink',0,4.67,-9,3,.98,.28)
 roof(5.35,6.65,3.2)
 box('Plaster',0,7,-11,6,2.5,2.5)
 for i in range(-8,9):box('Wood',i*.38,7,-11,.12,2.35,2.68)
 roof(8.1,4.8,2.65)
 for name,col in dict(Stone='81928a',Ink='162c30',Wood='742f23',Plaster='decaa0',Gilt='d6a659',Tile='203a3d').items():
  me=bpy.data.meshes.new(name)
  me.from_pydata(*[parts[name][0],[],parts[name][1]])
  me.update()
  ob=bpy.data.objects.new(name,me)
  sc.collection.objects.link(ob)
  mat=bpy.data.materials.new(name)
  mat.diffuse_color=[(int(col[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
  mat.use_nodes=True
  mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=mat.diffuse_color
  me.materials.append(mat)
 bpy.data.libraries.write(os.path.join(root,'Qinglan.blend'),{sc},compress=True)
 bpy.ops.export_scene.gltf(filepath=os.path.join(root,'Qinglan.glb'),export_format='GLB',use_active_scene=True,export_normals=False,export_texcoords=False)
 print('OK',len(sc.objects))
finally:
 win.scene=old
 bpy.data.scenes.remove(sc)
