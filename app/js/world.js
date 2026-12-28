// The 3D scene behind every page. About 250 smooth bars, the building block of the FEC logo,
// stand in one formation at a time and fly to the next. Raw WebGL2: bars, their reflection in a
// dark floor, a soft glow, and a blur that comes in when there is something to read.
import gsap from '../vendor/gsap/index.js'
import { reduced } from './util.js'

const { sin, cos, abs, min, max, floor, exp, log, sqrt, round, tan, PI, atan2, asin } = Math
const canvas = document.getElementById('world'), phone = () => innerWidth < 900
const MAX = 252, F = 12 // bars, and numbers per bar: place 3, size 3, slope of top and bottom, turn 2, white, green
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s) }
const noise = (a, b) => { const i = floor(a), u = a - i, p = u * u * (3 - 2 * u); return hash(i, b) * (1 - p) + hash(i + 1, b) * p }

let o, k // where the current bar is written
const bar = (x, y, z, w, h, d, white, green, top = 0, bottom = top, ry = 0, rx = 0) => { o[k] = x; o[k + 1] = y; o[k + 2] = z; o[k + 3] = w; o[k + 4] = h; o[k + 5] = d; o[k + 6] = top; o[k + 7] = bottom; o[k + 8] = ry; o[k + 9] = rx; o[k + 10] = white; o[k + 11] = green }
const none = (i) => { const a = i * 2.4, r = 5 + (i % 7); bar(cos(a) * r, 2 + (i % 5), sin(a) * r, 0, 0, 0, 0.5, 0) }

// The logo, cut into upright slats that keep its exact outline.
const slats = []
{
  const cut = (x0, x1, n, top, bottom, green) => { for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, m = (a + b) / 2, s = 10.5 / 169; slats.push({ x: (m - 89) * s, w: (b - a) * s * 0.9, y: (119.5 - (top(m) + bottom(m)) / 2) * s, h: (bottom(m) - top(m)) * s, t: -(top(b) - top(a)) / (b - a), b: -(bottom(b) - bottom(a)) / (b - a), green }) } }
  const l = (x0, y0, x1, y1) => (x) => y0 + ((x - x0) * (y1 - y0)) / (x1 - x0)
  const t1 = l(49, 82, 129, 35), t2 = l(49, 130, 113.5, 92), t3 = l(50.5, 182, 80.5, 163)
  cut(49, 121, 18, t1, l(49, 120, 121, 78), 0); cut(121, 129, 2, t1, l(121, 78, 129, 35), 0)
  cut(49, 101.5, 13, t2, l(49, 168, 101.5, 140), 0); cut(101.5, 113.5, 3, t2, l(101.5, 140, 113.5, 92), 0)
  cut(50.5, 80.5, 8, t3, l(50.5, 182, 80.5, 204), 1)
}
let open = 14 // days of the running course that are open

