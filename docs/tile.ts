// The small tile before "Expo's" on the home page: colours that flow behind Expo's mark, which stays as Expo draws it.
// Without WebGL the tile keeps the still colours that style.css gives it.
const shader = `precision highp float;
uniform float time, size;
vec3 ramp(float k){
  vec3 c=mix(vec3(0.),vec3(.16,.02,.42),smoothstep(.30,.42,k));
  c=mix(c,vec3(.08,.28,.95),smoothstep(.40,.54,k));
  c=mix(c,vec3(0.,.68,.86),smoothstep(.54,.66,k));
  c=mix(c,vec3(.02,.78,.42),smoothstep(.66,.76,k));
  c=mix(c,vec3(.98,.50,.06),smoothstep(.78,.87,k));
  return mix(c,vec3(.86,.08,.16),smoothstep(.88,.97,k));
}
void main(){
  vec2 p=gl_FragCoord.xy/size*2.-1.; float t=time*.55;
  // Each turn bends the plane by itself, a little less each time, so the bands curl like oil on water.
  vec2 q=p*.95+vec2(.3*sin(t*.31),.3*cos(t*.23));
  for(int i=1;i<4;i++){ float n=float(i); q+=.62/n*sin(n*1.35*q.yx+t*vec2(.9,-.7)+vec2(n*1.7,n*2.9)); }
  float k=.5+.5*sin(q.x*1.5-q.y*1.1+t*.6);
  gl_FragColor=vec4(ramp(k*.93),1.);
}`

export function tile(canvas: HTMLCanvasElement, still: MediaQueryList) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" })
  if (!gl) return canvas.remove()
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}"], [gl.FRAGMENT_SHADER, shader]] as const) {
    const part = gl.createShader(type)!
    gl.shaderSource(part, source)
    gl.compileShader(part)
    gl.attachShader(program, part)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return canvas.remove()
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, "at")
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const time = gl.getUniformLocation(program, "time")
  const size = gl.getUniformLocation(program, "size")
  const draw = (seconds: number) => {
    const dots = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio))
    if (canvas.width !== dots) canvas.width = canvas.height = dots
    gl.viewport(0, 0, dots, dots)
    gl.uniform1f(time, seconds)
    gl.uniform1f(size, dots)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // It moves only while it can be seen, thirty times a second, and not for people who ask for less motion.
  let seen = false
  let asked = 0
  let last = 0
  let spent = 4
  const step = (now: number) => {
    asked = requestAnimationFrame(step)
    if (now - last < 30) return
    spent += Math.min(now - last, 100) / 1000
    last = now
    draw(spent)
  }
  const go = () => {
    cancelAnimationFrame(asked)
    last = performance.now()
    draw(spent)
    if (seen && !still.matches) asked = requestAnimationFrame(step)
  }
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    go()
  }).observe(canvas)
  still.addEventListener("change", go)
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(asked)
    canvas.remove()
  })
}
