(()=>{
// Scroll Gradient Reveal by Cycloto (https://cycloto.com) — static site adapter
const MAX_COLORS = 8 // before + up to 6 gradient colours + after

const clamp01 = (v        ) => Math.min(1, Math.max(0, v))
function smooth(a        , b        , v        ) {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
// The gradient uses the first 85% of the scroll; the last 15% is a calm hold
// on the after colour so the after text can be read.
const revealOf = (raw        ) => clamp01(raw / 0.85)

// Turn any CSS colour into [r, g, b] numbers between 0 and 1.
let colorCtx                                  = null
function toRGB(input        )                           {
  let str = String(input || "#000").trim()
  if (!colorCtx) colorCtx = document.createElement("canvas").getContext("2d")
  if (colorCtx) {
    colorCtx.fillStyle = "#000"
    colorCtx.fillStyle = str
    str = String(colorCtx.fillStyle)
  }
  if (str[0] === "#") {
    const n = parseInt(str.slice(1, 7), 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const nums = str.match(/[\d.]+/g)
  if (nums && nums.length >= 3) return [+nums[0] / 255, +nums[1] / 255, +nums[2] / 255]
  return [0, 0, 0]
}

// ---------- WebGL ----------

const VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }"
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uP;
uniform vec3 uCol[${MAX_COLORS}];
uniform float uCount;
uniform float uAmp;
uniform float uWidth;
uniform float uCenter;
uniform float uBand;
uniform float uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// Walk through the colour list: 0 = before colour, 1 = after colour.
vec3 ramp(float t){
  float seg = t * (uCount - 1.0);
  vec3 c = uCol[0];
  for (int i = 1; i < ${MAX_COLORS}; i++) {
    if (float(i) < uCount) {
      float k = clamp(seg - float(i - 1), 0.0, 1.0);
      c = mix(c, uCol[i], k);
    }
  }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  // The hill grows quickly at first (one scroll click shows a glow)...
  float g = clamp(p / 0.5, 0.0, 1.0);
  float grow = 1.0 - (1.0 - g) * (1.0 - g);
  // ...while the whole thing rises slowly, then faster, to cover the screen.
  float rise = p * p * (3.0 - 2.0 * p);
  rise = pow(rise, 1.35);
  // On tall (portrait) screens, widen the hill so it doesn't look like a spike.
  float aspect = uRes.x / uRes.y;
  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - uCenter) / max(w, 0.01);
  float bell = exp(-a * a);
  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;
  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t);
  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`

                   
                           
                    
                 
                 
                  
                                                
 

function compile(gl                       , type        , src        ) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

// Frees everything the GPU holds. Safe with missing parts.
function freeGL(
  gl                       ,
  p                                                                                                            
) {
  if (gl.isContextLost()) return
  gl.useProgram(null)
  if (p.prog) {
    if (p.vs) gl.detachShader(p.prog, p.vs)
    if (p.fs) gl.detachShader(p.prog, p.fs)
    gl.deleteProgram(p.prog)
  }
  if (p.vs) gl.deleteShader(p.vs)
  if (p.fs) gl.deleteShader(p.fs)
  if (p.buf) gl.deleteBuffer(p.buf)
}

function initGL(canvas                   )                 {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false })
  if (!gl) return null
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  const prog = vs && fs ? gl.createProgram() : null
  if (!vs || !fs || !prog) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  if (!buf) {
    freeGL(gl, { vs, fs, prog })
    return null
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  // One big triangle that covers the screen.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u                                              = {}
  ;["uRes", "uP", "uCol", "uCount", "uAmp", "uWidth", "uCenter", "uBand", "uGrain"].forEach(
    (n) => (u[n] = gl.getUniformLocation(prog, n))
  )
  return { gl, prog, vs, fs, buf, u }
}

const root=document.querySelector('.hero'), stage=root.querySelector('.stage'),canvas=stage.querySelector('canvas')
const before=root.querySelector('.before'), after=root.querySelector('.after'),header=document.querySelector('.site-header')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const colors=new Float32Array(MAX_COLORS*3)
;['#F7F3F0','#F1E3DC','#D9A48C','#B0603F','#5E2A1B','#120A07'].forEach((c,i)=>colors.set(toRGB(c),i*3))
let state=null,frame=0,progress=0,enabled=false
function render(p){
 if(!state){
  canvas.style.background='rgb('+[247-229*p,243-233*p,240-233*p].join(',')+')'
  return
 }
 const {gl:g,u}=state,d=Math.min(devicePixelRatio||1,1.5)
 const w=Math.round(stage.clientWidth*d),h=Math.round(stage.clientHeight*d)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 g.viewport(0,0,w,h);g.uniform2f(u.uRes,w,h);g.uniform1f(u.uP,p);g.uniform3fv(u.uCol,colors)
 for(const [key,value] of Object.entries({uCount:6,uAmp:.6,uWidth:.25,uCenter:.5,uBand:.38,uGrain:4}))g.uniform1f(u[key],value)
 g.drawArrays(g.TRIANGLES,0,3)
}
function place(el,k,dy){
 el.style.opacity=k
 el.style.transform='translateY('+dy*(1-k)+'px)'
 el.style.filter=k===1?'none':'blur('+6*(1-k)+'px)'
 el.inert=k<.5
}
function tick(){
 frame=0
 if(!enabled){header.classList.toggle('light',after.getBoundingClientRect().top>header.offsetHeight);return}
 const target=clamp01((header.offsetHeight-root.getBoundingClientRect().top)/(root.offsetHeight-stage.offsetHeight))
 const diff=target-progress
 progress=Math.abs(diff)<.0005?target:progress+diff*.892
 const p=revealOf(progress)
 render(p)
 place(before,1-smooth(.12,.45,p),-24)
 place(after,smooth(.78,1,p),24)
 header.classList.toggle('light',p<.78)
 if(progress!==target)kick()
}
function kick(){if(!frame)frame=requestAnimationFrame(tick)}
function resize(){
 root.classList.add('active')
 enabled=!reduced.matches&&stage.clientHeight>=Math.max(before.offsetHeight,after.offsetHeight)
 root.classList.toggle('active',enabled)
 if(enabled&&!state)state=initGL(canvas)
 if(!enabled){place(before,1,0);place(after,1,0)}
 kick()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();state=null;kick()})
canvas.addEventListener('webglcontextrestored',resize)
window.addEventListener('scroll',kick,{passive:true})
window.addEventListener('resize',resize)
reduced.addEventListener('change',resize)
resize()
document.fonts.ready.then(resize)
})()
