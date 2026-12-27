# Keeps the right hand and forearm of the person and throws the rest away.
import bpy, bmesh, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import WORK

base = bpy.data.objects["Human"]
keep = set(g.index for g in base.vertex_groups if g.name.endswith(".R") and g.name.startswith(("lowerarm", "wrist", "metacarpal", "finger")))
body = base.vertex_groups["body"].index
for m in list(base.modifiers):
    if m.type == "MASK": base.modifiers.remove(m)
bm = bmesh.new(); bm.from_mesh(base.data); dl = bm.verts.layers.deform.verify()
dead = []
for v in bm.verts:
    d = v[dl]; w = sum(val for g, val in d.items() if g in keep)
    if not (body in d and d[body] > 0.5 and w > 0.5): dead.append(v)
bmesh.ops.delete(bm, geom=dead, context="VERTS"); bm.to_mesh(base.data); bm.free()
print("hand:", len(base.data.vertices), "points,", len(base.data.polygons), "faces")
bpy.ops.wm.save_as_mainfile(filepath=WORK + "/hand.blend")