// Every formation: bar i at time t.
const arts = {
  logo: (i, t) => {
    const s = slats[i]; if (!s) return none(i)
    const v = sin(s.x * 0.55 - t * 0.9 + s.y * 0.2)
    bar(s.x, s.y + 5.9, v * 0.28, s.w, s.h, 1.25, s.green ? 0 : 1, s.green, s.t, s.b, v * 0.1)
  },
  // An order book: buyers left, sellers right, the price between them.
  market: (i, t) => {
    const c = i % 36, r = floor(i / 36), e = c - 17.5, q = r * 0.7 - t * 0.45, a = abs(e)
    const h = 0.3 + a ** 1.25 * 0.15 * (0.55 + 0.9 * noise(c * 0.35 + 40 * (e > 0), 1) * 0.5 + 0.55 * noise(q + c * 0.23, 2))
    bar(e * 0.64 + sin(q * 0.8) * 1.1, h / 2, (r - 3) * 1.75, 0.46, h, 1.15, e > 0 ? 1 : 0, e > 0 ? 0 : 1)
  },
  // The price of an option, one ribbon for each date to expiry.
  options: (i, t) => {
    const n = 28, c = i % n, r = floor(i / n), w = 22 / n, x = (c - n / 2 + 0.5) * w, life = 0.35 + r * 0.42 * (0.85 + 0.15 * sin(t * 0.6))
    const f = (p) => life * log(1 + exp(min(40, p / life))) * 0.72, s = (f(x + 0.05) - f(x - 0.05)) / 0.1
    bar(x, 0.9 + f(x) + 0.12 * sin(t * 0.8 + r * 0.6 + x * 0.3), 5.6 - r * 1.4, w * 1.03, 0.2, 0.92, r === 0 ? 1 : 0, r === 0 ? 0 : 1, s)
  },
  // Prices that wander.
  walks: (i, t) => {
    const n = 36, c = i % n, r = floor(i / n), w = 23 / n, x = (c - n / 2 + 0.5) * w
    const f = (p) => { const s = p * 0.42 + t * 0.32; return 2.2 + r * 0.25 + 3.6 * (noise(s, r * 5 + 1) - 0.4) + 1.5 * (noise(s * 2.4, r + 9) - 0.5) + p * 0.11 }
    bar(x, f(x), 5.4 - r * 1.8, w * 1.03, 0.24, 0.8, r === 2 ? 0 : 1, r === 2 ? 1 : 0, (f(x + w / 2) - f(x - w / 2)) / w)
  },
  // Everyone who signed up.
  crowd: (i, t) => {
    const r = 0.66 * sqrt(i + 0.5), a = i * 2.39996, v = 0.5 + 0.5 * sin(t * 0.9 - r * 0.75), h = 0.45 + 3.4 * v * v * (1.15 - r / 14), g = i % 6 === 2
    bar(cos(a) * r, h / 2, sin(a) * r, 0.5, h, 0.5, g ? 0 : 1, g ? 1 : 0)
  },
  podium: (i, t) => { if (i > 2) return none(i); const h = [4.7, 6.6, 3.1][i] + 0.12 * sin(t + i * 2); bar([-4.5, 0, 4.5][i], h / 2, 0, 4.2, h, 4, i === 2 ? 0 : 1, i === 2 ? 1 : 0) },
  // The four slanted bars that label our verticals.
  four: (i, t) => { if (i > 3) return none(i); const g = floor(t / 2.4) % 4 === i, h = 5.6 + 0.9 * sin(t * 0.8 + i * 1.2); bar((i - 1.5) * 4, h / 2 + 1.1, 0, 2.9, h, 2.6, g ? 0 : 1, g ? 1 : 0, 0.5875) },
  // One stair for each day. Open days are lit.
  steps: (i, t) => { if (i > 13) return none(i); const h = 0.7 + i * 0.46 + (i === open - 1 ? 0.12 * sin(t * 2) : 0); bar((i - 6.5) * 1.5, h / 2, 0, 1.32, h, 4.6, i < open - 1 ? 1 : i === open - 1 ? 0 : 0.03, i === open - 1 ? 1 : 0) },
  // Tokens on a curved wall, turning over one at a time.
  mint: (i, t) => {
    if (i > 48) return none(i)
    const c = (i % 7) - 3, r = floor(i / 7), s = hash(i, 4), q = t * 0.16 + s * 6, flip = floor(q) + smooth(0, 0.28, q - floor(q)), a = c * 0.2, g = hash(i, floor(q + 0.86)) > 0.66
    bar(sin(a) * 12.5, 1.1 + r * 1.75, cos(a) * -12.5 + 11.5, 1.48, 1.48, 0.34, g ? 0 : 1, g ? 1 : 0, 0, 0, -a + flip * PI)
  },
  // Two companies become one.
  merge: (i, t) => {
    const m = smooth(0.25, 0.9, 0.5 + 0.5 * cos(t * 0.42)), b = i % 2, n = floor(i / 2), own = 1 - (2 * (n + 0.5)) / 126, all = 1 - (2 * (i + 0.5)) / MAX, a = n * 2.39996 + t * (b ? 0.25 : -0.25), A = i * 2.39996 + t * 0.2
    const y = own * (1 - m) + all * m, q = sqrt(max(0, 1 - y * y)), x = cos(a) * (1 - m) + cos(A) * m, z = sin(a) * (1 - m) + sin(A) * m, l = sqrt(x * x + z * z) || 1, nx = (x / l) * q, nz = (z / l) * q, R = 2.9 + 1.2 * m
    bar(nx * R + (b ? 1 : -1) * 3.7 * (1 - m), y * R + 5, nz * R, 0.52 + 0.1 * m, 0.52 + 0.1 * m, 0.52, b ? 0 : 1, b, 0, 0, atan2(nx, nz), -asin(y))
  },
  // Low tiles that ripple under the partners' symbols.
  floor: (i, t) => { const c = i % 21, r = floor(i / 21), x = (c - 10) * 1.7, z = (r - 5.5) * 1.7, h = 0.2 + 0.55 * (1 + sin(sqrt(x * x + z * z) * 0.62 - t * 1.1)); bar(x, h / 2, z, 1.5, h, 1.5, 0.05, hash(i, 2) > 0.93 ? 0.75 : 0) },
  // Three that sit behind text: rivers, a wide ring, and rising columns.
  stream: (i, t) => {
    const r = i % 6, p = (floor(i / 6) / 42 + t * (0.006 + r * 0.0014) + hash(r) + 0.012 * hash(i)) % 1, x = (p - 0.5) * 46, y = -0.5 + r * 3 + 1.5 * sin(x * 0.2 + r * 1.7 + t * 0.22)
    bar(x, y, (hash(i, 3) - 0.5) * 9, 0.75, 0.16, 0.5, r % 3 === 1 ? 0 : 0.75, r % 3 === 1 ? 1 : 0, 0.3 * cos(x * 0.2 + r * 1.7 + t * 0.22))
  },
  orbit: (i, t) => {
    const r = i % 3, a = (floor(i / 3) / 84) * PI * 2 + t * (0.05 - r * 0.016), R = 11.5 + r * 2.6 + 0.5 * sin(a * 5 + t * 0.5), s = 0.34 + 0.4 * hash(i, 1)
    bar(cos(a) * R * 1.35, 6.5 + sin(a) * R * 0.78, sin(a * 2 + r) * 3, s, s * 1.7, s, r === 1 ? 0 : 0.75, r === 1 ? 1 : 0, 0.5, 0.5, a + t * 0.2)
  },
  columns: (i, t) => {
    const p = (hash(i, 1) + t * (0.012 + 0.018 * hash(i, 2))) % 1, h = 0.5 + 2.4 * hash(i, 4), g = hash(i, 6) > 0.7, s = smooth(0, 0.12, p) * smooth(0, 0.12, 1 - p)
    bar((((i * 0.618) % 1) - 0.5) * 44, -6 + p * 25, (hash(i, 5) - 0.5) * 14, 0.3 * s, h * s, 0.3 * s, g ? 0 : 0.75, g ? 1 : 0, 0.5)
  },
  // Something growing.
  rise: (i, t) => { if (i > 69) return none(i); const c = i % 14, r = floor(i / 14), h = 0.35 + (c / 13) ** 2.1 * 7.4 * (0.62 + 0.38 * hash(c, r + 2)) * (0.94 + 0.06 * sin(t + c * 0.8 + r)), g = c > 11 || hash(c, r) > 0.86; bar((c - 6.5) * 1.5, h / 2, (r - 2) * 1.75, 1.08, h, 1.2, g ? 0 : 1, g ? 1 : 0) },
}
export const setDay = (d) => { open = d }

