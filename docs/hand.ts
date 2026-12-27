// A hand that holds the phone and taps it with its thumb.
//
// The phone is flat: an app in a frame, under a picture. The hand is a small 3D scene on a see-through canvas over it, in
// the phone's own points, with the screen at depth 0. The scene knows where the phone is and leaves it out, so the palm is
// hidden behind it, the fingertips hook its left edge, and the thumb and its shadow fall on it.
//
// The grip is the one people really use with one hand: the phone's edges are clamped between the fingertips and the ball
// of the thumb, the palm covers the lower right of the back, and the thumb rests along the right edge until it is needed.
// A distance function describes the flesh, so there is no model to load, and the skin is shaded as skin: light bleeds red
// into its shadows, it has creases where it folds, and its shine is broken by its grain.

type V = [number, number, number]
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const sub = (a: V, b: V): V => add(a, b, -1)
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross3 = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const long = (a: V) => Math.hypot(...a)
const unit = (a: V) => add([0, 0, 0], a, 1 / (long(a) || 1))
const blend = (a: V, b: V, k: number): V => add(add([0, 0, 0], a, 1 - k), b, k)
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
/** 0 at `a`, 1 at `b`, and smooth between. */
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

/** The part of the space around the phone that the canvas shows: left, top, width, height, in points. */
export const VIEW = [-120, 40, 840, 1460] as const
/** Skin to choose from, as colours of the screen. */
export const SKIN = { fair: [0.93, 0.76, 0.66], light: [0.86, 0.66, 0.54], tan: [0.74, 0.53, 0.4], brown: [0.55, 0.37, 0.27], deep: [0.36, 0.24, 0.18] } satisfies Record<string, V>
/** The thumb's bones: from the wrist to the knuckle, the first bone, and the last one as far as the middle of its pad. */
const BONES = [235, 160, 96] as const
/** Where the thumb's base is when the hand is at ease, and where the middle of its pad then rests on the phone's edge. */
const HOME: V = [522, 842, -30]
const REST: V = [482, 362, 9]
/** How far the palm may move along the phone to help the thumb, and how far it turns as it does, in radians. */
const TRAVEL = 150
const TURN = 0.1

/** A direction turned in the plane of the screen: anticlockwise for whoever looks at it. */
const turned = (a: V, by: number): V => [a[0] * Math.cos(by) + a[1] * Math.sin(by), -a[0] * Math.sin(by) + a[1] * Math.cos(by), a[2]]

/**
 * Where the palm would best be for a pad at `tip`: how far along the phone from its place at ease. The thumb sweeps from
 * its base like a wiper and stretches for what is far; only when that is not enough does the palm shift, and it comes
 * back down for what is so near that the thumb would have to fold up.
 */
export function settle(tip: V) {
  if (tip[0] > 462) return 0
  // What is by the thumb's own edge of the phone can't be reached by folding: the thumb stays long for it, and the hand goes down.
  const [far, near, easy] = [0.95 * (BONES[0] + BONES[1] + BONES[2]), 305 + 130 * ease(330, 450, tip[0]), 420]
  const across = (tip[0] - HOME[0]) ** 2 + (tip[2] - HOME[2]) ** 2
  // Where the base would be for a pad at a distance, under it.
  const under = (gap: number) => tip[1] + Math.sqrt(Math.max(gap * gap - across, 150 ** 2)) - HOME[1]
  // A hand gives a little to whatever its thumb does: part of the way to where the thumb would be at its ease.
  let shift = clamp(under(easy) * 0.4, -45, 45)
  const gap = Math.hypot(tip[1] - HOME[1] - shift, Math.sqrt(across))
  if (gap > far) shift = under(far)
  if (gap < near) shift = under(near)
  return clamp(shift, -TRAVEL * 1.6, TRAVEL * 1.5)
}

/**
 * The thumb for a pad at `tip`, when the palm has moved `shift` along the phone: its four points (the base at the wrist,
 * the knuckle, the joint and the pad), the axes of its last bone (along it, across the nail, out of the nail), the way
 * its first bone points and where that bone's back faces, and how bent it is, from 0 to 1.
 */
