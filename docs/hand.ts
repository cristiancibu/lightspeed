// A hand that holds the phone and taps it with its thumb.
//
// The phone is flat: an app in a frame, under a picture. The hand is a small 3D scene on a see-through canvas over it, in
// the phone's own points, with the screen at depth 0 and nearer things at greater depths. The scene knows where the phone
// is and leaves it out, so the palm is hidden behind it, the fingertips hook its left edge, and the thumb and its shadow
// fall on it.
//
// The hand is a model of a real one, made with MakeHuman (its shape, its bones and its skin are in the public domain,
// CC0) and put round a phone of this size in Blender, in the grip people really use with one hand. That grip is fixed in
// the model. Only the thumb moves: its three bones turn as a thumb's do, the first freely at the wrist and the other two
// as hinges, each no further than a real one goes. What the thumb can't reach, the whole hand takes a new hold for.
// How the model was made is in docs/hand/README.md.

type V = [number, number, number]
type M = Float32Array // Four columns of four.
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const sub = (a: V, b: V): V => add(a, b, -1)
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const long = (a: V) => Math.hypot(...a)
const unit = (a: V) => add([0, 0, 0], a, 1 / (long(a) || 1))
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
/** 0 at `a`, 1 at `b`, and smooth between. */
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const times = (a: M, b: M) => {
  const out = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  return out
}
const put = (m: M, p: V): V => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
const aim = (m: M, p: V): V => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]
/** A turn by `angle` about the line through `point` along `axis`, which is of length one. */
const turn = (point: V, axis: V, angle: number): M => {
  const [x, y, z] = axis
  const [c, s] = [Math.cos(angle), Math.sin(angle)]
  const t = 1 - c
  const m = new Float32Array([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1])
  const moved = aim(m, point)
  m.set([point[0] - moved[0], point[1] - moved[1], point[2] - moved[2]], 12)
  return m
}

/** The part of the space around the phone that the canvas shows: left, top, width, height, in points. */
export const VIEW = [-120, 40, 840, 1460] as const
/** Where the phone's body is: its left, right, top and bottom, and how round its corners are. */
const PHONE = { left: 8, right: 441, top: 7, bottom: 912, round: 84 }
/** How far up and down the phone the hand may take a new hold, and how far it turns as it does, in radians. */
const TRAVEL = [-250, 110] as const
const TURN = 0.03
/** How far a hand that holds the phone at its lowest has turned about its fingers, its wrist away from the phone, in radians. */
const SLANT = 0.3
/** How fast a thumb's joint turns at most, in radians a second. */
const QUICK = 9
/**
 * How a thumb bends. Its two hinges bend between a little backwards and `CURL`, the first no further than four fifths
 * of that, and its first bone swings about the wrist no further than `SWING`, all in radians.
 */
const CURL = [-0.25, 1.3] as const
const SWING = 0.95
/**
 * How high over the glass a thumb that touches it has its last joint, its knuckle and its very end, and how far beside
 * the phone its knuckle stays, in points: the thumb comes over the phone's edge, it doesn't come out of the glass, and
 * its end is down at the glass, not in the air beyond the place.
 */
const ARCH = [55, 60, 30] as const
const BESIDE = 25
/** How thick the thumb is, as half its width seen from the front, in points. */
const THICK = 60

/** What the model's file says about the hand, beside its points: where its thumb's joints, pad and nail are in the grip. */
type Facts = { verts: number; tris: number; stride: number; lo: V; hi: V; joints: V[]; nail: V; pad: V }
/** The thumb as it is used here: everything in the phone's points, with y down. */
type Thumb = { joints: V[]; root: V; pad: V; nail: V; hinges: [V, V]; along: V; swings: [V, V]; skin: V[] }

