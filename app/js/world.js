// Draws the objects from models.js on one canvas behind the page. Raw WebGL2: matte material, one soft
// key light with real shadows, and a floor that is the background itself. Each object belongs to a section
// of the page: it comes together as the section arrives, turns away as it leaves, and does the same in reverse.
import { reduced } from './util.js'
import { build, symbol, setDay, ORDER } from './models.js'
import { solids, extrude } from './solids.js'
export { setDay }

const { sin, cos, min, max, exp, sqrt, round, tan, abs, floor } = Math
const canvas = document.getElementById('world'), phone = () => innerWidth < 900
const F = 20, MOST = 900 // numbers per part: turn 9, place 3, size 3, colour 3, corner radius, taper
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }

const HEAD = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;'
const SHAPE = `in vec3 c,n,vc; in vec3 X,Y,Z,at,size,col; in vec2 ex;
void shape(out vec3 p,out vec3 q){ float r=ex.x; p=c*(size*.5-r)+n*r; q=r>0.?n:normalize(n/size); float k=mix(1.,ex.y,p.y/size.y+.5); p.xz*=k; q.y+=(1.-ex.y)*.5*size.x/size.y*length(q.xz); mat3 m=mat3(X,Y,Z); p=m*p+at; q=normalize(m*q); }
uniform mat3 lb; uniform vec3 lc; vec3 lit(vec3 p){ vec3 d=lb*(p-lc); return vec3(d.xy/15.,-d.z/26.); }`
const DEPTH = `${HEAD}${SHAPE} void main(){ vec3 p,q; shape(p,q); gl_Position=vec4(lit(p),1.); }`
const VS = `${HEAD}${SHAPE} uniform mat4 m; uniform vec2 shift; uniform float ty; out vec3 N,P,L,C;
void main(){ vec3 p,q; shape(p,q); N=q; P=p; L=lit(p+q*.06)*.5+.5; C=col*vc; gl_Position=m*vec4(p.x,p.y-ty,p.z,1.); gl_Position.xy+=shift*gl_Position.w; }`
const BACK = `uniform vec2 view,lamp; uniform vec3 base,glow; uniform float asp;
vec3 bg(){ vec2 q=(gl_FragCoord.xy/view-lamp)*vec2(asp,1.); return mix(base,glow,exp(-dot(q,q)*2.1))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; }`
const SHADOW = `uniform sampler2DShadow map; float shade(vec3 l,float w){ float s=0.; for(int i=0;i<16;i++){ float a=float(i)*2.39996,r=sqrt((float(i)+.5)/16.)*w; s+=texture(map,vec3(l.xy+vec2(cos(a),sin(a))*r,l.z-.0016-r*.08)); } return s/16.; }`
const FS = `${HEAD}${BACK}${SHADOW} in vec3 N,P,L,C; uniform vec3 eye,key,hand; uniform float fade; out vec4 o;
void main(){ vec3 n=normalize(N),v=normalize(eye-P); if(dot(n,v)<0.) n=-n; float d=dot(n,key),s=shade(L,.0035);
 vec3 c=C*(mix(vec3(.20,.235,.212),vec3(.42,.46,.43),n.y*.5+.5)*mix(.72,1.,smoothstep(0.,2.4,P.y))+vec3(.80,.79,.74)*smoothstep(-.12,1.,d)*s);
 c+=vec3(.05)*pow(max(0.,dot(n,normalize(key+v))),24.)*s+vec3(.045,.06,.05)*pow(1.-max(0.,dot(n,v)),3.);
 vec3 to=hand-P; c+=C*(.4+.6*max(0.,dot(n,normalize(to))))*.34*exp(-dot(to,to)*.035);
 c=pow(c/(1.+c*.18),vec3(1./2.2)); o=vec4(mix(c,bg(),fade),1.); }`
const FLOORV = `${HEAD} uniform mat4 m; uniform vec2 shift; uniform float ty; uniform mat3 lb; uniform vec3 lc; out vec3 P,L; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; P=vec3(q.x*19.,0.,q.y*19.); vec3 d=lb*(P-lc); L=vec3(d.xy/15.,-d.z/26.)*.5+.5; gl_Position=m*vec4(P.x,-ty,P.z,1.); gl_Position.xy+=shift*gl_Position.w; }`
const FLOORF = `${HEAD}${SHADOW} in vec3 P,L; uniform float fade; out vec4 o; void main(){ float a=(1.-smoothstep(9.,18.,length(P.xz)))*(1.-fade); float s=a>0.?1.-(shade(L,.016)*.6+shade(L,.045)*.4):0.; o=vec4(vec3(1.-.5*s*a),1.); }`
const WALLV = `${HEAD} void main(){ gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,.9999,1.); }`
const WALLF = `${HEAD}${BACK} out vec4 o; void main(){ o=vec4(bg(),1.); }`

