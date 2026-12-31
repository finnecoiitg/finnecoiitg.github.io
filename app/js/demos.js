// Small working models for the Projects page. All prices are made up on the spot.
import { el } from './util.js'

const { sin, max, min, exp, log, sqrt, abs, PI, floor, random, cos } = Math
const G = '#63bb54', W = '#f3f6f1', D = 'rgba(243,246,241,.16)', T = 'rgba(243,246,241,.62)'
const gauss = () => sqrt(-2 * log(1 - random())) * cos(2 * PI * random())
const cdf = (x) => { const t = 1 / (1 + 0.2316419 * abs(x)), d = 0.3989423 * exp((-x * x) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p }
const call = (S, K, v = 0.2, t = 0.25) => { const d = (log(S / K) + (v * v * t) / 2) / (v * sqrt(t)); return S * cdf(d) - K * cdf(d - v * sqrt(t)) }
const line = (x, pts, colour, width = 1.5) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.strokeStyle = colour; x.lineWidth = width; x.stroke() }
const text = (x, s, a, b, colour = T, align = 'left', size = 13) => { x.fillStyle = colour; x.font = `500 ${size}px Archivo, sans-serif`; x.textAlign = align; x.fillText(s, a, b) }
const slide = (id, name, lo, hi, at, step = 1) => `<label for="d-${id}">${name}<input id="d-${id}" type="range" min="${lo}" max="${hi}" step="${step}" value="${at}"></label>`