/** The thumb, from what the model's file says and from its points. */
export const thumbOf = (facts: Facts, points: DataView): Thumb => {
  const down = (p: V): V => [p[0], -p[1], p[2]]
  const joints = facts.joints.map(down)
  const [pad, nail] = [down(facts.pad), unit(down(facts.nail))]
  // A hinge bends the thumb towards its pad: its axis is across the nail.
  const hinge = (from: V, to: V) => {
    const along = unit(sub(to, from))
    return unit(cross(unit(add(nail, along, -dot(nail, along))), along))
  }
  // The model's first bone starts in the ball of the thumb. A thumb turns about its joint at the wrist, which is further back.
  const root = add(joints[0], sub(joints[1], joints[0]), -0.6)
  // It swings two ways: to the front, about a line that lies in the screen's plane, and across the palm.
  const along = unit(sub(joints[1], joints[0]))
  const front = unit(cross(along, [0, 0, 1]))
  // What of its end can touch the glass: the skin that is furthest out towards the pad, towards the very end, and
  // to both sides of those. Which of it does touch depends on how the thumb comes down.
  const last: V[] = []
  for (let at = 0; at < facts.verts * facts.stride; at += facts.stride) {
    if (points.getUint8(at + 15) < 153) continue
    last.push(down([0, 1, 2].map(i => facts.lo[i] + ((facts.hi[i] - facts.lo[i]) * points.getUint16(at + i * 2, true)) / 65535) as V))
  }
  const end = unit(sub(joints[3], joints[2]))
  const side = cross(end, nail)
  // The pad is the outer half of the last bone: nearer the joint the thumb is thick, and it doesn't press with that.
  const outer = last.filter(point => dot(sub(point, joints[2]), end) > 0.45 * long(sub(joints[3], joints[2])))
  const skin: V[] = []
  for (const tilt of [0, 0.44, 0.87, 1.3, 1.57]) {
    for (const lean of tilt > 1.5 ? [0] : [-0.6, 0, 0.6]) {
      const out = add(add(add([0, 0, 0], nail, -Math.cos(tilt) * Math.cos(lean)), end, Math.sin(tilt) * Math.cos(lean)), side, Math.sin(lean))
      skin.push(outer.reduce((best, point) => (dot(point, out) > dot(best, out) ? point : best)))
    }
  }
  return { joints, root, pad, nail, hinges: [hinge(joints[1], joints[2]), hinge(joints[2], joints[3])], along, swings: [front, cross(along, front)], skin }
}

/**
 * Where the thumb's end touches what is under it, when its last bone is at `last` and `up` is away from the glass:
 * the lowest of its skin, or between the lowest when several are as low.
 */
const touch = (thumb: Thumb, last: M, up: V): V => {
  const skin = thumb.skin.map(point => put(last, point))
  const high = skin.map(point => dot(point, up))
  const low = Math.min(...high)
  let [sum, at]: [number, V] = [0, [0, 0, 0]]
  for (const [i, point] of skin.entries()) {
    const share = Math.exp((low - high[i]) / 6)
    sum += share
    at = add(at, point, share)
  }
  return add([0, 0, 0], at, 1 / sum)
}
/** Where the thumb touches, on the phone, for a hand that holds it as `grip` says and a thumb turned by `q`. */
export const touched = (thumb: Thumb, grip: M, q: number[]) => put(grip, touch(thumb, bones(thumb, q)[2], aim(undo(grip), [0, 0, 1])))

/** How far beside the phone's outline a point is, seen from the front: less than nothing over the phone. */
const beside = (p: V) => {
  const [x, y] = [Math.abs(p[0] - (PHONE.left + PHONE.right) / 2) - (PHONE.right - PHONE.left) / 2 + PHONE.round, Math.abs(p[1] - (PHONE.top + PHONE.bottom) / 2) - (PHONE.bottom - PHONE.top) / 2 + PHONE.round]
  return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - PHONE.round
}
/** What undoes a move that turns and shifts and does nothing else. */
const undo = (m: M) => {
  const out = new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1])
  const moved = aim(out, [m[12], m[13], m[14]])
  out.set([-moved[0], -moved[1], -moved[2]], 12)
  return out
}

/**
 * The thumb's three bones for five numbers: its first bone's swing to the front and across the palm, its turn about
 * itself, and the bends of its two hinges.
 */
export const bones = (thumb: Thumb, q: number[]) => {
  const swing = add(add([0, 0, 0], thumb.swings[0], q[0]), thumb.swings[1], q[1])
  const angle = long(swing)
  const rolled = turn(thumb.root, thumb.along, q[2])
  const first = angle > 1e-6 ? times(turn(thumb.root, unit(swing), angle), rolled) : rolled
  const second = times(first, turn(thumb.joints[1], thumb.hinges[0], q[3]))
  const third = times(second, turn(thumb.joints[2], thumb.hinges[1], q[4]))
  return [first, second, third] as const
}

/**
 * Turns the thumb so that its pad is at `tip` on the phone, for a hand that holds the phone as `grip` says, starting
 * from the turns `q` it had. The pad's place comes first. Then what makes a thumb on glass look like one: it arches
 * over the glass, with its pad down and its last joint up, its knuckle is beside the phone and over the glass, so it
 * comes over the phone's edge, its two hinges bend together, and it stays near where it rests. All of that pulls
 * smoothly, so the thumb moves smoothly.
 */
