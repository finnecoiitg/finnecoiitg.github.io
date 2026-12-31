// The 3D shapes. About 300 smooth bars, the building block of the FEC logo, stand in one formation per section.
// A shape is built bar by bar when you scroll to it, then keeps a slow life of its own and answers the pointer.
// When a section changes its shape, every bar flies to a place in the next one. Raw WebGL2 on one hidden canvas,
// copied into the section it belongs to, so shapes scroll exactly with the page.
import { reduced } from './util.js'

const { sin, cos, abs, min, max, floor, exp, log, sqrt, round, tan, PI, atan2, asin } = Math
const canvas = document.createElement('canvas'), phone = () => innerWidth < 900
const light = { x: 0, y: 0 }, hand = [0, 0, 99]
const MAX = 300, F = 12 // bars, and numbers per bar: place 3, size 3, slope of top and bottom, turn 2, white, green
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
  market: (i, t) => { if (i > 251) return none(i);
    const c = i % 36, r = floor(i / 36), e = c - 17.5, q = r * 0.7 - t * 0.45, a = abs(e)
    const h = 0.3 + a ** 1.25 * 0.15 * (0.55 + 0.9 * noise(c * 0.35 + 40 * (e > 0), 1) * 0.5 + 0.55 * noise(q + c * 0.23, 2))
    bar(e * 0.64 + sin(q * 0.8) * 1.1, h / 2, (r - 3) * 1.75, 0.46, h, 1.15, e > 0 ? 1 : 0, e > 0 ? 0 : 1)
  },
  // The price of an option, one ribbon for each date to expiry.
  options: (i, t) => { if (i > 251) return none(i);
    const n = 28, c = i % n, r = floor(i / n), w = 22 / n, x = (c - n / 2 + 0.5) * w, life = 0.35 + r * 0.42 * (0.85 + 0.15 * sin(t * 0.6))
    const f = (p) => life * log(1 + exp(min(40, p / life))) * 0.72, s = (f(x + 0.05) - f(x - 0.05)) / 0.1
    bar(x, 0.9 + f(x) + 0.12 * sin(t * 0.8 + r * 0.6 + x * 0.3), 5.6 - r * 1.4, w * 1.03, 0.2, 0.92, r === 0 ? 1 : 0, r === 0 ? 0 : 1, s)
  },
  // Prices that wander.
  walks: (i, t) => { if (i > 251) return none(i);
    const n = 36, c = i % n, r = floor(i / n), w = 23 / n, x = (c - n / 2 + 0.5) * w
    const f = (p) => { const s = p * 0.42 + t * 0.32; return 2.2 + r * 0.25 + 3.6 * (noise(s, r * 5 + 1) - 0.4) + 1.5 * (noise(s * 2.4, r + 9) - 0.5) + p * 0.11 }
    bar(x, f(x), 5.4 - r * 1.8, w * 1.03, 0.24, 0.8, r === 2 ? 0 : 1, r === 2 ? 1 : 0, (f(x + w / 2) - f(x - w / 2)) / w)
  },
  // Everyone who signed up.
  crowd: (i, t) => { if (i > 251) return none(i);
    const r = 0.66 * sqrt(i + 0.5), a = i * 2.39996, v = 0.5 + 0.5 * sin(t * 0.9 - r * 0.75), h = 0.45 + 3.4 * v * v * (1.15 - r / 14), g = i % 6 === 2
    bar(cos(a) * r, h / 2, sin(a) * r, 0.5, h, 0.5, g ? 0 : 1, g ? 1 : 0)
  },
  podium: (i, t) => { if (i > 2) return none(i); const h = [4.7, 6.6, 3.1][i] + 0.12 * sin(t + i * 2); bar([-4.5, 0, 4.5][i], h / 2, 0, 4.2, h, 4, i === 2 ? 0 : 1, i === 2 ? 1 : 0) },
  // The five slanted bars that label our verticals.
  four: (i, t) => { if (i > 4) return none(i); const g = i === 2, h = 5.6 + 0.9 * sin(t * 0.8 + i * 1.2); bar((i - 2) * 3.7, h / 2 + 1.1, 0, 2.9, h, 2.6, g ? 0 : 1, g ? 1 : 0, 0.5875) },
  // One stair for each day. Open days are lit.
  steps: (i, t) => { if (i > 13) return none(i); const h = 0.7 + i * 0.46 + (i === open - 1 ? 0.12 * sin(t * 2) : 0); bar((i - 6.5) * 1.5, h / 2, 0, 1.32, h, 4.6, i < open - 1 ? 1 : i === open - 1 ? 0 : 0.03, i === open - 1 ? 1 : 0) },
  // Tokens on a curved wall, turning over one at a time.
  mint: (i, t) => {
    if (i > 48) return none(i)
    const c = (i % 7) - 3, r = floor(i / 7), s = hash(i, 4), q = t * 0.16 + s * 6, flip = floor(q) + smooth(0, 0.28, q - floor(q)), a = c * 0.2, g = hash(i, floor(q + 0.86)) > 0.66
    bar(sin(a) * 12.5, 1.1 + r * 1.75, cos(a) * -12.5 + 11.5, 1.48, 1.48, 0.34, g ? 0 : 1, g ? 1 : 0, 0, 0, -a + flip * PI)
  },
  // Two companies become one.
  merge: (i, t) => { if (i > 251) return none(i);
    const m = smooth(0.25, 0.9, 0.5 + 0.5 * cos(t * 0.42)), b = i % 2, n = floor(i / 2), own = 1 - (2 * (n + 0.5)) / 126, all = 1 - (2 * (i + 0.5)) / 252, a = n * 2.39996 + t * (b ? 0.25 : -0.25), A = i * 2.39996 + t * 0.2
    const y = own * (1 - m) + all * m, q = sqrt(max(0, 1 - y * y)), x = cos(a) * (1 - m) + cos(A) * m, z = sin(a) * (1 - m) + sin(A) * m, l = sqrt(x * x + z * z) || 1, nx = (x / l) * q, nz = (z / l) * q, R = 2.9 + 1.2 * m
    bar(nx * R + (b ? 1 : -1) * 3.7 * (1 - m), y * R + 5, nz * R, 0.52 + 0.1 * m, 0.52 + 0.1 * m, 0.52, b ? 0 : 1, b, 0, 0, atan2(nx, nz), -asin(y))
  },
  // Low tiles that ripple under the partners' symbols.
  floor: (i, t) => { if (i > 251) return none(i); const c = i % 21, r = floor(i / 21), x = (c - 10) * 1.7, z = (r - 5.5) * 1.7, h = 0.2 + 0.55 * (1 + sin(sqrt(x * x + z * z) * 0.62 - t * 1.1)); bar(x, h / 2, z, 1.5, h, 1.5, 0.05, hash(i, 2) > 0.93 ? 0.75 : 0) },

  // Something growing.
  rise: (i, t) => { if (i > 69) return none(i); const c = i % 14, r = floor(i / 14), h = 0.35 + (c / 13) ** 2.1 * 7.4 * (0.62 + 0.38 * hash(c, r + 2)) * (0.94 + 0.06 * sin(t + c * 0.8 + r)), g = c > 11 || hash(c, r) > 0.86; bar((c - 6.5) * 1.5, h / 2, (r - 2) * 1.75, 1.08, h, 1.2, g ? 0 : 1, g ? 1 : 0) },
}
// Objects built from the same bars as the logo. Each one says what its event or vertical is about.
const built = {}
const make = (name, f) => { built[name] = 1; let list = []; arts[name] = (i, t) => { if (!i) { list = []; f((...b) => list.push(b), t) } const b = list[i]; if (b) bar(...b); else none(i) } }
// A solid cut into upright slats, like the logo. top and base give its outline.
const slab = (add, x0, x1, n, base, top, z, d, white, green, ry = 0, cx = 0, cz = 0) => { for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + (i + 0.5) * w, B = typeof base === 'function' ? base : () => base, T = typeof top === 'function' ? top : () => top, a = B(x), b = T(x), e = w * 0.45, dx = x - cx, dz = z - cz; add(cx + dx * cos(ry) + dz * sin(ry), (a + b) / 2, cz - dx * sin(ry) + dz * cos(ry), w * 0.9, b - a, d, white, green, (T(x + e) - T(x - e)) / (2 * e), (B(x + e) - B(x - e)) / (2 * e), ry) } }