const BASE = [0.082, 0.106, 0.092], GLOW = [0.142, 0.196, 0.163], CARD = [0.133, 0.176, 0.150], CARDGLOW = [0.176, 0.235, 0.198]
let gl, P = {}, mesh = {}, buf, empty, maps = [], W = 0, H = 0, dpr = min(devicePixelRatio || 1, 1.75)
const data = new Float32Array(F * MOST)
function program(vs, fs) {
  const p = gl.createProgram(), u = {}
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q) }
  ;['c', 'n', 'vc', 'X', 'Y', 'Z', 'at', 'size', 'col', 'ex'].forEach((a, i) => gl.bindAttribLocation(p, i, a))
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader')
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name) }
  return { p, u }
}
function addMesh(name, { v, idx }) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW)
  for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12) }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
  for (let i = 3; i < 10; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1) }
  gl.bindVertexArray(null); mesh[name] = { vao, count: idx.length }
}
function init() {
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return
  P = { part: program(VS, FS), depth: program(DEPTH, `${HEAD} void main(){}`), floor: program(FLOORV, FLOORF), wall: program(WALLV, WALLF) }
  mesh = {}; for (const [n, m] of Object.entries(solids())) addMesh(n, m)
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); empty = gl.createVertexArray()
  maps = [0, 1, 2].map(() => { const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024)
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, p, v)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); return { tex, fb } })
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL)
}
function size() { W = innerWidth; H = innerHeight; canvas.width = round(W * dpr); canvas.height = round(H * dpr) }

// Parts, sorted by solid, into one buffer. Returns [solid, first, how many].
function pack(parts) {
  const by = {}, runs = []; for (const q of parts) (by[q.mesh] ||= []).push(q)
  let i = 0
  for (const [name, list] of Object.entries(by)) {
    if (!mesh[name]) continue
    const first = i
    for (const q of list) { if (i >= MOST) break; const k = i++ * F; data.set(q.rot, k); data.set(q.p, k + 9); data.set(q.size, k + 12); data.set(q.col, k + 15); data[k + 18] = q.r; data[k + 19] = q.taper }
    runs.push([name, first, i - first])
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, i * F); return runs
}
function drawRuns(runs) {
  for (const [name, first, n] of runs) {
    gl.bindVertexArray(mesh[name].vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    ;[[3, 3, 0], [4, 3, 3], [5, 3, 6], [6, 3, 9], [7, 3, 12], [8, 3, 15], [9, 2, 18]].forEach(([loc, s, off]) => gl.vertexAttribPointer(loc, s, gl.FLOAT, false, F * 4, (first * F + off) * 4))
    gl.drawElementsInstanced(gl.TRIANGLES, mesh[name].count, gl.UNSIGNED_SHORT, 0, n)
  }
}

const FOV = tan(0.24)
const frameOf = (c) => { const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch); return { right: [cy, 0, -sy], up: [-sy * sp, cp, -cy * sp], back: [sy * cp, sp, cy * cp] } }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = sqrt(dot(a, a)); return a.map((q) => q / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
function back(vw, vh, base, glow, lamp) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, vw, vh); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(empty)
  for (const n of ['wall', 'part']) { const { p, u } = P[n]; gl.useProgram(p); gl.uniform2f(u.view, vw, vh); gl.uniform2f(u.lamp, ...lamp); gl.uniform3f(u.base, ...base); gl.uniform3f(u.glow, ...glow); gl.uniform1f(u.asp, vw / vh) }
  gl.useProgram(P.wall.p); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true)
}
function object(parts, c, vw, vh, map, hand) {
  // the light keeps its place in the room while the object turns, and leans a little with the pointer
  const { right, up, back: b } = frameOf(c), f = 1 / FOV, fx = f * vh / vw, near = 8, far = 120, A = (far + near) / (near - far), Z = 2 * far * near / (near - far)
  const flat = unit([b[0], 0, b[2]]), key = unit([0, 1, 2].map((i) => right[i] * (-0.5 + light.x * 0.3) + (i === 1 ? 1.1 : 0) + flat[i] * (0.9 + light.y * 0.12)))
  const lx = unit(cross([0, 1, 0], key)), ly = cross(key, lx), lb = [lx[0], ly[0], key[0], lx[1], ly[1], key[1], lx[2], ly[2], key[2]], lc = [0, 5, 0], runs = pack(parts)
  gl.bindFramebuffer(gl.FRAMEBUFFER, map.fb); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.depth.p); gl.uniformMatrix3fv(P.depth.u.lb, false, lb); gl.uniform3f(P.depth.u.lc, ...lc); drawRuns(runs)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, vw, vh); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, map.tex)
  const m4 = [fx * right[0], f * up[0], A * b[0], -b[0], fx * right[1], f * up[1], A * b[1], -b[1], fx * right[2], f * up[2], A * b[2], -b[2], 0, 0, -A * c.dist + Z, c.dist]
  const use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.m, false, m4); gl.uniform2f(u.shift, c.x, c.y); gl.uniform1f(u.ty, c.ty); gl.uniformMatrix3fv(u.lb, false, lb); gl.uniform3f(u.lc, ...lc); gl.uniform1i(u.map, 0); gl.uniform1f(u.fade, c.fade) }
  if (c.floor) { use(P.floor); gl.bindVertexArray(empty); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); gl.depthMask(true) } // the floor only darkens what is there
  use(P.part); const u = P.part.u; gl.uniform3f(u.eye, b[0] * c.dist, b[1] * c.dist + c.ty, b[2] * c.dist); gl.uniform3f(u.key, ...key); gl.uniform3f(u.hand, ...hand); drawRuns(runs)
}