const HEAD = '#version 300 es\nprecision highp float;'
const VS = `${HEAD}
in vec3 n; in vec3 c; in vec3 at; in vec3 size; in vec4 st; in vec2 col; uniform mat4 m; uniform vec2 shift; uniform float ty, flip; out vec3 N, P; out vec4 B; out float hide;
void main(){ float r=min(.13,min(size.x,min(size.y,size.z))*.46); vec3 p=c*(size*.5-r)+n*r; float s=p.y>0.?st.x:st.y; p.y+=s*p.x; vec3 q=normalize(vec3(n.x-s*n.y,n.y,n.z));
 float a=st.w,b=st.z; mat3 X=mat3(1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)), Y=mat3(cos(b),0,-sin(b),0,1,0,sin(b),0,cos(b)); p=Y*X*p+at; q=Y*X*q;
 hide=size.x; if(flip>.5){p.y=-p.y-.06;q.y=-q.y;} N=q; P=p; B=vec4(vec3(.028,.036,.031)+vec3(.86,.89,.85)*col.x+vec3(.17,.56,.13)*col.y,.21*col.y); gl_Position=m*vec4(p.x,p.y-ty,p.z,1.); gl_Position.xy+=shift*gl_Position.w; }`
const MESH = `${HEAD}
in vec3 p, n, c; uniform mat4 m; uniform mat3 rot; uniform vec3 pos, size; uniform vec2 shift; uniform float ty, flip; out vec3 N, P; out vec4 B; out float hide;
void main(){ vec3 q=rot*(p*size)+pos; N=normalize(rot*(n/size)); hide=size.x; if(flip>.5){q.y=-q.y-.06;N.y=-N.y;} P=q; B=vec4(c,.12); gl_Position=m*vec4(q.x,q.y-ty,q.z,1.); gl_Position.xy+=shift*gl_Position.w; }`
const FS = `${HEAD}
in vec3 N,P; in vec4 B; in float hide; uniform vec3 eye, key, hand; uniform float flip; out vec4 o;
vec3 room(vec3 r){ float top=smoothstep(.15,.9,r.y), strip=smoothstep(.2,.02,abs(r.x*.9+r.z*.25+.42))*smoothstep(-.35,.3,r.y), side=pow(max(0.,r.x*.8+.2),3.); return vec3(.03,.04,.034)+vec3(.95,1.,.94)*(top*.75+strip*.95)+vec3(.35,.85,.35)*side*.38; }
void main(){ if(hide<.02) discard; vec3 n=normalize(N), v=normalize(eye-P); if(flip>.5) v=normalize(vec3(eye.x,-eye.y,eye.z)*vec3(1,1,1)-P);
 vec3 base=B.rgb, nn=flip>.5?vec3(n.x,-n.y,n.z):n, vv=flip>.5?vec3(v.x,-v.y,v.z):v;
 float d=dot(nn,key)*.5+.5; vec3 c=base*(.045+1.75*d*d*d+.22*max(0.,nn.y)); c+=base*vec3(.2,.75,.3)*.30*pow(max(0.,nn.x),1.5); c+=vec3(1.,1.,.95)*pow(max(0.,dot(nn,normalize(key+vv))),70.)*.55;
 float f=.10+.75*pow(1.-max(0.,dot(nn,vv)),4.); c+=room(reflect(-vv,nn))*f*(.55+.45*max(base.r,max(base.g,base.b))); c+=base*B.a; vec3 to=hand-vec3(P.x,flip>.5?-P.y:P.y,P.z); c+=(base+.05)*vec3(.55,1.,.5)*(.35+.65*max(0.,dot(nn,normalize(to))))*1.5*exp(-dot(to,to)*.05);
 float h=flip>.5?-P.y:P.y; c*=mix(.52,1.,smoothstep(0.,1.9,h)); c=1.-exp(-c*1.75);
 float a=1.-smoothstep(14.,24.,length(P.xz)); if(flip>.5) a*=.30*exp(-h*.34); o=vec4(c*a,a); }`
