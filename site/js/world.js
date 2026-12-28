// The landscape behind every page: one field of slanted columns, cut from the logo's own shape.
// Each "art" says how tall and how bright every column is. Changing art makes the field re-form.
// Raw WebGL2, one draw call. With no WebGL2 the pages simply sit on black.
import gsap from '../vendor/gsap/index.js'
import { SLOPE, BARS, TICK, BOX, inside } from './logo.js'
import { reduced } from './util.js'

const { sin, cos, abs, min, max, floor, exp, log, sqrt, round, tan, PI } = Math
const canvas = document.getElementById('world')
const small = innerWidth < 760
const N = small ? 84 : 132, M = small ? 92 : 100, COUNT = N * M, TALL = 72 // columns across, deep, and the height of the logo in columns
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s) }

const X = new Float32Array(COUNT), Z = new Float32Array(COUNT), mark = new Uint8Array(COUNT), rnd = new Float32Array(COUNT)
for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
  const n = i * M + j, x = i - N / 2 + 0.5, drop = x * SLOPE
  X[n] = x; Z[n] = j - M / 2 + 0.5 + round(drop) - drop; rnd[n] = hash(i, j)
  const k = 169 / TALL, lx = BOX.cx + x * k, ly = BOX.cy + Z[n] * k
  mark[n] = inside(TICK, lx, ly) ? 2 : BARS.some((b) => inside(b, lx, ly)) ? 1 : 0
}