// How each object likes to be seen. ty is the height the camera looks at.
const view = { yaw: -0.42, pitch: 0.2, dist: 35, ty: 4.9, x: 0.46, floor: 1 }
const views = {
  logo: { pitch: 0.12, yaw: -0.42, dist: 36, ty: 5.6 }, candles: { dist: 36, yaw: -0.5 }, bot: { yaw: -0.22, pitch: 0.13, dist: 39, ty: 4.6 }, merger: { dist: 40, ty: 5.2, yaw: -0.5 }, report: { yaw: -0.4, pitch: 0.1, dist: 33 },
  payoff: { yaw: -0.34, dist: 39, ty: 4.6 }, hedge: { dist: 39, ty: 6, pitch: 0.16 }, auction: { yaw: -0.3, pitch: 0.16, dist: 37, ty: 4.7 }, people: { pitch: 0.3, yaw: -0.2, dist: 44, ty: 2.4 }, coins: { dist: 36, ty: 4.6 }, trophy: { dist: 35, yaw: -0.3 },
  medal: { pitch: 0.06, yaw: -0.3, dist: 33, ty: 5.9, floor: 0 }, scales: { yaw: -0.3, pitch: 0.14, dist: 41, ty: 5 }, chain: { yaw: -0.4, dist: 41, ty: 5 }, bell: { yaw: -0.3, pitch: 0.12, dist: 40, ty: 6 }, books: { pitch: 0.26, dist: 34, ty: 3.5 },
  calendar: { yaw: -0.4, pitch: 0.12, dist: 35, ty: 5 }, bank: { yaw: -0.45, pitch: 0.16, dist: 37, ty: 4.4 }, laptop: { yaw: -0.45, pitch: 0.26, dist: 41, ty: 4 }, four: { yaw: -0.5, pitch: 0.3, dist: 40, ty: 4 },
  trio: { yaw: -0.2, pitch: 0.06, dist: 40, ty: 6.6, floor: 0 }, partners: { yaw: 0, pitch: 0.04, dist: 46, ty: 11, x: 0, floor: 0 },
}
const seat = (name, middle) => { const v = { ...view, ...views[name] }; if (name === 'partners') return { ...v, y: 0, ty: v.ty + (phone() ? 3.5 : 0), dist: v.dist * (phone() ? 1.75 : 1) }; if (middle) return { ...v, x: 0, y: phone() ? 0.1 : 0 }; return phone() ? { ...v, x: 0, y: 0.42, dist: v.dist * (name === 'people' ? 2.15 : 1.75) } : { ...v, y: 0 } }

