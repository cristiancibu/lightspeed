// A hand that holds the phone and taps it with its thumb.
//
// The phone is flat: an app in a frame, under a picture. The hand is a small 3D scene on a see-through canvas over it, in
// the phone's own points, with the screen at depth 0. The scene knows where the phone is and leaves it out, so the palm is
// hidden behind it, the fingers come round its edge, and the thumb and its shadow fall on it. A distance function describes
// the hand (round cones that melt together), so there is no model to load, and two bones find the way to any point.

type V = [number, number, number]
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const long = (a: V) => Math.hypot(...a)
const unit = (a: V) => add([0, 0, 0], a, 1 / (long(a) || 1))
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/** The part of the space around the phone that the canvas shows: left, top, width, height, in points. */
export const VIEW = [-90, 170, 860, 1080] as const
const BONES = [205, 150] as const

/** The thumb's joints for a tip at `tip`: the wrist end, the knuckle, the joint and the tip. `shift` is how far the grip has moved along the phone. */
export function reach(tip: V, shift: number): V[] {
  let knuckle: V = [506, 655 + shift, -2]
  const way = add(tip, knuckle, -1)
  // The whole base of the thumb swings a little towards what it reaches for.
  knuckle = add(knuckle, [clamp(way[0] + 210, -60, 40) * 0.35, clamp(way[1] + 200, -90, 120) * 0.3, 0])
  const far = BONES[0] + BONES[1] - 4
  let gap = add(tip, knuckle, -1)
  if (long(gap) > far) {
    knuckle = add(knuckle, unit(gap), long(gap) - far)
    gap = add(tip, knuckle, -1)
  }
  const d = long(gap)
  const on = unit(gap)
  const along = (BONES[0] ** 2 - BONES[1] ** 2 + d * d) / (2 * d)
  const out = Math.sqrt(Math.max(0, BONES[0] ** 2 - along * along))
  // The joint bends up, away from the screen, and a little outwards.
  const pole: V = [0.35, -0.45, 0.85]
  const joint = add(add(knuckle, on, along), unit(add(pole, on, -dot(pole, on))), out)
  return [[506, 872 + shift, -92], knuckle, joint, tip]
}