const kinds = {
  monte: {
    controls: slide('vol', 'How wild the price is', 10, 60, 25) + '<button type="button">Run again</button>',
    make(get) {
      let paths, sum, n, k, t
      const start = () => { paths = []; sum = n = k = 0; t = 0 }
      const one = () => { const v = get('vol') / 100, p = [100]; let s = 100, a = 0; for (let i = 0; i < 60; i++) { s *= exp((-v * v) / 120 + (v / sqrt(60)) * gauss()); p.push(s); a += s } sum += max(0, a / 60 - 100); n++; return p }
      start()
      return { reset: start, draw(x, w, h, dt) {
        t += dt; if (paths.length < 90 && t > 0.03) { t = 0; paths.push({ p: one(), k: 0 }) } else if (n < 6000) for (let i = 0; i < 25; i++) one()
        if (x.unseen) { paths.forEach((q) => { q.k = 1 }); return }
        const R = w - 14, y = (s) => h * 0.55 - ((s - 100) / 100) * h * 0.62
        line(x, [[0, y(100)], [R, y(100)]], D, 1)
        paths.forEach((q) => { q.k = min(1, q.k + dt * 1.6); const m = max(2, floor(q.k * 61)), e = q.p.slice(0, m), avg = q.p.reduce((a, b) => a + b, 0) / 61; x.globalAlpha = q.k < 1 ? 1 : 0.34; line(x, e.map((s, i) => [(i / 60) * R, y(s)]), avg > 100 ? G : W, q.k < 1 ? 1.8 : 1) }); x.globalAlpha = 1
        text(x, 'Starts at ₹100', 0, y(100) + 20); return `Average-price option: worth ₹${(sum / max(1, n)).toFixed(2)} after ${n.toLocaleString('en-IN')} futures`
      } }
    },
  },
  frontier: {
    controls: slide('risk', 'Risk you accept', 11, 30, 18, 0.5),
    make(get) {
      const mu = [7, 11, 15, 20], sd = [10, 17, 22, 32], c = [[1, 0.2, 0.1, 0], [0.2, 1, 0.35, 0.2], [0.1, 0.35, 1, 0.3], [0, 0.2, 0.3, 1]], pts = []
      for (let i = 0; i < 1500; i++) { const a = mu.map(() => (-log(1 - random())) ** 1.8), s = a.reduce((p, q) => p + q), q = a.map((v) => v / s); let r = 0, v = 0; q.forEach((p, m) => { r += p * mu[m]; q.forEach((o, l) => { v += p * o * sd[m] * sd[l] * c[m][l] }) }); pts.push({ q, r, v: sqrt(v) }) }
      let k = 0, at
      return { reset() {}, draw(x, w, h, dt) {
        k = min(1, k + dt); const limit = get('risk'), X = (v) => ((v - 7) / 26) * w, Y = (r) => h - 34 - ((r - 6) / 14) * (h - 60)
        let best = null; pts.forEach((p) => { if (p.v <= limit && (!best || p.r > best.r)) best = p })
        x.fillStyle = 'rgba(99,187,84,.10)'; x.fillRect(0, 0, X(limit), h - 24); line(x, [[X(limit), 0], [X(limit), h - 24]], G, 1)
        pts.forEach((p, i) => { if (i / pts.length > k) return; x.fillStyle = p.v <= limit ? G : 'rgba(243,246,241,.4)'; x.globalAlpha = p.v <= limit ? 0.75 : 1; x.fillRect(X(p.v), Y(p.r), 2.4, 2.4) }); x.globalAlpha = 1
        text(x, 'Risk', w, h - 6, T, 'right'); text(x, 'Return', 0, 14)
        if (!best) return ''
        at = at ? { x: at.x + (X(best.v) - at.x) * 0.15, y: at.y + (Y(best.r) - at.y) * 0.15 } : { x: X(best.v), y: Y(best.r) }
        x.fillStyle = W; x.beginPath(); x.arc(at.x, at.y, 7, 0, 7); x.fill()
        return `Best mix here: ${best.r.toFixed(1)}% return at ${best.v.toFixed(1)}% risk`
      } }
    },
  },
  spread: {
    controls: slide('buy', 'Buy a call at', 80, 108, 95) + slide('sell', 'Sell a call at', 100, 130, 112),
    make(get) {
      let b = 95, s = 112
      return { reset() {}, draw(x, w, h) {
        const s1 = get('buy'), s2 = max(get('sell'), s1 + 2); b += (s1 - b) * 0.18; s += (s2 - s) * 0.18
        const cost = call(100, b) - call(100, s), f = (p) => max(0, p - b) - max(0, p - s) - cost, X = (p) => ((p - 70) / 70) * w, Y = (v) => h * 0.5 - v * (h / 62)
        const pts = Array.from({ length: 141 }, (_, i) => [X(70 + i / 2), Y(f(70 + i / 2))]), zero = Y(0)
        for (const [c, up] of [['rgba(99,187,84,.22)', 1], ['rgba(243,246,241,.09)', 0]]) { x.save(); x.beginPath(); x.rect(0, up ? 0 : zero, w, up ? zero : h); x.clip(); x.beginPath(); x.moveTo(0, zero); pts.forEach((p) => x.lineTo(...p)); x.lineTo(w, zero); x.fillStyle = c; x.fill(); x.restore() }
        line(x, [[0, zero], [w, zero]], D, 1); line(x, pts, W, 2.5)
        for (const [p, n] of [[b, 'Buy'], [s, 'Sell']]) { x.fillStyle = G; x.beginPath(); x.arc(X(p), Y(f(p)), 6, 0, 7); x.fill(); text(x, n, X(p), Y(f(p)) + (n === 'Buy' ? 24 : -14), W, 'center') }
        text(x, 'Price at expiry', w, h - 6, T, 'right')
        return `Costs ₹${cost.toFixed(2)}. The most you can make is ₹${(s2 - s1 - cost).toFixed(2)}`
      } }
    },
  },
  pairs: {
    controls: slide('gap', 'Trade when the gap is', 5, 25, 12, 1),
    make(get) {
      let a, s, m = 0, d = 0, acc = 0, pos = 0, won = 0, entry = 0
      const next = () => { m += gauss() * 0.9 - m * 0.012; d += gauss() * 1.7 - d * 0.055; a.push(m); s.push(d); if (a.length > 160) { a.shift(); s.shift() } }
      const start = () => { a = []; s = []; m = d = won = pos = 0; for (let i = 0; i < 160; i++) next() }
      start()
      return { reset: start, draw(x, w, h, dt) {
        acc += dt; const lim = get('gap') / 2
        if (acc > 0.07) { acc = 0; next(); if (!pos && abs(d) > lim) { pos = d > 0 ? 1 : -1; entry = d } else if (pos && d * pos < 0.4) { won += 1; pos = 0 } }
        const X = (i) => (i / 159) * w, Y = (v) => h * 0.36 - v * 5, up = a.map((v, i) => [X(i), Y(v + s[i] / 2)]), lo = a.map((v, i) => [X(i), Y(v - s[i] / 2)])
        for (let i = 1; i < 160; i++) if (abs(s[i]) > lim) { x.fillStyle = 'rgba(99,187,84,.30)'; x.beginPath(); x.moveTo(...up[i - 1]); x.lineTo(...up[i]); x.lineTo(...lo[i]); x.lineTo(...lo[i - 1]); x.fill() }
        line(x, up, W, 2); line(x, lo, G, 2)
        const Z = (v) => h * 0.84 - v * 3.4; line(x, [[0, Z(0)], [w, Z(0)]], D, 1); for (const q of [lim, -lim]) { x.setLineDash([4, 5]); line(x, [[0, Z(q)], [w, Z(q)]], T, 1); x.setLineDash([]) }
        line(x, s.map((v, i) => [X(i), Z(v)]), W, 1.4); text(x, 'Two prices', 0, 14); text(x, 'The gap between them', 0, h * 0.67)
        return pos ? 'Holding: one sold, one bought, waiting for the gap to close' : `Waiting for a wide gap. Closed so far: ${won}`
      } }
    },
  },
  bands: {
    controls: slide('wide', 'Width of the bands', 1, 3, 2, 0.1),
    make(get) {
      let p, s = 100, v = 1, acc = 0
      const next = () => { v = min(2.6, max(0.35, v + gauss() * 0.14)); s += gauss() * v - (s - 100) * 0.02; p.push(s); if (p.length > 170) p.shift() }
      const start = () => { p = []; s = 100; for (let i = 0; i < 170; i++) next() }
      start()
      return { reset: start, draw(x, w, h, dt) {
        acc += dt; if (acc > 0.06) { acc = 0; next() }
        const k = get('wide'), mid = [], hi = [], lo = [], X = (i) => ((i - 20) / 149) * w; let a = 0
        const st = []; for (let i = 20; i < p.length; i++) { const q = p.slice(i - 20, i), m = q.reduce((e, f) => e + f) / 20, d = sqrt(q.reduce((e, f) => e + (f - m) ** 2, 0) / 20); st.push([i, m, d]) }
        const top = max(...p) + 4, bot = min(...p) - 4, Y = (q) => 12 + ((top - q) / (top - bot)) * (h - 24)
        st.forEach(([i, m, d]) => { mid.push([X(i), Y(m)]); hi.push([X(i), Y(m + k * d)]); lo.push([X(i), Y(m - k * d)]) })
        x.beginPath(); hi.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); [...lo].reverse().forEach((q) => x.lineTo(...q)); x.fillStyle = 'rgba(99,187,84,.16)'; x.fill()
        line(x, hi, G, 1.2); line(x, lo, G, 1.2); line(x, mid, T, 1); line(x, p.slice(20).map((q, i) => [X(i + 20), Y(q)]), W, 2)
        st.forEach(([i, m, d]) => { if (abs(p[i] - m) > k * d) { a++; x.fillStyle = W; x.beginPath(); x.arc(X(i), Y(p[i]), 4.5, 0, 7); x.fill() } })
        return `${a} price${a === 1 ? '' : 's'} outside the bands`
      } }
    },
  },
}