// QuantStorm: a trading bot in front of its order book. Its head follows the pointer.
make('bot', (add, t) => {
  const look = light.x * 0.6 + 0.1 * sin(t * 0.5), b = 0.1 * sin(t * 1.4), X = -2.4, Z = 3, blink = t % 4.4 < 0.14 ? 0.12 : 0.85
  slab(add, X - 2.7, X + 2.7, 10, 6.1 + b, 9.7 + b, Z, 3.2, 1, 0, look, X, Z)
  slab(add, X - 2.1, X + 2.1, 1, 6.9 + b, 9 + b, Z + 1.7, 0.25, 0, 0, look, X, Z)
  for (const s of [-1, 1]) { slab(add, X + s * 0.95 - 0.45, X + s * 0.95 + 0.45, 1, 7.95 + b - blink / 2, 7.95 + b + blink / 2, Z + 1.9, 0.3, 0, 1, look, X, Z); slab(add, X + s * 3.05 - 0.28, X + s * 3.05 + 0.28, 1, 7.1 + b, 8.7 + b, Z, 1.4, 0, 1, look, X, Z) }
  add(X, 10.4 + b, Z, 0.24, 1.3, 0.24, 1, 0); add(X, 11.3 + b, Z, 0.75, 0.75, 0.75, 0, 1, 0, 0, look)
  slab(add, X - 2.1, X + 2.1, 8, 1.9 + b * 0.5, 5.6 + b * 0.5, Z, 2.6, 1, 0); add(X, 3.9, Z + 1.36, 2.9, 1.9, 0.22, 0, 0)
  for (let i = 0; i < 6; i++) { const h = 0.3 + 1.2 * noise(t * 0.8 + i * 0.6, 3); add(X - 1.1 + i * 0.44, 3.1 + h / 2, Z + 1.55, 0.3, h, 0.2, 0, 1) }
  for (const s of [-1, 1]) { const y = 3.6 + (s > 0 ? 0.35 * sin(t * 2.2) : 0.15 * sin(t * 1.4)); slab(add, X + s * 2.95 - 0.45, X + s * 2.95 + 0.45, 2, y - 1.4, y + 1.6, Z + 0.1, 1.1, 1, 0); add(X + s * 2.95, y - 1.75, Z + 0.4, 1, 0.8, 1.4, 0, 1); slab(add, X + s * 1.1 - 0.7, X + s * 1.1 + 0.7, 2, 0, 1.6, Z + 0.15, 1.9, 1, 0) }
  for (let r = 0; r < 5; r++) for (let c = 0; c < 32; c++) { const e = c - 15.5, q = r * 0.7 - t * 0.4, h = 0.3 + abs(e) ** 1.2 * 0.17 * (0.6 + 0.6 * noise(c * 0.35 + 40 * (e > 0), 1) + 0.5 * noise(q + c * 0.23, 2)); add(e * 0.62, h / 2, -1.6 - r * 1.5, 0.45, h, 1, e > 0 ? 1 : 0, e > 0 ? 0 : 1) }
})
// MnAnalyse: two companies side by side, whose floors slide into each other to make one taller one.
make('merger', (add, t) => {
  const m = 0.5 + 0.5 * cos(t * 0.42), all = smooth(0.12, 0.85, m), top = 9.25 + 2.65 * all
  for (const s of [-1, 1]) {
    for (let f = 0; f < 6; f++) {
      const u = smooth(0.12 + f * 0.07, 0.5 + f * 0.07, m), k = s < 0 ? 2 * f : 2 * f + 1, y = (0.75 + f * 1.5) * (1 - u) + (0.5 + k * 0.96) * u, x = s * 4 * (1 - u), h = 1.47 - 0.53 * u
      for (let i = 0; i < 16; i++) { const e = floor(i / 4), q = (i % 4) - 2, a = [[q, 2], [2, -q], [-q, -2], [-2, q]][e], pane = i % 2, r = pane ? 0.96 : 1.08; add(x + a[0] * r, y, a[1] * r, 1, h * (pane ? 0.72 : 1), 1, s < 0 ? (pane ? 0.12 : 1) : 0, s < 0 ? 0 : pane ? 0.2 : 1) }
    }
    const w = 5.5 - (s > 0 ? 1.7 * all : 0); add(s * 4 * (1 - all), top + (s > 0 ? 0.5 * all : 0), 0, w, 0.5, w, s < 0 ? 1 : 0, s < 0 ? 0 : 1)
  }
  add(0, top + 0.7 + 1.2 * all, 0, 0.3, 2.4 * all, 0.3, 1, 0)
})
// The payoff of a call option: a small fixed loss, then a gain for every step above the strike. The marker is the stock.
make('payoff', (add, t) => {
  const n = 26, w = 0.72, K = 9, f = (c) => max(0, c - K) * 0.5 - 1.1, at = 12.5 + 11.5 * sin(t * 0.4), y0 = 2.3
  for (let c = 0; c < n; c++) { const v = f(c + 0.5), x = (c - n / 2 + 0.5) * w, on = max(0, 1 - abs(c + 0.5 - at) / 2.2), H = abs(v) + 0.1; for (let r = 0; r < 4; r++) add(x, y0 + v / 2, 1.8 - r * 1.2 + on * 0.25, w * 0.84, H, 1, v > 0 ? on * 0.5 : 0.85, v > 0 ? 1 : on * 0.4) ; const s = c + 0.5 > K ? 0.5 / w : 0; add(x, y0 + v + 0.1, 3, w * 1.03, 0.24, 0.35, 1, 0, s) }
  add(0, y0, 3, n * w + 1.4, 0.14, 0.14, 0.6, 0); add(-n * w / 2 - 0.5, 5.4, 3, 0.16, 10.8, 0.16, 0.6, 0)
  const X = (at - n / 2) * w; add(X, y0 + f(at) + 0.85, 3.3, 0.95, 0.95, 0.95, 0, 1, 0, 0, t * 0.7)
  for (let i = 0; i < 7; i++) add((K - n / 2) * w, 3.6 + i * 1.05, 3, 0.12, 0.55, 0.12, 0, 1)
})
// Price it, hedge it: an umbrella keeps the losses off what you own.
make('hedge', (add, t) => {
  const Y = 6.2, R = 6.4, spin = t * 0.1
  for (let r = 0, k = 0; r < 6; r++) { const n = [6, 12, 18, 22, 26, 30][r], p = 0.13 + r * 0.232; for (let i = 0; i < n; i++, k++) { const a = (i / n) * PI * 2 + spin, W = 2 * PI * R * sin(p) / n; add(sin(a) * R * sin(p), Y + 4.6 * cos(p), cos(a) * R * sin(p), W * 0.92, 0.26, 1.42, i % (n / 6 | 0) === 0 ? 1 : 0, i % (n / 6 | 0) === 0 ? 0 : 1, 0, 0, a, p * 0.8) } }
  add(0, Y + 5.1, 0, 0.4, 0.9, 0.4, 1, 0); add(0, 5.6, 0, 0.34, 10, 0.34, 1, 0)
  ;[[-2.6, 0.8, 7], [-0.9, 2.6, 4], [2.4, 0.9, 9], [1.2, -1.9, 5]].forEach(([x, z, n], s) => { for (let i = 0; i < n; i++) add(x, 0.25 + i * 0.48, z, 1.9, 0.4, 1.9, i === n - 1 ? 0 : 1, i === n - 1 ? 1 : 0, 0, 0, s + i * 0.12) })
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 0.6 + 8.2 * sqrt(hash(i, 3)), end = r < 6.3 ? Y + 4.9 * sqrt(1 - (r / 6.6) ** 2) : 0, u = (t * (0.3 + 0.14 * hash(i)) + hash(i, 8)) % 1, s = smooth(0, 0.2, u) * smooth(1, 0.94, u); add(cos(a) * r, 15 - (15 - end) * u, sin(a) * r, 0.07 * s, 0.75 * s, 0.07 * s, 0.7, 0) }
})
// The case report, under a glass.
make('report', (add, t) => {
  slab(add, -3.9, 3.9, 16, 0.4, 10.6, 0, 0.55, 1, 0, 0.12); slab(add, -3.3, 4.6, 8, 0.8, 11.1, -1, 0.4, 0, 1, 0.12)
  add(-1.7, 9.4, 0.62, 3.4, 0.6, 0.2, 0, 1, 0, 0, 0.12); for (let i = 0; i < 4; i++) add(-0.35 * (i % 2), 8.3 - i * 0.72, 0.5, 6.4 - 0.7 * (i % 2), 0.26, 0.2, 0.02, 0, 0, 0, 0.12)
  for (let i = 0; i < 8; i++) { const h = 0.7 + i * 0.36 + 0.4 * sin(t * 0.8 + i); add(-2.9 + i * 0.83, 1 + h / 2, 0.75, 0.6, h, 0.6, 0, i > 4 ? 1 : 0.35, 0, 0, 0.12) }
  const x = 1 + 1.7 * sin(t * 0.45), y = 5.2 + 1.6 * sin(t * 0.62); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; add(x + cos(a) * 2.1, y + sin(a) * 2.1, 2.6, 0.42, 0.42, 0.42, 1, 0) }
  for (let i = 0; i < 5; i++) add(x + 1.8 + i * 0.42, y - 1.8 - i * 0.42, 2.6, 0.5, 0.62, 0.55, 0, 1)
})
// De-Mint: a pixel artwork, minted tile by tile, and the hammer that sells it.
make('auction', (add, t) => {
  const N = 11, s = 0.78, cx = -1.3, cy = 6.1
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const i = r * N + c, q = t * 0.12 + hash(i, 4) * 6, flip = floor(q) + smooth(0, 0.25, q - floor(q)), hill = r < 6 - abs(c - 3) * 1.1 || r < 4.6 - abs(c - 8) * 1.1, sun = (c - 8) ** 2 + (r - 8.5) ** 2 < 2.6; add(cx + (c - 5) * s, cy + (r - 5) * s, 0, s * 0.88, s * 0.88, 0.3, sun ? 1 : hill ? 0 : 0.07, hill && !sun ? 1 : 0, 0, 0, flip * PI) }
  for (const q of [-1, 1]) { add(cx + q * 4.8, cy, 0, 0.6, 10.2, 0.8, 1, 0); add(cx, cy + q * 4.8, 0, 9, 0.6, 0.8, 1, 0) } slab(add, cx - 3.4, cx - 2.8, 1, 0, 1.2, -0.3, 0.5, 1, 0); slab(add, cx + 2.8, cx + 3.4, 1, 0, 1.2, -0.3, 0.5, 1, 0)
  const u = t % 5, a = u < 3.6 ? 0.75 * smooth(0.4, 2.2, u) : 0.75 * (1 - smooth(3.6, 3.85, u)), X = 5, Z = 5.6, Y = 1.75, L = 4.6, on = (l, h) => [Y + l * sin(a) + h * cos(a), Z - l * cos(a) + h * sin(a)]
  add(X, 0.35, Z - L, 2.7, 0.7, 2.7, 1, 0); { const [y, z] = on(1.9, 0); add(X, y, z, 0.42, 0.42, 4.6, 1, 0, 0, 0, 0, a) } for (let i = 0; i < 6; i++) { const [y, z] = on(L, (i - 2.5) * 0.4); add(X, y, z, 1.6, 0.36, 1.6, i % 5 ? 0 : 1, i % 5 ? 1 : 0, 0, 0, 0, a) }
})
// Trading: candlesticks, the volume under them, and the average running through.
make('candles', (add, t) => {
  const n = 15, p = (i) => 3.2 + i * 0.36 + 1.7 * sin(i * 0.75) + 0.8 * sin(i * 1.9), live = 0.8 * sin(t * 0.9) + 0.4 * sin(t * 2.1)
  for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1) + (i === n - 1 ? live : 0), up = b > a, x = (i - 7) * 1.32; add(x, (a + b) / 2, 0, 0.95, max(0.35, abs(b - a)), 0.95, up ? 0 : 1, up ? 1 : 0); add(x, (a + b) / 2 + 0.2 * sin(i), 0, 0.16, abs(b - a) + 1.5 + hash(i), 0.16, up ? 0 : 1, up ? 1 : 0); for (let r = 0; r < 4; r++) { const h = 0.25 + 1.3 * hash(i, r + 3) * (0.8 + 0.2 * sin(t + i + r)); add(x, h / 2, 2.8 + r * 1.2, 0.95, h, 0.95, up ? 0 : 0.7, up ? 0.7 : 0) } }
  for (let i = 0; i < 56; i++) { const q = (i / 55) * 14, f = (v) => 3.4 + v * 0.36 + 0.9 * sin((v - 0.9) * 0.75); add((q - 7) * 1.32, f(q), -1.3, 0.35, 0.2, 0.5, 1, 0, (f(q + 0.1) - f(q - 0.1)) / 0.264) }
})
// Quant: thousands of chances add up to one bell.
make('bell', (add, t) => { const n = 15; for (let i = 0; i < n * n; i++) { const c = (i % n) - 7, r = floor(i / n) - 7, d = c * c + r * r, h = 0.3 + 8.6 * exp(-d / 15) * (0.94 + 0.1 * noise(t * 0.7 + i * 1.7, i)); add(c * 1.02, h / 2, r * 1.02, 0.86, h, 0.86, d < 10 ? 0 : 1, d < 10 ? 1 : 0) } for (let i = 0; i < 24; i++) { const u = (t * 0.22 + hash(i, 1)) % 1, x = 2.6 * (hash(i, 2) + hash(i, 3) - 1) * 2, z = 2.6 * (hash(i, 4) + hash(i, 5) - 1) * 2, e = 8.9 * exp(-(x * x + z * z) / 15), s = 0.42 * smooth(0, 0.15, u) * smooth(1, 0.92, u); add(x, 12.6 - (12.6 - e) * u * u, z, s, s, s, 0, 1) } })
// Capital: a bank, columns and all.
make('bank', (add, t) => {
  add(0, 0.25, 0, 15, 0.5, 9, 1, 0); add(0, 0.75, 0, 14, 0.5, 8.2, 1, 0); add(0, 1.25, 0, 13, 0.5, 7.4, 1, 0)
  for (let i = 0; i < 7; i++) for (const z of [3, -3]) { const x = (i - 3) * 1.95, g = z > 0 && i === floor(t / 1.6) % 7; add(x, 4.3, z, 0.95, 5.2, 0.95, g ? 0 : 1, g ? 1 : 0); add(x, 7.05, z, 1.35, 0.3, 1.35, 1, 0); add(x, 1.7, z, 1.35, 0.35, 1.35, 1, 0) }
  slab(add, -4.6, 4.6, 12, 1.5, 7, 0, 3, 0.03, 0); slab(add, -7, 7, 20, 7.3, 8.1, 0, 7.4, 1, 0); const roof = (x) => 8.3 + 2.9 * (1 - abs(x) / 7.3)
  for (const z of [3.2, 1.6, 0, -1.6, -3.2]) slab(add, -7.3, 7.3, 24, 8.2, roof, z, 1.45, z > 3 ? 0 : 1, z > 3 ? 1 : 0)
})
// De-Fi: a chain of blocks. The newest one is mined out of loose pieces.
make('chain', (add, t) => {
  const u = t % 8, seal = smooth(0.4, 3, u) * (1 - smooth(7.2, 8, u))
  for (let b = 0; b < 4; b++) { const X = (b - 1.5) * 4.9, Y = 2.4 + b * 1.75, k = b === 3 ? 1 - seal : 0; let i = 0
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { if (x % 3 && y % 3 && z % 3) continue; const j = i++, h = hash(j, b); add(X + (x - 1.5) * 0.84 * (1 + k * 1.5) + k * (h - 0.5) * 2, Y + (y - 1.5) * 0.84 * (1 + k * 1.3) + 0.12 * sin(t * 0.9 + b), (z - 1.5) * 0.84 * (1 + k * 1.5), 0.77, 0.77, 0.77, b === 3 ? 0 : z === 3 && (y === 1 || y === 2) && x > 0 && x < 3 ? 0 : 1, b === 3 ? 1 : z === 3 && (y === 1 || y === 2) && x > 0 && x < 3 ? 1 : 0, 0, 0, k * (h - 0.5) * 3) }
    if (b < 3) for (const z of [-0.7, 0.7]) add(X + 2.45, Y + 0.9, z, 1.5, 0.36, 0.36, 0, 1, 0.36) }
})
// Everyone who signed up, one small figure each.
make('people', (add, t) => { for (let i = 0; i < 126; i++) { const r = 0.98 * sqrt(i + 0.6), a = i * 2.39996, x = cos(a) * r, z = sin(a) * r * 0.86, v = max(0, sin(t * 1.1 - r * 0.7)) ** 4, y = v * 0.9, g = hash(i, 4) > 0.76; add(x, 0.75 + y, z, 0.78, 1.5, 0.55, g ? 0 : 1, g ? 1 : 0, 0, 0, 0.2); add(x, 1.95 + y, z, 0.56, 0.62, 0.56, g ? 0 : 1, g ? 1 : 0, 0, 0, 0.2) } })
// Prize money, still being stacked.
make('money', (add, t) => { [3, 5, 8, 11, 15, 20].forEach((n, s) => { const x = (s - 2.5) * 2.55; for (const z of [1.3, -1.3]) { const m = z > 0 ? n : max(2, n - 3); for (let i = 0; i < m; i++) { const top = i === m - 1, u = (t * 0.35 + s * 0.17 + (z > 0 ? 0 : 0.5)) % 1, drop = top ? 5 * (1 - smooth(0, 0.35, u)) * (u < 0.35 ? 1 : 0) : 0; add(x + 0.05 * sin(i * 2.1), 0.22 + i * 0.44 + drop, z, 2.05, 0.37, 2.05, top || i % 5 === 4 ? 0 : 1, top || i % 5 === 4 ? 1 : 0, 0, 0, 0.09 * sin(i * 1.7 + s)) } } }) })
// Content and design: a poster on its board and the pencil that drew it.
make('poster', (add) => {
  slab(add, -5.6, 2.6, 14, 0.6, 10.8, 0, 0.5, 1, 0); add(-1.5, 7, 0.4, 6.6, 6, 0.2, 0, 0)
  slab(add, -4.5, 1.5, 9, 4.3, (x) => 5.2 + 0.62 * (x + 4.5), 0.65, 0.4, 0, 1); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; add(-3.4 + 0.62 * cos(a), 8.5 + 0.62 * sin(a), 0.62, 0.42, 0.42, 0.3, 1, 0) }
  add(-3, 3.1, 0.4, 3.6, 0.62, 0.2, 0.02, 0); for (let i = 0; i < 2; i++) add(-2.1 - 0.6 * i, 2.15 - i * 0.65, 0.4, 5.4 - 1.2 * i, 0.26, 0.2, 0.02, 0)
  for (let i = 0; i < 22; i++) { const q = i / 21, w = i < 4 ? 0.25 + i * 0.32 : 1.5; add(5, 0.35 + q * 10.4, 3.4 - q * 1.5, w, 0.47, w, i < 2 ? 0 : i < 4 || i > 18 ? 1 : 0, i < 2 || (i > 3 && i < 19) ? 1 : 0, 0, 0, 0, -0.14) }
})
// Something to win.
make('trophy', (add, t) => {
  add(0, 0.4, 0, 6, 0.8, 6, 1, 0); add(0, 1.15, 0, 4.7, 0.7, 4.7, 1, 0); const f = (y) => (y < 0.12 ? 1.5 - y * 7 : y < 0.34 ? 0.55 : 0.55 + 2.55 * sqrt(min(1, (y - 0.34) / 0.45)) + 0.25 * max(0, y - 0.8)), n = 26
  for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, y = 1.7 + q * 8.6, w = f(q) * 1.72; for (let k = 0; k < 4; k++) add(0, y, 0, w, 0.3, w, i === n - 1 ? 1 : 0, i === n - 1 ? 0 : 1, 0, 0, k * PI / 8 + t * 0.25) }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const a = -1.25 + (i / 12) * 2.7; add(s * (2.5 + 1.9 * cos(a)), 7.3 + 2.1 * sin(a), 0, 0.5, 0.5, 0.6, 1, 0) }
})
// Something to learn from: books with a graduation cap.
make('books', (add, t) => {
  let y = 0; [[9.4, 1.5, 6.6, 0.1, 1], [8.6, 1.3, 6.2, -0.16, 0], [7.8, 1.6, 5.8, 0.18, 1]].forEach(([w, h, d, ry, g]) => { for (const q of [0.14, h - 0.14]) slab(add, -w / 2, w / 2, 12, y + q - 0.13, y + q + 0.13, 0, d, g ? 0 : 0.12, g ? 1 : 0, ry); for (let i = 0; i < 5; i++) add(0.1, y + 0.34 + (h - 0.68) * (i + 0.5) / 5, 0, w - 0.5, (h - 0.6) / 5 * 0.8, d - 0.5, 1, 0, 0, 0, ry); slab(add, -w / 2, -w / 2 + 0.3, 1, y, y + h, 0, d, g ? 0 : 0.12, g ? 1 : 0, ry); y += h })
  const b = 0.25 * sin(t * 0.9), Y = y + 1.5 + b; slab(add, -1.8, 1.8, 6, Y - 1.2, Y, 0, 3.2, 0.12, 0, 0.3); slab(add, -3.1, 3.1, 14, Y + 0.05, Y + 0.4, 0, 6.2, 1, 0, 0.95); add(0, Y + 0.6, 0, 0.55, 0.3, 0.55, 0, 1); add(1.9, Y + 0.52, 1.6, 4.6, 0.12, 0.12, 0, 1, 0, 0, -0.7); for (let i = 0; i < 4; i++) add(3.6, Y + 0.3 - i * 0.5, 3.1, 0.2 + 0.09 * i, 0.44, 0.2 + 0.09 * i, 0, 1)
})
// Work in progress: a laptop with code on one side and results on the other.
make('laptop', (add, t) => {
  slab(add, -7, 7, 14, 0, 0.5, 2.6, 8, 1, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) { const d = max(0, sin(t * 3 + hash(c, r) * 40)) ** 14; add((c - 5.5) * 1.04, 0.66 - d * 0.12, -0.2 + r * 1.04, 0.88, 0.28, 0.88, 0.04, d) } add(0, 0.55, 5.3, 3.8, 0.12, 1.7, 0.3, 0)
  slab(add, -7, 7, 20, 0.6, 9.9, -1.7, 0.5, 1, 0); add(0, 5.3, -1.38, 13, 8.3, 0.2, 0, 0)
  for (let i = 0; i < 7; i++) { const w = [2.4, 3.8, 3, 4.4, 2.2, 3.6, 2.8][i] * smooth(0, 0.12, (t * 0.12 - i * 0.09 + 1) % 1 + 0.02), x = -5.7 + 0.6 * (i % 3 > 0); add(x + w / 2, 8.5 - i * 1.02, -1.18, w, 0.38, 0.2, i % 3 === 1 ? 0 : 0.8, i % 3 === 1 ? 1 : 0) }
  for (let i = 0; i < 9; i++) { const h = 0.8 + i * 0.6 + 0.6 * sin(t * 0.9 + i * 0.9); add(0.5 + i * 0.68, 1.6 + h / 2, -1.1, 0.5, h, 0.35, i > 5 ? 0 : 1, i > 5 ? 1 : 0) }
})