// An art sets h (height in columns), w (white) and g (green) for column n at x, z and time t.
let h, w, g, lit = 14, lit0 = 0
const swell = (x, z, t) => 0.9 + 0.7 * sin(x * 0.11 + t * 0.7) * cos(z * 0.13 - t * 0.5)
const noise = (a, b) => { const i = floor(a), j = floor(b), u = a - i, v = b - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hash(i, j) * (1 - p) + hash(i + 1, j) * p) * (1 - q) + (hash(i, j + 1) * (1 - p) + hash(i + 1, j + 1) * p) * q }
const arts = {
  calm: (n, x, z, t) => { h = swell(x, z, t); w = g = 0 },
  logo: (n, x, z, t) => {
    const m = mark[n]; h = swell(x, z, t); w = g = 0
    if (m) { h = 8 + 1.1 * sin(x * 0.16 - z * 0.1 + t * 1.1); if (m === 2) { g = 1; h += 2 } else w = 1 }
  },
  // An order book over time. Bids left, asks right, and the price wandering down the valley.
  market: (n, x, z, t) => {
    const q = z * 0.06 - t * 0.55, mid = 9 * sin(q) + 5 * sin(q * 2.3 + 1), d = x - mid, k = abs(d)
    h = min(20, k * 0.62) * (0.35 + 0.9 * noise(x * 0.22, z * 0.16 - t * 1.4)) + 0.6; const e = smooth(3, 26, h * 2)
    w = d > 0 ? 0.12 + e * 0.88 : 0; g = d > 0 ? 0 : 0.12 + e * 0.88
    if (k < 1) { h = 1.4; w = 1; g = 0 }
  },
  // The price of a call: stock price across, time to expiry into the distance.
  options: (n, x, z, t) => {
    const life = (0.5 - z / M) , v = 1.2 + 13 * sqrt(max(0, life)) * (0.75 + 0.25 * sin(t * 0.6)), y = v * log(1 + exp(min(40, x / v))) * 0.62
    h = min(34, y) + 0.5; const line = abs(((z + t * 2.4) % 10 + 10) % 10 - 5) < 0.6
    w = line ? 0.95 : 0; g = line ? 0 : smooth(0, 18, h) * 0.95
  },
  // Two companies become one.
  merge: (n, x, z, t) => {
    const s = 20 * abs(cos(t * 0.35)), a = (x + s) ** 2 + (z - s * 0.3) ** 2, b = (x - s) ** 2 + (z + s * 0.3) ** 2
    const f = 230 / (a + 60) + 130 / (b + 40), up = smooth(0.62, 1.1, f)
    h = swell(x, z, t) + up * (4 + f * 3.2); const mine = b * 1.5 < a; w = mine ? 0 : up; g = mine ? up : 0
  },
  // Tokens: little mirrored characters, reminted one at a time.
  mint: (n, x, z, t) => {
    const c = 13, i = floor(x) + 600, j = floor(z) + 600, bx = floor(i / c), by = floor(j / c), u = i - bx * c, v = j - by * c
    h = swell(x, z, t); w = g = 0; if (u > 9 || v > 9) return
    const p = floor(u / 2), q = floor(v / 2), s = hash(bx, by), life = t * 0.2 + s * 5, seed = floor(life), age = life - seed
    const on = hash(min(p, 4 - p) + seed * 7 + bx * 13, q + by * 17) > 0.42, k = smooth(0, 0.14, age - s * 0.03) * (1 - smooth(0.94, 1, age))
    h += (on ? 6.5 : 1.6) * k; if (on) { if (hash(seed + bx, s) > 0.6) g = k; else w = k }
  },
  // Towers that keep growing.
  rise: (n, x, z, t) => {
    const c = 11, i = floor((x + 66) / c), j = floor((z + 55) / c), u = (x + 66) - i * c, v = (z + 55) - j * c
    h = 0.5; w = g = 0; if (u > c - 2.5 || v > c - 2.5) return
    const r = hash(i, j + 3), up = max(0, i * 2.3 - j * 1.2 + 2) * (0.35 + r) + 1.6 * sin(t * 0.8 + i + j * 2)
    h = max(0.7, min(34, up)); const e = smooth(3, 14, h); if (r > 0.62) g = e; else w = e * 0.92
  },
  // One column for each person who signed up.
  crowd: (n, x, z, t) => {
    const r = rnd[n], near = exp(-(x * x) / 1500 - (z * z) / 800), beat = 0.5 + 0.5 * sin(t * (0.8 + r * 1.7) + r * 40)
    h = 0.6 + near * (1 + 15 * r ** 3 * (0.5 + 0.5 * beat)); w = g = 0
    if (r > 0.52) { const e = near * (0.35 + 0.65 * beat); if (r > 0.86) g = e; else w = e * 0.85 }
  },
  // Third place is the green one.
  podium: (n, x, z, t) => {
    h = swell(x, z, t); w = g = 0; if (abs(z) > 9) return
    const c = floor((x + 28.5) / 19); if (c < 0 || c > 2 || abs((x + 28.5) - c * 19 - 9.5) > 8.6) return
    h = [17, 25, 10][c] + 0.5 * sin(t + c); if (c === 2) g = 1; else w = 0.95
  },
  four: (n, x, z, t) => {
    h = swell(x, z, t); w = g = 0; const c = floor((x + 44) / 22), u = x + 44 - c * 22; if (c < 0 || c > 3 || u > 16 || abs(z) > 22) return
    h = 9 + 7 * sin(t * 0.7 + c * 1.4); if (c === floor(t / 2.2) % 4) g = 1; else w = 0.95
  },
  // Prices that wander: each ridge is one random walk.
  walks: (n, x, z, t) => {
    const lane = floor((z + 200) / 7), v = (z + 200) - lane * 7; h = 0.5; w = g = 0; if (v > 2) return
    const s = x * 0.07 + t * 0.35, y = 5 + 9 * (noise(s, lane * 5.3) - 0.5) + 6 * (noise(s * 2.6, lane * 3.1) - 0.5) + 3 * (noise(s * 7, lane * 9.7) - 0.5) + (x + 66) * 0.07
    h = max(0.6, y * 1.35); if (lane % 5 === 2) g = 1; else w = 0.88
  },
  // One stair for each day of the course that is running. The open days are lit.
  steps: (n, x, z, t) => {
    h = swell(x, z, t) * 0.6; w = g = 0; const c = floor((x + 49) / 7); if (c < 0 || c >= 14 || x + 49 - c * 7 > 6 || abs(z) > 17) return
    h = 2 + c * 1.75; if (c === lit - 1) { g = 1; h += 0.8 * sin(t * 2) } else if (c < lit) w = 0.92; else w = 0.07
  },
}
export const setDay = (d) => { lit = d }