// Change the first block and every seal after it breaks.
function chain(host) {
  host.innerHTML = `<div class="chain">${['FEC mints 100 tokens', 'Quant gets 40', 'Trading gets 25'].map((t, i) => `<div><label for="b-${i}">Block ${i + 1}</label><input id="b-${i}" value="${t}" maxlength="40" autocomplete="off"><p></p></div>`).join('')}</div><p class="readout" aria-live="polite">Edit any block and watch the seals after it</p>`
  const inputs = [...host.querySelectorAll('input')], out = [...host.querySelectorAll('.chain p')]; let old = []
  const run = async () => {
    let prev = '0'; const seals = []
    for (const i of inputs) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(prev + i.value)); prev = [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, '0')).join(''); seals.push(prev) }
    let broke = 0; seals.forEach((s, i) => { out[i].textContent = s.slice(0, 28); if (old[i] && old[i] !== s) { broke++ } out[i].classList.toggle('hit', !!old[i] && old[i] !== s) })
    if (broke) host.querySelector('.readout').textContent = broke === 1 ? '1 seal changed' : `${broke} seals changed`
    old = seals
  }
  inputs.forEach((i) => i.addEventListener('input', run)); if (crypto.subtle) run()
  return { destroy() {} }
}

// Only the picture of a model, for the homepage. Worked out when it comes near the screen.
export function picture(kind, cv) {
  const at = {}; el(`<div>${kinds[kind].controls}</div>`).querySelectorAll('input').forEach((i) => { at[i.id.slice(2)] = +i.value })
  const x = cv.getContext('2d'), m = kinds[kind].make((id) => at[id]); let near = false, steps = { frontier: 60, bands: 0 }[kind] ?? 120
  const draw = () => {
    const r = min(devicePixelRatio, 2), w = cv.clientWidth, h = cv.clientHeight; if (!near || !w) return
    cv.width = w * r; cv.height = h * r; x.setTransform(r / 1.5, 0, 0, r / 1.5, 0, 0); x.fillText = nothing // drawn as if larger, without its labels
    for (; steps > 0; steps--) m.draw(blank, w * 1.5, h * 1.5, 0.05); m.draw(x, w * 1.5, h * 1.5, 0.05)
  }
  const ro = new ResizeObserver(draw), io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !near) { near = true; draw() } }, { rootMargin: '300px' }); ro.observe(cv); io.observe(cv)
  return { destroy() { ro.disconnect(); io.disconnect() } }
}

