// The small tile before "Expo's" on the home page: colours that flow behind Expo's mark, which stays as Expo draws it.
// Without WebGL the tile keeps the still colours that style.css gives it.
const shader = `precision highp float;
uniform float time, size;
// Heat as a camera shows it: black, violet, blue, cyan, green, yellow, orange, red, and black again.
vec3 heat(float k){
  vec3 c=vec3(
    smoothstep(.56,.70,k)-.30*smoothstep(.84,.95,k)+.20*smoothstep(.05,.15,k)*(1.-smoothstep(.15,.27,k)),
    (.34*smoothstep(.14,.27,k)+.62*smoothstep(.28,.50,k))*(1.-smoothstep(.68,.86,k)),
    .88*smoothstep(.04,.26,k)*(1.-smoothstep(.42,.58,k)));
  return c*(1.-smoothstep(.93,1.12,k));
}
float field(vec2 p,float t){
  // The plane is bent three times, so what runs through it curls.
  vec2 q=p*.8;
  for(int i=1;i<4;i++){ float n=float(i); q+=.55/n*sin(n*1.25*q.yx+t*vec2(.62,-.47)+vec2(n*1.9,n*3.1)); }
  // Soft hills of heat, and a cliff that wanders over them: where it is steep, every colour fits in one thin line.
  float hills=.95*sin(q.x*1.35+t*.52)*cos(q.y*1.2-t*.37)+.18*sin(q.y*2.1+t*.8);
  float cliff=q.x*.8+q.y*.62+1.15*sin(t*.43);
  return hills-.12+.62*(1.+cliff/sqrt(cliff*cliff+.0016));
}
void main(){
  vec2 p=gl_FragCoord.xy/size*2.-1.; float dot=1./size; vec3 c=vec3(0.);
  // Four looks at each point, or the thin line breaks up.
  for(int i=0;i<4;i++){ float n=float(i); c+=heat(field(p+dot*vec2(mod(n,2.)-.5,floor(n/2.)-.5),time)); }
  gl_FragColor=vec4(c/4.,1.);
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

  // It moves only while it can be seen, and not for people who ask for less motion.
  let seen = false
  let asked = 0
  let last = 0
  // It starts, and for some people stays, where there is plenty of colour.
  let spent = 21.6
  const step = (now: number) => {
    asked = requestAnimationFrame(step)
    spent += (Math.min(now - last, 100) / 1000) * 1.4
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