const shader = `#version 300 es
precision highp float;
uniform vec2 size; uniform vec4 view; uniform vec3 thumb[4]; uniform float shift, dark, press; uniform vec3 skin;
out vec4 ink;
const vec3 EYE = vec3(225., 560., 2600.);
float bone(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-mix(r,s,h); }
float melt(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float phone(vec3 p){ vec3 q=abs(p-vec3(225.,460.,-27.))-vec3(217.,452.,26.); float r=84.; vec2 e=q.xy+r; float side=length(max(e,0.))+min(max(e.x,e.y),0.)-r; vec2 w=vec2(side,q.z)+9.; return length(max(w,0.))+min(max(w.x,w.y),0.)-9.; }
// The last bone's own axes: along it, across the nail, and out of the nail.
void axes(out vec3 u, out vec3 v, out vec3 n){ u=normalize(thumb[3]-thumb[2]); n=vec3(.22,-.1,1.); n=normalize(n-u*dot(n,u)); v=cross(u,n); }
float tip(vec3 p){ vec3 u,v,n; axes(u,v,n); vec3 q=p-thumb[2]; vec3 l=vec3(dot(q,u),dot(q,v),dot(q,n)); float len=length(thumb[3]-thumb[2]);
  float h=clamp(l.x/len,0.,1.); float r=mix(41.,35.,h)+5.*exp(-pow((h-.62)*3.6,2.));
  l.z+=5.*h*h; l.z/= l.z<0.? mix(1.,.84,h) : mix(1.,.76,h);
  float d=(length(vec3(l.x-len*h,l.yz))-r)*.86;
  return d; }
float finger(vec3 p, float y, float r, float out_, float lean){
  y+=shift; vec3 a=vec3(150.,y+30.,-120.), b=vec3(2.-out_,y+8.,-92.), c=vec3(-14.-out_,y,-34.), e=vec3(-2.-out_,y-lean,-2.), f=vec3(27.-out_,y-lean*1.6,9.);
  float d=melt(bone(p,a,b,r+4.,r+2.),bone(p,b,c,r+2.,r),24.); d=melt(d,bone(p,c,e,r,r-1.),24.); return melt(d,bone(p,e,f,r-1.,r-7.),24.); }
float digits(vec3 p){ if(p.x>210.) return 1e3; float d=finger(p,382.,36.,2.,7.); d=min(d,finger(p,466.,37.,-5.,3.)); d=min(d,finger(p,547.,36.,-1.,-2.)); return min(d,finger(p,621.,31.,8.,-7.)); }
float palm(vec3 p){ p.y-=shift; vec3 q=p-vec3(268.,600.,-134.); 
  vec3 b=abs(q)-vec3(112.,180.,8.); float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.)-48.;
  d=melt(d,bone(p,vec3(430.,680.,-112.),vec3(466.,840.,-112.),44.,74.),80.);
  vec3 w=p; w.z=(w.z+130.)*1.32-130.; d=melt(d,bone(w,vec3(236.,770.,-134.),vec3(400.,1010.,-138.),88.,112.)*.8,60.); d=melt(d,bone(w,vec3(372.,820.,-130.),vec3(590.,1500.,-150.),146.,122.)*.8,60.);
  // The palm stays behind the phone, whatever its size.
  return max(d,-1.5-phone(vec3(p.x,p.y+shift,min(p.z,-27.)))); }
float thumbs(vec3 p){ float d=bone(p,thumb[0],thumb[1],70.,50.); return melt(d,bone(p,thumb[1],thumb[2],49.,41.),26.); }
float body(vec3 p){ float d=melt(palm(p),thumbs(p),64.); d=melt(d,tip(p),20.); return min(d,digits(p)); }
// The cuff of a sleeve, knitted in ribs.
float cuff(vec3 p){ p.y-=max(shift,-20.); p.x+=min(shift+20.,0.)*.32; // The arm comes out of it when the hand reaches up.
  vec3 a=vec3(424.,985.,-134.), b=vec3(590.,1500.,-152.); vec3 w=p; w.z=(w.z+134.)*1.22-134.; vec3 q=w-a, c=normalize(b-a); float x=dot(q,c); vec3 o=q-c*x; float th=atan(o.z,dot(o,vec3(c.y,-c.x,0.)));
  float r=172.-smoothstep(0.,60.,x)*4.+1.7*sin(th*64.)*smoothstep(0.,14.,x); return (length(max(vec2(length(o)-r+9.,-x+9.),0.))+min(max(length(o)-r+9.,-x+9.),0.)-9.)*.8; }
// The skin gives way to the phone.
float hand(vec3 p){ float d=max(body(p),-1.5-phone(p)); return min(d,cuff(p)); }
vec3 normal(vec3 p){ vec2 e=vec2(1.,-1.)*1.2; return normalize(e.xyy*hand(p+e.xyy)+e.yyx*hand(p+e.yyx)+e.yxy*hand(p+e.yxy)+e.xxx*hand(p+e.xxx)); }
float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
// What stands in front of the glass, for its shadow there.
float front(vec3 p){ return min(melt(thumbs(p),tip(p),20.),digits(p)); }
float fall(vec3 p, vec3 l){ float s=1., t=5.; for(int i=0;i<18;i++){ float d=front(p+l*t); s=min(s,6.*d/t); t+=clamp(d,7.,44.); if(s<.01||t>420.) break; } return smoothstep(0.,1.,clamp(s,0.,1.)); }
float shade(vec3 p, vec3 l, float far){ float s=1., t=6.; for(int i=0;i<18;i++){ float d=hand(p+l*t); s=min(s,7.*d/t); t+=clamp(d,7.,44.); if(s<.01||t>far) break; } return smoothstep(0.,1.,clamp(s,0.,1.)); }
void main(){
  vec2 at=view.xy+vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size*view.zw;
  vec3 dir=normalize(vec3(at,0.)-EYE); float t=(EYE.z-270.)/-dir.z; vec3 p; float d; bool hit=false; float near=1e3, best=t, cover=1., px=view.z/size.x;
  vec3 light=normalize(vec3(-.42,-.62,.78));
  for(int i=0;i<72;i++){ p=EYE+dir*t; d=hand(p); if(d<near){near=d;best=t;} if(d<.35){hit=true;break;} t+=d*.92; if(p.z<-330.) break; }
  // Where the phone comes first, there is only the hand's shadow on it.
  // A ray that only just misses is part of the edge, which makes it smooth.
  if(!hit&&near<px){ hit=true; t=best; p=EYE+dir*t; cover=1.-near/px; }
  float glass=EYE.z/-dir.z; vec4 under=vec4(0.); vec3 g=EYE+dir*glass; float rim=phone(vec3(g.xy,-20.));
  if(rim<0.){
    float lit=fall(g+vec3(0.,0.,1.),light); float c=clamp(front(g)/58.,0.,1.); float a=(1.-lit)*.30+(1.-c)*(1.-c)*.42;
    under=vec4(0.,0.,0.,a*smoothstep(0.,-3.,rim)); if(!hit||t>glass){ ink=under; return; } }
  if(!hit){ ink=vec4(0.); return; }
  vec3 n=normal(p), v=-dir;
  vec3 u,w,o; axes(u,w,o); vec3 q=p-thumb[3]; vec3 l=vec3(dot(q,u),dot(q,w),dot(q,o));
  bool cloth=cuff(p)<body(p)-.5;
  // Creases over the joint, and the grain of skin.
  vec3 j=p-thumb[2]; float ja=dot(j,u), jr=length(j); float over=smoothstep(.1,.8,dot(n,o))*smoothstep(62.,38.,jr);
  float crease=0.; for(int i=-1;i<2;i++){ float x=(ja+4.-float(i)*11.-2.5*sin(dot(j,w)*.11+float(i)*2.))/2.1; crease+=exp(-x*x)*(i==0?1.:.65); }
  n=normalize(n+u*over*crease*.16);
  // The nails of the fingers, which face up where they come round the edge.
  vec3 fq=vec3(1e3); float fw=1.;
  if(p.x<120.&&!cloth){ vec4 ys=vec4(382.,466.,547.,621.)+shift, os=vec4(2.,-5.,-1.,8.), ls=vec4(7.,3.,-2.,-7.), rs=vec4(36.,37.,36.,31.); for(int i=0;i<4;i++){ vec3 h=p-vec3(27.-os[i],ys[i]-ls[i]*1.6,9.); if(abs(h.y)<abs(fq.y)){fq=h;fw=rs[i]/36.;} } }
  float grain=hash(floor(p.xy*1.6)+floor(p.z)); 
  float ao=1.; for(int i=1;i<5;i++){ float h=float(i)*13.; ao-=max(0.,h-min(hand(p+n*h),phone(p+n*h)+2.))*.026/float(i); } ao=clamp(ao,.12,1.);
  float key=dot(n,light), sun=shade(p+n*5.,light,360.);
  if(p.z<-6.){ vec3 s=p+light*((2.-p.z)/light.z); sun*=mix(.42,1.,smoothstep(-34.,46.,phone(s))); }
  float wrap=clamp((key+.42)/1.42,0.,1.), hard=clamp(key,0.,1.);
  vec3 base=skin;
  // Blood shows at the tip and the joints, more while the thumb presses.
  float rosy=exp(-dot(l,l)/2600.)*(.55+.45*press)+.35*exp(-jr*jr/2400.); 
  base=mix(base,base*vec3(1.09,.80,.74),clamp(rosy,0.,1.)*.62);
  base*=1.-over*crease*.13; base*=.985+.03*grain;
  vec3 c=base*(wrap*mix(.42,1.,sun)*vec3(1.02,.99,.95)*.95+vec3(.20,.21,.24)*(.5+.5*n.z));
  c+=base*vec3(.30,.07,.03)*(1.-abs(key*1.6-.1))*step(abs(key*1.6-.1),1.)*.42; // Light under the skin, where it turns away.
  vec3 hv=normalize(light+v); c+=vec3(1.)*pow(max(dot(n,hv),0.),26.)*.10*sun;
  // The nail.
  vec2 k=vec2((l.x+4.)/26.,l.y/25.); float e=pow(pow(abs(k.x),2.9)+pow(abs(k.y),2.9),1./2.9); float face=smoothstep(.25,.5,dot(n,o));
  if(p.x<120.&&fq.x<900.&&length(l)>70.){ k=vec2((fq.x-1.)/20.,fq.y/(19.*fw)); e=pow(pow(abs(k.x),2.7)+pow(abs(k.y),2.7),1./2.7); face=smoothstep(.2,.5,n.z); }
  float nail=smoothstep(1.02,.95,e)*face; vec3 plate=mix(base,vec3(.98,.80,.76),.55); float moon=smoothstep(.30,.0,length(vec2((k.x+.92)*1.1,k.y*.9))-.22); plate=mix(plate,vec3(1.,.93,.90),moon*.4);
  plate=mix(plate,vec3(1.,.96,.93),smoothstep(.74,.84,k.x)*.65);
  vec3 nn=normalize(n-w*k.y*.25); vec3 pc=plate*(clamp((dot(nn,light)+.4)/1.4,0.,1.)*mix(.5,1.,sun)*.92+.22)+vec3(1.)*pow(max(dot(nn,hv),0.),70.)*.5*sun;
  c=mix(c,pc,nail); c*=1.-.34*face*smoothstep(.09,.0,abs(e-1.03));
  if(cloth){ vec3 yarn=mix(vec3(.10),vec3(.80),dark); c=yarn*(clamp((dot(n,light)+.5)/1.5,0.,1.)*mix(.5,1.,sun)+.18)*(.94+.1*grain); }
  c*=mix(vec3(ao),vec3(1.),vec3(.12,.02,0.)*ao); 
  c+=vec3(.75,.85,1.)*pow(1.-max(dot(n,v),0.),3.5)*mix(.05,.22,dark)*ao;
  c*=mix(1.,.86,dark); c=pow(clamp(c,0.,1.),vec3(.94));
  // It goes out of sight below.
  float end=smoothstep(view.y+view.w,view.y+view.w-150.,at.y);
  float a=cover*end; ink=vec4(c,1.)*a+under*(1.-a);
}`