export const reach = (thumb: Thumb, grip: M, tip: V, q: number[], steps: number) => {
  // The thumb's bones are the hand's, so the place and the glass are seen from the hand.
  const back = undo(grip)
  const [goal, up] = [put(back, tip), aim(back, [0, 0, 1])]
  // Over the glass, that is. At the phone's edge the thumb is as it rests.
  const over = ease(470, 300, tip[0])
  const wants = (q: number[]) => {
    const [first, second, third] = bones(thumb, q)
    const knuckle = put(grip, put(first, thumb.joints[1]))
    const short = BESIDE - beside(knuckle)
    return [
      over * 0.8 * (knuckle[2] - ARCH[1]),
      over * 0.2 * (short + Math.hypot(short, 10)),
      ...sub(touch(thumb, third, up), goal).map(far => far * 4),
      over * 0.4 * (dot(up, sub(put(second, thumb.joints[2]), goal)) - ARCH[0]),
      over * 0.4 * (dot(up, sub(put(third, thumb.joints[3]), goal)) - ARCH[2]),
      30 * (q[4] - 1.1 * q[3]),
      6 * q[0],
      6 * q[1],
      3 * q[2],
      300 * Math.max(0, Math.hypot(q[0], q[1]) - SWING),
      300 * Math.max(0, CURL[0] - q[3], q[3] - 0.8 * CURL[1]),
      300 * Math.max(0, CURL[0] - q[4], q[4] - CURL[1]),
    ]
  }
  const size = (wanted: number[]) => wanted.reduce((sum, w) => sum + w * w, 0)
  const n = q.length
  let now = wants(q)
  let damp = 400
  for (let step = 0; step < steps; step++) {
    const slopes = q.map((_, i) => {
      const moved = [...q]
      moved[i] += 1e-3
      return wants(moved).map((w, j) => (w - now[j]) / 1e-3)
    })
    // The normal equations, with enough of the unit matrix that the step makes things better: more if it didn't.
    for (let attempt = 0; attempt < 4; attempt++) {
      const rows = slopes.map((si, i) => [...slopes.map((sj, j) => si.reduce((sum, v, k) => sum + v * sj[k], 0) + (i === j ? damp : 0)), -si.reduce((sum, v, k) => sum + v * now[k], 0)])
      for (let i = 0; i < n; i++) {
        let best = i
        for (let r = i + 1; r < n; r++) if (Math.abs(rows[r][i]) > Math.abs(rows[best][i])) best = r
        ;[rows[i], rows[best]] = [rows[best], rows[i]]
        for (let r = 0; r < n; r++) {
          if (r === i) continue
          const k = rows[r][i] / rows[i][i]
          for (let c = i; c <= n; c++) rows[r][c] -= k * rows[i][c]
        }
      }
      const next = q.map((v, i) => v + clamp(rows[i][n] / rows[i][i], -0.3, 0.3))
      const then = wants(next)
      if (size(then) < size(now)) {
        q = next
        now = then
        damp = Math.max(50, damp / 3)
        break
      }
      damp *= 5
    }
  }
  // And whatever was asked, no joint goes further than a thumb's.
  const swing = Math.hypot(q[0], q[1])
  const k = swing > SWING ? SWING / swing : 1
  return [q[0] * k, q[1] * k, clamp(q[2], -1.4, 1.4), clamp(q[3], CURL[0], 0.8 * CURL[1]), clamp(q[4], CURL[0], CURL[1])]
}

/**
 * The whole hand's place for a hold `shift` along the phone. It turns a little about the thumb's base as it goes, and
 * a hand that holds the phone low turns its wrist away from it.
 */
export const gripped = (thumb: Thumb, shift: number) => {
  const slant = turn([-7, 573, 0], [0, 0, 1], SLANT * ease(40, TRAVEL[1], shift))
  const m = times(slant, turn(thumb.root, [0, 0, 1], clamp(-shift / 150, -1.5, 1.5) * TURN))
  m[13] += shift
  return m
}

/**
 * How badly the thumb does at `tip` when the hand holds the phone `shift` along it: how far its pad ends up from the
 * place, and how much further its joints are bent or stretched than a thumb likes to work, less `slack`.
 */
const effort = (thumb: Thumb, tip: V, shift: number, slack: number) => {
  const grip = gripped(thumb, shift)
  // As it goes in life: over the place first, then down on it.
  const q = reach(thumb, grip, tip, reach(thumb, grip, [tip[0], tip[1], tip[2] + 30], [0, 0, 0, 0, 0], 24), 10)
  const miss = long(sub(touched(thumb, grip, q), tip))
  const strain = Math.max(0, 0.26 - slack - q[4], q[4] - 0.84 - slack) + Math.max(0, Math.hypot(q[0], q[1]) - 0.85 - slack / 2)
  return Math.max(0, miss - 3) * 12 + strain * 400
}
/**
 * Where the hand holds the phone to put the thumb's pad at `tip`: how far along the phone from its place at ease, when
 * it was `from` before. A hand keeps the hold it has for as long as its thumb can do the work without strain. When it
 * can't, because the place is too far or too near its own base for a thumb's joints, the hand takes the nearest hold
 * from which the thumb does it with ease.
 */
