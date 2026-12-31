// Everything on the page that moves, apart from the 3D shapes. All of it is off for people who ask their device for less motion.
import { el, reduced } from './util.js'

const OUT = 'cubic-bezier(.16, 1, .3, 1)', INOUT = 'cubic-bezier(.76, 0, .24, 1)'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const play = (n, frames, o) => { const a = n.animate(frames, { fill: 'both', ...o }); return Promise.race([a.finished.catch(() => {}), wait(o.duration + (o.delay || 0) + 150)]).then(() => a) }

/* ---- Between pages: five slanted bars, cut like the ones in the logo, sweep over the page and off again.
   A list and one of its items only cross-fade. ---- */
const sweep = el('<div class="sweep" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'), stage = document.getElementById('stage')
export async function leave(soft, back) {
  if (reduced) return
  if (soft) return void await play(stage, { opacity: [1, 0] }, { duration: 170, easing: 'ease-in' })
  document.body.append(sweep); const s = back ? -1 : 1
  await Promise.all([...sweep.children].map((b, i) => play(b, { translate: [`0 ${s * 120}%`, '0 0'] }, { duration: 460, delay: (back ? 4 - i : i) * 45, easing: INOUT })))
}
export async function enter(soft, back) {
  if (reduced) return
  if (soft) return void (await play(stage, { opacity: [0, 1] }, { duration: 340, easing: 'ease-out' })).cancel()
  const s = back ? 1 : -1
  const all = await Promise.all([...sweep.children].map((b, i) => play(b, { translate: ['0 0', `0 ${s * 120}%`] }, { duration: 560, delay: (back ? 4 - i : i) * 45, easing: INOUT })))
  sweep.remove(); all.forEach((a) => a.cancel())
}

/* ---- On scroll: things come in from the side you are scrolling towards, in both directions. ---- */
const RISE = '.words > :not(h1), .sec-head .more, .jump li, .stats > div, .pick li, .run-now > *, .briefs > li, .plots > li, .shots > li, .rows > li, .medals > li, .saids > *, .head > :not(div), .head p, .cards > li, .wins > li, .works > li, .work > li, .steps > li, .sides > div, .syllabus > li, .numbers > div, .next-up, .foot-call p, .foot-call .btn, .foot-bars, .days, .foot-end > *'
const TEXT = '.words h1, .sec-head h2, .head h2, .foot-call h2', LINE = '.sec-head'
const split = (h) => { h.innerHTML = h.innerHTML.split(/<br>/).map((l) => l.trim().split(/\s+/).map((w) => `<span class="wd"><b>${w}</b></span>`).join(' ')).join('<br>'); h.querySelectorAll('.wd b').forEach((b, i) => b.style.setProperty('--i', i)) }
function count(dd) { // a figure runs up to its value, once
  const text = dd.textContent, to = +text.replace(/\D/g, ''); if (!/^₹?[\d,]+\+?$/.test(text) || to < 50 || (to > 1900 && to < 2100)) return
  const t0 = performance.now(), sign = text[0] === '₹' ? '₹' : '', end = text.endsWith('+') ? '+' : ''
  const run = (t) => { const p = Math.min(1, Math.max(0, t - t0) / 1500), e = 1 - (1 - p) ** 4; dd.textContent = p < 1 ? sign + Math.round(to * e).toLocaleString('en-IN') + end : text; if (p < 1 && dd.isConnected) requestAnimationFrame(run) }
  run(t0)
}
export function reveal(root, { quiet = false, delay = 0 } = {}) { // quiet: what is on screen is simply there, for coming back to a spot
  if (reduced) return () => {}
  let first = true; const counted = new WeakSet()
  root.querySelectorAll(TEXT).forEach((n) => { split(n); n.classList.add('tx') })
  root.querySelectorAll(RISE).forEach((n) => n.classList.add('rv')); root.querySelectorAll(LINE).forEach((n) => n.classList.add('ln'))
  const io = new IntersectionObserver((es) => {
    let i = 0
    for (const e of es) {
      const n = e.target, c = n.classList
      if (!e.isIntersecting) { c.remove('in', 'still'); c.toggle('up', e.boundingClientRect.top < e.rootBounds.top); continue }
      if (c.contains('in')) continue
      n.style.setProperty('--d', first && quiet ? '0ms' : Math.min(i++, 9) * 65 + (first ? delay : 0) + 'ms'); c.toggle('still', first && quiet); c.add('in')
      const dd = n.matches('.stats > div, .numbers > div') && n.querySelector('dd'); if (dd && !counted.has(dd)) { counted.add(dd); if (!(first && quiet)) setTimeout(count, first ? delay : 0, dd) }
    }
    first = false
  }, { rootMargin: '-60px 0px -7% 0px' })
  root.querySelectorAll('.rv, .tx, .ln').forEach((n) => io.observe(n))
  return () => io.disconnect()
}

// Items that stay after a filter is pressed settle in one after another.
export const settle = (items) => { if (!reduced) items.forEach((n, i) => n.animate({ opacity: [0, 1], translate: ['0 22px', '0 0'] }, { duration: 520, delay: Math.min(i, 8) * 55, easing: OUT, fill: 'backwards' })) }
