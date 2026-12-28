// The basic solids every object is made from. Each point is a corner c and a direction n, so rounded
// edges keep their radius at any size. Format: c 3, n 3, colour 3.
import { BARS, TICK } from './logo.js'
const { sin, cos, PI, sqrt, hypot } = Math

function box() {
  const v = [], idx = [], g = [[-1, -1], [-1, -0.6], [-1, -0.25], [-1, 0], [1, 0], [1, 0.25], [1, 0.6], [1, 1]], m = g.length
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const start = v.length / 9
    for (const [ca, a] of g) for (const [cb, b] of g) { const n = [0, 0, 0], c = [0, 0, 0]; n[axis] = side; n[(axis + 1) % 3] = a; n[(axis + 2) % 3] = b; c[axis] = side; c[(axis + 1) % 3] = ca; c[(axis + 2) % 3] = cb; const l = hypot(...n); v.push(...c, ...n.map((q) => q / l), 1, 1, 1) }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < m - 1; j++) { const q = start + i * m + j; idx.push(q, q + 1, q + m, q + 1, q + m + 1, q + m) }
  }
  return { v, idx }
}
// Turn a profile round the upright axis. Each step: corner radius, corner height, normal out, normal up.
function turn(profile, sides = 44) {
  const v = [], idx = [], m = profile.length
  for (let i = 0; i <= sides; i++) { const a = (i / sides) * PI * 2, x = cos(a), z = sin(a); for (const [r, y, nr, ny] of profile) v.push(r * x, y, r * z, nr * x, ny, nr * z, 1, 1, 1) }
  for (let i = 0; i < sides; i++) for (let j = 0; j < m - 1; j++) { const q = i * m + j; idx.push(q, q + 1, q + m, q + 1, q + m + 1, q + m) }
  return { v, idx }
}
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const smoothProfile = (pts) => pts.map(([r, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = hypot(dr, dy) || 1; return [r, y, dy / l, -dr / l] })
const cyl = () => turn([[0, -1, 0, -1], ...arc(4, (u) => [1, -1, sin(u * PI / 2), -cos(u * PI / 2)]), ...arc(4, (u) => [1, 1, cos(u * PI / 2), sin(u * PI / 2)]), [0, 1, 0, 1]])
const ball = () => turn(arc(18, (u) => { const a = (u - 0.5) * PI; return [cos(a), sin(a), cos(a), sin(a)] }), 28)
const dome = () => turn(smoothProfile([...arc(12, (u) => [0.965 * sin(u * PI / 2), -1 + 1.93 * cos(u * PI / 2)]), ...arc(12, (u) => [cos(u * PI / 2), -1 + 2 * sin(u * PI / 2)])])) // a thin shell: up the inside, over the rim, up the outside
const cup = () => turn(smoothProfile([[0, -1], [0.5, -1], [0.52, -0.93], [0.45, -0.86], [0.2, -0.78], [0.12, -0.66], [0.11, -0.5], [0.18, -0.4], [0.45, -0.28], [0.72, -0.05], [0.86, 0.25], [0.93, 0.6], [0.98, 0.94], [0.99, 1], [0.94, 1], [0.9, 0.9], [0.84, 0.55], [0.72, 0.2], [0.5, -0.05], [0.2, -0.18], [0, -0.2]]))
function ring(tube = 0.13) { // lies in the x, y plane
  const v = [], idx = [], A = 48, B = 14, R = 1 - tube
  for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = (i / A) * PI * 2, b = (j / B) * PI * 2, n = [cos(a) * cos(b), sin(a) * cos(b), sin(b)]; v.push(cos(a) * (R + tube * cos(b)), sin(a) * (R + tube * cos(b)), tube * sin(b), ...n, 1, 1, 1) }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const q = i * (B + 1) + j; idx.push(q, q + 1, q + B + 1, q + 1, q + B + 2, q + B + 1) }
  return { v, idx }
}

// A flat outline given depth and a small bevel. layers: p points, r ring lengths, t triangles, c colour, z depth range.
export function extrude(layers, D, tilt, unit) {
  const v = [], idx = []
  for (const l of layers) {
    const n = l.p.length / 2, z0 = (l.z[0] - 0.5) * D, z1 = (l.z[1] - 0.5) * D, col = (i) => (l.c.length === 3 ? l.c : l.c.slice(i * 3, i * 3 + 3)).map((q) => q / 255), px = (i) => l.p[i * 2] / unit, py = (i) => l.p[i * 2 + 1] / unit
    const nx = new Float32Array(n), ny = new Float32Array(n), edges = []; let s = 0
    for (const len of l.r) { for (let i = 0; i < len; i++) { const a = s + i, b = s + ((i + 1) % len), ex = px(b) - px(a), ey = py(b) - py(a), q = sqrt(ex * ex + ey * ey) || 1; edges.push([a, b, ey / q, -ex / q]) } s += len }
    // which side is out: outer rings and holes turn opposite ways, so one test on the first ring is enough
    let area = 0; for (let i = 0; i < l.r[0]; i++) { const b = (i + 1) % l.r[0]; area += px(i) * py(b) - px(b) * py(i) } const sg = area > 0 ? 1 : -1
    for (const g of edges) { g[2] *= sg; g[3] *= sg; for (const i of [g[0], g[1]]) { nx[i] += g[2]; ny[i] += g[3] } }
    for (let i = 0; i < n; i++) { const q = sqrt(nx[i] ** 2 + ny[i] ** 2) || 1; nx[i] /= q; ny[i] /= q }
    const add = (i, z, off, N) => { v.push(2 * (px(i) + nx[i] * off), 2 * (py(i) + ny[i] * off), 2 * z, ...N, ...col(i)); return v.length / 9 - 1 }
    for (const side of [1, -1]) { const base = v.length / 9; for (let i = 0; i < n; i++) add(i, side > 0 ? z1 : z0, 0, [0, 0, side]); for (const i of l.t) idx.push(base + i) }
    for (const [a, b, ex, ey] of edges) { // a wall with a small chamfer at the front that catches the light
      const N = (i) => (nx[i] * ex + ny[i] * ey > 0.8 ? [nx[i], ny[i]] : [ex, ey]), A = N(a), Z = N(b), h = 0.7, c = z1 - tilt
      const q = [add(a, z1, 0, [A[0] * h, A[1] * h, h]), add(b, z1, 0, [Z[0] * h, Z[1] * h, h]), add(a, c, tilt * 0.6, [...A, 0.25]), add(b, c, tilt * 0.6, [...Z, 0.25]), add(a, z0, tilt * 0.6, [...A, 0]), add(b, z0, tilt * 0.6, [...Z, 0])]
      for (const w of [0, 2]) idx.push(q[w], q[w + 1], q[w + 2], q[w + 1], q[w + 3], q[w + 2])
    }
  }
  return { v, idx }
}
const plate = (pts, D = 0.16) => extrude([{ p: pts.flat(), r: [pts.length], t: pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], c: [255, 255, 255], z: [0, 1] }], D, 0.012, 1)
const mark = (p) => plate(p.map(([x, y]) => [(x - 89) / 169, (119.5 - y) / 169])) // the FEC mark, one unit tall

export const solids = () => ({ box: box(), cyl: cyl(), ball: ball(), dome: dome(), cup: cup(), ring: ring(), hoop: ring(0.07), tri: plate([[-0.5, -0.5], [0.5, -0.5], [0, 0.5]], 1), f0: mark(BARS[0]), f1: mark(BARS[1]), f2: mark(TICK) })