// Work out one frame: heights, light spilling from bright columns, and shadows.
const D = () => new Float32Array(COUNT * 6)
const blurA = new Float32Array(COUNT), blurB = new Float32Array(COUNT), tmp = new Float32Array(COUNT)
function blur(src, r) {
  const k = 1 / (2 * r + 1)
  for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j < M; j++) { if (j + r < M) s += src[i * M + j + r]; if (j - r - 1 >= 0) s -= src[i * M + j - r - 1]; if (j >= 0) tmp[i * M + j] = s * k } }
  for (let j = 0; j < M; j++) { let s = 0; for (let i = -r; i < N; i++) { if (i + r < N) s += tmp[(i + r) * M + j]; if (i - r - 1 >= 0) s -= tmp[(i - r - 1) * M + j]; if (i >= 0) src[i * M + j] = s * k } }
}
function finish(a) {
  for (let n = 0; n < COUNT; n++) { blurA[n] = a[n * 6 + 1]; blurB[n] = a[n * 6 + 2] }
  blur(blurA, 4); blur(blurB, 4)
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const n = i * M + j, y = a[n * 6]; let s = 0
    for (let k = 1; k < 9; k += k < 3 ? 1 : 2) { if (i < k || j < (k >> 1)) break; s = max(s, a[((i - k) * M + j - (k >> 1)) * 6] - y - k * 1.15) }
    a[n * 6 + 3] = blurA[n]; a[n * 6 + 4] = blurB[n]; a[n * 6 + 5] = min(1, s / 4)
  }
}

const VS = `#version 300 es
in vec3 p; in float f; in vec2 at; in vec3 a; in vec3 b; uniform mat4 m; uniform vec2 shift; uniform float asp;
out vec3 v; out vec3 l; flat out float face; out float up; out vec2 q;
void main(){ vec3 c = vec3(at.x + p.x*.9, p.y*a.x, at.y + p.z*.9 - p.x*.9*${SLOPE.toFixed(5)});
 v=a; l=b; face=f; up=p.y; q=c.xz; gl_Position = m*vec4(c,1.); gl_Position.xy += shift*gl_Position.w; }`
const FS = `#version 300 es
precision mediump float; in vec3 v; in vec3 l; flat in float face; in float up; in vec2 q; uniform float sweep; uniform vec2 edge; out vec4 o;
void main(){ vec3 green=vec3(.37,.76,.30), white=vec3(.95,.97,.93), bg=vec3(.0235,.0353,.0275);
 float on=min(1.,v.y+v.z); vec3 base=vec3(.055,.078,.06)+v.x*.0022;
 vec3 c=mix(base, (white*v.y+green*v.z)/max(on,.001), on);
 float s = face<.5 ? 1. : face<1.5 ? .40 : face<2.5 ? .66 : .2;
 if(face>.5) s*=mix(.28,1.,up); else s*=1.-.62*l.z*(1.-.35*on);
 float band=exp(-pow(q.x+q.y*.5-sweep,2.)/90.); c=c*s+band*(face<.5?.10:.03)*(1.-on*.6);
 c+=(white*l.x*.16+green*l.y*.42)*(1.-on)*(face<.5?1.:.7);
 float fade=smoothstep(1.,.62,length(q/edge)); o=vec4(mix(bg,c,fade),1.); }`

let gl, prog, buf, U = {}, seen = true, W = 0, H = 0, dpr = min(devicePixelRatio, small ? 2 : 1.5)
function init() {
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s) }
  prog = gl.createProgram(); sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); gl = null; return }
  gl.useProgram(prog)
  const quad = (f, a, b, c, d) => [a, b, c, a, c, d].flatMap((p) => [...p, f]), k = 0.5
  const box = new Float32Array([
    ...quad(0, [-k, 1, -k], [-k, 1, k], [k, 1, k], [k, 1, -k]), ...quad(1, [-k, 1, k], [-k, 0, k], [k, 0, k], [k, 1, k]),
    ...quad(2, [-k, 1, -k], [-k, 0, -k], [-k, 0, k], [-k, 1, k]), ...quad(3, [k, 1, k], [k, 0, k], [k, 0, -k], [k, 1, -k])])
  const put = (data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b }
  const attr = (name, size, stride, off, per) => { const i = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(i, per) }
  put(box, gl.STATIC_DRAW); attr('p', 3, 16, 0, 0); attr('f', 1, 16, 12, 0)
  const at = new Float32Array(COUNT * 2); for (let n = 0; n < COUNT; n++) { at[n * 2] = X[n]; at[n * 2 + 1] = Z[n] }
  put(at, gl.STATIC_DRAW); attr('at', 2, 8, 0, 1)
  buf = put(now, gl.DYNAMIC_DRAW); attr('a', 3, 24, 0, 1); attr('b', 3, 24, 12, 1)
  for (const u of ['m', 'shift', 'sweep', 'edge']) U[u] = gl.getUniformLocation(prog, u)
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST); gl.clearColor(0.0235, 0.0353, 0.0275, 1)
}

