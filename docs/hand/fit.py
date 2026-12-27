# Looks for the grip: tries small changes at random and keeps the ones that make it better, from four starts.
# It starts from the grip in grip.json, and writes the best it found back there.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import HERE
exec(open(HERE + "/lib.py").read())
random.seed(3)
best=None
X0=json.load(open(HERE+'/grip.json'))
for start in range(4):
    x=list(X0) if start<2 else [470+random.uniform(-80,80),-1060+random.uniform(-60,60),-140+random.uniform(-60,40),random.uniform(-25,25),random.uniform(-25,25),random.uniform(-25,25)]+[40,70,40,0]*4+[0,0,0]
    c=cost(x); step=[30,30,30,8,8,8]+[8,8,8,3]*4+[4,6,5]; s=1.0
    for it in range(int(os.environ.get("FIT_STEPS","14000"))):
        y=list(x); 
        for i in random.sample(range(25),random.choice((1,2,3,6))): y[i]+=random.gauss(0,step[i]*s)
        cy=cost(y)
        if cy<c: x,c=y,cy; s=min(1.5,s*1.1)
        else: s=max(.02,s*.995)
    print("start",start,"cost",round(c))
    if best is None or c<best[0]: best=(c,x)
c,x=best; cost(x,True)
print("X",[round(v,2) for v in x])
json.dump(x,open(HERE+"/grip.json","w"))
