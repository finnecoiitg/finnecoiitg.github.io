// The objects. Each one says what its event, course or vertical is about, and is built from a few solids.
// A model is a function of time. at() places and turns everything drawn inside it; group() does the same
// and keeps those parts together when the object comes apart. Floor is y = 0, most objects are about 10 tall.
const { sin, cos, floor, min, max, PI, abs, sqrt } = Math
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s) }
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2)
const W = rgb('#dcdfd6'), S = rgb('#a8b5a7'), G = rgb('#6fae72'), D = rgb('#3f7452'), K = rgb('#38443c'), B = rgb('#b5825a'), ONE = [1, 1, 1]

let out, M, T, home // parts written, the current turn and place, and the group's centre
const mul = (a, b) => { const r = Array(9); for (let c = 0; c < 3; c++) for (let q = 0; q < 3; q++) r[c * 3 + q] = a[q] * b[c * 3] + a[3 + q] * b[c * 3 + 1] + a[6 + q] * b[c * 3 + 2]; return r }
const spin = (x, y, z) => { const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); return [c * e + d * b * f, a * f, -d * e + c * b * f, -c * f + d * b * e, a * e, d * f + c * b * e, d * a, -b, c * a] }
const put = (x, y, z) => [0, 1, 2].map((q) => M[q] * x + M[3 + q] * y + M[6 + q] * z + T[q])
const part = (mesh, x, y, z, w, h, d, col, { r = 0, rx = 0, ry = 0, rz = 0, taper = 1 } = {}) => { const p = put(x, y, z); out.push({ mesh, rot: rx || ry || rz ? mul(M, spin(rx, ry, rz)) : M, p, size: [w, h, d], col, r: min(r, w * 0.49, h * 0.49, d * 0.49), taper, home: home || p }) }
const at = (x, y, z, fn, rx = 0, ry = 0, rz = 0, s = 1) => { const m = M, t = T; T = put(x, y, z); M = mul(M, spin(rx, ry, rz)).map((v) => v * s); fn(); M = m; T = t }
const group = (x, y, z, fn, ...turn) => { const h = home; home = home || put(x, y, z); at(x, y, z, fn, ...turn); home = h }
const box = (x, y, z, w, h, d, col, o) => part('box', x, y, z, w, h, d, col, { r: 0.14, ...o })
const cyl = (x, y, z, w, h, col, o) => part('cyl', x, y, z, w, h, w, col, { r: 0.1, ...o })
const ball = (x, y, z, s, col) => part('ball', x, y, z, s, s, s, col)
const rod = (x0, y0, x1, y1, z, w, col) => cyl((x0 + x1) / 2, (y0 + y1) / 2, z, w, sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2) + w * 0.6, col, { r: w * 0.49, rz: -Math.atan2(x1 - x0, y1 - y0) })