const QUAD = `${HEAD}
out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0,1); }`
const BLUR = `${HEAD}
in vec2 uv; uniform sampler2D a; uniform vec2 dir, part; out vec4 o;
void main(){ vec2 lim=part-abs(dir); vec4 s=vec4(0); float w[5]=float[5](.227,.1946,.1216,.054,.0162); for(int i=-4;i<5;i++) s+=texture(a,clamp(uv*part+dir*float(i),vec2(0),part))*w[abs(i)]; o=s; }`
const MIX = `${HEAD}
in vec2 uv; uniform sampler2D a, b; uniform vec2 part, lamp, text; uniform float dim, soft, asp; out vec4 o;
void main(){ vec4 s=texture(a,uv*part), g=texture(b,uv*part); vec2 q=(uv-lamp)*vec2(asp,1.); vec3 bg=mix(vec3(.026,.037,.030),vec3(.072,.122,.085),exp(-dot(q,q)*2.6));
 float clear=(1.-text.x*.85*(1.-smoothstep(.2,.5,uv.x)))*(1.-text.y*.9*(1.-smoothstep(.34,.56,uv.y))); s*=clear; g*=clear; vec4 c=mix(s,g,soft); vec3 r=bg*(1.-c.a)+c.rgb+g.rgb*g.rgb*.34*(1.-dim); r=mix(r,bg*.6+r*.24,dim); r+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.; o=vec4(r,1); }`

let gl, P = {}, logos = null, logoVao, vao, blank, buf, tris = 0, ms, depth, fb = {}, tex = {}, W = 0, H = 0, w = 0, h = 0, dpr = min(devicePixelRatio, 1.5)
function program(vs, fs, names) {
  const p = gl.createProgram(), u = {}
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q) }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader')
  names.split(' ').forEach((n) => { u[n] = gl.getUniformLocation(p, n) }); return { p, u }
}
function init() {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return
  P = { bars: program(VS, FS, 'm shift ty flip eye key hand'), mesh: program(MESH, FS, 'm shift ty flip eye key hand rot pos size'), blur: program(QUAD, BLUR, 'a dir part'), mix: program(QUAD, MIX, 'a b part lamp text dim soft asp') }
  // A box with rounded edges: each point knows its corner and its direction, so the rounding never stretches.
  const pts = [], idx = [], g = [[-1, -1], [-1, -0.5], [-1, 0], [1, 0], [1, 0.5], [1, 1]]
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const start = pts.length / 6
    for (const [ca, a] of g) for (const [cb, b] of g) { const n = [0, 0, 0], c = [0, 0, 0]; n[axis] = side; n[(axis + 1) % 3] = a; n[(axis + 2) % 3] = b; c[axis] = side; c[(axis + 1) % 3] = ca; c[(axis + 2) % 3] = cb; const l = Math.hypot(...n); pts.push(...n.map((v) => v / l), ...c) }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const q = start + i * 6 + j; idx.push(q, q + 1, q + 6, q + 1, q + 7, q + 6) }
  }
  tris = idx.length; vao = gl.createVertexArray(); blank = gl.createVertexArray(); gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
  const at = (name, size, stride, off, per) => { const i = gl.getAttribLocation(P.bars.p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, off * 4); gl.vertexAttribDivisor(i, per) }
  at('n', 3, 6, 0, 0); at('c', 3, 6, 3, 0)
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, now.byteLength, gl.DYNAMIC_DRAW)
  at('at', 3, F, 0, 1); at('size', 3, F, 3, 1); at('st', 4, F, 6, 1); at('col', 2, F, 10, 1)
  ms = gl.createRenderbuffer(); depth = gl.createRenderbuffer(); for (const n of ['ms', 'a', 'b', 'c']) fb[n] = gl.createFramebuffer(); for (const n of ['a', 'b', 'c']) tex[n] = gl.createTexture()
}
function size() {
  W = innerWidth; H = innerHeight; canvas.width = w = round(W * dpr); canvas.height = h = round(H * dpr)
  if (!gl) return
  const n = min(4, gl.getParameter(gl.MAX_SAMPLES))
  gl.bindRenderbuffer(gl.RENDERBUFFER, ms); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
  for (const [q, d] of [['a', 1], ['b', 4], ['c', 4]]) {
    gl.bindTexture(gl.TEXTURE_2D, tex[q]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, max(1, w / d | 0), max(1, h / d | 0), 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[q]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex[q], 0)
  }
}

