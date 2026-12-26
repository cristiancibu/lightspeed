// The logo's two entrances, drawn over it on a canvas. Each frame the shapes are drawn flat, then a shader bends them
// as glass and water would: red, green and blue bend by different amounts, which gives the coloured edges.
//   bullet: something unseen flies through from the left and breaks the sound barrier, and the logo comes up in its wake.
//   line: the thin bar of the bolt runs out the whole name and becomes the stem of the d. The wide bar chases it, and pops it out.
export type Kind = "bullet" | "line"
/** How long each one lasts, in seconds. */
export const length: Record<Kind, number> = { bullet: 1.7, line: 2.25 }

// The logo's own drawing is 1523 by 187. The canvas is larger than the logo by these, in pixels at the size of the sidebar.
const [W, H] = [1523, 187]
const pad = { left: 18, right: 58, y: 26 }
const wide = 180
const scale = wide / W
const high = H * scale

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const inOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2)
const out = (k: number) => 1 - (1 - k) ** 3
/** Goes to 1 as a spring does, past it and back. */
const spring = (t: number, speed = 21, calm = 8) => (t <= 0 ? 0 : 1 - Math.exp(-calm * t) * Math.cos(speed * t))
/** A knock that dies away. */
const knock = (t: number, speed = 24, calm = 8) => (t <= 0 ? 0 : Math.exp(-calm * t) * Math.sin(speed * t))

const shader = `precision highp float;
uniform sampler2D logo; uniform vec2 size; uniform vec4 box; uniform float dots, time, mode; uniform vec3 ink, ground;
uniform vec2 head; uniform float wake; uniform vec3 pop;
float seen(vec2 p){ vec2 q=p/size; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 0.; return texture2D(logo,q).a; }
float line(float d,float w){ return exp(-d*d/(w*w)); }
void main(){
  vec2 p=vec2(gl_FragCoord.x/dots,size.y-gl_FragCoord.y/dots);
  vec3 cover=vec3(0.);
  float mid=box.y+box.w*.5, dy=p.y-mid, side=dy/(abs(dy)+3.);
  for(int n=0;n<3;n++){
    float c=float(n)-1.; vec2 move=vec2(0.); float show=1., extra=0., light=0.;
    if(mode<.5){
      // How long ago the front, round like a bow wave, came by here.
      float speed=620., x=time*speed-30., age=(x-p.x-dy*dy*.05)/speed;
      show=smoothstep(-.004,.02,age);
      float a=max(age,0.), calm=exp(-a/.24);
      move=vec2(5.5*cos(a*27.+dy*.16),3.8*side*sin(a*31.-abs(dy)*.22))*calm*(1.+c*.42);
      move.x+=c*3.2*exp(-a/.17);
      light=.55*exp(-a/.2)*max(0.,sin(a*34.-dy*.3+c*.9));
      // The sound barrier breaks: one round wave over the bolt, then rings that open behind the bullet, seen from the side.
      for(int k=0;k<5;k++){
        float f=float(k), born=k==0?46.:46.+f*44., t=time-(born+30.)/speed;
        if(t>0.){
          float flat_=k==0?1.:.4, r=(k==0?30.:27.-f*1.5)*(1.-exp(-t/.12))+1.5, fade=exp(-t/(k==0?.2:.15));
          vec2 o=vec2((p.x-born-t*46.)/flat_,dy); float far=length(o)+.001, e=far-r;
          extra+=(k==0?.6:.46)*line(e-c*1.5,1.+t*5.)*fade;
          // Inside the edge hangs a breath of mist.
          extra+=.13*smoothstep(-13.,-1.,e)*step(e,0.)*fade;
          move+=o/far*(k==0?4.5:3.)*exp(-e*e/22.)*fade*(1.+c*.5);
        }
      }
      // A collar of vapour rides on the bullet.
      { vec2 o=vec2((p.x-x+13.)/.36,dy); float e=length(o)-13.5-1.2*sin(time*70.); extra+=.34*line(e-c*1.2,2.6)*smoothstep(.0,.06,time); }
      // The bullet is clear glass: only what it bends and the light on its edge show it.
      vec2 b=vec2(p.x-(x-4.),dy); float nose=b.x>0.?b.x*.62:b.x*.42; float r=length(vec2(nose,b.y));
      if(r<7.5){ float k=r/7.5; move=-b*(.55-.4*k*k)*(1.+c*.16); show=1.; light=.3*(1.-k); }
      extra+=.62*line(r-7.2-c*.55,.75)*(.45+.55*smoothstep(-6.,6.,b.y+b.x*.3));
    } else {
      // The bar itself stays sharp. What it has just passed is bent.
      float d=head.x-p.x-dy*.47, near=d>0.?exp(-d/24.)*smoothstep(1.,9.,d):0.;
      move=vec2(2.6*sin(d*.3),1.8*side*sin(d*.42))*near*wake*(1.+c*.4);
      move.x+=c*wake*(.55+1.1*near)*exp(-abs(d)/30.);
      light=.3*wake*near*max(0.,sin(d*.5+c));
      if(pop.z>0.){
        vec2 o=p-pop.xy; float r=length(o)+.001, front=pop.z*190., g=r-front, fade=exp(-pop.z/.16);
        float ring=exp(-g*g/60.);
        move+=o/r*(5.*ring*cos(g*.35)*smoothstep(0.,14.,r)*(1.+c*.35)+c*.8*exp(-r/40.))*fade;
        extra+=.42*line(g-c*1.7,1.1)*fade*smoothstep(2.,9.,r);
      }
    }
    // Light thins out before the canvas ends.
    extra*=smoothstep(0.,14.,size.x-p.x)*smoothstep(0.,9.,p.y)*smoothstep(0.,9.,size.y-p.y);
    float a=seen(p+move)*show*(1.-light);
    a=clamp(a+extra*(1.-a),0.,1.);
    if(n==0)cover.r=a; else if(n==1)cover.g=a; else cover.b=a;
  }
  float most=max(cover.r,max(cover.g,cover.b));
  gl_FragColor=vec4(ground*(most-cover)+ink*cover,most);
}`