export type Hand = { to: (x: number, y: number) => void; tap: () => void; lift: () => void; rest: (away?: boolean) => void; redraw: () => void; still: (tip: V, shift: number) => void }

/** Draws the hand on a canvas. `moved` hears how far the grip leans, to tilt the phone with it. Without a graphics chip there is no hand. */
export function hold(canvas: HTMLCanvasElement, options: { skin: V; dark: () => boolean; still?: () => boolean; moved?: (lean: number, shift: number) => void }): Hand | null {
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const at = Object.fromEntries(["size", "view", "thumb", "shift", "dark", "press", "skin"].map(n => [n, gl.getUniformLocation(program, n)]))
  gl.uniform4f(at.view, ...VIEW)
  gl.uniform3f(at.skin, ...options.skin)

  const REST: V = [388, 470, 74]
  const goal = { tip: [...REST] as V, shift: 0 }
  const now = { tip: [...REST] as V, shift: 0, speed: [0, 0, 0] as V, slide: 0 }
  let pressed = 0 // When the last tap began.
  const draw = () => {
    const push = clamp(1 - Math.abs(performance.now() - pressed - 130) / 150, 0, 1)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at.size, canvas.width, canvas.height)
    gl.uniform3fv(at.thumb, reach(now.tip, now.shift).flat())
    gl.uniform1f(at.shift, now.shift)
    gl.uniform1f(at.dark, options.dark() ? 1 : 0)
    gl.uniform1f(at.press, push)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    options.moved?.((now.tip[0] - REST[0]) / 300, now.shift)
  }
  let frame = 0
  let last = 0
  const step = (time: number) => {
    const dt = Math.min(0.032, (time - last) / 1000 || 0.016)
    last = time
    const since = performance.now() - pressed
    // Down to the glass and up again.
    const down = since < 260 ? Math.sin(Math.min(1, since / 260) * Math.PI) ** 0.7 : 0
    const want: V = [goal.tip[0], goal.tip[1], goal.tip[2] * (1 - down) + 29 * down]
    let moving = since < 300
    for (const i of [0, 1, 2]) {
      const stiff = i === 2 ? 900 : 130
      now.speed[i] += ((want[i] - now.tip[i]) * stiff - now.speed[i] * 2 * Math.sqrt(stiff) * 0.92) * dt
      now.tip[i] += now.speed[i] * dt
      if (Math.abs(now.speed[i]) > 0.6 || Math.abs(want[i] - now.tip[i]) > 0.2) moving = true
    }
    now.slide += ((goal.shift - now.shift) * 90 - now.slide * 18) * dt
    now.shift += now.slide * dt
    if (Math.abs(now.slide) > 0.4) moving = true
    draw()
    frame = moving ? requestAnimationFrame(step) : 0
  }
  const wake = () => {
    if (options.still?.()) {
      Object.assign(now, { tip: [...goal.tip], shift: goal.shift, speed: [0, 0, 0], slide: 0 })
      return draw()
    }
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }
  new ResizeObserver(() => {
    const fine = Math.min(devicePixelRatio, 1.6)
    canvas.width = Math.round(canvas.clientWidth * fine)
    canvas.height = Math.round(canvas.clientHeight * fine)
    draw()
  }).observe(canvas)
  return {
    to(x, y) {
      goal.tip = [x, y, 62]
      goal.shift = clamp((y - 440) * 0.8, -215, 215)
      wake()
    },
    tap() {
      pressed = performance.now()
      wake()
    },
    // Aside after a tap, so that its result can be seen.
    lift() {
      goal.tip = [404, 480 + goal.shift, 74]
      wake()
    },
    // Beside what it last pressed, or out of the way when someone else uses the phone.
    rest(away = false) {
      goal.tip = away ? [474, 380, 40] : [...REST]
      goal.shift = 0
      wake()
    },
    redraw: draw,
    still(tip, shift) {
      Object.assign(now, { tip, shift, speed: [0, 0, 0], slide: 0 })
      Object.assign(goal, { tip, shift })
      draw()
    },
  }
}