// Pointer: the light and the object lean towards it, and the parts under it come forward a little.
const mouse = { x: 0, y: 0 }, light = { x: 0, y: 0 }, pointer = { x: 0, y: 0, on: false }
let time = 2, prev = 0, dirty = true, asked = false, actors = new Map(), ghosts = []
const make = (art, middle, inn) => ({ art, middle, in: inn, out: 0, way: 1, off: 0, turn: 0, wait: 0, t: 3, near: new Float32Array(MOST), cam: seat(art, middle) })
function parts(a, c, dt) { // the object's parts where they are now
  const { right, up, back: b } = frameOf(c), asp = W / H, apart = a.apart, e = 1 - exp(-dt * 5), list = build(a.art, a.t, reduced ? { x: 0, y: 0 } : light), mid = [0, c.ty, 0]
  let n = -1, last = null, dx = 0, dy = 0, dz = 0
  list.forEach((q, i) => {
    if (q.home !== last) { // once per group
      last = q.home; n++; const g = q.home, rel = [g[0], g[1] - c.ty, g[2]], w = c.dist - dot(rel, b), sx = dot(rel, right) / (w * FOV) - (pointer.x - c.x) * asp, sy = dot(rel, up) / (w * FOV) - (pointer.y - c.y)
      a.near[n] += ((pointer.on && !reduced ? exp(-(sx * sx + sy * sy) / 0.05) : 0) - a.near[n]) * e
      const late = smooth(0, 1, apart * 1.5 - 0.5 * ((n * 0.618) % 1)), lift = a.near[n] * 0.55, far = 0.62 * late; dx = (g[0] - mid[0]) * far + b[0] * lift; dy = (g[1] - mid[1]) * far + 0.9 * late + b[1] * lift; dz = (g[2] - mid[2]) * far + b[2] * lift + 2.2 * late * ((n % 3) - 1)
    }
    q.p = [q.p[0] + dx, q.p[1] + dy, q.p[2] + dz]
  })
  return list
}

// The partners' symbols, as solid objects that float and turn to the pointer.
const trio = [[0, -4.2, 9.6, 0, 6], [1, 4.4, 8.4, -1, 5.6], [2, -0.4, 3.4, 1.5, 4]], sizes = [4, 3.8, 4.1, 5.4, 3.8, 3.7, 4, 4, 5.4], float = ORDER.map(() => ({ hot: 0, rx: 0, ry: 0 }))
const wall = () => ORDER.map((_, i) => phone() ? [i, ((i % 3) - 1) * 6.3, 23.5 - floor(i / 3) * 8, 0, sizes[i] * 0.92] : i < 5 ? [i, (i - 2) * 6.9, 14.7, 0, sizes[i]] : [i, (i - 6.5) * 6.9, 7.6, 0, sizes[i]])
let tags = {}
function symbols(a, c, dt) {
  const { right, up, back: b } = frameOf(c), asp = W / H, e = reduced ? 1 : 1 - exp(-dt * 4), list = []
  for (const [i, x, y0, z, s] of a.art === 'trio' ? trio : wall()) {
    const y = y0 + (reduced ? 0 : 0.18 * sin(a.t * 0.6 + i * 1.9)), spot = (h) => { const rel = [x, h - c.ty, z], w = c.dist - dot(rel, b); return [dot(rel, right) / (w * FOV * asp) + c.x, dot(rel, up) / (w * FOV) + c.y] }, [sx, sy] = spot(y), dx = (pointer.x - sx) * asp, dy = pointer.y - sy, q = float[i], late = smooth(0, 1, a.apart * 1.6 - 0.6 * i / 9)
    q.hot += ((pointer.on && !reduced ? exp(-(dx * dx + dy * dy) / 0.04) : 0) - q.hot) * e
    q.ry += (c.yaw * 0.7 + (pointer.on ? max(-0.6, min(0.6, dx * 0.45)) : 0.12 * sin(a.t * 0.4 + i)) - q.ry) * e; q.rx += ((pointer.on ? -max(-0.35, min(0.35, dy * 0.3)) : 0) - q.rx) * e
    const k = s * (1 + 0.14 * q.hot) * (1 - 0.35 * late); if (mesh[ORDER[i]]) list.push(symbol(ORDER[i], x * (1 + 0.25 * late), y - 2 * late, z - 4 * late, k, q.rx, q.ry + late * 1.1 * (i % 2 ? 1 : -1)))
    const tag = a.art === 'partners' && tags[ORDER[i]]; if (!tag) continue
    const [lx, ly] = spot(y0 - s * tall[i] * 0.5 - 0.55); tag.style.opacity = (mesh[ORDER[i]] ? max(0, 1 - a.fade * 1.6) : 0).toFixed(3); tag.style.transform = `translate(-50%, 0) translate(${((lx + 1) / 2 * W).toFixed(1)}px, ${((1 - ly) / 2 * H).toFixed(1)}px)`; tag.classList.toggle('hot', q.hot > 0.5)
  }
  return list
}
let tall = Array(9).fill(1), wanted = false
async function loadLogos() {
  wanted = true; if (asked || !gl) return; asked = true
  const shapes = (await import('./shapes.js')).default // a word-shaped logo stays thin so it reads clearly
  ORDER.forEach((n, i) => { const L = shapes[n]; tall[i] = L.h / 2000; addMesh(n, extrude(L.layers, L.h < 900 ? 0.1 : 0.18, 0.012, 2000)) }); dirty = true
}