type Drops = { x: number; y: number; vx: number; vy: number; r: number }[]
/** What bursts out of the d. Always the same, so every frame can be drawn on its own. */
const drops: Drops = Array.from({ length: 11 }, (_, i) => {
  const turn = -1.45 + i * 0.29
  const push = 780 + ((i * 53) % 7) * 95
  return { x: 1502, y: 75, vx: Math.cos(turn) * push * 0.62, vy: Math.sin(turn) * push * 0.78, r: 7 + ((i * 31) % 5) * 2.4 }
})
/** Where the middle of each letter is, for when a bar comes by. */
const middles = [307, 396, 494, 644, 762, 875, 1017, 1163, 1309, 1455]

// When the line's parts happen, in seconds.
const at = { run: 0.2, there: 0.72, chase: 0.86, hit: 1.26, back: 1.3 }
/** Draws the shapes of `line` at a time, and says where its glass is. */
const drawLine = (g: CanvasRenderingContext2D, [bolt, second, first, ...letters]: Path2D[], t: number) => {
  // Where a bar is: its middle at half the height of the capitals.
  const run = inOut(part(t, at.run, at.there))
  const chase = inOut(part(t, at.chase, at.hit))
  const ready = (from: number) => -34 * Math.sin(Math.PI * part(t, from - 0.2, from + 0.02))
  const x1 = 15 + ready(at.run) + run * (1502 - 15)
  const x2 = 61 + ready(at.chase) + chase * (1502 - 61)
  const under = (draw: () => void) => {
    g.save()
    draw()
    g.restore()
  }
  /** A bar as it flies: it leans as in the logo, grows, and stands up straight at the end. */
  const bar = (x: number, thick: number, lean: number, tall: number, alpha = 1) => {
    g.globalAlpha = alpha
    const [top, bottom] = [75 - tall / 2, 75 + tall / 2]
    g.beginPath()
    g.lineJoin = "round"
    g.lineWidth = 9
    const [w, s] = [Math.max(1, thick / 2 - 4.5), lean / 2]
    g.moveTo(x - w + s, top + 4.5)
    g.lineTo(x + w + s, top + 4.5)
    g.lineTo(x + w - s, bottom - 4.5)
    g.lineTo(x - w - s, bottom - 4.5)
    g.closePath()
    g.fill()
    g.stroke()
    g.globalAlpha = 1
  }
  // The bolt draws back as each bar leaves it, and takes the knock when they return.
  const kick = 13 * knock(t - at.run - 0.05) + 17 * knock(t - at.chase - 0.05) - 20 * knock(t - at.back - 0.13)
  under(() => {
    g.globalAlpha = out(part(t, 0, 0.14))
    g.translate(-kick, 0)
    g.fill(bolt)
  })
  // The name, up to where the thin bar has come.
  if (t > at.run) under(() => {
    if (run < 1) {
      g.beginPath()
      g.moveTo(230, -200)
      g.lineTo(x1 + 128, -200)
      g.lineTo(x1 - 128, 400)
      g.lineTo(230, 400)
      g.clip()
    }
    letters.forEach((letter, i) => {
      // Each one hops as the wide bar runs under it.
      const passed = (x: number, from: number, to: number, start: number) => {
        const k = clamp((x - start) / (1502 - start))
        return from + (to - from) * (k < 0.5 ? (k / 8) ** 0.25 : 1 - (2 * (1 - k)) ** 0.25 / 2)
      }
      const since1 = t - passed(middles[i], at.run, at.there, 15)
      const since2 = t - passed(middles[i], at.chase, at.hit, 61)
      const last = i === letters.length - 1
      const hop = last ? 0 : 46 * knock(since2, 17, 9)
      const grow = last ? 0.3 * knock(t - at.hit, 23, 7.5) + 0.09 * knock(t - at.there + 0.03, 26, 9) : 0.05 * knock(since1, 24, 10)
      under(() => {
        const foot = last ? 75 : 150
        g.translate(middles[i], foot - hop)
        g.transform(1, 0, -0.2 * knock(since2, 19, 9), 1, 0, 0)
        g.scale(1 + grow * (last ? 1 : -1), 1 + grow)
        g.translate(-middles[i], -foot)
        g.fill(letter)
      })
    })
  })
  // The thin bar: waiting, running, then inside the d.
  if (t < at.run + 0.001) under(() => {
    g.globalAlpha = out(part(t, 0, 0.14))
    g.translate(x1 - 15, 0)
    g.fill(first)
  })
  else if (t < at.there + 0.02) {
    const end = part(run, 0.82, 1)
    for (const [behind, alpha] of [[0.09, 0.12], [0.045, 0.28]] as const) {
      const then = inOut(part(t - behind, at.run, at.there))
      if (run - then > 0.02) bar(15 + then * 1487, 16, 62, 146 * 0.82, alpha * (1 - end))
    }
    bar(x1, mix(19, 40, end), mix(66, 0, end), mix(120, 150, end))
  }
  // The wide bar goes after it, wider still.
  if (t < at.chase + 0.001) under(() => {
    g.globalAlpha = out(part(t, 0, 0.14))
    g.translate(x2 - 61, 0)
    g.fill(second)
  })
  else if (t < at.hit) {
    for (const [behind, alpha] of [[0.08, 0.12], [0.04, 0.26]] as const) {
      const then = inOut(part(t - behind, at.chase, at.hit))
      if (chase - then > 0.02) bar(61 + then * 1441, 34, 68, 150, alpha)
    }
    bar(x2, mix(26, 62, out(part(chase, 0, 0.3))), 68, mix(120, 178, out(part(chase, 0, 0.3))))
  }
  // The burst.
  const age = t - at.hit
  if (age > 0 && age < 0.55) for (const d of drops) {
    const k = 1 - Math.exp(-age * 5)
    g.beginPath()
    g.arc(d.x + (d.vx * k) / 3.2, d.y + (d.vy * k) / 5 + 320 * age * age, d.r * (1 - part(age, 0.1, 0.55)), 0, 7)
    g.fill()
  }
  // The thin bar is knocked out of the d, and turns over as it goes.
  if (age > 0 && age < 0.5) under(() => {
    const k = 1 - Math.exp(-age * 5.5)
    g.translate(1530 + 400 * k, 75 - 150 * k + 420 * age * age)
    g.rotate(0.45 + age * 9)
    g.scale(1 - 0.35 * k, 1 - 0.35 * k)
    g.translate(0, -75)
    bar(0, 19, 0, 120, 1 - part(age, 0.26, 0.5))
  })
  // New bars slide in behind the bolt.
  for (const [path, wait] of [[second, 0], [first, 0.07]] as const) {
    const since = t - at.back - wait
    if (since > 0) under(() => {
      g.globalAlpha = part(since, 0, 0.08)
      g.translate(-170 * (1 - spring(since, 17, 9)), 0)
      g.fill(path)
    })
  }
  const flying = t < at.there + 0.12 ? { x: x1, wake: run > 0 ? 1 - part(t, at.there - 0.04, at.there + 0.12) : 0 } : { x: x2, wake: chase > 0 ? 1.35 * (1 - part(t, at.hit - 0.03, at.hit + 0.1)) : 0 }
  return { ...flying, pop: Math.max(0, age) }
}