export const settle = (thumb: Thumb, tip: V, from: number) => {
  if (tip[0] > 462 || effort(thumb, tip, from, 0.17) < 1) return from
  let [best, least] = [from, Infinity]
  for (let shift = TRAVEL[0]; shift <= TRAVEL[1]; shift += (TRAVEL[1] - TRAVEL[0]) / 16) {
    const cost = effort(thumb, tip, shift, 0) + Math.abs(shift - from) * 0.1
    if (cost < least) [best, least] = [shift, cost]
  }
  return best
}
/**
 * Where the pad really goes for where it is meant to be. Over the phone it stays above the glass: on its way to the
 * edge and back it goes over the edge, not through the phone.
 */
export const clear = (tip: V): V => [tip[0], tip[1], Math.max(tip[2], 1 - 160 * ease(430, 480, tip[0]))]

const corner = `const vec3 EYE=vec3(225.,560.,2600.);
vec4 seen(vec3 p, vec4 view){ vec2 at=EYE.xy+(p.xy-EYE.xy)*EYE.z/(EYE.z-p.z); return vec4((at.x-view.x)/view.z*2.-1.,1.-(at.y-view.y)/view.w*2.,(-p.z-800.)/1200.,1.); }`
// What is where on the screen's plane: the phone, and the thumb over it.
const glass = `// How far a point of the screen's plane is from the phone's outline.
float phone(vec2 p){ vec2 q=abs(p-vec2(224.5,459.5))-vec2(216.5,452.5)+84.; return length(max(q,0.))+min(max(q.x,q.y),0.)-84.; }
// And how far from what the thumb covers of it: the thumb's two bones, as thick as it is, seen from the front.
uniform vec3 joint[3]; uniform float thick;
vec2 flatly(vec3 p){ return vec2(225.,560.)+(p.xy-vec2(225.,560.))*2600./(2600.-p.z); }
float along(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-thick; }
float cover(vec2 p){ return min(along(p,flatly(joint[0]),flatly(joint[1])),along(p,flatly(joint[1]),flatly(joint[2]))); }`
const skinned = `#version 300 es
in vec3 pos; in vec2 uv; in vec3 nor; in vec3 wt; in vec2 more;
uniform mat4 bone[3]; uniform mat4 grip; uniform vec3 lo, span; uniform vec4 view;
out vec3 P, N, R; out vec2 T, A;
${corner}
void main(){
  vec4 p=vec4(lo+span*pos,1.); p.y=-p.y; vec3 n=vec3(nor.x,-nor.y,nor.z);
  float s=1.-wt.x-wt.y-wt.z;
  vec4 q=p*s+(bone[0]*p)*wt.x+(bone[1]*p)*wt.y+(bone[2]*p)*wt.z;
  vec3 m=n*s+mat3(bone[0])*n*wt.x+mat3(bone[1])*n*wt.y+mat3(bone[2])*n*wt.z;
  q=grip*q; P=q.xyz; N=mat3(grip)*m; R=p.xyz; T=uv; A=more;
  gl_Position=seen(P,view);
  // The palm is behind the phone wherever the phone is: only the thumb and the fingertips come round to its front.
  // The little finger doesn't: it holds the phone's side, and where the hand's turn brings it over the phone it is
  // behind it. In the model it is what is lowest of the fingers.
  gl_Position.z=mix(gl_Position.z,max(gl_Position.z,-.665),s*max(smoothstep(90.,150.,P.x),smoothstep(650.,690.,p.y)));
  // And the thumb lies on the glass, not in it: what of it and of its ball would be a little under the glass is seen
  // on it, pressed flat, in the order it had. Only what is well behind the glass is hidden by the phone.
  float on=-.6667-.0004-max(P.z,0.)/1200.-.0004*clamp(P.z/120.,-1.,0.);
  gl_Position.z=mix(gl_Position.z,on,(1.-s)*smoothstep(-120.,-80.,P.z));
}`
const flesh = `#version 300 es
precision highp float;
in vec3 P, N, R; in vec2 T, A;
uniform sampler2D skin; uniform vec3 tint; uniform vec4 view; uniform float dark, press; uniform vec3 padAt;
out vec4 ink;
const vec3 EYE=vec3(225.,560.,2600.), KEY=normalize(vec3(-.38,-.48,.79)), FILL=normalize(vec3(.6,.2,.78));
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.);
  return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z); }
float gloss(float ndh, float rough){ float a=rough*rough, a2=a*a, k=ndh*ndh*(a2-1.)+1.; return a2/(3.1416*k*k); }
${glass}
// The skin's grain: fine cells, and finer ones in them.
float grain(vec3 p){ return noise(p*.42)*.6+noise(p*1.1+3.)*.4; }
void main(){
  vec3 n=normalize(N), v=normalize(EYE-P);
  float nail=smoothstep(.35,.75,A.y), ao=A.x;
  vec3 base=texture(skin,T).rgb*tint;
  // The grain turns the surface a little, more for its shine than for the light that goes into the skin.
  float g0=grain(R); vec3 gr=(vec3(grain(R+vec3(1.2,0.,0.)),grain(R+vec3(0.,1.2,0.)),grain(R+vec3(0.,0.,1.2)))-g0)/1.2*vec3(1.,-1.,1.);
  gr-=n*dot(gr,n); gr*=1.-nail;
  vec3 nb=normalize(n-gr*1.5), nd=normalize(n-gr*.7);
  float mottle=noise(R*.05+7.);
  base*=1.+(mottle-.5)*.08;
  // Blood shows in the pad that presses the glass.
  base=mix(base,base*vec3(1.08,.8,.76),press*exp(-dot(P-padAt,P-padAt)/2600.)*.6);
  float rough=mix(.5+.1*mottle,.22,nail), f0=mix(.028,.05,nail);
  // What the hand hides of the sky from itself, and what the phone hides.
  float sun=mix(.55,1.,smoothstep(.25,.8,ao));
  { vec3 s=P+KEY*((2.-P.z)/KEY.z); sun*=mix(1.,mix(.14,1.,smoothstep(-40.,60.,phone(s.xy))),smoothstep(6.,-24.,P.z)); }
  float tight=mix(1.,smoothstep(-70.,40.,phone(P.xy)),smoothstep(10.,-30.,P.z));
  ao*=mix(.45,1.,tight);
  // Light spreads under the skin, red the furthest: it wraps round the form, and shadows have a red edge.
  float ndl=dot(nd,KEY); vec3 wrap=vec3(.46,.24,.13);
  vec3 lit=clamp((ndl+wrap)/(1.+wrap),0.,1.)*pow(vec3(sun),vec3(.55,.9,1.05))*vec3(1.,.97,.93)*mix(1.12,1.,dark);
  lit+=clamp((dot(nd,FILL)+.55)/1.55,0.,1.)*vec3(.86,.92,1.)*mix(.10,.07,dark)*mix(.5,1.,ao);
  lit+=mix(vec3(.92,.86,.80),vec3(1.,.97,.94),.5-.5*n.y)*mix(.24,.17,dark)*pow(vec3(ao),vec3(.7,1.05,1.25));
  // The screen lights what is near it.
  float lamp=smoothstep(70.,-20.,max(abs(P.x-225.)-201.,abs(P.y-460.)-437.))*exp(-max(P.z,0.)/90.)*clamp(.45-n.z*.55,0.,1.);
  lit+=vec3(.92,.96,1.)*lamp*mix(.22,.03,dark)*ao;
  vec3 c=base*lit;
  // Its shine is white, and broken by the grain.
  vec3 hv=normalize(KEY+v); float ndh=max(dot(nb,hv),0.), fr=f0+(1.-f0)*pow(1.-max(dot(v,hv),0.),5.);
  c+=vec3(1.,.97,.92)*(gloss(ndh,rough+.06)*.7+gloss(ndh,rough*.72)*.3)*fr*max(dot(nb,KEY),0.)*sun*mix(.55,1.6,nail)*(.6+.8*mottle)*1.15;
  hv=normalize(FILL+v); ndh=max(dot(nb,hv),0.);
  c+=vec3(.9,.95,1.)*gloss(ndh,rough)*f0*max(dot(nb,FILL),0.)*ao*.5;
  c+=vec3(.8,.9,1.)*pow(1.-max(dot(n,v),0.),4.)*mix(0.,.16,dark)*ao*ao;
  c=pow(c/pow(1.+pow(c,vec3(4.)),vec3(.25)),vec3(1./2.2));
  // It goes out of sight below.
  vec2 at=EYE.xy+(P.xy-EYE.xy)*EYE.z/(EYE.z-P.z);
  float a=smoothstep(view.y+view.w,view.y+view.w-50.,at.y);
  // Over the glass there is the thumb and no more of the hand: its ball is round the phone's edge, and ends round.
  if(at.x>150.&&phone(at)<0.){ float far=cover(at); a*=smoothstep(.75,-.75,far); c*=mix(.8,1.,smoothstep(0.,-16.,far)); }
  ink=vec4(c*a,a);
}`
// What stands over the glass, for its shadow there: nearer the glass, darker.
const shade = `#version 300 es
in vec3 pos; in vec3 wt;
uniform mat4 bone[3]; uniform mat4 grip; uniform vec3 lo, span; uniform vec4 view;
out float H; out vec2 G;
${corner}
void main(){
  vec4 p=vec4(lo+span*pos,1.); p.y=-p.y;
  vec4 q=grip*(p*(1.-wt.x-wt.y-wt.z)+(bone[0]*p)*wt.x+(bone[1]*p)*wt.y+(bone[2]*p)*wt.z);
  H=mix(q.z,min(q.z,-1.),(1.-wt.x-wt.y-wt.z)*max(smoothstep(90.,150.,q.x),smoothstep(650.,690.,p.y)));
  G=vec2(225.,560.)+(q.xy-vec2(225.,560.))*2600./(2600.-q.z);
  // Its shadow is a little towards the light's far side.
  gl_Position=seen(vec3(q.xy+vec2(.16,.2)*max(q.z,0.),0.),view);
}`
const shadeInk = `#version 300 es
precision highp float; in float H; in vec2 G; out vec4 ink;
${glass}
void main(){ if(H<0.||(G.x>150.&&cover(G)>0.)) discard; ink=vec4(exp(-H/70.)); }`
const flat = `#version 300 es
in vec2 at; uniform vec4 view; out vec2 U;
${corner}
void main(){ gl_Position=seen(vec3(at,0.),view); U=gl_Position.xy*.5+.5; }`
const none = `#version 300 es
precision highp float; out vec4 ink; void main(){ ink=vec4(0.); }`
// A lit screen shows no shadow: only a little dimming right under what touches it.
const dim = `#version 300 es
precision highp float; in vec2 U; uniform sampler2D over; uniform vec2 dot; out vec4 ink;
void main(){
  float sum=0.;
  for(int i=0;i<16;i++){ float a=float(i)*2.4, r=sqrt((float(i)+.5)/16.); sum+=texture(over,U+vec2(cos(a),sin(a))*r*dot).r; }
  float s=sum/16.; ink=vec4(0.,0.,0.,s*s*.3);
}`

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
  /** Where the thumb's pad is now, in the phone's points: for tests. */
  pad: () => V
  /** Says how much of the canvas can be seen, from its top, in the page's dots: the rest is not drawn. */
  clip: (height: number) => void
  /** Puts the thumb's pad at a point at once, with the grip `shift` along the phone: for pictures. */
  still: (tip: V, shift: number) => void
}

