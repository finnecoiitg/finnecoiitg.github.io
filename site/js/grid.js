// One grid of slanted cells (the logo's own shape) draws every picture on the site.
// Changing picture sends a front across at the logo's angle and each cell regrows.
import { SLOPE, BARS, TICK, BOX, inside } from './logo.js'
import { reduced } from './util.js'

const { sin, cos, abs, min, max, floor, hypot, exp, log } = Math
const smooth = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s) }

// Each art returns a cell size 0..1, plus 2 if it takes the second colour.
// x, y are centred on the picture, with its shorter side equal to 1. y points down.
const arts = {
  logo: (x, y) => {
    const lx = BOX.cx + x * 196, ly = BOX.cy + y * 196
    return inside(TICK, lx, ly) ? 3 : BARS.some((b) => inside(b, lx, ly)) ? 1 : 0
  },
  // two companies become one
  merge: (x, y, t) => {
    const s = 0.34 * abs(cos(t * 0.45)), a = hypot(x + s, y - s * 0.35), b = hypot(x - s, y + s * 0.35)
    const f = 0.05 / (a * a + 0.001) + 0.026 / (b * b + 0.001)
    return smooth(0.65, 1.35, f) + (b * 1.3 < a ? 2 : 0)
  },
  // bids on the left, asks on the right, the mid price wandering between
  market: (x, y, t, i) => {
    const mid = 0.16 * sin(t * 0.5) + 0.07 * sin(t * 1.3), k = abs(x - mid)
    const wob = 0.55 + 0.45 * sin(i * 1.9 + t * 1.1) * sin(i * 0.7 - t * 0.8)
    const h = min(1, 0.05 + k * 1.7) * wob
    return (0.44 - y < h * 0.92 ? 1 : k < 0.012 ? 0.5 : 0) + (x > mid ? 2 : 0)
  },
  // a call option losing its time value until only the kink is left
  options: (x, y, t) => {
    const w = 0.012 + 0.16 * (0.5 + 0.5 * cos(t * 0.55)), v = w * log(1 + exp(min(40, (x + 0.05) / w))) * 1.15
    const d = 0.3 - y - v
    return abs(d) < 0.032 ? 3 : d < 0 && y < 0.42 ? 0.42 : 0
  },
  // little mirrored characters, reminted one at a time
  mint: (x, y, t, i, j) => {
    const n = 9, bx = floor(i / n), by = floor(j / n), u = i - bx * n, v = j - by * n
    if (u > 6 || v > 6) return 0
    const c = hash(bx, by), life = t * 0.28 + c * 5, seed = floor(life), age = life - seed
    const on = hash(min(u, 6 - u) + seed * 7 + bx * 13, v + by * 17) > 0.46
    return on ? smooth(0, 0.12, age - v * 0.012) * (1 - smooth(0.93, 1, age)) + (hash(seed, c) > 0.72 ? 2 : 0) : 0
  },
  // a program being typed
  code: (x, y, t, i, j) => {
    if (j % 3 === 0) return 0
    const l = floor(j / 3), typed = (t * 14 + hash(l) * 60) % 90, indent = 2 * floor(hash(l, 3) * 4), n = 8 + floor(hash(l, 5) * 26), c = i % 46 - 24
    if (c < indent || c > indent + n || c > typed || hash(floor(c / 3) + l * 9, l) > 0.86) return 0
    return c < indent + 4 ? 3 : 1
  },
  // something building up
  rise: (x, y, t, i) => {
    const c = floor((x + 2) * 7.5), gap = (x + 2) * 7.5 - c
    if (gap > 0.78 || c < 10 || c > 19) return 0
    const h = 0.12 + 0.075 * (c - 11) + 0.07 * sin(t * 0.9 + c * 1.1)
    return 0.42 - y < h ? (c >= 18 ? 3 : 1) : 0
  },
}