export type Player = {
  /** Draws one moment, in seconds. */
  draw(kind: Kind, time: number): void
  /** Plays one through. `speed` 0.25 is four times slower. */
  play(kind: Kind, speed?: number): Promise<void>
}
/** Gets a logo ready. `null` where the browser has no WebGL: the logo then just stands there. */
export async function player(logo: HTMLElement, file: string): Promise<Player | null> {
  const plain = logo.querySelector("span")!
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl", { antialias: false })
  const flat = document.createElement("canvas")
  const g = flat.getContext("2d")
  if (!gl || !g) return null
  // The shapes come from the logo's own file: the bolt, its wide and thin bars, then the letters.
  const drawing = await (await fetch(file)).text()
  const place = new DOMMatrix([0.81829, 0, 0, 0.81829, 65.63, 0])
  const shapes = [...drawing.matchAll(/<path d="([^"]+)"/g)].map(([, d], i) => {
    const shape = new Path2D()
    shape.addPath(new Path2D(d), i < 3 ? place : undefined)
    return shape
  })
  if (shapes.length !== 13) return null

  const compile = (type: number, source: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    return s
  }
  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}"))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, shader))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
  const spot = (name: string) => gl.getUniformLocation(program, name)
  const spots = Object.fromEntries(["size", "box", "dots", "time", "mode", "ink", "ground", "head", "wake", "pop"].map(n => [n, spot(n)]))

  const size = { w: pad.left + wide + pad.right, h: Math.round(high + pad.y * 2) }
  const top = (size.h - high) / 2
  Object.assign(canvas.style, { position: "absolute", pointerEvents: "none" })
  canvas.setAttribute("aria-hidden", "true")
  const colour = (text: string, other: number[]) => {
    const n = text.match(/[\d.]+/g)?.map(Number) ?? []
    return n.length < 3 || n[3] === 0 ? other : n.slice(0, 3).map(v => v / 255)
  }

  const draw = (kind: Kind, time: number) => {
    // The preview shows the logo larger than the sidebar does.
    const zoom = plain.offsetWidth / wide
    const dots = Math.min(4, devicePixelRatio * zoom)
    const [w, h] = [Math.round(size.w * dots), Math.round(size.h * dots)]
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = flat.width = w
      canvas.height = flat.height = h
    }
    Object.assign(canvas.style, { width: `${size.w * zoom}px`, height: `${size.h * zoom}px`, left: `${plain.offsetLeft - pad.left * zoom}px`, top: `${plain.offsetTop + plain.offsetHeight / 2 - (size.h * zoom) / 2}px` })
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, w, h)
    g.setTransform(dots * scale, 0, 0, dots * scale, dots * pad.left, dots * top)
    let glass = { x: 0, wake: 0, pop: 0 }
    if (kind === "line") glass = drawLine(g, shapes, time)
    else for (const shape of shapes) g.fill(shape)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat)
    gl.viewport(0, 0, w, h)
    gl.uniform2f(spots.size, size.w, size.h)
    gl.uniform4f(spots.box, pad.left, top, wide, 150 * scale)
    gl.uniform1f(spots.dots, dots)
    gl.uniform1f(spots.time, time)
    gl.uniform1f(spots.mode, kind === "line" ? 1 : 0)
    gl.uniform3fv(spots.ink, colour(getComputedStyle(logo).color, [0, 0, 0]))
    gl.uniform3fv(spots.ground, colour(getComputedStyle(logo.parentElement!).backgroundColor, document.body.classList.contains("home") ? [0, 0, 0] : [1, 1, 1]))
    gl.uniform2f(spots.head, pad.left + glass.x * scale, top + 75 * scale)
    gl.uniform1f(spots.wake, glass.wake)
    gl.uniform3f(spots.pop, pad.left + 1502 * scale, top + 75 * scale, glass.pop)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!canvas.isConnected) logo.append(canvas)
    plain.style.opacity = "0"
  }
  let turn = 0
  const play = (kind: Kind, speed = 1) => new Promise<void>(done => {
    const mine = ++turn
    let start = 0
    const frame = (now: number) => {
      if (mine !== turn) return done()
      start ||= now
      const time = ((now - start) / 1000) * speed
      if (time < length[kind] && !gl.isContextLost()) {
        draw(kind, time)
        requestAnimationFrame(frame)
        return
      }
      canvas.remove()
      plain.style.opacity = ""
      done()
    }
    requestAnimationFrame(frame)
  })
  return { draw, play }
}
