import gsap from '../../vendor/gsap/index.js'
import { SplitText } from '../../vendor/gsap/SplitText.js'
import { events } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { label } from '../vertical.js'
import { el, reduced } from '../util.js'

export function eventPage(ctx, id) {
  let e = events.find((q) => q.id === id), art, call, split
  const node = el(`<section class="page event"><canvas aria-hidden="true"></canvas><div class="event-body"></div>
    <div class="event-nav"><a class="prev" aria-label="Previous event">←</a><a class="next" aria-label="Next event">→</a><a href="#events">Close</a></div></section>`)
  const body = node.querySelector('.event-body'), cv = node.querySelector('canvas')
  const area = () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.47, 92, w * 0.53, h - 92 - 90] : [0, 70, w, h * 0.38] }
  function fill(delay = 0) {
    call?.stop(); split?.revert(); split = null
    const pairs = (a) => a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')
    body.innerHTML = `${label(e.v)}<h1>${e.name}</h1><p class="event-line">${e.line}</p>` + (e.rounds.length ? `<ol class="rounds">${e.rounds.map(([d, w]) => `<li><b>${d}</b>${w}</li>`).join('')}</ol>` : '') + (e.facts.length + e.results.length ? `<dl>${pairs(e.facts)}${pairs(e.results)}</dl>` : '')
    call = cta(e); body.append(call.node); call.start()
    node.style.color = e.on; node.style.setProperty('--c', e.bg); node.dataset.on = e.on
    const i = events.indexOf(e)
    for (const [q, d] of [['.prev', -1], ['.next', 1]]) node.querySelector(q).href = '#events-' + events[(i + d + events.length) % events.length].id
    document.title = `${e.name} ${e.year}`.trim() + ' · FEC'
    if (reduced) return
    split = SplitText.create(body.querySelector('h1'), { type: 'words,chars' })
    gsap.fromTo(split.chars, { yPercent: 110, fontVariationSettings: '"wdth" 50' }, { yPercent: 0, fontVariationSettings: '"wdth" 100', duration: 0.9, ease: 'expo.out', stagger: 0.018, delay })
    gsap.fromTo(body.querySelectorAll('.event-line, .rounds li, dl > div, .cta'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, delay: delay + 0.15 })
  }
  const keys = (k) => {
    if (k.key === 'Escape') location.hash = '#events'
    if (k.key === 'ArrowRight') node.querySelector('.next').click()
    if (k.key === 'ArrowLeft') node.querySelector('.prev').click()
  }
  return {
    node, get bg() { return e.bg }, get id() { return e.id },
    mount(kind) { art = grid(cv, e, { area }); fill(kind === 'gate' ? 0.55 : 0); addEventListener('keydown', keys) },
    enter() {},
    async swap(next) {
      e = events.find((q) => q.id === next); art.show(e)
      if (!reduced) { await gsap.to(body, { opacity: 0, x: 40, duration: 0.28, ease: 'power2.in' }); gsap.set(body, { opacity: 1, x: 0 }) }
      fill()
    },
    destroy() { removeEventListener('keydown', keys); call.stop(); art.destroy() },
  }
}