// Cards borrow the scene for a picture of their own. It moves while the pointer is on the card.
const queue = []; let live = null
function still(job) {
  const cv = job.canvas, r = min(devicePixelRatio || 1, 1.5), vw = min(canvas.width, round(cv.clientWidth * r)), vh = min(canvas.height, round(cv.clientHeight * r)); if (!vw || !vh) return
  const v = { ...view, ...views[job.art] }, c = { ...v, x: 0, y: 0, fade: 0, dist: v.dist * 0.92 * max(1, 1.3 / (vw / vh)), yaw: v.yaw + job.turn }
  back(vw, vh, CARD, CARDGLOW, [0.5, 0.55]); object(build(job.art, job.t, { x: 0, y: 0 }), c, vw, vh, maps[0], [0, 0, 99])
  if (cv.width !== vw || cv.height !== vh) { cv.width = vw; cv.height = vh }
  cv.getContext('2d').drawImage(canvas, 0, canvas.height - vh, vw, vh, 0, 0, vw, vh); cv.dataset.done = 1
}
export function picture(cv, name) {
  const job = { canvas: cv, art: name, t: 5, turn: 0, to: 0 }, host = cv.closest('a') || cv, on = () => { if (!reduced) { live = job; job.to = 0.3 } }, off = () => { job.to = 0 }
  host.addEventListener('pointerenter', on); host.addEventListener('pointerleave', off); host.addEventListener('focus', on); host.addEventListener('blur', off)
  const ro = new ResizeObserver(() => { if (!queue.includes(job)) queue.push(job) }); ro.observe(cv)
  return { destroy() { if (live === job) live = null; ro.disconnect(); const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1) } }
}