const FOV = tan(0.28)
function draw(data, c, vw, vh, dim, soft = 0, symbols = false) {
  const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), f = 1 / FOV, fx = (f * vh) / vw, bx = sy * cp, bz = cy * cp, near = 4, far = 140, A = (far + near) / (near - far), B = (2 * far * near) / (near - far)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms); gl.viewport(0, 0, vw, vh); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const kx = -0.45 + light.x * 0.5, ky = 0.75, kz = 0.55 + light.y * 0.2, kl = sqrt(kx * kx + ky * ky + kz * kz)
  const m4 = [fx * cy, -f * sy * sp, A * bx, -bx, 0, f * cp, A * sp, -sp, -fx * sy, -f * cy * sp, A * bz, -bz, 0, 0, -A * c.dist + B, c.dist]
  const use = ({ p, u }, v) => { gl.useProgram(p); gl.bindVertexArray(v); gl.uniformMatrix4fv(u.m, false, m4); gl.uniform2f(u.shift, c.x, c.y); gl.uniform1f(u.ty, c.ty); gl.uniform3f(u.eye, bx * c.dist, sp * c.dist + c.ty, bz * c.dist); gl.uniform3f(u.key, kx / kl, ky / kl, kz / kl); gl.uniform3f(u.hand, ...(symbols ? hand : [0, 0, 99])) }
  for (const m of [1, 0]) {
    use(P.bars, vao); gl.uniform1f(P.bars.u.flip, m); gl.drawElementsInstanced(gl.TRIANGLES, tris, gl.UNSIGNED_SHORT, 0, MAX)
    if (!symbols || !logos || !logos.some((q) => q.on > 0.01)) continue
    const u = P.mesh.u; use(P.mesh, logoVao); gl.uniform1f(u.flip, m)
    for (const q of logos) { if (q.on <= 0.01) continue; const a = cos(q.ry), b = sin(q.ry), e = cos(q.rx), f = sin(q.rx); gl.uniformMatrix3fv(u.rot, false, [a, 0, -b, b * f, e, a * f, b * e, -f, a * e]); gl.uniform3f(u.pos, q.x, q.y, q.z); gl.uniform3f(u.size, q.s, q.s, q.s); gl.drawElements(gl.TRIANGLES, q.count, gl.UNSIGNED_SHORT, q.start * 2) }
  }
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(blank)
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb.a); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST)
  gl.useProgram(P.blur.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.blur.u.a, 0); gl.uniform2f(P.blur.u.part, vw / w, vh / h); gl.viewport(0, 0, vw >> 2, vh >> 2)
  const px = 4 / w, py = 4 / h
  for (const [from, to, dx, dy] of [['a', 'b', 1, 0], ['b', 'c', 0, 1], ['c', 'b', 2.6, 0], ['b', 'c', 0, 2.6], ['c', 'b', 5, 0], ['b', 'c', 0, 5]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb[to]); gl.bindTexture(gl.TEXTURE_2D, tex[from]); gl.uniform2f(P.blur.u.dir, dx * px, dy * py); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, vw, vh); gl.useProgram(P.mix.p); const q = P.mix.u
  gl.bindTexture(gl.TEXTURE_2D, tex.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.c); gl.activeTexture(gl.TEXTURE0)
  gl.uniform1i(q.a, 0); gl.uniform1i(q.b, 1); gl.uniform2f(q.part, vw / w, vh / h); gl.uniform2f(q.lamp, 0.5 + c.x / 2, 0.55 + c.y / 2); gl.uniform2f(q.text, min(1, c.x / 0.36), min(1, c.y / 0.44)); gl.uniform1f(q.dim, dim); gl.uniform1f(q.soft, soft); // bars fade out where the words are
  gl.uniform1f(q.asp, vw / vh); gl.drawArrays(gl.TRIANGLES, 0, 3)
}

// Bars leave one after another, rise a little on the way and settle.
const now = new Float32Array(MAX * F), from = new Float32Array(MAX * F), goal = new Float32Array(MAX * F), spare = new Float32Array(MAX * F)
const cam = { pitch: 0.1, yaw: -0.4, dist: 40, x: 0, y: 0, ty: 5.6 }, sway = { yaw: 0, pitch: 0 }, light = { x: 0, y: 0 }, mouse = { x: 0, y: 0 }, pointer = { x: 0, y: 0, on: false }, look = { dim: 0, dimTo: 0, turn: 0, turnTo: 0, lift: 0, liftTo: 0, kick: 0 }
let art = 'logo', since = 9, time = 2, prev = 0
const fill = (data, name, t) => { o = data; for (let i = 0; i < MAX; i++) { k = i * F; arts[name](i, t) } }
function step(dt) {
  since += dt; fill(goal, art, time)
  if (since > 2.2 || reduced) { now.set(goal); return }
  for (let i = 0; i < MAX; i++) {
    const p = max(0, min(1, (since - hash(i, 7) * 0.32 - (i / MAX) * 0.28) / 1.15)), e = p < 0.5 ? 4 * p * p * p : 1 - (2 - 2 * p) ** 3 / 2, n = i * F, up = sin(p * PI)
    for (let j = 0; j < F; j++) now[n + j] = from[n + j] + (goal[n + j] - from[n + j]) * e
    now[n + 1] += up * (0.8 + hash(i, 3) * 1.8); now[n + 2] += up * (hash(i, 5) - 0.5) * 5; now[n + 8] += up * (hash(i, 9) - 0.5) * 2.2
  }
}

// Everything answers the pointer. Bars near it slide aside, lift towards you and light up. A click sends a ring outwards.
const seen = new Float32Array(MAX * F), near = new Float32Array(MAX), hand = [0, 0, 99], rings = []
function touch(dt, c) {
  const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), asp = W / H, right = [cy, 0, -sy], up = [-sy * sp, cp, -cy * sp], back = [sy * cp, sp, cy * cp]
  const mx = pointer.x, my = pointer.y, e = 1 - exp(-dt * 6), rx = (mx - c.x) * c.dist * FOV * asp, ry = (my - c.y) * c.dist * FOV
  for (let j = 0; j < 3; j++) { const goal = right[j] * rx + up[j] * ry + back[j] * 3 + (j === 1 ? c.ty : 0) + (pointer.on ? 0 : back[j] * 60); hand[j] += (goal - hand[j]) * (1 - exp(-dt * 9)) }
  while (rings.length && time - rings[0].t > 2.4) rings.shift()
  seen.set(now)
  const small = art === 'logo' ? 0.4 : 1
  for (let i = 0; i < MAX; i++) {
    const n = i * F, x = now[n], y = now[n + 1] - c.ty, z = now[n + 2], w = c.dist - (x * back[0] + y * back[1] + z * back[2]), dx = ((x * right[0] + y * right[1] + z * right[2]) / (w * FOV) + c.x * asp) - mx * asp, dy = (x * up[0] + y * up[1] + z * up[2]) / (w * FOV) + c.y - my, d = sqrt(dx * dx + dy * dy) || 1
    near[i] += ((pointer.on ? exp(-d * d / 0.075) : 0) - near[i]) * e
    let wave = 0; for (const r of rings) { const a = time - r.t, q = sqrt((dx + (mx - r.x) * asp) ** 2 + (dy + my - r.y) ** 2) - a * 1.5; wave += exp(-q * q * 40) * (1 - a / 2.4) }
    const v = near[i], k1 = small * min(1, 1.3 / max(0.5, now[n + 3])), away = v * 1.15 * k1, f = v * 1.7 * k1 + wave * 1.5 * k1
    for (let j = 0; j < 3; j++) seen[n + j] += (right[j] * dx / d + up[j] * dy / d) * away + back[j] * f
    seen[n + 1] += look.kick * (0.35 + hash(i, 11)) * k1
    seen[n + 8] += v * 0.55 * k1 * (dx > 0 ? 1 : -1); const g = min(1, v * 0.85 + wave * 0.7) * (art === 'logo' ? 0.5 : 1); seen[n + 11] += (max(1, now[n + 11]) - now[n + 11]) * g; seen[n + 10] *= 1 - g * 0.9
  }
}

