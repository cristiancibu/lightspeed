# Puts the hand in the grip of grip.json and writes what the page needs: the hand's points and triangles, with the
# weights of the thumb's three bones, what each point sees of the sky, and where the nails are (hand.bin), what the
# page needs to know about them (hand.json), and the part of the skin's picture the hand uses (skin.png).
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import HERE, WORK, ASSETS
exec(open(HERE + "/lib.py").read())
import struct, random, os
from mathutils.bvhtree import BVHTree
x=json.load(open(HERE+"/grip.json"))
base=bpy.data.objects["Human"]
delta,M=fk(x)
bpy.context.view_layer.objects.active=base; base.select_set(True)
if base.data.shape_keys: bpy.ops.object.shape_key_remove(all=True,apply_mix=True)
m=base.modifiers.new("sub","SUBSURF"); m.levels=1
while base.modifiers[0].name!="sub": bpy.ops.object.modifier_move_up(modifier="sub")
bpy.ops.object.modifier_apply(modifier="sub")
for p in base.data.polygons: p.use_smooth=True
for name in order:
    b=bones[name]; pb=arm.pose.bones[name]; p=b.parent
    Rb_=b.matrix_local; Rp=p.matrix_local
    pb.matrix_basis=(Rp.inverted()@Rb_).inverted()@((delta.get(p.name,Matrix.Identity(4))@Rp).inverted()@(delta[name]@Rb_))
arm.matrix_world=M
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); ev=base.evaluated_get(dg); me=ev.to_mesh()
me.calc_loop_triangles()
mw=ev.matrix_world; nm=mw.to_3x3().inverted().transposed()
pos=[mw@v.co for v in me.vertices]; nor=[(nm@v.normal).normalized() for v in me.vertices]
src=base.data
gi={g.name:g.index for g in base.vertex_groups}
tb=[gi["finger1-1.R"],gi["finger1-2.R"],gi["finger1-3.R"]]; nailg=gi["fingernails"]
deform=set(g.index for g in base.vertex_groups if g.name in bones)
wts=[];nail=[]
for v in src.vertices:
    tot=sum(g.weight for g in v.groups if g.group in deform) or 1
    w=[0,0,0]; nl=0
    for g in v.groups:
        if g.group in tb: w[tb.index(g.group)]=g.weight/tot
        if g.group==nailg: nl=g.weight
    wts.append(w); nail.append(nl)
# what the hand hides of the sky from each point of itself
tris=[tuple(t.vertices) for t in me.loop_triangles]
bvh=BVHTree.FromPolygons([p[:] for p in pos],tris)
random.seed(1); ao=[]
for i,p in enumerate(pos):
    n=nor[i]; t=n.orthogonal().normalized(); b=n.cross(t); hit=0; N=32
    for k in range(N):
        u1=(k+random.random())/N; u2=random.random(); r=math.sqrt(u1); ph=6.2832*u2
        d=(t*(r*math.cos(ph))+b*(r*math.sin(ph))+n*math.sqrt(1-u1)).normalized()
        h=bvh.ray_cast(p+n*1.5,d,170)
        if h[0] is not None: hit+=1-h[3]/170*.6
    ao.append(1-hit/N)
# one vertex for each corner that has its own place in the picture
uvl=me.uv_layers.active.data; key={}; V=[]; idx=[]
for t in me.loop_triangles:
    for li,vi in zip(t.loops,t.vertices):
        uv=uvl[li].uv; k=(vi,round(uv.x,5),round(uv.y,5))
        if k not in key: key[k]=len(V); V.append((vi,uv.x,uv.y))
        idx.append(key[k])
us=[v[1] for v in V]; vs=[v[2] for v in V]
pad=0.004; u0,u1,v0,v1=min(us)-pad,max(us)+pad,min(vs)-pad,max(vs)+pad
print("VERTS",len(V),"TRIS",len(idx)//3,"uv box",u0,u1,v0,v1)
img=bpy.data.images.load(ASSETS+"/skins/young_caucasian_male/young_lightskinned_male_diffuse.png")
W_,H_=img.size; x0,x1,y0,y1=int(u0*W_),int(u1*W_)+1,int(v0*H_),int(v1*H_)+1
import numpy as np
px=np.array(img.pixels[:],dtype=np.float32).reshape(H_,W_,4)[y0:y1,x0:x1]
out=bpy.data.images.new("crop",x1-x0,y1-y0,alpha=False); out.pixels=px.flatten().tolist(); out.filepath_raw=WORK+"/skin.png"; out.file_format="PNG"; out.save()
print("TEX",x1-x0,y1-y0)
lo=[min(p[i] for p in pos) for i in range(3)]; hi=[max(p[i] for p in pos) for i in range(3)]
def q16(v,a,b): return max(0,min(65535,round((v-a)/(b-a)*65535)))
buf=bytearray()
for vi,uu,vv in V:
    p=pos[vi]; n=nor[vi]; w=wts[vi]
    buf+=struct.pack("<3H2H3b3BBBxx",q16(p.x,lo[0],hi[0]),q16(p.y,lo[1],hi[1]),q16(p.z,lo[2],hi[2]),q16(uu,x0/W_,x1/W_),q16(1-vv,1-y1/H_,1-y0/H_),
        *[max(-127,min(127,round(c*127))) for c in n],*[round(max(0,min(1,c))*255) for c in w],round(max(0,min(1,ao[vi]))*255),round(max(0,min(1,nail[vi]))*255))
ib=struct.pack("<%dH"%len(idx),*idx)
def P(name,tail=False):
    b=bones[name]; return (M@(delta[name]@(b.tail_local if tail else b.head_local)))
J=[P("finger1-1.R"),P("finger1-2.R"),P("finger1-3.R"),P("finger1-3.R",True)]
# the thumb's nail and pad, from the mesh
tipv=[i for i,v in enumerate(src.vertices) if wts[i][2]>.6]
nv=Vector((0,0,0))
for i in tipv:
    if nail[i]>.5: nv+=nor[i]
nv.normalize(); ax=(J[3]-J[2]).normalized(); nv=(nv-ax*nv.dot(ax)).normalized()
padp=[pos[i] for i in tipv if nor[i].dot(nv)<-.75 and (pos[i]-J[2]).dot(ax)>.45*(J[3]-J[2]).length]
pc=sum(padp,Vector((0,0,0)))/len(padp)
meta={"verts":len(V),"tris":len(idx)//3,"stride":20,"lo":lo,"hi":hi,"joints":[list(j) for j in J],"nail":list(nv),"pad":list(pc),
 "wrist":list(P("wrist.R")),"knuckles":[list(P("finger%d-1.R"%f)) for f in (2,3,4,5)],"tips":[list(P("finger%d-3.R"%f,True)) for f in (2,3,4,5)],"tex":[x1-x0,y1-y0]}
open(WORK+"/hand.json","w").write(json.dumps(meta))
open(WORK+"/hand.bin","wb").write(bytes(buf)+ib)
print("META",json.dumps(meta)[:900]); print("BYTES",len(buf)+len(ib), "ao range",min(ao),max(ao), "pad verts",len(padp))