// The camera circles the middle of the field. x and y slide the picture across the screen.
const cam = { pitch: 0.95, yaw: 0, dist: 190, x: 0, y: 0 }, sway = { yaw: 0, pitch: 0 }
function matrix(c, asp) {
  const f = 1 / tan(0.28), yaw = c.yaw, p = c.pitch, cy = cos(yaw), sy = sin(yaw), cp = cos(p), sp = sin(p), near = 10, far = 700, A = (far + near) / (near - far), B = (2 * far * near) / (near - far)
  // right (cy,0,-sy), up (-sy*sp,cp,-cy*sp), back (sy*cp,sp,cy*cp)
  const bx = sy * cp, by = sp, bz = cy * cp, fx = f / asp
  return new Float32Array([fx * cy, -f * sy * sp, A * bx, -bx, 0, f * cp, A * by, -by, -fx * sy, -f * cy * sp, A * bz, -bz, 0, 0, -A * c.dist + B, c.dist])
}
function draw(data, c, w0, h0) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
  gl.viewport(0, 0, w0, h0); gl.scissor(0, 0, w0, h0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix4fv(U.m, false, matrix(c, w0 / h0)); gl.uniform2f(U.shift, c.x, c.y); gl.uniform2f(U.edge, N * 0.56, M * 0.6)
  gl.uniform1f(U.sweep, ((time * 26) % 340) - 170)
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, COUNT)
}

const now = D(), spare = D(), mouse = { x: 9, y: 9, gx: 1e3, gz: 1e3 }
let art = 'calm', was = 'calm', front = 9, time = 3, prev = 0
function step(dt) {
  front += dt
  const ease = reduced ? 1 : 1 - exp(-dt * 7.5), moving = front < 1.3 && !reduced
  for (let n = 0; n < COUNT; n++) {
    const x = X[n], z = Z[n], o = n * 6, late = moving && front < 0.55 * (0.5 + (x - z * SLOPE) / (N * 1.4))
    arts[late ? was : art](n, x, z, time)
    const dx = x - mouse.gx, dz = z - mouse.gz, q = dx * dx + dz * dz
    if (q < 170) { const b = exp(-q / 45); h += b * 4.5; g = max(g, b * 0.75 * (1 - w)) }
    now[o] += (h - now[o]) * ease; now[o + 1] += (w - now[o + 1]) * ease; now[o + 2] += (g - now[o + 2]) * ease
  }
  finish(now)
}
function aim() { // where the pointer touches the ground
  if (mouse.x > 1) { mouse.gx = mouse.gz = 1e3; return }
  const f = tan(0.28), a = W / H, c = { ...cam, yaw: cam.yaw + sway.yaw, pitch: cam.pitch + sway.pitch }, u = (mouse.x - c.x) * f * a, v = (mouse.y - c.y) * f
  const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), bx = sy * cp, bz = cy * cp
  const dx = cy * u - sy * sp * v - bx, dy = cp * v - sp, dz = -sy * u - cy * sp * v - bz, k = (-sp * c.dist) / dy
  const gx = bx * c.dist + dx * k, gz = bz * c.dist + dz * k, first = mouse.gx > 900 || k < 0
  if (k < 0) { mouse.gx = 1e3; return }
  mouse.gx = first ? gx : mouse.gx + (gx - mouse.gx) * 0.14; mouse.gz = first ? gz : mouse.gz + (gz - mouse.gz) * 0.14
}

function size() {
  W = innerWidth; H = innerHeight
  canvas.width = round(W * dpr); canvas.height = round(H * dpr)
}

// Cards borrow the same camera for their pictures, one per frame.
const queue = []; let live = null
function still(job, t) {
  const cv = job.canvas, r = min(devicePixelRatio, 1.5), w0 = min(canvas.width, round(cv.clientWidth * r)), h0 = min(canvas.height, round(cv.clientHeight * r))
  if (!w0 || !h0) return
  const keep = time; time = t
  for (let n = 0; n < COUNT; n++) { arts[job.art](n, X[n], Z[n], t); const o = n * 6; spare[o] = h; spare[o + 1] = w; spare[o + 2] = g }
  finish(spare); draw(spare, { pitch: 0.72, yaw: -0.42, dist: small ? 98 : 132, x: 0, y: -0.02, ...job.cam }, w0, h0); time = keep
  if (cv.width !== w0 || cv.height !== h0) { cv.width = w0; cv.height = h0 }
  cv.getContext('2d').drawImage(canvas, 0, canvas.height - h0, w0, h0, 0, 0, w0, h0); cv.dataset.done = 1
}
export function picture(cv, name, view) { // a still that comes alive under the pointer
  const job = { canvas: cv, art: name, cam: view, t: name === 'merge' ? 7.4 : 5.5 }, host = cv.closest('a') || cv
  queue.push(job)
  const on = () => { if (!reduced) live = job }, off = () => { if (live === job) live = null }
  host.addEventListener('pointerenter', on); host.addEventListener('pointerleave', off); host.addEventListener('focus', on); host.addEventListener('blur', off)
  const ro = new ResizeObserver(() => { if (!queue.includes(job)) queue.push(job) }); ro.observe(cv)
  return { destroy() { off(); ro.disconnect(); const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1) } }
}