// The partners' symbols, as solid objects that float.
const ORDER = ['jane', 'optiver', 'qrt', 'upstox', 'aqua', 'finshots', 'sapiens', 'iitb', 'qatc']
const sets = {
  floor: [[-3.9, 7.9, 0, 5.4], [4.1, 8.9, -1, 4.9], [0.8, 3.7, 2.6, 3.2]],
  partners: () => phone() ? ORDER.map((_, i) => [((i % 3) - 1) * 6.3, 23.5 - floor(i / 3) * 8, 0, [3.6, 3.4, 3.7, 4.8, 3.5, 3.5, 3.9, 3.9, 4.8][i]])
    : [[-13.6, 14.6, 0, 4], [-6.8, 15, -1, 3.8], [0, 14.6, 0.6, 4.1], [6.8, 15, -1, 5.4], [13.6, 14.6, 0, 3.8], [-10.2, 8, 0, 3.7], [-3.4, 7.7, 0, 4], [3.4, 8, 0, 4], [10.2, 7.7, 0, 5.4]],
}
arts.partners = arts.floor
let asked = false
async function loadLogos() {
  if (asked || !gl) return; asked = true
  const shapes = (await import('./shapes.js')).default, V = [], I = [], list = []
  for (const name of ORDER) {
    const L = shapes[name], start = I.length, D = L.h < 900 ? 0.1 : 0.2, tilt = 0.012 // word-shaped logos stay thin so they read clearly
    for (const l of L.layers) {
      const n = l.p.length / 2, z0 = (l.z[0] - 0.5) * D, z1 = (l.z[1] - 0.5) * D, col = (i) => (l.c.length === 3 ? l.c : l.c.slice(i * 3, i * 3 + 3)).map((q) => q / 255), px = (i) => l.p[i * 2] / 2000, py = (i) => l.p[i * 2 + 1] / 2000
      const nx = new Float32Array(n), ny = new Float32Array(n); let s = 0
      const edges = []
      for (const len of l.r) { for (let i = 0; i < len; i++) { const a = s + i, b = s + ((i + 1) % len), ex = px(b) - px(a), ey = py(b) - py(a), q = sqrt(ex * ex + ey * ey) || 1; edges.push([a, b, ey / q, -ex / q]) } s += len }
      // which side is out: outer rings and holes turn opposite ways, so one test on the first ring is enough
      let area = 0; for (let i = 0; i < l.r[0]; i++) { const b = (i + 1) % l.r[0]; area += px(i) * py(b) - px(b) * py(i) } const sg = area > 0 ? 1 : -1
      for (const g of edges) { g[2] *= sg; g[3] *= sg; for (const i of [g[0], g[1]]) { nx[i] += g[2]; ny[i] += g[3] } }
      for (let i = 0; i < n; i++) { const q = sqrt(nx[i] ** 2 + ny[i] ** 2) || 1; nx[i] /= q; ny[i] /= q }
      const add = (i, z, off, N) => { V.push(px(i) + nx[i] * off, py(i) + ny[i] * off, z, ...N, ...col(i)); return V.length / 9 - 1 }
      for (const side of [1, -1]) { const base = V.length / 9; for (let i = 0; i < n; i++) add(i, side > 0 ? z1 : z0, 0, [0, 0, side]); for (const i of l.t) I.push(base + i) }
      for (const [a, b, ex, ey] of edges) { // a wall with a small chamfer at the front that catches the light
        const N = (i) => (nx[i] * ex + ny[i] * ey > 0.8 ? [nx[i], ny[i]] : [ex, ey]), A = N(a), Z = N(b), h = 0.7, c = z1 - tilt
        const q = [add(a, z1, 0, [A[0] * h, A[1] * h, h]), add(b, z1, 0, [Z[0] * h, Z[1] * h, h]), add(a, c, tilt * 0.6, [...A, 0.25]), add(b, c, tilt * 0.6, [...Z, 0.25]), add(a, z0, tilt * 0.6, [...A, 0]), add(b, z0, tilt * 0.6, [...Z, 0])]
        for (const w of [0, 2]) I.push(q[w], q[w + 1], q[w + 2], q[w + 1], q[w + 3], q[w + 2])
      }
    }
    list.push({ start, count: I.length - start, wide: L.w / 2000, tall: L.h / 2000, on: 0, hot: 0, wait: 0, x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 3 })
  }
  if (V.length / 9 > 65535) throw new Error('too many points')
  logoVao = gl.createVertexArray(); gl.bindVertexArray(logoVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW)
  ;[['p', 0], ['n', 3], ['c', 6]].forEach(([name, off]) => { const i = gl.getAttribLocation(P.mesh.p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, off * 4) })
  gl.bindVertexArray(null); logos = list; dirty = true
}
let tags = {}
function float(dt, c) { // where each symbol is now, and its name underneath
  if (!logos) return
  let set = sets[art]; if (typeof set === 'function') set = set()
  const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), asp = W / H
  const spotOf = (x, y, z) => { y -= c.ty; const w = c.dist - (x * sy * cp + y * sp + z * cy * cp); return [(x * cy - z * sy) / (w * FOV * asp) + c.x, (-x * sy * sp + y * cp - z * cy * sp) / (w * FOV) + c.y] }
  logos.forEach((q, i) => {
    const g = set && set[i], still = reduced ? 1 : 0
    if (!g) q.wait = 0; else q.wait += dt
    const live = g && (still || q.wait > 0.25 + i * 0.08), e = still || 1 - exp(-dt * 3.4)
    q.on += ((live ? 1 : 0) - q.on) * (still || 1 - exp(-dt * (live ? 3.2 : 6)))
    if (g) { if (q.on < 0.03) { q.x = g[0]; q.y = g[1] - 5; q.z = g[2] - 6; q.ry = 2.6 } q.x += (g[0] - q.x) * e; q.y += (g[1] + (still ? 0 : 0.3 * sin(time * 0.7 + i * 1.9)) - q.y) * e; q.z += (g[2] - q.z) * e; q.size = g[3] }
    const [sx, sY] = spotOf(q.x, q.y, q.z), dx = (pointer.x - sx) * asp, dy = pointer.y - sY, d = sqrt(dx * dx + dy * dy), hot = pointer.on && live ? exp(-d * d / 0.05) : 0
    q.hot += (hot - q.hot) * (1 - exp(-dt * 7)); q.s = q.size * q.on * (1 + q.hot * 0.2) || 0
    // each one turns to face the pointer, more the closer it is
    const ry = c.yaw * 0.75 + (still ? 0 : 0.24 * sin(time * 0.5 + i * 1.3)) * (1 - q.hot) + max(-0.75, min(0.75, dx * 0.55)), rx = -max(-0.45, min(0.45, dy * 0.4))
    q.ry += (ry - q.ry) * e; q.rx += (rx - q.rx) * e
    const tag = tags[ORDER[i]]; if (!tag) return
    const [lx, ly] = spotOf(q.x, q.y - q.size * q.tall * 0.5 - 0.5, q.z), o1 = q.on * (1 - look.dim) * (art === 'partners' ? 1 : 0)
    tag.style.opacity = o1.toFixed(3); tag.style.transform = `translate(-50%, 0) translate(${((lx + 1) / 2 * W).toFixed(1)}px, ${((1 - ly) / 2 * H).toFixed(1)}px)`; tag.classList.toggle('hot', q.hot > 0.5)
  })
}