const mark = (x, y, z, s, a = W, b = G) => { for (const [m, c] of [['f0', a], ['f1', a], ['f2', b]]) part(m, x, y, z, s, s, s, c) }
const candle = (x, z, open, close, low, high, w = 1.15) => { const up = close > open, c = up ? G : W; group(x, (open + close) / 2, z, () => { cyl(0, (low + high - open - close) / 2, 0, 0.16, high - low, up ? D : S, { r: 0.07 }); box(0, 0, 0, w, max(0.3, abs(close - open)), w, c) }) }
const coins = (x, z, n, col, w = 2.2, spinTop = 0) => { for (let i = 0; i < n; i++) cyl(x + 0.07 * sin(i * 2.3 + x), 0.24 + i * 0.5, z + 0.07 * cos(i * 1.7), w, 0.46, i % 4 === 3 ? D : col, { r: 0.1 }); if (spinTop) group(x, 0.24 + n * 0.5 + 1.9, z, () => cyl(0, 0, 0, w, 0.42, G, { rx: PI / 2, r: 0.1 }), 0, spinTop) }
const tower = (x, z, w, h, col, pane, rows) => { box(x, h / 2, z, w, h, w, col, { r: 0.16 }); for (let r = 0; r < rows; r++) for (const c of [-1, 1]) { const y = h - 1.15 - r * ((h - 1.9) / rows); box(x + c * w * 0.22, y, z + w / 2, w * 0.25, 0.75, 0.12, pane, { r: 0.05 }); box(x + w / 2, y, z + c * w * 0.22, 0.12, 0.75, w * 0.25, pane, { r: 0.05 }) } }
const bank = () => {
  box(0, 0.3, 0, 12, 0.6, 7, S); box(0, 0.85, 0, 11, 0.55, 6.2, W)
  for (let i = 0; i < 5; i++) group((i - 2) * 2.25, 3.4, 2.2, () => { cyl(0, 0, 0, 1.05, 4.4, i === 2 ? G : W, { taper: 0.88 }); box(0, 2.25, 0, 1.45, 0.3, 1.45, S, { r: 0.08 }); box(0, -2.2, 0, 1.45, 0.3, 1.45, S, { r: 0.08 }) })
  box(0, 3.4, -1.2, 9, 4.6, 3, K); box(0, 6.2, 0, 11, 0.7, 6, W); part('tri', 0, 7.75, 0, 11.4, 2.4, 6, W); group(0, 7.45, 3.1, () => cyl(0, 0, 0, 1.3, 0.3, G, { rx: PI / 2 }))
}
const block = (x, y, z, s, col, lines) => group(x, y, z, () => { box(0, 0, 0, s, s, s, col, { r: 0.28 }); for (let i = 0; i < 3; i++) box(-s * (0.06 + 0.05 * (i % 2)), s * (0.2 - i * 0.2), s / 2, s * (0.56 - 0.1 * (i % 2)), s * 0.075, 0.12, lines, { r: 0.05 }) })

// The market as candlesticks. The last one is still trading.
const path = [[1.2, 2.6], [2.6, 2], [2, 3.6], [3.6, 5], [5, 4.2], [4.2, 3.4], [3.4, 5.4], [5.4, 6.8], [6.8, 8]]
const candles = (t) => path.forEach(([a, b], i) => { if (i === 8) b = 8.7 + 1 * sin(t * 0.7) + 0.3 * sin(t * 1.7); candle((i - 4) * 1.95, 0, a, b, min(a, b) - 0.7 - 0.4 * hash(i), max(a, b) + 0.6 + 0.6 * hash(i, 2), 1.5) })