export function grid(canvas, first, opts = {}) {
  const x = canvas.getContext('2d')
  const area = opts.area || (() => [0, 0, canvas.clientWidth, canvas.clientHeight])
  let W = 0, H = 0, step, cols, rows, size, colour, seen = true, raf, now = first, old = null, p = 1, tPrev = 0, tArt = 2
  const mouse = { x: -1e4, y: -1e4 }

  function layout() {
    const dpr = min(devicePixelRatio, 2)
    W = canvas.clientWidth; H = canvas.clientHeight
    if (!W || !H) return
    canvas.width = W * dpr; canvas.height = H * dpr
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
    const [, , w, h] = area()
    step = max(opts.min || 8, min(w, h) / (opts.density || 42))
    cols = Math.ceil(W / step) + 1; rows = Math.ceil((H + W * SLOPE) / step) + 2
    size = new Float32Array(cols * rows); colour = new Uint8Array(cols * rows)
  }

  function frame(ms) {
    if (!reduced) raf = requestAnimationFrame(frame)
    const dt = min(0.05, (ms - tPrev) / 1000 || 0.016); tPrev = ms
    if (!seen || !W) return
    tArt += dt
    if (p < 1) p = reduced ? 1 : min(1, p + dt / 0.85)
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2 // the front
    const reach = W + H / SLOPE, front = e * reach
    const [ax, ay, aw, ah] = area(), cx = ax + aw / 2, cy = ay + ah / 2, unit = min(aw, ah)

    const back = old && p < 1 ? old : now
    if (back.bg) { x.fillStyle = back.bg; x.fillRect(0, 0, W, H) } else x.clearRect(0, 0, W, H)
    if (old && p < 1 && now.bg) {
      x.fillStyle = now.bg; x.beginPath()
      x.moveTo(-1, -1); x.lineTo(front, -1); x.lineTo(front - H / SLOPE, H + 1); x.lineTo(-1, H + 1); x.fill()
    }
    // In a sheared coordinate system every slanted cell is a plain rectangle, which is far cheaper to draw.
    const dpr = canvas.width / W, ease = reduced ? 1 : 1 - exp(-dt * 11)
    x.setTransform(dpr, -SLOPE * dpr, 0, dpr, 0, 0)
    let ink = -1
    for (let i = max(0, floor(ax / step)); i < cols; i++) {
      const px = i * step, drop = px * SLOPE
      if (px > ax + aw + step) break
      const j0 = max(0, floor((ay + drop) / step)), j1 = min(rows, Math.ceil((ay + ah + drop) / step))
      for (let j = j0; j < j1; j++) {
        const yy = j * step + step / 2, py = yy - drop
        const n = i * rows + j, passed = p >= 1 || px + py / SLOPE < front, k = passed ? 0 : 2
        let v = arts[(passed ? now : old).art]((px - cx) / unit, (py - cy) / unit, tArt, i, j), c = 0
        if (v >= 2) { v -= 2; c = 1 }
        // the pointer is a lens that inverts what is under it
        const dx = px - mouse.x, dy = py - mouse.y, q = dx * dx + dy * dy
        if (q < 14400) { const l = (1 - Math.sqrt(q) / 120) ** 0.6; v = v * (1 - l) + (1 - v) * l * 0.8 }
        if (passed && colour[n] > 1) size[n] = 0 // regrow behind the front
        colour[n] = c + k
        const s = (size[n] += (v - size[n]) * ease)
        if (s < 0.04) continue
        if (ink !== colour[n]) { ink = colour[n]; x.fillStyle = (ink < 2 ? now : old).cells[ink % 2] }
        const d = step * s * 0.86
        x.fillRect(px - d / 2, yy - d / 2, d, d)
      }
    }
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const move = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
  const out = () => { mouse.x = mouse.y = -1e4 }
  const lift = (e) => { if (e.pointerType !== 'mouse') out() }
  const once = () => { if (reduced) for (let i = 0; i < 2; i++) frame(performance.now()) }
  const ro = new ResizeObserver(() => { layout(); once() }), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
  layout(); ro.observe(canvas); io.observe(canvas)
  if (!opts.still) addEventListener('pointermove', move)
  addEventListener('pointerup', lift); document.documentElement.addEventListener('pointerleave', out)
  raf = requestAnimationFrame(frame)

  return {
    show(next) { // next: { art, bg, cells }
      if (next === now) return
      old = now; now = next; p = 0
      for (let n = 0; n < colour.length; n++) colour[n] = (colour[n] % 2) + 2
      once()
    },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      removeEventListener('pointermove', move); removeEventListener('pointerup', lift)
      document.documentElement.removeEventListener('pointerleave', out)
    },
  }
}