export function reach(tip: V, shift: number) {
  const over = ease(470, 400, tip[0]) // 0 beside the phone, 1 over its screen.
  const turn = clamp(-shift / TRAVEL, -1.2, 1.2) * TURN
  const base = add(HOME, [0, shift, 0])
  const rest = turned(unit([14, -240, 40]), turn)
  // Seen from the front a thumb is straight: its joints only bend towards its pad. So for what is near it does not
  // fold sideways: the bone from the wrist swings round like a wiper to point at the pad, and rises from the palm, so
  // that the knuckle comes towards whoever looks and the rest goes back down to the glass.
  const flat: V = [tip[0] - base[0], tip[1] - base[1], 0]
  const way = unit(flat)
  const rise = tip[2] - base[2]
  const gap = Math.hypot(long(flat), rise)
  // From the knuckle to the pad: the further the pad, the straighter the joint between them.
  const span = clamp(216 + 37 * ease(280, 465, gap), Math.abs(gap - BONES[0]) + 1, BONES[1] + BONES[2] - 3)
  const bend = Math.acos(clamp((BONES[0] ** 2 + gap * gap - span * span) / (2 * BONES[0] * gap), -1, 1))
  // It rises towards whoever looks, and goes to the thumb's own side, where the knuckle has room: the more so the
  // nearer the pad, until the thumb is hooked the way it is over a keyboard.
  const near = ease(430, 300, gap)
  const out = unit(add([0, 0, 0.9 - 0.5 * near], [-way[1], way[0], 0], 0.35 + 0.75 * near))
  const to = unit([flat[0], flat[1], rise])
  const up = unit(add(out, to, -dot(out, to)))
  const lift = Math.min(1.05, bend)
  const swung = add(add([0, 0, 0], to, Math.cos(lift)), up, Math.sin(lift))
  let knuckle = add(base, unit(blend(rest, swung, over)), BONES[0])
  for (let i = 0; i < 3; i++) {
    knuckle[2] = Math.max(knuckle[2], 11 + 39 * ease(486, 440, knuckle[0]))
    // The last joint bends some seventy degrees and no further, as a thumb's does: what is left of a fold is the
    // knuckle's to make. And the thumb is no longer than its bones.
    const left = long(sub(tip, knuckle))
    if (left < 214) knuckle[2] += 214 - left
    else if (left > BONES[1] + BONES[2] - 3) knuckle = add(knuckle, unit(sub(tip, knuckle)), left - (BONES[1] + BONES[2] - 3))
    knuckle = add(base, unit(sub(knuckle, base)), BONES[0])
  }
  const span2 = sub(tip, knuckle)
  const d = Math.min(long(span2), BONES[1] + BONES[2] - 1)
  const on = unit(span2)
  // The joint sticks out of the back of the thumb: to the side while it rests, and while it taps the same way as
  // the knuckle went, so that a thumb bent for something near is hooked.
  const pole = unit(blend([0.85, 0, 0.5], out, over))
  const along = (BONES[1] ** 2 - BONES[2] ** 2 + d * d) / (2 * d)
  const off = Math.sqrt(Math.max(0, BONES[1] ** 2 - along * along))
  const joint = add(add(knuckle, on, along), unit(add(pole, on, -dot(pole, on))), off)
  const end = add(knuckle, on, d)
  const u = unit(sub(end, joint))
  const first = unit(sub(joint, knuckle))
  // The nail is on the outside of the bend, and where there is none, on the side the joint would go to.
  const n = unit(add(add(first, u, -dot(first, u)), unit(add(pole, u, -dot(pole, u))), 0.15))
  const v = cross3(u, n)
  // The skin between the thumb and the hand runs from the knuckle to the phone's edge, some way above the base:
  // it lies against that edge however the hand has turned.
  const web: V = [444, base[1] - 212, 0]
  return { web, joints: [base, knuckle, joint, end], axes: [u, v, n, first, unit(cross3(v, first))], curl: clamp((1 - dot(first, u)) * 2.2, 0, 1), turn }
}