let sum = 0, count = 0
const hand = [0, 0, 99]
function paint(a, map, dt) {
  const gone = abs(a.off), e = a.in, x = a.out, side = a.off + a.way * (e < 1 ? 1 - e : 0) * 0.6 - a.way * x * 0.5 // scrolled away, arriving or leaving
  a.fade = max(smooth(0.42, 0.95, gone), 1 - smooth(0, 0.55, e), smooth(0, 0.8, x)); if (a.fade > 0.995) { if (a.art === 'partners') Object.values(tags).forEach((q) => { q.style.opacity = 0 }); return false }
  a.apart = reduced ? 0 : max(smooth(0.12, 1, gone), 1 - e, x * 0.6)
  const s = a.cam, lean = a.art === 'partners' ? 0.25 : 1, c = { ...s, y: s.y - a.off * 2, fade: a.fade, yaw: s.yaw + (reduced ? 0 : (side * 1.15 + light.x * 0.3 + 0.05 * sin(time * 0.3)) * lean + a.turn), pitch: max(0.03, s.pitch + (reduced ? 0 : light.y * -0.07 * lean)), dist: s.dist * (1 + 0.1 * a.apart) }
  const { right, up, back: b } = frameOf(c), rx = (pointer.x - c.x) * c.dist * FOV * W / H, ry = (pointer.y - c.y) * c.dist * FOV
  for (let i = 0; i < 3; i++) hand[i] = pointer.on ? right[i] * rx + up[i] * ry + b[i] * 7 + (i === 1 ? c.ty : 0) : i === 2 ? 99 : 0
  object(a.art === 'trio' || a.art === 'partners' ? symbols(a, c, dt) : parts(a, c, dt), c, canvas.width, canvas.height, map, hand); return true
}
function frame(at) {
  requestAnimationFrame(frame); if (!gl) return
  const gap = at - prev, dt = min(0.05, gap / 1000 || 0.016); prev = at
  if (live) { const d = live.to - live.turn; live.turn += d * (1 - exp(-dt * 5)); if (live.to) live.t += dt; else if (abs(d) < 0.002) live = null }
  const job = queue.shift() || live; if (job) { still(job); dirty = true }
  if (!job && gap < 90) { sum += gap; if (++count === 100) { if (sum / count > 21 && dpr > 0.75) { dpr = max(0.75, dpr * 0.78); size() } sum = count = 0 } } // slow computer: a softer picture, not a slower page
  if (reduced && !dirty) return
  dirty = false; if (!reduced) time += dt
  const e = 1 - exp(-dt * 2.6); light.x += (mouse.x - light.x) * e; light.y += (mouse.y - light.y) * e
  for (const a of actors.values()) { if (!reduced) a.t += dt; if (a.wait > 0) a.wait -= dt; else a.in = reduced ? 1 : min(1, a.in + (1 - a.in) * (1 - exp(-dt * 3)) + 0.0004); const to = seat(a.art, a.middle); for (const k in to) a.cam[k] += (to[k] - a.cam[k]) * (reduced ? 1 : 1 - exp(-dt * 3.2)) }
  for (const g of ghosts) { g.t += dt; g.out += dt * 2.4 } ghosts = reduced ? [] : ghosts.filter((g) => g.out < 1)
  back(canvas.width, canvas.height, BASE, GLOW, [0.62 + light.x * 0.2, 0.52 + light.y * 0.16])
  const all = [...ghosts, ...[...actors.values()].filter((a) => abs(a.off) < 1).sort((a, b) => abs(b.off) - abs(a.off))].slice(-3); let i = 0
  for (const a of all) if (paint(a, maps[i], dt)) i++
}

export const world = {
  get art() { return [...actors.values()].sort((a, b) => abs(a.off) - abs(b.off))[0]?.art }, get solid() { return !!gl },
  // Every section near the screen: { key, art, off, middle, turn }. off is 0 when it fills the screen, 1 when it is a screen away.
  place(list) {
    dirty = true; const keep = new Map()
    for (const q of list) {
      if (q.art === 'trio' || q.art === 'partners') loadLogos().catch(console.warn)
      let a = actors.get(q.key)
      if (!a) { const old = [...actors].find(([k, v]) => v.art === q.art && !list.some((p) => p.key === k) && abs(v.off) < 0.3 && abs(q.off) < 0.3); a = old ? old[1] : make(q.art, q.middle, abs(q.off) > 0.6 || reduced ? 1 : 0); if (old) actors.delete(old[0]); else if (!a.in && actors.size) a.wait = 0.3 } // the same object carries over to the next page
      if (a.art !== q.art) { if (abs(q.off) < 0.9) ghosts.push({ ...a, out: 0, way: q.way || 1 }); const way = q.way || 1; a = make(q.art, q.middle, abs(q.off) > 0.6 ? 1 : 0); a.way = way; a.wait = a.in ? 0 : 0.3 } // the old object clears first
      a.off = q.off; a.turn = q.turn || 0; a.middle = q.middle; keep.set(q.key, a)
    }
    for (const [k, a] of actors) if (!keep.has(k) && abs(a.off) < 0.9) ghosts.push(a)
    ghosts = ghosts.slice(-1); actors = keep
  },
  tags(list) { tags = list; dirty = true },
  ready() { loadLogos().catch(console.warn) },
}
try { init() } catch (e) { gl = null; console.warn(e) }
size()
addEventListener('resize', () => { size(); for (const a of actors.values()) a.cam = seat(a.art, a.middle); dirty = true })
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null })
canvas.addEventListener('webglcontextrestored', () => { asked = false; init(); size(); dirty = true; if (wanted) loadLogos() })
const aim = (e) => { if (reduced) return; pointer.x = (e.clientX / W) * 2 - 1; pointer.y = 1 - (e.clientY / H) * 2; pointer.on = true; if (e.pointerType === 'mouse') { mouse.x = pointer.x; mouse.y = pointer.y } }
addEventListener('pointermove', aim); addEventListener('pointerdown', aim)
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (e.pointerType !== 'mouse') pointer.on = false })
document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = 0; pointer.on = false })
requestAnimationFrame(frame)
