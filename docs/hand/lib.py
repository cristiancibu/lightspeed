# The hand's bones and how they hold a phone: shared by fit.py and export.py, which run it in their own space.
#
# Everything is in the phone's points (about 6.05 to a millimetre, so 6050 to MakeHuman's metre), with x to the
# right, y up and z towards whoever looks: the page's own space with y turned over, so that a right hand stays a
# right hand. The phone's body is 433 by 905 by 52 with its screen at z = 0.
#
# A grip is 25 numbers: where the wrist is (3), how the hand is turned (a turn vector in degrees, 3), for each of
# the four fingers its three bends and its spread (16), how much the palm is cupped, and the wrist's two bends.
import bpy, math, json, random
from mathutils import Vector, Matrix
arm=bpy.data.objects["Human.rig"]; bones=arm.data.bones
def H(n): return bones[n].head_local.copy()
def T(n): return bones[n].tail_local.copy()
W=H("wrist.R"); K3=H("finger3-1.R"); K2=H("finger2-1.R"); K5=H("finger5-1.R")
u=(K3-W).normalized(); a=(K2-K5); a=(a-u*a.dot(u)).normalized()
tip=T("finger3-3.R"); n=tip-K3; n=(n-u*n.dot(u)-a*n.dot(a)).normalized()
order=[]
def walk(b):
    order.append(b.name)
    for c in b.children: walk(c)
walk(bones["wrist.R"])
def rot(point,axis,ang): return Matrix.Translation(point)@Matrix.Rotation(ang,4,axis)@Matrix.Translation(-point)
K=6050
FY=[345,460,573,674]; FX=[-5,-11,-7,5]
FU=Vector((.25,.62,.74)).normalized()
R0=Matrix((u,a,n)).transposed()
u0=Vector((-0.6,0.8,0)).normalized(); n0=Vector((0,0,1)); a0=n0.cross(u0)
if u0.cross(a0).dot(n0)*u.cross(a).dot(n)<0: a0=-a0
Rb=Matrix((u0,a0,n0)).transposed()@R0.inverted()
def box(p,r=0):  # distance to the phone, a box with round corners in its face
    q=Vector((abs(p.x-225)-216.5,abs(p.y+460)-452,abs(p.z+27)-26))
    e=Vector((q.x+84,q.y+84)); side=Vector((max(e.x,0),max(e.y,0))).length+min(max(e.x,e.y),0)-84
    w=Vector((max(side,0),max(q.z,0))).length+min(max(side,q.z),0)
    return w
def fk(x):
    # x: wrist xyz, rotvec xyz (deg), per finger: mcp, pip, dip, spread ; cup x2
    delta={}
    for name in order:
        L=Matrix.Identity(4)
        if name.startswith("finger") and name[6] in "2345":
            f=int(name[6])-2; j=int(name[8]); d=(T(name)-H(name)).normalized(); k=d.cross(n).normalized()
            L=rot(H(name),k,math.radians(x[6+f*4+j-1]))
            if j==1: L=rot(H(name),n,math.radians(x[6+f*4+3]))@L
        if name.startswith("metacarpal"):
            i=int(name[10]); d=(T(name)-H(name)).normalized(); k=d.cross(n).normalized(); L=rot(H(name),k,math.radians(x[22]*[0,-.3,.0,.6,1][i]))
        if name=="wrist.R": L=rot(W,a,math.radians(x[23]))@rot(W,n,math.radians(x[24]))
        p=bones[name].parent
        delta[name]=delta.get(p.name,Matrix.Identity(4))@L
    rv=Vector((x[3],x[4],x[5])); ang=math.radians(rv.length)
    Rr=Matrix.Rotation(ang,3,rv.normalized()) if ang>1e-9 else Matrix.Identity(3)
    M=Matrix.Translation(Vector(x[0:3]))@(Rr@Rb).to_4x4()@Matrix.Scale(K*SC,4)@Matrix.Translation(-W)
    return delta,M
SC=1.0
LIM=[(-15,80),(0,105),(0,65),(-14,14)]
def cost(x,verbose=False):
    delta,M=fk(x); c=0; parts={}
    def P(name,tail=False,t=None):
        b=bones[name]; D=delta[name]
        if t is None: p=b.tail_local if tail else b.head_local
        else: p=b.head_local.lerp(b.tail_local,t)
        return M@(D@p)
    tipc=0;dirc=0;pen=0;lim=0
    for f in range(4):
        nm="finger%d-3.R"%(f+2)
        tp=P(nm,True); tgt=Vector((FX[f]-2,-FY[f],-14))
        tipc+=(tp-tgt).length_squared*3
        mp=P('finger%d-2.R'%(f+2),t=.6); tipc+=(box(mp)-48)**2*1.5
        pp=P('finger%d-1.R'%(f+2),t=.7); tipc+=max(0,box(pp)-75)**2*.6
        d=(tp-P(nm)).normalized(); dirc+=(1-d.dot(FU))*5000
        for j,r in ((1,52),(2,46),(3,40)):
            for t in (0,.25,.5,.75,1):
                if j==3 and t>.6: continue
                p=P("finger%d-%d.R"%(f+2,j),t=t); dd=box(p)
                if dd<r: pen+=(r-dd)**2
        for j in range(4):
            v=x[6+f*4+j]; lo,hi=LIM[j]
            if v<lo: lim+=(lo-v)**2*40
            if v>hi: lim+=(v-hi)**2*40
        # the last joint bends about two thirds as much as the one before
        lim+=(x[6+f*4+2]-.55*x[6+f*4+1])**2*.6
    for nm,t,r in (("metacarpal1.R",.5,75),("metacarpal2.R",.5,75),("metacarpal3.R",.5,75),("metacarpal4.R",.5,75),("wrist.R",0,95),("metacarpal1.R",1,70),("metacarpal4.R",1,62),("finger1-1.R",0,70)):
        p=P(nm,t=t); dd=box(p)
        if dd<r: pen+=(r-dd)**2
    wp=P("wrist.R"); wr=(Vector((wp.x,wp.y))-Vector((455,-1085))).length_squared*.5 + max(0,-wp.z-260)**2 + max(0,wp.z+70)**2*3
    el=M@H("lowerarm02.R"); fd=(el-wp).normalized(); wr+=(1-fd.dot(Vector((.47,-.88,-.08)).normalized()))*40000
    lim+=max(0,abs(x[23])-45)**2*40+max(0,abs(x[24])-25)**2*40+(x[23]**2+x[24]**2)*.3
    # the palm faces whoever looks
    pn=(M.to_3x3()@(delta["wrist.R"].to_3x3()@n)).normalized(); wr+=max(0,.75-pn.z)*30000
    cm=P("finger1-1.R"); th=max(0,box(cm)-95)**2*1.0+max(0,cm.x-520)**2
    # neighbours stay together
    for f in range(3): lim+=(x[6+f*4]-x[6+f*4+4])**2*.3+(x[6+f*4+1]-x[6+f*4+5])**2*.3
    lim+=max(0,abs(x[22])-20)**2*40
    c=tipc+dirc+pen*4+lim+wr+th
    if verbose: print("tip",round(tipc),"dir",round(dirc),"pen",round(pen),"lim",round(lim),"wrist",round(wr),wp[:],"thumb",round(th),cm[:])
    return c