const shader = `#version 300 es
precision highp float;
uniform vec2 size; uniform vec4 view; uniform vec3 thumb[4], ax[5], skin, web; uniform vec4 sway; uniform float hook, dark, press, curl, girth;
out vec4 ink;
const vec3 EYE=vec3(225.,560.,2600.), KEY=normalize(vec3(-.38,-.48,.79)), FILL=normalize(vec3(.6,.2,.78));
// The four fingers: where their last joints are, how big they are, and the axes of their last bones.
// They come from behind and below, and lie against the phone's edge with their nails turned away.
const vec4 FY=vec4(300.,400.,498.,586.), FX=vec4(-5.,-11.,-7.,5.), FS=vec4(1.06,1.11,1.05,.91);
const vec3 FU=normalize(vec3(.25,-.62,.74)), FN=normalize(vec3(-.8,-.2,-.55)-FU*dot(vec3(-.8,-.2,-.55),FU)), FV=cross(FU,FN), FD=vec3(-30.,43.,-66.), WRIST=vec3(418.,975.,-82.), ARM=normalize(vec3(.40,.914,-.06)), ARX=normalize(vec3(.914,-.40,0.));

float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.);
  return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z); }
float bone(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-mix(r,s,h); }
// The same with a round end of its own size at each joint, and no edge where the ends begin: for bones that taper a lot.
float cone(vec3 p, vec3 a, vec3 b, float r, float s){
  vec3 c=b-a, q=p-a; float l2=dot(c,c), rr=r-s, a2=max(l2-rr*rr,1e-3), il2=1./l2, y=dot(q,c), z=y-l2; vec3 xv=q*l2-c*y;
  float x2=dot(xv,xv), y2=y*y*l2, z2=z*z*l2, k=sign(rr)*rr*rr*x2;
  if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-s;
  if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r;
  return (sqrt(x2*a2*il2)+y*rr)*il2-r; }
// A bone that is slimmer between its joints.
float shaft(vec3 p, vec3 a, vec3 b, float r, float s, float waist){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-mix(r,s,h)+waist*4.*h*(1.-h); }
float dot2(vec3 v){ return dot(v,v); }
// How far a point is from a flat triangle.
float sheet(vec3 p, vec3 a, vec3 b, vec3 c){
  vec3 ba=b-a, pa=p-a, cb=c-b, pb=p-b, ac=a-c, pc=p-c, nor=cross(ba,ac);
  return sqrt(sign(dot(cross(ba,nor),pa))+sign(dot(cross(cb,nor),pb))+sign(dot(cross(ac,nor),pc))<2.
    ? min(min(dot2(ba*clamp(dot(ba,pa)/dot2(ba),0.,1.)-pa),dot2(cb*clamp(dot(cb,pb)/dot2(cb),0.,1.)-pb)),dot2(ac*clamp(dot(ac,pc)/dot2(ac),0.,1.)-pc))
    : dot(nor,pa)*dot(nor,pa)/max(dot2(nor),1e-3)); }
float melt(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float phone(vec3 p){ vec3 q=abs(p-vec3(225.,460.,-27.))-vec3(217.,452.,26.); float r=84.; vec2 e=q.xy+r; float side=length(max(e,0.))+min(max(e.x,e.y),0.)-r; vec2 w=vec2(side,q.z)+9.; return length(max(w,0.))+min(max(w.x,w.y),0.)-9.; }
// The last bone of a finger in its own axes: x along it, y across, z out of the nail. L reaches the middle of the pad, w is half its width.
float last(vec3 l, float L, float w){
  float h=clamp(l.x/L,0.,1.), wy=w*(1.-.15*h*h), up=w*mix(.92,.60,h), dn=w*(mix(.92,.72,h)+.07*exp(-pow((h-.7)*2.6,2.)));
  vec3 q=vec3(l.x-L*h,l.y,l.z); float zz=mix(dn,up,smoothstep(-.4*w,.4*w,q.z));
  return (length(vec3(q.x/(.95*w),q.y/wy,q.z/zz))-1.)*min(wy,zz)*.9; }
float finger(vec3 q, float x, float y, float s){
  vec3 D=FD+vec3(x,y,0.), r=q-D, P=D+vec3(110.,50.,-45.);
  float d=last(vec3(dot(r,FU),dot(r,FV),dot(r,FN)),70.*s,36.*s);
  d=melt(d,shaft(q,P,D,40.*s,37.*s,2.5),13.);
  return melt(d,bone(q,P+vec3(150.,60.,-14.),P,46.*s,43.*s),20.); }
float digits(vec3 q){ vec3 b=abs(q-vec3(100.,515.,-63.))-vec3(190.,285.,125.); float far=max(b.x,max(b.y,b.z)); if(far>46.) return far; float d=1e3; for(int i=0;i<4;i++) d=min(d,finger(q,FX[i],FY[i],FS[i])); return d; }
// beside: how far inside the phone's outline the point is, seen from the front.
float thumbs(vec3 p, float beside){
  float far=bone(p,thumb[0],thumb[3],girth,girth); if(far>64.) return far;
  vec3 r=p-thumb[2], e=p-thumb[1];
  float d=last(vec3(dot(r,ax[0]),dot(r,ax[1]),dot(r,ax[2])),96.,44.);
  // The first bone is wider than it is thick, as the last one is. The bones meet at their own size, with next to no
  // melting, so that no joint swells as it bends: only the knuckle stands out, and always by as much.
  d=melt(d,cone(vec3(dot(e,ax[3]),dot(e,ax[1]),dot(e,ax[4])*1.09),vec3(0.),vec3(length(thumb[2]-thumb[1]),0.,0.),48.,44.)*.92,10.);
  // One straight bone from the wrist to the knuckle, wide where it leaves the wrist, and the skin and muscle that
  // join it to the hand: a thumb is not a rod of its own.
  // That skin is beside the phone and never over its face.
  float m=melt(cone(p,thumb[0],thumb[1],86.,48.),max(sheet(p,thumb[0],thumb[1],web)-28.,beside),40.);
  // It goes some way up the thumb's first bone too.
  m=melt(m,max(sheet(p,thumb[1],web,mix(thumb[1],thumb[2],.5))-20.,beside),30.);
  return melt(d,m,12.); }
float thumbs(vec3 p){ return thumbs(p,-2.-phone(vec3(p.xy,min(p.z,-27.)))); }
float palm(vec3 q){
  if(q.y<290.) return 337.-q.y;
  vec3 b=abs(q-vec3(250.,577.,-125.))-vec3(138.,190.,26.); float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-50.;
  // The heel: the little finger's side, and the base of the thumb's ball.
  d=melt(d,bone(q,vec3(180.,757.,-112.),vec3(306.,917.,-118.),98.,108.),90.);
  d=melt(d,bone(q,vec3(476.,796.,-82.),vec3(480.,907.,-110.),60.,102.),80.);
  // The wrist and the arm are wider than they are deep.
  vec3 w=q; w.z=(w.z+82.)*1.5-82.;
  return melt(d,bone(w,WRIST,WRIST+ARM*1300.,120.,232.)*.66,80.); }
// A point as the palm has it: the palm shifts along the phone and turns about the thumb's base.
vec3 inhand(vec3 p){ vec2 o=p.xy-sway.xy; return vec3(522.+o.x*sway.z-o.y*sway.w,842.+o.x*sway.w+o.y*sway.z,p.z); }
float flesh(vec3 p){ vec3 q=inhand(p);
  // The palm stays behind the phone, whatever its size.
  float back=-2.-phone(vec3(p.xy,min(p.z,-27.))), d=max(palm(q),back), t=thumbs(p,back);
  // Nor does it show beside the phone above the thumb's base, however the hand has turned.
  d=max(d,p.x-438.-320.*smoothstep(sway.y-150.,sway.y-10.,p.y));
  // Where the palm melts into the thumb it is still behind the phone: only the thumb itself comes over its face.
  d=min(t,max(melt(d,t,60.),back));
  return melt(d,digits(p-vec3(0.,hook,0.)),26.)+1.6*sin(q.x*.031+q.y*.017)*sin(q.y*.027-q.z*.021+1.3); }
// The skin gives way to the phone.
float hand(vec3 p){ return max(flesh(p),-.3-phone(p)); }
vec3 normal(vec3 p){ vec2 e=vec2(1.,-1.); return normalize(e.xyy*hand(p+e.xyy)+e.yyx*hand(p+e.yyx)+e.yxy*hand(p+e.yxy)+e.xxx*hand(p+e.xxx)); }
// What stands in front of the glass, for its shadow there.
float front(vec3 p){ return min(thumbs(p),digits(p-vec3(0.,hook,0.))); }
float shade(vec3 p, vec3 l, float far){ float s=1., t=6.; for(int i=0;i<16;i++){ float d=hand(p+l*t); s=min(s,7.*d/t); t+=clamp(d,8.,48.); if(s<.01||t>far) break; } return smoothstep(0.,1.,clamp(s,0.,1.)); }
float fold(float x, float w){ x/=w; return exp(-x*x); }
// A point in the axes of the last bone of the finger nearest to it, and that finger's size.
vec4 nearest(vec3 p){ vec4 l=vec4(0.); float best=1e9; for(int i=0;i<4;i++){ vec3 e=p-FD-vec3(FX[i],FY[i]+hook,0.); float a=dot(e,FU), d=length(e-FU*clamp(a,0.,70.)); if(d<best){ best=d; l=vec4(a,dot(e,FV),dot(e,FN),FS[i]); } } return l; }
// The skin's relief, in points: its grain, the folds over joints and the creases under them.
float relief(vec3 p){
  vec3 q=inhand(p);
  vec3 r=p-thumb[2]; float a=dot(r,ax[0]), b=dot(r,ax[1]), c=dot(r,ax[2]);
  // The skin's grain belongs to the bone under it: on the thumb it goes where the thumb's bones go.
  vec3 e=p-thumb[1], k=vec3(dot(e,ax[3]),dot(e,ax[1]),dot(e,ax[4])), s=q;
  s=mix(s,k+vec3(300.,40.,90.),smoothstep(78.,50.,length(k-vec3(clamp(k.x,0.,160.),0.,0.))));
  s=mix(s,vec3(a,b,c)+vec3(520.,40.,90.),smoothstep(72.,46.,length(vec3(a-clamp(a,0.,110.),b,c))));
  float w=noise(s*.05)*6.2832;
  float g=min(min(abs(sin(dot(s,vec3(.56,.31,.19))+w)),abs(sin(dot(s,vec3(-.28,.54,.25))+w*1.3))),abs(sin(dot(s,vec3(.13,-.25,.59))-w)));
  float h=.34*smoothstep(0.,.5,g);
  // Over the thumb's joint, folds that stretch flat as it bends, and the crease under it.
  float wob=3.*noise(vec3(a,b,c)*.07)-1.5;
  // Each of the thumb's folds stays at its own joint: none of them reaches the palm as the thumb goes over it.
  float by=smoothstep(64.,46.,length(vec3(a,b,c)));
  h-=by*smoothstep(4.,26.,c)*smoothstep(44.,20.,abs(b))*(1.-.8*curl)*.8*(fold(a+17.+b*b/170.+wob,1.4)+1.6*fold(a+6.+b*b/400.-wob,1.6)+1.4*fold(a-5.-b*b/400.+wob,1.6)+.9*fold(a-16.-b*b/170.-wob,1.4)+.5*fold(a+11.+wob*1.5,1.)+.5*fold(a-11.-wob*1.5,1.));
  // Fine lines run across the back of the thumb.
  h-=.25*smoothstep(0.,22.,c)*pow(.5+.5*sin(a*.8+wob*2.),6.)*smoothstep(58.,42.,length(vec3(a-clamp(a,-20.,50.),b,c)));
  h-=by*smoothstep(-4.,-22.,c)*smoothstep(62.,40.,abs(b))*fold(a+2.,1.8);
  // The same at its knuckle.
  a=k.x; b=k.y; c=k.z;
  by=smoothstep(70.,50.,length(k));
  h-=by*smoothstep(6.,28.,c)*smoothstep(46.,22.,abs(b))*(.5*fold(a+8.+b*b/300.,2.)+.6*fold(a-4.-b*b/300.,2.));
  h-=by*smoothstep(-6.,-26.,c)*smoothstep(66.,42.,abs(b))*.8*fold(a-2.,2.);
  // And at the last joint of the nearest finger.
  vec4 l=nearest(p);
  h-=smoothstep(4.,20.,l.z)*smoothstep(34.,16.,abs(l.y))*.5*(fold(l.x+6.,1.5)+fold(l.x-5.,1.5));
  h-=smoothstep(-2.,-16.,l.z)*1.4*fold(l.x-3.,1.7);
  // Two creases across the wrist, and one down the heel of the palm.
  // They are the palm's own: they stop short of the thumb, wherever it has swung to, and at the sides of the wrist.
  vec3 mc=thumb[1]-thumb[0], mp=p-thumb[0];
  float mh=clamp(dot(mp,mc)/dot(mc,mc),0.,1.), own=smoothstep(4.,26.,length(mp-mc*mh)-mix(86.,48.,mh));
  float t=dot(q-WRIST,ARM)+2.5*sin(q.x*.04)+3.*noise(q*.02), u=dot(q-WRIST,ARX);
  h-=own*smoothstep(118.,84.,abs(u))*(1.1*fold(t+34.,2.)+.7*fold(t+15.+3.*sin(q.x*.11),1.8))*(.6+.6*noise(q*.03));
  h-=own*fold(q.x-398.-(q.y-860.)*.1-6.*sin(q.y*.03),2.6)*smoothstep(740.,790.,q.y)*smoothstep(948.,912.,q.y);
  // Two tendons stand out a little above the wrist.
  h+=(1.6*fold(u+14.,13.)+1.1*fold(u-34.,11.))*smoothstep(-70.,10.,t)*smoothstep(330.,60.,t);
  return h; }
// How a rough surface shines: the share of its facets that face halfway between the light and the eye.
float gloss(float ndh, float rough){ float a=rough*rough, a2=a*a, k=ndh*ndh*(a2-1.)+1.; return a2/(3.1416*k*k); }

vec4 shot(vec2 f){
  vec2 at=view.xy+vec2(f.x,size.y-f.y)/size*view.zw;
  vec3 dir=normalize(vec3(at,0.)-EYE); float t=(EYE.z-430.)/-dir.z; vec3 p; float d; bool hit=false; float near=1e3, best=t, cover=1., px=view.z/size.x;
  for(int i=0;i<140;i++){ p=EYE+dir*t; d=hand(p); if(d<near){near=d;best=t;} if(d<.3){hit=true;break;} t+=max(d*.9,1.2); if(p.z<-430.) break; }
  // A ray that only just misses is part of the edge, which makes it smooth.
  if(!hit&&near<px){ hit=true; t=best; p=EYE+dir*t; cover=1.-near/px; }
  // Where the phone comes first, there is only the hand's shadow on it.
  float glass=EYE.z/-dir.z; vec4 under=vec4(0.); vec3 g=EYE+dir*glass; float rim=phone(vec3(g.xy,-20.));
  if(rim<0.){
    // A lit screen shows no shadow: only a little dimming right under what touches it, a touch towards the light's far side.
    float c=clamp(front(g+vec3(-10.,-12.,0.))/46.,0.,1.);
    under=vec4(0.,0.,0.,(1.-c)*(1.-c)*.26*smoothstep(0.,-3.,rim)); if(!hit||t>glass) return under; }
  if(!hit) return vec4(0.);

  vec3 n=normal(p), v=-dir, q=inhand(p);
  // Which part this is: the thumb, a finger, or the palm and the arm.
  float dt=thumbs(p), df=digits(p-vec3(0.,hook,0.)), dp=palm(q), m=min(dt,min(df,dp));
  // Towards the wrist the thumb is the palm's and the arm's, in its colour too.
  float T=clamp(1.-(dt-m)/40.,0.,1.)*smoothstep(1.05,.5,dot(p-thumb[1],thumb[0]-thumb[1])/dot(thumb[0]-thumb[1],thumb[0]-thumb[1]));
  float F=clamp(1.-(df-m)/30.,0.,1.)*(1.-T);
  vec3 r=p-thumb[2], lt=vec3(dot(r,ax[0]),dot(r,ax[1]),dot(r,ax[2])); vec4 near4=nearest(p); vec3 lf=near4.xyz; float fs=near4.w;
  // The back of a finger is darker than its pad, and the palm is the palest and the pinkest.
  vec3 wr=normalize(thumb[0]-thumb[1]);
  float back=T*smoothstep(-.25,.45,dot(n,normalize(mix(ax[2],vec3(.92,0.,-.38),smoothstep(0.,140.,dot(p-thumb[1],wr))))))+F*smoothstep(-.25,.45,dot(n,FN));
  float al=dot(q-WRIST,ARM), ac=dot(q-WRIST,ARX);
  float arm=(1.-T)*(1.-F)*smoothstep(-70.,150.,al);
  vec3 tone=pow(skin,vec3(2.2)), pale=pow(mix(skin,vec3(.95,.74,.66),.45),vec3(2.2)), inner=pow(mix(skin,vec3(.93,.77,.67),.3),vec3(2.2));
  vec3 base=mix(mix(pale,inner,arm),tone,back);
  // Blood shows at the joints, in the pads and at the heel of the palm.
  float h0=relief(p), crease=clamp(-h0*.5,0.,1.);
  float joint=T*back*(exp(-dot(r,r)/2200.)+exp(-dot(p-thumb[1],p-thumb[1])/3200.))*1.3+F*back*exp(-dot(lf,lf)/1500.);
  float pad=(1.-back)*(1.-arm)*(.3+.5*noise(q*.013))+T*(1.-back)*smoothstep(26.,98.,lt.x)*(.3+.4*press)+F*smoothstep(10.,60.,lf.x)*.5;
  base=mix(base,base*vec3(1.06,.78,.74),clamp(joint*.45+pad*.5,0.,.75));
  // No skin is one colour: it is mottled, and veins show through at the wrist.
  float mo=noise(q*.022), mo2=noise(q*.06+7.);
  base*=1.+(mo-.5)*vec3(.16,.02,-.04)+(mo2-.5)*.07;
  float vein=(smoothstep(9.,0.,abs(ac+34.-al*.07-11.*sin(al*.021)))+.7*smoothstep(8.,0.,abs(ac-44.+al*.05+9.*sin(al*.027+1.))))*smoothstep(-90.,20.,al);
  base=mix(base,base*vec3(.80,.92,.98),.22*vein*(1.-T)*(1.-F));
  base*=1.-crease*vec3(.22,.34,.36);

  // The grain turns the surface a little, more for its shine than for the light that goes into the skin.
  vec2 e=vec2(1.,-1.)*.9; vec3 gr=(e.xyy*relief(p+e.xyy)+e.yyx*relief(p+e.yyx)+e.yxy*relief(p+e.yxy)+e.xxx*relief(p+e.xxx))/3.6;
  gr-=n*dot(gr,n); vec3 nb=normalize(n-gr), nd=normalize(n-gr*.55);

  // The nail: flatter and glossier than skin, pink over its bed, with a pale moon and a white edge.
  vec2 k=vec2((lt.x-94.)/41.,lt.y/34.); vec3 nu=ax[2]; float on=T*smoothstep(62.,46.,abs(lt.z-22.));
  if(F>T){ k=vec2((lf.x-68.*fs)/(31.*fs),lf.y/(29.*fs)); nu=FN; on=F; }
  float oval=pow(pow(abs(k.x),3.)+pow(abs(k.y),3.),1./3.), up=dot(n,nu);
  float nail=smoothstep(1.03,.95,oval)*smoothstep(.12,.38,up)*on;
  vec3 plate=mix(tone,pale,.7)*vec3(1.16,.98,.97);
  plate=mix(plate,vec3(.80,.72,.68),smoothstep(.36,.2,length(vec2((k.x+1.)*1.25,k.y*.85)))*.3);
  plate=mix(plate,vec3(.84,.70,.64),T*press*.45*smoothstep(.9,.2,oval));
  plate=mix(plate,vec3(.80,.76,.70),smoothstep(.86,.94,k.x)*.7);
  base=mix(base,plate,nail);
  // Skin folds over its sides and its root.
  base*=1.-.3*smoothstep(.09,0.,abs(oval-1.04))*smoothstep(.12,.38,up)*on;
  nb=normalize(mix(nb,normalize(mix(n,nu,.3)),nail)); nd=normalize(mix(nd,normalize(mix(n,nu,.3)),nail));
  float rough=mix(.46+.1*mo2,.2,nail), f0=mix(.028,.05,nail);

  float ao=1.; for(int i=1;i<4;i++){ float s=float(i)*14.; ao-=max(0.,s-min(hand(p+n*s),phone(p+n*s)+2.))*.034/float(i); } ao=clamp(ao,.08,1.);
  float sun=shade(p+n*4.,KEY,380.);
  // The phone's own shadow on what is beside it and behind it.
  { vec3 s=p+KEY*((2.-p.z)/KEY.z); sun*=mix(1.,mix(.14,1.,smoothstep(-40.,60.,phone(vec3(s.xy,-20.)))),smoothstep(6.,-24.,p.z)); }
  // Light spreads under the skin, red the furthest: it wraps round the form, and shadows have a red edge.
  float ndl=dot(nd,KEY); vec3 wrap=vec3(.46,.24,.13);
  vec3 lit=clamp((ndl+wrap)/(1.+wrap),0.,1.)*pow(vec3(sun),vec3(.55,.9,1.05))*vec3(1.,.97,.93)*mix(1.12,1.,dark);
  lit+=clamp((dot(nd,FILL)+.55)/1.55,0.,1.)*vec3(.86,.92,1.)*mix(.10,.07,dark)*mix(.5,1.,ao);
  lit+=mix(vec3(.92,.86,.80),vec3(1.,.97,.94),.5-.5*n.y)*mix(.24,.17,dark)*pow(vec3(ao),vec3(.7,1.05,1.25));
  // The screen lights what is near it.
  float lamp=smoothstep(70.,-20.,max(abs(p.x-225.)-201.,abs(p.y-460.)-437.))*exp(-max(p.z,0.)/90.)*clamp(.45-n.z*.55,0.,1.);
  lit+=vec3(.92,.96,1.)*lamp*mix(.22,.03,dark)*ao;
  vec3 c=base*lit;
  // Through thin flesh, light comes out red.
  float thin=smoothstep(-20.,-3.,hand(p-n*24.));
  c+=tone*vec3(1.,.28,.14)*thin*clamp(.3-ndl,0.,1.)*.5*sun*(1.-nail);
  // Its shine is white, and broken by the grain.
  vec3 hv=normalize(KEY+v); float ndh=max(dot(nb,hv),0.), fr=f0+(1.-f0)*pow(1.-max(dot(v,hv),0.),5.);
  c+=vec3(1.,.97,.92)*(gloss(ndh,rough+.06)*.7+gloss(ndh,rough*.72)*.3)*fr*max(dot(nb,KEY),0.)*sun*mix(.55,1.6,nail)*(.6+.8*mo2)*1.15;
  hv=normalize(FILL+v); ndh=max(dot(nb,hv),0.);
  c+=vec3(.9,.95,1.)*gloss(ndh,rough)*f0*max(dot(nb,FILL),0.)*ao*.5;
  c+=vec3(.8,.9,1.)*pow(1.-max(dot(n,v),0.),4.)*mix(0.,.16,dark)*ao*ao;
  c=pow(c/pow(1.+pow(c,vec3(4.)),vec3(.25)),vec3(1./2.2));
  // It goes out of sight below.
  float a=cover*smoothstep(view.y+view.w,view.y+view.w-50.,at.y);
  return vec4(c,1.)*a+under*(1.-a);
}
void main(){ ink=shot(gl_FragCoord.xy); }`