export const setDay = (d) => { day = d }
let day = 14
const models = {
  logo: (t) => { const s = 11; group(1.6, 8.6, 0, () => mark1('f0', W, s)); group(0, 5.6, 0, () => mark1('f1', W, s)); group(-1.6, 2, 0, () => mark1('f2', G, s)) },
  candles,
  // QuantStorm: a trading bot at work in front of its market. Its head follows you.
  bot: (t, p) => {
    group(0, 0, -3.4, () => at(4.4, 0.2, 0, () => { [[1.5, 3], [3, 2.3], [2.3, 4.6], [4.6, 6.4], [6.4, 5.4], [5.4, 8.2]].forEach(([a, b], i) => { if (i === 5) b += 0.6 * sin(t * 0.8); candle((i - 2.2) * 1.9, 0, a, b, min(a, b) - 0.8, max(a, b) + 0.9, 1.25) }) }))
    const bob = 0.08 * sin(t * 1.3), blink = (t % 4.6) < 0.14 ? 0.15 : 1
    group(-2.6, 2.5 + bob, 1.6, () => { box(0, 0, 0, 3.7, 3.2, 2.5, W, { r: 0.6 }); box(0, 0.1, 1.22, 2.1, 1.3, 0.2, K, { r: 0.1 }); rod(-0.75, -0.2, -0.15, 0.3, 1.36, 0.17, G); rod(-0.15, 0.3, 0.2, -0.05, 1.36, 0.17, G); rod(0.2, -0.05, 0.75, 0.45, 1.36, 0.17, G); cyl(0, 1.75, 0, 1, 0.5, S) })
    group(-2.6, 0.45, 1.6, () => { cyl(-0.95, 0, 0, 1.1, 0.9, S, { r: 0.3 }); cyl(0.95, 0, 0, 1.1, 0.9, S, { r: 0.3 }) })
    group(-2.6, 5.9 + bob * 1.6, 1.6, () => { box(0, 0, 0, 4.3, 3.1, 3, W, { r: 0.8 }); box(0, -0.05, 1.42, 3.3, 1.9, 0.3, K, { r: 0.14 }); for (const s of [-1, 1]) { part('ball', s * 0.78, 0, 1.6, 0.68, 0.78 * blink, 0.3, G); cyl(s * 2.25, 0, 0, 1, 0.45, S, { rz: PI / 2 }) } cyl(0, 1.95, 0, 0.18, 0.9, S, { r: 0.08 }); ball(0, 2.5, 0, 0.6, G) }, -p.y * 0.18, p.x * 0.5)
    for (const s of [-1, 1]) group(-2.6 + s * 2.25, 3.4 + bob, 1.7, () => { ball(0, 0, 0, 0.95, S); cyl(0, -0.95, 0, 0.62, 1.7, W, { r: 0.3 }); ball(0, -1.95, 0, 0.95, G) }, -0.5 - (s > 0 ? 1.1 + 0.18 * sin(t * 1.9) : 0.12 * sin(t * 1.3)), 0, s * 0.28)
  },
  // MnAnalyse: two companies move together and become one.
  merger: (t) => {
    const m = smooth(0.2, 0.75, 0.5 + 0.5 * cos(t * 0.45)), gap = 0.3 + 3.2 * (1 - m)
    group(-gap / 2 - 2.05, 4, 0, () => at(0, -4, 0, () => tower(0, 0, 4.1, 8.8, W, K, 5)))
    group(gap / 2 + 2.05, 4, 0, () => at(0, -4, 0, () => tower(0, 0, 4.1, 7.2 + 1.6 * m, G, K, 4)))
    group((-gap / 2 - 2.05) * (1 - m), 9.1, 0, () => { const s = 0.5 + 0.5 * m; box(0, 0, 0, 8.8 * s, 0.6, 4.6 * s, W); cyl(0, 1.2, 0, 0.26, 1.9, S); ball(0, 2.25, 0, 0.6, G) })
    box(0, 0.12, 0, 13, 0.24, 7, K, { r: 0.1 })
  },
  // A company report under the glass.
  report: (t) => {
    group(0, 5.2, 0, () => {
      group(0.9, 0.3, -0.9, () => box(0, 0, 0, 7.4, 9.8, 0.24, D), 0, 0, -0.07)
      box(0, 0, 0, 7.4, 9.8, 0.3, W); box(-1.5, 3.8, 0.18, 3.2, 0.5, 0.14, K, { r: 0.06 })
      for (let i = 0; i < 3; i++) box(-0.3 - 0.35 * (i % 2), 2.7 - i * 0.62, 0.18, 5.6 - 0.7 * (i % 2), 0.2, 0.1, S, { r: 0.05 })
      ;[1.1, 1.7, 1.4, 2.3, 3.1].forEach((h, i) => box(-2.5 + i * 1.22, -4 + h / 2, 0.3, 0.8, h, 0.36, i === 4 ? G : i % 2 ? D : S, { r: 0.08 }))
      group(1.1 + 1.2 * sin(t * 0.4), -1.2 + 1.3 * sin(t * 0.55), 1.7, () => { part('hoop', 0, 0, 0, 4, 4, 4, K); rod(1.35, -1.35, 3, -3, 0, 0.5, G) }, 0, 0.1)
    }, -0.1)
  },
  // The payoff of a call option. The ball is the stock price: flat at first, then every step up pays.
  payoff: (t) => {
    box(0, 0.25, 0, 14, 0.5, 5, K); const strike = -0.8, f = (x) => 2.1 + max(0, x - strike) * 1.12, x = -0.2 + 5 * sin(t * 0.45)
    group(-6, 5, 0, () => rod(0, -4.4, 0, 4.8, 0, 0.26, S)); group(0, 1, 0, () => rod(-6, 0, 6.4, 0, 0, 0.26, S))
    for (let i = 0; i < 6; i++) { const q = strike + 0.75 + i * 0.98; box(q, 1.2 + (f(q) - 1.35) / 2, 0, 0.62, f(q) - 1.35, 0.7, D, { r: 0.1 }) }
    group(-3.4, 2, 0, () => rod(-2.5, 0.1, strike + 3.4, 0.1, 0, 0.62, W)); group(3, 5, 0, () => rod(strike - 3, -2.9, 2.6, f(5.6) - 5, 0, 0.62, G))
    group(x, f(x) + 0.95, 0, () => ball(0, 0, 0, 1.4, W)); group(strike, 1.2, 0, () => ball(0, 0, 0, 0.7, G))
  },
  // Price it, hedge it: an umbrella over what you own.
  hedge: (t) => {
    coins(-2.5, 0.6, 7, W); coins(0.4, 1.7, 4, S); coins(2.7, 0.5, 9, W); coins(0.3, -1.5, 5, S)
    group(0, 9.2 + 0.1 * sin(t * 0.9), 0, () => { part('dome', 0, 0, 0, 11.6, 4, 11.6, G); cyl(0, -3.4, 0, 0.3, 9.6, S); ball(0, 2.1, 0, 0.6, W); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; ball(cos(a) * 5.72, -1.98, sin(a) * 5.72, 0.34, W) } }, 0, t * 0.12, 0.09)
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.8 + 6 * hash(i, 3), end = r < 5.6 ? 7.6 + 3.8 * sqrt(1 - (r / 5.8) ** 2) : 0.2, u = (t * (0.13 + 0.05 * hash(i)) + hash(i, 8)) % 1, y = 13.8 - (13.8 - end) * u * u; const s = 0.26 * smooth(0, 0.15, u) * smooth(1, 0.93, u); part('ball', cos(a) * r, y, sin(a) * r, s, s * 2, s, S) }
  },
  // De-Mint: draw it, frame it, sell it under the hammer.
  auction: (t) => {
    const q = t % 6, lift = q < 4.4 ? smooth(0.5, 2.4, q) : 1 - smooth(4.4, 4.75, q), hit = q > 4.75 ? 0.1 * Math.exp(-(q - 4.75) * 5) * sin((q - 4.75) * 22) : 0
    group(-1.4, 5.7, -1.2, () => {
      box(0, 0, -0.1, 8, 6.8, 0.3, K); for (const s of [-1, 1]) { box(s * 4, 0, 0.1, 0.62, 7.4, 0.8, W); box(0, s * 3.4, 0.1, 8.6, 0.62, 0.8, W) }
      cyl(1.9, 1.5, 0.2, 1.7, 0.3, W, { rx: PI / 2 }); part('tri', -1.3, -1.2, 0.25, 4.6, 3.8, 0.4, G); part('tri', 1.6, -1.75, 0.4, 3.9, 2.7, 0.4, D)
    }, -0.08)
    group(-1.4, 2.4, -2.4, () => { rod(-2.6, -2.4, -1.4, 2, 0, 0.4, S); rod(2.6, -2.4, 1.4, 2, 0, 0.4, S); box(0, -0.15, 0.7, 7.4, 0.36, 1.1, S) })
    group(4.2, 0.4, 3, () => { cyl(0, 0, 0, 3, 0.8, W); cyl(0, 0.45, 0, 2.3, 0.24, D) })
    group(6.4, 1.8, 3, () => { rod(-2.2, 0, 3.4, 0, 0, 0.46, S); cyl(-2.2, 0, 0, 1.45, 2.5, G); for (const s of [-1, 1]) cyl(-2.2, s * 0.98, 0, 1.68, 0.4, W) }, 0, 0.25, -0.62 * lift + hit)
  },
  // Everyone who signed up.
  people: (t) => { for (let r = 0, i = 0; r < 6; r++) for (let c = 0; c < 3 + r; c++, i++) { const a = (c - (2 + r) / 2) * 0.158, R = 8 + r * 1.7, hop = max(0, sin(t * 0.9 - c * 0.45 - r * 0.6)) ** 6 * 0.55, col = hash(i, 4) > 0.74 ? G : hash(i, 5) > 0.6 ? S : W; group(sin(a) * R, 1.3 + hop, 12.4 - cos(a) * R, () => { cyl(0, 0, 0, 1.3, 2.4, col, { r: 0.45, taper: 0.72 }); ball(0, 1.95, 0, 1.12, col) }, 0, -a) } },
  // Prize money.
  coins: (t) => { [2, 4, 6, 9, 12].forEach((n, i) => coins((i - 2) * 2.7, i % 2 ? 0.7 : -0.5, n, W, 2.4, i === 4 ? t * 0.7 : 0)) },
  trophy: (t) => {
    box(0, 0.6, 0, 6, 1.2, 6, K, { r: 0.2 }); box(0, 1.65, 0, 4.4, 0.95, 4.4, W, { r: 0.18 }); group(0, 6.1, 0, () => { part('cup', 0, 0, 0, 6.4, 8, 6.4, G); for (const s of [-1, 1]) part('ring', s * 3.05, 1.1, 0, 3, 3.7, 3, W); group(0, 1.4, 2.98, () => mark(0, 0, 0, 2.6, W, W), -0.12) })
    for (const [x, z, c, d] of [[-4.9, 1.8, W, 0], [4.7, 2.4, S, 1]]) group(x, 0.24, z, () => { cyl(0, 0, 0, 2.2, 0.46, c); if (d) cyl(0.2, 0.5, 0.1, 2.2, 0.46, W) })
  },
  // Bronze at Inter IIT.
  medal: (t) => { group(0, 11.6, 0, () => {
    for (const s of [-1, 1]) { box(s * 1.25, -2.6, s * 0.1, 1.9, 5.8, 0.24, s > 0 ? G : W, { rz: -s * 0.34, r: 0.1 }) }
    part('ring', 0, -5.3, 0, 1.5, 1.5, 1.5, S); cyl(0, -8.4, 0, 6, 0.7, B, { rx: PI / 2, r: 0.2 }); part('hoop', 0, -8.4, 0.3, 5.6, 5.6, 4, B); mark(0, -8.4, 0.42, 3.4, W, W)
  }, 0, 0.35 * sin(t * 0.6), 0.05 * sin(t * 0.9)) },
  // Valuation: what a company is worth, against what it costs.
  scales: (t) => {
    const a = 0.13 * sin(t * 0.5); cyl(0, 0.3, 0, 5, 0.6, K); cyl(0, 0.8, 0, 3, 0.5, W); group(0, 5.3, 0, () => cyl(0, 0, 0, 0.7, 8.8, W, { taper: 0.7 }))
    group(0, 9.8, 0, () => { box(0, 0, 0, 12.4, 0.5, 0.7, W, { rz: a, r: 0.2 }); ball(0, 0, 0, 1.3, G) })
    for (const s of [-1, 1]) group(s * 5.9 * cos(a), 9.8 + s * 5.9 * sin(a) - 5.2, 0, () => { for (const q of [-1, 1]) rod(0, 5.1, q * 2, 0.2, 0, 0.12, S); cyl(0, 0, 0, 4.6, 0.36, S); at(0, 0.18, 0, () => { if (s < 0) at(0, 0, 0, () => tower(0, 0, 4, 7, G, K, 4), 0, 0, 0, 0.5); else at(0, 0, 0, () => { coins(-1, 0.4, 5, W, 2); coins(1.2, 0, 3, S, 2) }, 0, 0, 0, 0.8) }) })
  },
  // A chain of blocks. The newest one clicks into place.
  chain: (t) => {
    const u = t % 7, slide = 3.4 * (1 - smooth(0.6, 2.4, u)) * (u < 6.2 ? 1 : 0) + (u >= 6.2 ? 3.4 * smooth(6.2, 7, u) : 0)
    const spots = [[-5.6, 2], [-1.9, 4.2], [1.9, 5.7], [5.6, 8]]
    spots.forEach(([x, y], i) => block(x + (i === 3 ? slide * 0.5 : 0), y + (i === 3 ? slide * 0.3 : 0) + 0.1 * sin(t * 0.8 + i), 0, 3, i === 3 ? G : W, i === 3 ? W : D))
    for (let i = 0; i < 3; i++) { const [a, b] = spots[i], [c, d] = spots[i + 1], g = 1 - (i === 2 ? slide / 3.4 : 0) * 0.5; group((a + c) / 2, (b + d) / 2, 0, () => { part('ring', 0, 0, 0, 3.7 * g, 2.3 * g, 3.4 * g, S) }, i % 2 ? 1 : -0.5, 0, Math.atan2(d - b, c - a)) }
  },
  // Chance, counted: balls fall at random and still pile up into the same bell curve.
  bell: (t) => {
    box(0, 0.25, 0, 13, 0.5, 3, K); const full = [1, 2, 4, 6, 7, 6, 4, 2, 1], dx = 1.34
    for (const s of [-1, 1]) box(s * 6.25, 1.3, 0, 0.3, 1.9, 2.4, S)
    full.forEach((n, i) => { for (let j = 0; j < n; j++) ball((i - 4) * dx, 0.98 + j * 0.96, 0, 0.96, j === n - 1 && n > 5 ? G : W) })
    for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) ball((c - r / 2) * dx * 1.35, 12.3 - r * 1.12, 0, 0.55, S)
    for (let i = 0; i < 3; i++) { const u = (t * 0.16 + i / 3) % 1, n = floor(t * 0.16 + i / 3), row = min(3.999, u * 5.2), k = floor(row), v = row - k; let x = 0; for (let q = 0; q < k; q++) x += hash(n * 3 + i, q) > 0.5 ? 0.5 : -0.5; const next = x + (hash(n * 3 + i, k) > 0.5 ? 0.5 : -0.5), y = 13.2 - (k + v * v) * 1.12 - 0, s = 0.8 * smooth(0, 0.05, u) * smooth(0.8, 0.72, u); if (s > 0.02) ball((x + (next - x) * smooth(0, 1, v)) * dx * 1.35, y, 0.1, s, G) }
  },
  books: (t) => {
    const book = (y, h, w, d, col, ry) => group(0, y + h / 2, 0, () => { box(0, h / 2 - 0.12, 0, w, 0.24, d, col); box(0, -h / 2 + 0.12, 0, w, 0.24, d, col); box(-w / 2 + 0.12, 0, 0, 0.24, h, d, col); box(0.1, 0, 0, w - 0.4, h - 0.3, d - 0.4, W, { r: 0.05 }) }, 0, ry)
    book(0, 1.5, 9, 6.6, D, 0.12); book(1.5, 1.3, 8.2, 6, K, -0.14); book(2.8, 1.6, 7.6, 5.6, G, 0.2)
    group(0, 6.3 + 0.16 * sin(t * 0.9), 0, () => { cyl(0, -0.7, 0, 3.7, 1.7, K, { taper: 0.94 }); box(0, 0.35, 0, 6, 0.36, 6, W, { ry: PI / 4 }); ball(0, 0.6, 0, 0.5, G); rod(0, 0.62, 3.6, 0.62, 0, 0.14, G); cyl(3.7, -0.7, 0, 0.14, 2.6, G, { r: 0.06 }); cyl(3.7, -2.2, 0, 0.6, 1.1, G, { taper: 0.5 }) }, 0.06, 0.3 + 0.1 * sin(t * 0.4), 0.07)
  },
  // The running course: fourteen days, today raised.
  calendar: (t) => { group(0, 5, 0, () => {
    box(0, 0, 0, 13.4, 8.6, 0.7, W, { r: 0.3 }); box(0, 3.3, 0.3, 13.4, 2, 0.5, D, { r: 0.25 }); for (const x of [-4, 4]) part('ring', x, 4.4, 0.1, 1.1, 1.9, 1.1, S, { ry: PI / 2 })
    for (let i = 0; i < 14; i++) { const x = ((i % 7) - 3) * 1.76, y = 0.9 - floor(i / 7) * 2.7, now = i === day - 1; group(x, y, 0.5 + (now ? 0.55 + 0.12 * sin(t * 1.5) : 0), () => { box(0, 0, 0, 1.42, 2.1, 0.36, now ? G : i < day ? S : K, { r: 0.14 }); if (i < day - 1) { rod(-0.32, 0, -0.08, -0.28, 0.24, 0.17, W); rod(-0.08, -0.28, 0.36, 0.34, 0.24, 0.17, W) } }) }
  }, -0.12) },
  bank,
  laptop: (t) => {
    box(0, 0.4, 1.6, 13, 0.6, 8.6, S, { r: 0.28 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) box((c - 4) * 1.24, 0.76, -0.9 + r * 1.24, 1.02, 0.2, 1.02, K, { r: 0.08 }); box(0, 0.72, 4.2, 3.6, 0.1, 1.9, W, { r: 0.04 })
    group(0, 0.7, -2.6, () => { box(0, 4.3, 0, 13, 8.4, 0.5, S, { r: 0.24 }); box(0, 4.35, 0.24, 12.1, 7.5, 0.16, K, { r: 0.07 })
      for (let i = 0; i < 5; i++) { const w = [2.6, 3.8, 3, 4.2, 2.2][i]; box(-5.2 + (i % 2) * 0.5 + w / 2, 6.9 - i * 1.15, 0.38, w, 0.34, 0.14, i === 1 ? G : S, { r: 0.06 }) }
      for (let i = 0; i < 5; i++) { const h = 1.2 + i * 0.75 + 0.35 * sin(t * 0.7 + i * 1.3); box(0.9 + i * 1.08, 1.5 + h / 2, 0.5, 0.72, h, 0.4, i > 2 ? G : W, { r: 0.09 }) } }, -0.2)
  },
  // The four verticals together: chance, value, blocks and markets.
  four: (t, p) => {
    [[-2.7, 1, 'bell', 2.9], [2.7, 1, 'chain', 2.9], [-2.7, 4.6, 'scales', -2.7], [2.7, 4.6, 'candles', -2.7]].forEach(([x, h, name, z], i) => group(x, h, z, () => { box(0, -h / 2, 0, 5.1, h, 5.1, i % 3 ? D : K, { r: 0.18 }); at(0, 0, 0, () => models[name](t, p), 0, 0.15, 0, { bell: 0.33, scales: 0.4, chain: 0.34, candles: 0.33 }[name]) }))
  },
}
const mark1 = (m, c, s) => { const [x, y] = { f0: [1.6, 8.6], f1: [0, 5.6], f2: [-1.6, 2] }[m]; part(m, -x, 5.9 - y, 0, s, s, s * 1.25, c) }

export const ORDER = ['jane', 'optiver', 'qrt', 'upstox', 'aqua', 'finshots', 'sapiens', 'iitb', 'qatc']
export const names = Object.keys(models)
export function build(name, t, pointer) { out = []; M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; T = [0, 0, 0]; home = null; models[name](t, pointer); return out }
export const symbol = (name, x, y, z, s, rx, ry) => { out = []; M = spin(rx, ry, 0); T = [x, y, z]; home = [x, y, z]; part(name, 0, 0, 0, s, s, s, ONE); return out[0] }