// Cards borrow the scene for a picture of their own. It moves while the pointer is on the card.
const queue = []; let live = null
function still(job) {
  const cv = job.canvas, r = min(devicePixelRatio, 1.5), vw = min(w, round(cv.clientWidth * r)), vh = min(h, round(cv.clientHeight * r)); if (!vw || !vh) return
  fill(spare, job.art, job.t); const c = { ...views[job.art], x: 0, y: 0 }; c.dist *= 0.86 * max(1, 1.45 / (vw / vh)); c.yaw += sin((job.t - 5) * 0.3) * 0.25; draw(spare, c, vw, vh, 0)
  if (cv.width !== vw || cv.height !== vh) { cv.width = vw; cv.height = vh }
  cv.getContext('2d').drawImage(canvas, 0, h - vh, vw, vh, 0, 0, vw, vh); cv.dataset.done = 1
}
export function picture(cv, name) {
  const job = { canvas: cv, art: name, t: 5 }, host = cv.closest('a') || cv, on = () => { if (!reduced) live = job }, off = () => { if (live === job) live = null }
  host.addEventListener('pointerenter', on); host.addEventListener('pointerleave', off); host.addEventListener('focus', on); host.addEventListener('blur', off)
  const ro = new ResizeObserver(() => { if (!queue.includes(job)) queue.push(job) }); ro.observe(cv)
  return { destroy() { off(); ro.disconnect(); const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1) } }
}

let sum = 0, count = 0, frames = 0, dirty = true
function frame(at) {
  requestAnimationFrame(frame); if (!gl) return
  const gap = at - prev, dt = min(0.05, gap / 1000 || 0.016); prev = at; frames++
  const job = queue.shift() || live; if (job) { if (job === live) job.t += dt; still(job) }
  if (!job && gap < 90) { sum += gap; if (++count === 110) { if (sum / count > 21 && dpr > 0.75) { dpr = max(0.75, dpr * 0.78); size() } sum = count = 0 } } // slow computer: a softer picture, not a slower page
  if (reduced && !dirty && !job) return
  dirty = false; if (!reduced) time += dt
  step(dt); look.kick *= exp(-dt * 4); const e = 1 - exp(-dt * 3.2)
  sway.yaw += (mouse.x * 0.16 + 0.07 * sin(time * 0.35) - sway.yaw) * e; sway.pitch += (mouse.y * -0.05 - sway.pitch) * e; light.x += (mouse.x - light.x) * e; light.y += (mouse.y - light.y) * e; { const f = reduced ? 1 : 1 - exp(-dt * 7); look.turn += (look.turnTo - look.turn) * f; look.lift += (look.liftTo - look.lift) * f; look.dim += (look.dimTo - look.dim) * f }
  const c = { ...cam, y: cam.y + look.lift, yaw: cam.yaw + sway.yaw + look.turn, pitch: max(0.03, cam.pitch + sway.pitch) }
  touch(dt, c); float(dt, c); draw(seen, c, w, h, look.dim, look.dim * 0.45, true)
}