export type Hand = {
  /** Takes the thumb to hover over a point of the phone, in its points. */
  to: (x: number, y: number) => void
  /** Presses the glass under the thumb, and lets go. */
  tap: () => void
  /** Moves the thumb aside from what it pressed, so that it can be seen. */
  lift: () => void
  /** Takes the thumb back to the phone's edge. */
  rest: () => void
  redraw: () => void
  /** Says how much of the canvas can be seen, from its top, in the page's dots: the rest is not drawn. */
  clip: (height: number) => void
  /** Puts the thumb's pad at a point at once, with the grip `shift` along the phone: for pictures. */
  still: (tip: V, shift: number) => void
}

/**
 * Draws the hand on a canvas that covers `VIEW` around the phone. `dark` says whether the page is dark, `still` whether
 * to move without motion, and `moved` hears how far the thumb leans and the grip has slid, to tilt the phone with them.
 * Without a graphics chip there is no hand, and the answer is null.
 */
export function hold(canvas: HTMLCanvasElement, options: { skin?: V; dark?: () => boolean; still?: () => boolean; moved?: (lean: number, shift: number) => void } = {}): Hand | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" })
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [kind, text] of [[gl.VERTEX_SHADER, `#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`], [gl.FRAGMENT_SHADER, shader]] as const) {
    const part = gl.createShader(kind)!
    gl.shaderSource(part, text)
    gl.compileShader(part)
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(part))
      return null
    }
    gl.attachShader(program, part)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  const at = Object.fromEntries(["size", "view", "thumb", "ax", "web", "sway", "hook", "dark", "press", "curl", "girth", "skin"].map(n => [n, gl.getUniformLocation(program, n)]))
  gl.uniform4f(at.view, ...VIEW)
  gl.uniform3f(at.skin, ...(options.skin ?? SKIN.light))

  const goal = { tip: [...REST] as V, shift: 0 }
  const now = { tip: [...REST] as V, shift: 0, speed: [0, 0, 0] as V, slide: 0 }
  let pressed = -1e9 // When the last tap began.
  let seen = Infinity // How much of the canvas can be seen, from its top, in the page's dots.
  let grain = 1 // How many dots of the canvas there are to one of the page: fewer on a slow computer.
  const fit = (best: boolean) => {
    const fine = best ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1.4) * grain
    const [w, h] = [Math.round(canvas.clientWidth * fine), Math.round(canvas.clientHeight * fine)]
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
  }
  const draw = (best = false) => {
    fit(best)
    const pose = reach(now.tip, now.shift)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const rows = Math.min(canvas.height, Math.ceil((seen / canvas.clientHeight) * canvas.height))
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, canvas.height - rows, canvas.width, rows)
    gl.uniform2f(at.size, canvas.width, canvas.height)
    gl.uniform3fv(at.thumb, pose.joints.flat())
    gl.uniform3fv(at.ax, pose.axes.flat())
    gl.uniform3f(at.web, ...pose.web)
    gl.uniform1f(at.curl, pose.curl)
    // How far the thumb's flesh can be from the straight line between its ends: far from that, there is none to look for.
    const [from, , , to] = pose.joints
    const line = unit(sub(to, from))
    gl.uniform1f(at.girth, 96 + Math.max(...[pose.joints[1], pose.joints[2], pose.web].map(j => long(sub(sub(j, from), add([0, 0, 0], line, dot(sub(j, from), line)))))))
    gl.uniform4f(at.sway, from[0], from[1], Math.cos(pose.turn), Math.sin(pose.turn))
    // The fingers creep along the edge less than the palm moves behind the phone.
    gl.uniform1f(at.hook, now.shift * 0.6)
    gl.uniform1f(at.dark, options.dark?.() ? 1 : 0)
    gl.uniform1f(at.press, clamp(1 - Math.abs(performance.now() - pressed - 130) / 150, 0, 1))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    options.moved?.(ease(REST[0], 200, now.tip[0]), now.shift)
  }
  let frame = 0
  let sharp = 0
  // Once it has been still for a moment, it is drawn again with every dot the screen has.
  const sharpen = () => {
    clearTimeout(sharp)
    sharp = window.setTimeout(() => frame || draw(true), 320)
  }
  let last = 0
  let slow = 0 // Frames in a row that came late.
  const step = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016)
    // A computer that can't keep up draws fewer dots.
    slow = time - last > 30 ? slow + 1 : 0
    if (slow > 8 && grain > 0.5) {
      grain *= 0.75
      slow = 0
    }
    last = time
    const since = performance.now() - pressed
    // Down to the glass and up again.
    const down = since < 260 ? Math.sin(Math.min(1, since / 260) * Math.PI) ** 0.7 : 0
    const want: V = [goal.tip[0], goal.tip[1], goal.tip[2] * (1 - down) + 31 * down]
    let moving = since < 300
    // In small steps of time, so that a late frame can't throw the springs.
    const parts = Math.ceil(dt / 0.004)
    const bit = dt / parts
    for (let part = 0; part < parts; part++) {
      for (const i of [0, 1, 2]) {
        const stiff = i === 2 ? 900 : 130
        now.speed[i] += ((want[i] - now.tip[i]) * stiff - now.speed[i] * 2 * Math.sqrt(stiff) * 0.92) * bit
        now.tip[i] += now.speed[i] * bit
      }
      now.slide += ((goal.shift - now.shift) * 60 - now.slide * 15) * bit
      now.shift += now.slide * bit
    }
    for (const i of [0, 1, 2]) if (Math.abs(now.speed[i]) > 0.6 || Math.abs(want[i] - now.tip[i]) > 0.2) moving = true
    if (Math.abs(now.slide) > 0.4) moving = true
    draw()
    frame = moving ? requestAnimationFrame(step) : 0
    if (!moving) sharpen()
  }
  const wake = () => {
    if (options.still?.()) {
      Object.assign(now, { tip: [...goal.tip], shift: goal.shift, speed: [0, 0, 0], slide: 0 })
      return draw(true)
    }
    if (frame) return
    clearTimeout(sharp)
    last = performance.now()
    frame = requestAnimationFrame(step)
  }
  new ResizeObserver(() => frame || draw(true)).observe(canvas)
  return {
    to(x, y) {
      goal.tip = [x, y, 66]
      goal.shift = settle(goal.tip)
      wake()
    },
    tap() {
      pressed = performance.now()
      wake()
    },
    lift() {
      goal.tip = [Math.min(goal.tip[0] + 70, 440), goal.tip[1] + 50, 80]
      wake()
    },
    rest() {
      goal.tip = [...REST]
      goal.shift = 0
      wake()
    },
    redraw: () => frame || draw(true),
    clip(height) {
      if (Math.abs(height - seen) < 1) return
      seen = height
      frame || draw(true)
    },
    still(tip, shift) {
      Object.assign(now, { tip, shift, speed: [0, 0, 0], slide: 0 })
      Object.assign(goal, { tip, shift })
      draw(true)
    },
  }
}