/**
 * Draws the hand on a canvas that covers `VIEW` around the phone, from the model at `model` and its skin at `skin`.
 * `dark` says whether the page is dark, `still` whether to move without motion, and `moved` hears how far the thumb leans
 * and the grip has slid, to tilt the phone with them. `ready` is told when the hand can be seen. Without a graphics chip
 * there is no hand, and the answer is null.
 */
export function hold(canvas: HTMLCanvasElement, options: { model: string; skin: string; tint?: V; dark?: () => boolean; still?: () => boolean; moved?: (lean: number, shift: number) => void; ready?: () => void; lost?: () => void }): Hand | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "low-power" })
  if (!gl) return null
  const build = (vertex: string, fragment: string, names: string[]) => {
    const program = gl.createProgram()!
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const part = gl.createShader(kind)!
      gl.shaderSource(part, text)
      gl.compileShader(part)
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(part))
      gl.attachShader(program, part)
    }
    for (const [i, name] of ["pos", "uv", "nor", "wt", "more"].entries()) gl.bindAttribLocation(program, i, name)
    gl.bindAttribLocation(program, 0, vertex.includes("in vec2 at") ? "at" : "pos")
    gl.linkProgram(program)
    return { program, at: Object.fromEntries(names.map(n => [n, gl.getUniformLocation(program, n)])) }
  }
  const body = build(skinned, flesh, ["bone", "grip", "lo", "span", "view", "skin", "tint", "dark", "press", "padAt", "joint", "thick"])
  const cast = build(shade, shadeInk, ["bone", "grip", "lo", "span", "view", "joint", "thick"])
  const wall = build(flat, none, ["view"])
  const dimmed = build(flat, dim, ["view", "over", "dot"])

  // The phone's outline, as a fan: it hides what is behind it. And its screen, on which the thumb's shadow falls.
  const fan = (inset: number, round: number) => {
    const points = [224.5, 459.5]
    for (let i = 0; i <= 64; i++) {
      const a = ((i % 64) / 64) * Math.PI * 2
      const [cx, cy] = [Math.cos(a), Math.sin(a)]
      points.push((cx >= 0 ? PHONE.right - inset - round : PHONE.left + inset + round) + cx * round, (cy >= 0 ? PHONE.bottom - inset - round : PHONE.top + inset + round) + cy * round)
    }
    const list = gl.createVertexArray()
    gl.bindVertexArray(list)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    return list
  }
  const [outline, screen] = [fan(0, PHONE.round), fan(14, 62)]
  const [veil, behind] = [gl.createTexture(), gl.createFramebuffer()]
  gl.bindTexture(gl.TEXTURE_2D, veil)
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.LINEAR)
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  let veiled = [0, 0]

  let hand: { list: WebGLVertexArrayObject; count: number; facts: Facts; thumb: Thumb; picture: WebGLTexture } | null = null
  // At ease the pad is where the model has it, on the phone's edge, for the hold the hand has.
  const eased = (): V => (hand ? touched(hand.thumb, gripped(hand.thumb, goal.shift), [0, 0, 0, 0, 0]) : [459, 397, -41])
  let resting = true
  const goal = { tip: eased(), shift: 0 }
  const now = { tip: eased(), shift: 0, speed: [0, 0, 0] as V, slide: 0, q: [0, 0, 0, 0, 0] }
  let pressed = -1e9 // When the last tap began.
  let seen = Infinity // How much of the canvas can be seen, from its top, in the page's dots.

  // The hand goes when it can't be drawn any more, or not fast enough: whoever asked for it shows what it showed before.
  let gone = false
  let late = 0 // How many slow frames, less the quick ones since.
  const leave = () => {
    if (gone) return
    gone = true
    cancelAnimationFrame(frame)
    frame = 0
    options.lost?.()
  }
  canvas.addEventListener("webglcontextlost", leave)

  const draw = () => {
    if (!hand || gone) return
    const fine = Math.min(devicePixelRatio, 2)
    const [w, h] = [Math.round(canvas.clientWidth * fine), Math.round(canvas.clientHeight * fine)]
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    const grip = gripped(hand.thumb, now.shift)
    const parts = bones(hand.thumb, now.q)
    const flatBones = new Float32Array(48)
    parts.forEach((m, i) => flatBones.set(m, i * 16))
    const since = performance.now() - pressed
    const press = since < 420 ? Math.sin(Math.min(1, since / 420) * Math.PI) : 0
    const rows = Math.min(h, Math.ceil((seen / canvas.clientHeight) * h))
    const common = (p: ReturnType<typeof build>) => {
      gl.useProgram(p.program)
      gl.uniform4f(p.at.view, ...VIEW)
      if (!p.at.bone) return
      gl.uniformMatrix4fv(p.at.bone, false, flatBones)
      gl.uniformMatrix4fv(p.at.grip, false, grip)
      gl.uniform3f(p.at.lo, ...hand!.facts.lo)
      gl.uniform3f(p.at.span, ...sub(hand!.facts.hi, hand!.facts.lo))
      gl.uniform3fv(p.at.joint, parts.flatMap((part, i) => put(grip, put(part, hand!.thumb.joints[i + 1]))))
      gl.uniform1f(p.at.thick, THICK)
    }
    // What is over the glass, small and out of sight: its shadow is soft.
    const [vw, vh] = [Math.ceil(w / 4), Math.ceil(h / 4)]
    gl.bindTexture(gl.TEXTURE_2D, veil)
    if (veiled[0] !== vw || veiled[1] !== vh) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, vw, vh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      veiled = [vw, vh]
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, behind)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, veil, 0)
    gl.viewport(0, 0, vw, vh)
    gl.disable(gl.SCISSOR_TEST)
    gl.disable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendEquation(gl.MAX)
    common(cast)
    gl.bindVertexArray(hand.list)
    gl.drawElements(gl.TRIANGLES, hand.count, gl.UNSIGNED_SHORT, 0)
    gl.blendEquation(gl.FUNC_ADD)
    gl.disable(gl.BLEND)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, h - rows, w, rows)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    // The dimming on the screen, then the phone as something that hides, then the hand.
    common(dimmed)
    gl.uniform1i(dimmed.at.over, 0)
    gl.uniform2f(dimmed.at.dot, 26 / VIEW[2], 26 / VIEW[3])
    gl.bindVertexArray(screen)
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 66)
    gl.enable(gl.DEPTH_TEST)
    gl.colorMask(false, false, false, false)
    common(wall)
    gl.bindVertexArray(outline)
    gl.drawArrays(gl.TRIANGLE_FAN, 0, 66)
    gl.colorMask(true, true, true, true)
    common(body)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, hand.picture)
    gl.uniform1i(body.at.skin, 0)
    gl.uniform3f(body.at.tint, ...(options.tint ?? [1, 1, 1]))
    gl.uniform1f(body.at.dark, options.dark?.() ? 1 : 0)
    gl.uniform1f(body.at.press, press)
    gl.uniform3f(body.at.padAt, ...touched(hand.thumb, grip, now.q))
    gl.bindVertexArray(hand.list)
    gl.drawElements(gl.TRIANGLES, hand.count, gl.UNSIGNED_SHORT, 0)
    options.moved?.(ease(459, 200, now.tip[0]), now.shift)
  }
  /** Turns the thumb for where its pad is now: the pad's place is the phone's, and the thumb's bones are the hand's. */
  const bend = (steps: number, time = Infinity) => {
    if (!hand) return
    const q = reach(hand.thumb, gripped(hand.thumb, now.shift), clear(now.tip), now.q, steps)
    // No joint turns faster than a thumb's: what the thumb can't follow at once, it catches up with.
    now.q = q.map((angle, i) => now.q[i] + clamp(angle - now.q[i], -QUICK * time, QUICK * time))
  }
  let frame = 0
  let last = 0
  const step = (time: number) => {
    // A computer that can't keep up gets no hand: frames that stay slow for a couple of seconds are the sign. A pause,
    // as when the page was out of sight, is not.
    const took = time - last
    if (!document.hidden && took > 0 && took < 250) late = took > 45 ? late + 1 : Math.max(0, late - 2)
    if (late > 40) return leave()
    // A frame's time can be before the time the hand was woken at: time doesn't go back for that.
    const dt = Math.min(0.05, Math.max(0, took) / 1000 || 0.016)
    last = time
    const since = performance.now() - pressed
    // Down to the glass and up again.
    const down = since < 260 ? Math.sin(Math.min(1, since / 260) * Math.PI) ** 0.7 : 0
    // On its way off the glass it stays over it until it is at the edge.
    const high = goal.tip[0] > 441 && now.tip[0] < 436 ? Math.max(goal.tip[2], 24) : goal.tip[2]
    // It aims a little under the glass, so that it is sure to land on it: the glass stops it.
    // While the hand is on its way to a new hold the thumb goes with it: it is over its place when the hand is there,
    // it doesn't stretch for the place from where the hand was. The last of the way is the thumb's own.
    const behind = now.shift - goal.shift
    const want: V = [goal.tip[0], goal.tip[1] + behind * ease(40, 120, Math.abs(behind)), high * (1 - down) - 8 * down]
    let moving = since < 440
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
    bend(3, dt)
    draw()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  const wake = () => {
    if (gone) return
    if (options.still?.()) {
      Object.assign(now, { tip: [...goal.tip], shift: goal.shift, speed: [0, 0, 0], slide: 0 })
      bend(40)
      return draw()
    }
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }
  new ResizeObserver(() => frame || draw()).observe(canvas)

  // The model: what it says about itself, then its points, then its triangles.
  Promise.all([fetch(options.model).then(r => r.arrayBuffer()), fetch(options.skin).then(r => r.blob()).then(b => createImageBitmap(b))]).then(([data, image]) => {
    if (gone) return
    const size = new DataView(data).getUint32(0, true)
    const facts: Facts = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size)))
    const from = 4 + size + ((4 - (size % 4)) % 4)
    const list = gl.createVertexArray()!
    gl.bindVertexArray(list)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(data, from, facts.verts * facts.stride), gl.STATIC_DRAW)
    for (const [i, count, kind, offset] of [[0, 3, gl.UNSIGNED_SHORT, 0], [1, 2, gl.UNSIGNED_SHORT, 6], [2, 3, gl.BYTE, 10], [3, 3, gl.UNSIGNED_BYTE, 13], [4, 2, gl.UNSIGNED_BYTE, 16]] as const) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, count, kind, true, facts.stride, offset)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(data, from + facts.verts * facts.stride, facts.tris * 6), gl.STATIC_DRAW)
    const picture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, picture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
    const thumb = thumbOf(facts, new DataView(data, from))
    hand = { list, count: facts.tris * 3, facts, thumb, picture }
    if (resting) goal.tip = eased()
    else goal.shift = settle(thumb, goal.tip, goal.shift)
    Object.assign(now, { tip: [...goal.tip], shift: goal.shift })
    bend(40)
    draw()
    options.ready?.()
  }).catch(() => leave())

  return {
    to(x, y) {
      goal.tip = [x, y, 30]
      resting = false
      if (hand) goal.shift = settle(hand.thumb, goal.tip, goal.shift)
      wake()
    },
    tap() {
      pressed = performance.now()
      wake()
    },
    lift() {
      goal.tip = [Math.min(goal.tip[0] + 70, 440), goal.tip[1] + 50, 48]
      wake()
    },
    rest() {
      // It rests where it holds, unless that is far from where a hand is at ease.
      goal.shift = clamp(goal.shift, -90, 90)
      goal.tip = eased()
      resting = true
      wake()
    },
    redraw: () => frame || draw(),
    pad: () => (hand ? touched(hand.thumb, gripped(hand.thumb, now.shift), now.q) : [...now.tip]),
    clip(height) {
      if (Math.abs(height - seen) < 1) return
      seen = height
      frame || draw()
    },
    still(tip, shift) {
      Object.assign(now, { tip, shift, speed: [0, 0, 0], slide: 0 })
      Object.assign(goal, { tip, shift })
      resting = false
      bend(60)
      draw()
    },
  }
}