const nothing = () => {}, blank = new Proxy({}, { get: () => nothing, set: () => true }) // steps nobody sees are worked out but not drawn
export function demo(kind, host) {
  if (kind === 'chain') return chain(host)
  const k = kinds[kind]
  host.append(el('<canvas aria-hidden="true"></canvas>'), el('<p class="readout"></p>'), el(`<div class="controls">${k.controls}</div>`))
  const cv = host.querySelector('canvas'), x = cv.getContext('2d'), out = host.querySelector('.readout'), input = {}
  host.querySelectorAll('input').forEach((i) => { input[i.id.slice(2)] = i })
  const m = k.make((id) => +input[id].value); let raf = 0, w = 0, h = 0
  const size = () => { const r = min(devicePixelRatio, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; x.setTransform(r, 0, 0, r, 0, 0) }
  // No playback: work the model through to its end, then show that picture. It is redrawn when a slider moves.
  const draw = () => { raf = 0; if (!w) return; for (let i = 0; i < ({ frontier: 60, bands: 0 }[kind] ?? 399); i++) m.draw(blank, w, h, 0.05); x.clearRect(0, 0, w, h); out.textContent = m.draw(x, w, h, 0.05) }
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw) }
  host.addEventListener('input', () => { if (kind === 'monte') m.reset(); ask() }); host.querySelector('button')?.addEventListener('click', () => { m.reset(); ask() })
  const ro = new ResizeObserver(() => { size(); ask() })
  ro.observe(cv)
  return { destroy() { cancelAnimationFrame(raf); ro.disconnect() } }
}