// How each formation likes to be seen.
const views = {
  logo: { pitch: 0.1, yaw: -0.5, dist: 26, ty: 5.5, x: 0.42 }, market: { pitch: 0.42, yaw: -0.34, dist: 40, ty: 2.4, x: 0.46, wide: 1.16 }, options: { pitch: 0.36, yaw: -0.62, dist: 38, ty: 3.6, x: 0.5, wide: 1.16 },
  walks: { pitch: 0.4, yaw: -0.5, dist: 38, ty: 2.6, x: 0.5, wide: 1.16 }, crowd: { pitch: 0.5, yaw: 0, dist: 40, ty: 1.2, x: 0.46, wide: 1.1 }, podium: { pitch: 0.26, yaw: -0.55, dist: 34, ty: 3.3, x: 0.4 },
  four: { pitch: 0.16, yaw: -0.6, dist: 34, ty: 4, x: 0.4 }, steps: { pitch: 0.34, yaw: -0.5, dist: 38, ty: 3, x: 0.46, wide: 1.1 }, mint: { pitch: 0.08, yaw: -0.4, dist: 34, ty: 6, x: 0.42 },
  merge: { pitch: 0.14, yaw: -0.25, dist: 34, ty: 5, x: 0.42 },
  floor: { pitch: 0.2, yaw: -0.32, dist: 36, ty: 5, x: 0.46 }, partners: { pitch: 0.1, yaw: 0, dist: 40, ty: 11, x: 0 },
  stream: { pitch: 0.04, yaw: 0.2, dist: 40, ty: 6.5, x: 0 }, orbit: { pitch: 0.04, yaw: 0, dist: 40, ty: 6.5, x: 0 }, columns: { pitch: 0.04, yaw: -0.25, dist: 40, ty: 6.5, x: 0 },
  rise: { pitch: 0.3, yaw: -0.5, dist: 37, ty: 3.5, x: 0.44, wide: 1.1 },
}
const wide = { partners: 1, stream: 1, orbit: 1, columns: 1 } // these fill the screen
const seat = (name, middle) => { const v = views[name]; if (wide[name]) return { ...v, y: 0, ty: v.ty + (phone() && name === 'partners' ? 3.5 : 0), dist: v.dist * (phone() ? (name === 'partners' ? 1.75 : 1.2) : 1) }; return phone() ? { ...v, x: 0, y: middle ? 0.1 : 0.44, dist: v.dist * 1.85 } : { ...v, y: 0, dist: v.dist * (v.wide || 1), ...(middle ? { x: 0, yaw: -0.2 } : {}) } }
let spot = ['logo', true]
export const world = {
  get art() { return art }, get solid() { return !!gl },
  show(name, { middle = false, time: s = 1.7 } = {}) {
    dirty = true; if (sets[name]) loadLogos().catch(console.warn); if (name !== art) { from.set(now); art = name; since = 0 }
    if (spot[0] === name && spot[1] === middle) return
    spot = [name, middle]; gsap.killTweensOf(cam)
    if (reduced) Object.assign(cam, seat(name, middle)); else gsap.to(cam, { ...seat(name, middle), duration: s, ease: 'power3.inOut' })
  },
  dim(v) { dirty = true; look.dimTo = v },
  turn(v) { look.turnTo = reduced ? 0 : v },
  lift(v) { look.liftTo = reduced ? 0 : v }, // the scene travels with the page, at a third of its speed
  kick(v) { if (!reduced) look.kick = max(-2.2, min(2.2, look.kick + v)) }, // a fast scroll tosses the bars
  tags(list) { tags = list; dirty = true },
  ready() { loadLogos().catch(console.warn) },
}
try { init() } catch (e) { gl = null; console.warn(e) }
size(); fill(now, 'logo', time); Object.assign(cam, seat('logo', true)); cam.dist *= reduced ? 1 : 1.5
addEventListener('resize', () => { size(); gsap.killTweensOf(cam); Object.assign(cam, seat(...spot)); dirty = true })
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null })
canvas.addEventListener('webglcontextrestored', () => { logos = null; asked = false; init(); size(); if (sets[art]) loadLogos() })
const aim = (e) => { if (reduced) return; pointer.x = (e.clientX / W) * 2 - 1; pointer.y = 1 - (e.clientY / H) * 2; pointer.on = true; if (e.pointerType === 'mouse') { mouse.x = pointer.x; mouse.y = pointer.y } }
addEventListener('pointermove', aim); addEventListener('pointerdown', (e) => { aim(e); if (!reduced) rings.push({ x: pointer.x, y: pointer.y, t: time }) })
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (e.pointerType !== 'mouse') pointer.on = false })
document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = 0; pointer.on = false })
requestAnimationFrame(frame)