export const setDay = (d) => { open = d }

const HEAD = '#version 300 es\nprecision highp float;'
const VS = `${HEAD}
in vec3 n; in vec3 c; in vec3 at; in vec3 size; in vec4 st; in vec2 col; uniform mat4 m; uniform vec2 shift; uniform float ty, flip; out vec3 N, P; out vec4 B; out float hide;
void main(){ float r=min(.13,min(size.x,min(size.y,size.z))*.46); vec3 p=c*(size*.5-r)+n*r; float s=p.y>0.?st.x:st.y; p.y+=s*p.x; vec3 q=normalize(vec3(n.x-s*n.y,n.y,n.z));
 float a=st.w,b=st.z; mat3 X=mat3(1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)), Y=mat3(cos(b),0,-sin(b),0,1,0,sin(b),0,cos(b)); p=Y*X*p+at; q=Y*X*q;
 hide=size.x; if(flip>.5){p.y=-p.y-.06;q.y=-q.y;} N=q; P=p; B=vec4(vec3(.028,.036,.031)+vec3(.79,.82,.78)*col.x+vec3(.17,.56,.13)*col.y,.21*col.y); gl_Position=m*vec4(p.x,p.y-ty,p.z,1.); gl_Position.xy+=shift*gl_Position.w; }`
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
 float a=1.-smoothstep(14.,24.,length(P.xz))*(1.-smoothstep(4.,5.5,abs(P.y))); if(flip>.5) a*=.30*exp(-h*.34); o=vec4(c*a,a); }`
const QUAD = `${HEAD}
out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0,1); }`
const BLUR = `${HEAD}
in vec2 uv; uniform sampler2D a; uniform vec2 dir, part; out vec4 o;
void main(){ vec2 lim=part-abs(dir); vec4 s=vec4(0); float w[5]=float[5](.227,.1946,.1216,.054,.0162); for(int i=-4;i<5;i++) s+=texture(a,clamp(uv*part+dir*float(i),vec2(0),part))*w[abs(i)]; o=s; }`
const MIX = `${HEAD}
in vec2 uv; uniform sampler2D a, b; uniform vec2 part, lamp, text; uniform float dim, soft, asp; out vec4 o;
void main(){ vec4 s=texture(a,uv*part), g=texture(b,uv*part); vec2 q=(uv-lamp)*vec2(asp,1.); vec2 e=uv*(1.-uv)*4.; float edge=e.y*smoothstep(0.,.75,e.x); vec3 bg=mix(vec3(.0314,.0471,.0353),vec3(.072,.122,.085),exp(-dot(q,q)*4.5)*edge);
 float clear=(1.-text.x*.85*(1.-smoothstep(.2,.5,uv.x)))*(1.-text.y*.9*(1.-smoothstep(.34,.56,uv.y))); clear*=smoothstep(0.,.07,uv.y)*smoothstep(1.,.96,uv.y)*smoothstep(1.,.97,uv.x); s*=clear; g*=clear; vec4 c=mix(s,g,soft); vec3 r=bg*(1.-c.a)+c.rgb+g.rgb*g.rgb*.24*(1.-dim); r=mix(r,bg*.6+r*.17,dim); r+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.; o=vec4(r,1); }`

let gl, P = {}, logos = null, logoVao, vao, blank, buf, tris = 0, ms, depth, fb = {}, tex = {}, W = 0, H = 0, w = 0, h = 0, dpr = min(devicePixelRatio || 1, 1.5)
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
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, MAX * F * 4, gl.DYNAMIC_DRAW)
  at('at', 3, F, 0, 1); at('size', 3, F, 3, 1); at('st', 4, F, 6, 1); at('col', 2, F, 10, 1)
  ms = gl.createRenderbuffer(); depth = gl.createRenderbuffer(); for (const n of ['ms', 'a', 'b', 'c']) fb[n] = gl.createFramebuffer(); for (const n of ['a', 'b', 'c']) tex[n] = gl.createTexture()
}
function size() {
  W = max(320, innerWidth); H = max(320, innerHeight); canvas.width = w = round(W * dpr); canvas.height = h = round(H * dpr)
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
function draw(data, c, vw, vh, symbols) {
  const dim = 0, soft = 0
  const cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), f = 1 / FOV, fx = (f * vh) / vw, bx = sy * cp, bz = cy * cp, near = 4, far = 140, A = (far + near) / (near - far), B = (2 * far * near) / (near - far)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.ms); gl.viewport(0, 0, vw, vh); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const kx = -0.45 + light.x * 0.5, ky = 0.75, kz = 0.55 + light.y * 0.2, kl = sqrt(kx * kx + ky * ky + kz * kz)
  const m4 = [fx * cy, -f * sy * sp, A * bx, -bx, 0, f * cp, A * sp, -sp, -fx * sy, -f * cy * sp, A * bz, -bz, 0, 0, -A * c.dist + B, c.dist]
  const use = ({ p, u }, v) => { gl.useProgram(p); gl.bindVertexArray(v); gl.uniformMatrix4fv(u.m, false, m4); gl.uniform2f(u.shift, c.x, c.y); gl.uniform1f(u.ty, c.ty); gl.uniform3f(u.eye, bx * c.dist, sp * c.dist + c.ty, bz * c.dist); gl.uniform3f(u.key, kx / kl, ky / kl, kz / kl); gl.uniform3f(u.hand, ...hand) }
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

// The partners' symbols, as solid objects.
const ORDER = ['jane', 'optiver', 'qrt', 'upstox', 'aqua', 'finshots', 'sapiens', 'iitb', 'qatc']
const sets = {
  floor: [[-3.9, 7.9, 0, 5.4], [4.1, 8.9, -1, 4.9], [0.8, 3.7, 2.6, 3.2]],
  partners: () => phone() ? ORDER.map((_, i) => [((i % 3) - 1) * 6.6, 19.6 - floor(i / 3) * 7.2, 0, [3.6, 3.4, 3.7, 4.8, 3.5, 3.5, 3.9, 3.9, 4.8][i]])
    : [[-19, 16.6, 0, 4], [-9.5, 16.6, 0, 3.8], [0, 16.6, 0, 4.1], [9.5, 16.6, 0, 5.4], [19, 16.6, 0, 3.8], [-14.2, 8.2, 0, 3.7], [-4.7, 8.2, 0, 4], [4.7, 8.2, 0, 4], [14.2, 8.2, 0, 5.4]],
}
arts.partners = arts.floor
let asked = null
const loadLogos = () => (asked ||= readLogos())
async function readLogos() {
  if (!gl) return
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
    list.push({ start, count: I.length - start, wide: L.w / 2000, tall: L.h / 2000, on: 1, x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 0 })
  }
  if (V.length / 9 > 65535) throw new Error('too many points')
  logoVao = gl.createVertexArray(); gl.bindVertexArray(logoVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW)
  ;[['p', 0], ['n', 3], ['c', 6]].forEach(([name, off]) => { const i = gl.getAttribLocation(P.mesh.p, name); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, off * 4) })
  gl.bindVertexArray(null); logos = list
}

// How each shape likes to be seen.
const views = {
  logo: { pitch: 0.1, yaw: -0.5, dist: 26, ty: 5.5, x: 0.42 }, market: { pitch: 0.42, yaw: -0.34, dist: 40, ty: 2.4, x: 0.46, wide: 1.16 }, options: { pitch: 0.36, yaw: -0.62, dist: 38, ty: 3.6, x: 0.5, wide: 1.16 },
  walks: { pitch: 0.4, yaw: -0.5, dist: 38, ty: 2.6, x: 0.5, wide: 1.16 }, crowd: { pitch: 0.5, yaw: 0, dist: 40, ty: 1.2, x: 0.46, wide: 1.1 }, podium: { pitch: 0.26, yaw: -0.55, dist: 34, ty: 3.3, x: 0.4 },
  poster: { pitch: 0.12, yaw: -0.4, dist: 38, ty: 5.4, x: 0.44 }, four: { pitch: 0.16, yaw: -0.6, dist: 34, ty: 4, x: 0.4 }, steps: { pitch: 0.34, yaw: -0.5, dist: 38, ty: 3, x: 0.46, wide: 1.1 }, mint: { pitch: 0.08, yaw: -0.4, dist: 34, ty: 6, x: 0.42 },
  merge: { pitch: 0.14, yaw: -0.25, dist: 34, ty: 5, x: 0.42 },
  floor: { pitch: 0.2, yaw: -0.32, dist: 36, ty: 5, x: 0.46 }, partners: { pitch: 0.06, yaw: 0, dist: 38, ty: 10.4, x: 0 },
  bot: { pitch: 0.2, yaw: -0.3, dist: 40, ty: 4.9, x: 0.49, wide: 1.12 }, merger: { pitch: 0.2, yaw: -0.26, dist: 44, ty: 5.8, x: 0.46 }, payoff: { pitch: 0.16, yaw: -0.4, dist: 40, ty: 4.9, x: 0.48, wide: 1.1 }, hedge: { pitch: 0.12, yaw: -0.3, dist: 42, ty: 6.2, x: 0.44 },
  report: { pitch: 0.1, yaw: -0.5, dist: 36, ty: 5.6, x: 0.44 }, auction: { pitch: 0.16, yaw: -0.4, dist: 40, ty: 5.2, x: 0.46, wide: 1.04 }, candles: { pitch: 0.2, yaw: -0.45, dist: 42, ty: 4.8, x: 0.5, wide: 1.12 }, bell: { pitch: 0.3, yaw: -0.55, dist: 42, ty: 4.4, x: 0.44, wide: 1.1 },
  bank: { pitch: 0.14, yaw: -0.5, dist: 42, ty: 5, x: 0.46, wide: 1.08 }, chain: { pitch: 0.16, yaw: -0.45, dist: 44, ty: 5, x: 0.48, wide: 1.1 }, people: { pitch: 0.34, yaw: -0.25, dist: 42, ty: 1.2, x: 0.48, wide: 1.14 }, money: { pitch: 0.2, yaw: -0.5, dist: 40, ty: 4.4, x: 0.46, wide: 1.06 },
  trophy: { pitch: 0.18, yaw: -0.4, dist: 38, ty: 5.2, x: 0.44 }, books: { pitch: 0.24, yaw: -0.5, dist: 38, ty: 3.6, x: 0.44 }, laptop: { pitch: 0.28, yaw: -0.5, dist: 40, ty: 4.2, x: 0.46, wide: 1.08 },
  rise: { pitch: 0.3, yaw: -0.5, dist: 37, ty: 3.5, x: 0.44, wide: 1.1 },
}

const wide = { partners: 1 }
// The moment each shape is frozen at, where it is not the usual one.
const moment = { merger: 9.2, bot: 6, auction: 2.2, money: 6.3, chain: 4, payoff: 2, laptop: 9, podium: 0, report: 3 }
const seat = (name, asp, small) => { const v = views[name], x = small || wide[name] ? 0 : v.x, room = wide[name] ? (phone() ? 0.98 : 2.25) : small ? 1.28 : 1.6; return { ...v, x, y: 0, dist: v.dist * (small ? 0.92 : v.wide || 1) * max(1, room / asp), ty: v.ty + (wide[name] && phone() ? 1.6 : 0) } }

// One job per canvas on the page.
const jobs = new Set(), seen = new Float32Array(MAX * F)
const fill = (data, name, t) => { o = data; for (let i = 0; i < MAX; i++) { k = i * F; arts[name](i, t) } }
// Bars change places one after another, rise a little on the way and settle. from: where they are now, or null to build from nothing.
function fly(job, from, cam = null) {
  const f = job.flow = { t: 0, from: new Float32Array(MAX * F), slot: Uint16Array.from({ length: MAX }, (_, i) => i), turn: new Float32Array(MAX), cam }, raw = job.raw, to = f.from
  fill(raw, job.art, moment[job.art] ?? 5)
  if (!from) for (let i = 0; i < MAX; i++) { const n = i * F; for (let q = 0; q < F; q++) to[n + q] = raw[n + q]; to[n + 1] -= 3; to[n + 3] = to[n + 4] = to[n + 5] = 0; f.turn[i] = max(0, min(1, raw[n] / 24 + 0.5)) * 0.7 + max(0, min(1, raw[n + 1] / 14)) * 0.5 }
  else { // every bar is given the nearest free place in the next shape, so shapes flow into each other instead of scattering
    to.set(from); const key = (d, i) => d[i * F] + d[i * F + 1] * 0.3 + d[i * F + 2] * 0.12, there = (d, i) => d[i * F + 3] > 0.03, all = [...Array(MAX).keys()], order = (d, list) => list.sort((a, b) => key(d, a) - key(d, b))
    const had = order(to, all.filter((i) => there(to, i))), want = order(raw, all.filter((i) => there(raw, i))), n = min(had.length, want.length), used = new Set(), done = new Set()
    for (let j = 0; j < n; j++) { const a = had[floor((j + 0.5) * had.length / n)], b = want[floor((j + 0.5) * want.length / n)]; f.slot[b] = a; used.add(a); done.add(b) }
    const free = all.filter((i) => !used.has(i)); for (const b of all) if (!done.has(b)) f.slot[b] = free.pop()
    for (let b = 0; b < MAX; b++) { const a = f.slot[b] * F, c = b * F; if (to[a + 3] <= 0.03) { for (let q = 0; q < F; q++) to[a + q] = raw[c + q]; to[a + 3] = to[a + 4] = to[a + 5] = 0 } f.turn[f.slot[b]] = max(0, min(1, (raw[c + 3] > 0.03 ? raw[c] : to[a]) / 24 + 0.5)) }
  }
}
function flying(job, dt) {
  const { from, slot, turn } = job.flow, raw = job.raw, now = job.now; job.flow.t += dt
  for (let b = 0; b < MAX; b++) {
    const i = slot[b], n = i * F, g = b * F, p = max(0, min(1, (job.flow.t - turn[i] * 0.55) / 1.25)), e = p * p * p * (p * (p * 6 - 15) + 10), up = sin(p * PI), gone = raw[g + 3] <= 0.03
    for (let j = 0; j < F; j++) now[n + j] = from[n + j] + ((gone && j < 3 ? from[n + j] : raw[g + j]) - from[n + j]) * e
    if (!gone) { now[n + 1] += up * 0.9; now[n + 2] += up * 1.1 }
  }
  if (job.flow.t > 2) { job.flow = null; return raw } return now
}

let raf = 0, prev = 0, slow = 0 // slow: how far behind the screen we are; past the limit, shapes rest between moves
const wake = (job) => { if (job) job.stale = true; if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame) } }
function frame(at) {
  raf = 0; if (!gl) return
  const dt = min(0.05, (at - prev) / 1000 || 0.016); prev = at; let more = false
  slow = max(0, slow + (dt > 0.045 ? 1 : -0.25)); let star = null, near = 1e9 // only the shape nearest the middle of the screen lives on
  if (!reduced && slow < 45) for (const job of jobs) if (job.live && job.seen) { const b = job.canvas.getBoundingClientRect(), d = (b.top + b.height / 2) / innerHeight - 0.5; if (abs(d) < near) { near = abs(d); star = job; job.off = d } }
  for (const job of jobs) job.alive = job === star
  if (star) star.stale = more = true
  let fresh = 0 // a new shape is drawn once per frame at most, so scrolling never waits for several
  for (const job of jobs) if (job.stale && job.near) { if (!job.shape && fresh++) { more = true; continue } job.stale = paint(job, dt); more ||= job.stale }
  if (more) raf = requestAnimationFrame(frame)
}
// Bars near the pointer slide aside, lift towards you and light up. Returns whether anything is still settling.
function paint(job, dt) {
  const cv = job.canvas, vw = min(w, round(cv.clientWidth * dpr)), vh = min(h, round(cv.clientHeight * dpr)); if (!vw || !vh) return false
  const p = job.pointer, asp = vw / vh, e = 1 - exp(-dt * 7), v = seat(job.art, asp, job.small || phone()); let moving = 0
  if (job.alive) { job.time += dt * 0.7; job.swing += ((job.off || 0) * 0.55 - job.swing) * e } // it turns a little as it passes up or down the screen
  if (job.flow?.cam) { const q = min(1, job.flow.t / 1.6), k = q * q * (3 - 2 * q); for (const n of ['pitch', 'yaw', 'dist', 'ty']) v[n] = job.flow.cam[n] + (v[n] - job.flow.cam[n]) * k } job.view = v
  for (const q of ['x', 'y']) { const to = p.on ? p[q] : 0, d = (to - job.lean[q]) * e; job.lean[q] += d; moving = max(moving, abs(d)) }
  light.x = job.lean.x; light.y = job.lean.y
  const c = { ...v, yaw: v.yaw + job.lean.x * 0.18 + job.swing + (reduced ? 0 : sin(job.time * 0.6) * 0.07), pitch: max(0.03, v.pitch - job.lean.y * 0.05) }, cy = cos(c.yaw), sy = sin(c.yaw), cp = cos(c.pitch), sp = sin(c.pitch), right = [cy, 0, -sy], up = [-sy * sp, cp, -cy * sp], back = [sy * cp, sp, cy * cp]
  const rx = (p.x - c.x) * c.dist * FOV * asp, ry = (p.y - c.y) * c.dist * FOV
  for (let j = 0; j < 3; j++) hand[j] = right[j] * rx + up[j] * ry + back[j] * (3 + 26 * (1 - job.glow)) + (j === 1 ? c.ty : 0)
  { const d = ((p.on ? 1 : 0) - job.glow) * e; job.glow += d; moving = max(moving, abs(d)) } if (!p.on && job.glow < 0.02) hand[0] = hand[1] = 0, hand[2] = 99
  if (job.alive || job.shape !== job.art + open) { job.shape = job.art + open; fill(job.raw, job.art, (moment[job.art] ?? 5) + job.time) }
  const raw = job.flow ? flying(job, job.hold ? 0 : dt) : job.raw; job.shown = raw; seen.set(raw); if (job.flow && !job.hold) moving = 1
  const small = job.art === 'logo' ? 0.4 : built[job.art] ? 0.55 : 1
  for (let i = 0; i < MAX; i++) {
    const n = i * F, x = raw[n], y = raw[n + 1] - c.ty, z = raw[n + 2], far = c.dist - (x * back[0] + y * back[1] + z * back[2]), dx = ((x * right[0] + y * right[1] + z * right[2]) / (far * FOV) + c.x * asp) - p.x * asp, dy = (x * up[0] + y * up[1] + z * up[2]) / (far * FOV) + c.y - p.y, d = sqrt(dx * dx + dy * dy) || 1
    const step = ((p.on ? exp(-d * d / 0.075) : 0) - job.pull[i]) * e; job.pull[i] += step; moving = max(moving, abs(step)); const q = job.pull[i]; if (q < 0.004) continue
    const k1 = small * min(1, 1.3 / max(0.5, raw[n + 3])), away = q * 1.15 * k1, lift = q * 1.7 * k1
    for (let j = 0; j < 3; j++) seen[n + j] += (right[j] * dx / d + up[j] * dy / d) * away + back[j] * lift
    seen[n + 8] += q * 0.55 * k1 * (dx > 0 ? 1 : -1); const g = min(1, q * 0.85) * (job.art === 'logo' ? 0.5 : 1); seen[n + 11] += (max(1, raw[n + 11]) - raw[n + 11]) * g; seen[n + 10] *= 1 - g * 0.9
  }
  const set = sets[job.art] && (typeof sets[job.art] === 'function' ? sets[job.art]() : sets[job.art])
  if (set && logos) {
    const spot = (x, y, z) => { y -= c.ty; const far = c.dist - (x * back[0] + y * back[1] + z * back[2]); return [(x * right[0] + z * right[2]) / (far * FOV * asp) + c.x, (x * up[0] + y * up[1] + z * up[2]) / (far * FOV) + c.y] }
    logos.forEach((q, i) => {
      const g = set[i]; q.on = g ? 1 : 0; if (!g) return
      const [sx, sY] = spot(g[0], g[1], g[2]), dx = (p.x - sx) * asp, dy = p.y - sY, t = (job.turn[i] ||= { hot: 0, rx: 0, ry: 0 }), ease = (n, to) => { const d = (to - t[n]) * e; t[n] += d; moving = max(moving, abs(d)) }
      ease('hot', p.on ? exp(-(dx * dx + dy * dy) / 0.05) : 0); ease('ry', p.on ? max(-0.6, min(0.6, dx * 0.5)) : 0); ease('rx', p.on ? -max(-0.35, min(0.35, dy * 0.35)) : 0)
      const born = job.flow ? max(0, min(1, (job.flow.t - 0.2 - i * 0.08) / 0.8)) : 1, grow = 1 - (1 - born) ** 3, sway = reduced ? 0 : job.time + i * 1.3 // the symbols turn into place, then float
      Object.assign(q, { on: grow, x: g[0], y: g[1] + sin(sway) * 0.16, z: g[2], s: g[3] * (0.4 + 0.6 * grow) * (1 + t.hot * 0.14), ry: c.yaw * 0.75 + t.ry + sin(sway * 0.8) * 0.16 + (1 - grow) * 2.4, rx: t.rx })
      const tag = job.tags?.[ORDER[i]]; if (!tag) return
      const [lx, ly] = spot(g[0], g[1] - g[3] * q.tall * 0.5 - 0.5, g[2]); tag.style.left = (lx + 1) * 50 + '%'; tag.style.top = (1 - ly) * 50 + '%'; tag.hidden = false; tag.style.opacity = grow; tag.classList.toggle('hot', t.hot > 0.5)
    })
  }
  draw(seen, c, vw, vh, !!set)
  if (cv.width !== vw || cv.height !== vh) { cv.width = vw; cv.height = vh }
  job.ink.drawImage(canvas, 0, h - vh, vw, vh, 0, 0, vw, vh); return moving > 0.0015
}

const io = new IntersectionObserver((es) => { for (const e of es) { const job = e.target.job; if (!job) continue; job.near = e.isIntersecting; if (job.near && job.stale) wake() } }, { rootMargin: '60% 0px' })
// A shape is built when a quarter of it shows, and put away once it is off the screen, so it is built again next time.
const eye = new IntersectionObserver((es) => { for (const e of es) { const job = e.target.job; if (!job) continue
  if (!e.isIntersecting) { if (job.seen && !job.flow) { fly(job, null); job.hold = true } job.seen = false; if (job.flow) job.hold = true } else if (e.intersectionRatio >= 0.25) { job.seen = true; job.hold = false } wake(job) } }, { threshold: [0, 0.25] })
const ro = new ResizeObserver((es) => { for (const e of es) if (e.target.job) wake(e.target.job) })
// Draw a shape into a canvas. live: it answers the pointer over the given area. tags: name labels for the partners' symbols.
export function shape(cv, { live = null, tags = null, calm = false } = {}) {
  const job = { canvas: cv, ink: cv.getContext('2d'), art: cv.dataset.art, small: cv.dataset.fit === 'middle', tags, near: false, stale: true, pointer: { x: 0, y: 0, on: false }, lean: { x: 0, y: 0 }, glow: 0, raw: new Float32Array(MAX * F), pull: new Float32Array(MAX), turn: [], live: !!live, time: 0, swing: 0, now: new Float32Array(MAX * F), flow: null, hold: false, seen: false }
  cv.job = job; jobs.add(job); io.observe(cv); if (live && !reduced) { if (!calm) { fly(job, null); job.hold = true } eye.observe(cv) } ro.observe(cv); if (sets[job.art]) loadLogos().then(() => wake(job)).catch(console.warn)
  const move = (e) => { if (reduced || e.pointerType === 'touch') return; const b = cv.getBoundingClientRect(); job.pointer.x = ((e.clientX - b.left) / b.width) * 2 - 1; job.pointer.y = 1 - ((e.clientY - b.top) / b.height) * 2; job.pointer.on = true; wake(job) }, out = () => { if (job.pointer.on) { job.pointer.on = false; wake(job) } }
  live?.addEventListener('pointermove', move); live?.addEventListener('pointerleave', out)
  return { set(art) { if (job.art === art) return; const was = job.shown && Float32Array.from(job.shown); job.art = art; job.time = 0; job.pull.fill(0); if (was && !reduced) fly(job, was, { ...job.view }); if (sets[art]) loadLogos().then(() => wake(job)).catch(console.warn); wake(job) }, destroy() { jobs.delete(job); io.unobserve(cv); eye.unobserve(cv); ro.unobserve(cv); cv.job = null } }
}
export const solid = () => !!gl
try { init() } catch (e) { gl = null; console.warn(e) }
size()
addEventListener('resize', () => { size(); jobs.forEach(wake) })
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null })
canvas.addEventListener('webglcontextrestored', () => { logos = null; asked = null; init(); size(); jobs.forEach((j) => { if (sets[j.art]) loadLogos().then(() => wake(j)); wake(j) }) })