let sum = 0, frames = 0, count = 0, half = false, owed = 0
function frame(ms) {
  requestAnimationFrame(frame)
  if (!gl) return
  const gap = ms - prev, dt = min(0.05, gap / 1000 || 0.016); prev = ms
  const job = queue.shift() || live
  if (job) { if (job === live) job.t += dt; still(job, job.t) }
  if (!seen && !job) return
  if (seen) {
    if (!reduced || !frames) time += dt
    // A computer that can't keep up for a couple of seconds gets a lighter picture, not a slower page.
    frames++
    if (!job && gap < 90) { sum += gap; if (++count === 110) { if (sum / count > 22) { if (!half) half = true; else if (dpr > 0.75) { dpr = max(0.75, dpr * 0.75); size() } } sum = count = 0 } }
    aim(); owed += dt
    if (reduced ? dirty : !half || frames % 2) { step(owed); owed = 0 }
    if (!reduced) { sway.yaw += ((mouse.x > 1 ? 0 : mouse.x * 0.09) + 0.04 * sin(time * 0.25) - sway.yaw) * 0.04; sway.pitch += ((mouse.x > 1 ? 0 : mouse.y * -0.05) - sway.pitch) * 0.04 }
    draw(now, { ...cam, yaw: cam.yaw + sway.yaw, pitch: cam.pitch + sway.pitch }, canvas.width, canvas.height); dirty = false
  }
}
let dirty = true

// Where the picture sits: beside the words, or above them on a phone.
const places = {
  right: () => small || innerWidth < 760 ? { x: 0, y: 0.34, dist: 250, pitch: 0.95, yaw: 0 } : { x: 0.48, y: 0, dist: 168, pitch: 0.95, yaw: -0.1 },
  wide: () => innerWidth < 760 ? { x: 0, y: 0.32, dist: 215, pitch: 0.72, yaw: -0.3 } : { x: 0.4, y: 0.02, dist: 156, pitch: 0.66, yaw: -0.34 },
  low: () => innerWidth < 760 ? { x: 0, y: 0.3, dist: 200, pitch: 0.55, yaw: 0.2 } : { x: 0.36, y: -0.04, dist: 148, pitch: 0.5, yaw: 0.3 },
  middle: () => ({ x: 0, y: 0, dist: innerWidth < 760 ? 260 : 178, pitch: 1.08, yaw: 0 }),
  close: () => ({ x: 0, y: 0, dist: 70, pitch: 1.2, yaw: 0 }),
}
let spot = 'middle'
export const world = {
  get art() { return art },
  show(name) { if (name === art) return; was = art; art = name; front = 0; dirty = true },
  place(name, duration = 1.5, ease = 'expo.out') {
    spot = name; dirty = true
    if (reduced || !duration) { gsap.killTweensOf(cam); Object.assign(cam, places[name]()); return }
    return gsap.to(cam, { ...places[name](), duration, ease, overwrite: true })
  },
  // Browsers can stop showing a canvas that was fully covered, so take it out while it rests.
  on(v) { if (v === seen) return; seen = v; dirty = true; canvas.style.display = v ? '' : 'none' },
}
export const camOf = { logo: 'right', merge: 'right', podium: 'low', steps: 'wide', four: 'wide', rise: 'low', market: 'low', options: 'wide', mint: 'wide', crowd: 'wide', walks: 'low', calm: 'middle' }

init(); size(); Object.assign(cam, places.middle())
addEventListener('resize', () => { size(); Object.assign(cam, places[spot]()); dirty = true })
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null })
canvas.addEventListener('webglcontextrestored', init)
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mouse.x = (e.clientX / W) * 2 - 1; mouse.y = 1 - (e.clientY / H) * 2 })
document.documentElement.addEventListener('pointerleave', () => { mouse.x = 9 })
requestAnimationFrame(frame)
