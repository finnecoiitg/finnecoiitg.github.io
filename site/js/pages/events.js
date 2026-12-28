import gsap from '../../vendor/gsap/index.js'
import { events, status, C } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reduced } from '../util.js'

export function eventsPage() {
  const live = events.filter((e) => status(e).state !== 'closed'), past = events.filter((e) => status(e).state === 'closed')
  const node = el(`<section class="page events"><h1 class="sr">Events</h1>
    ${live.map((e) => `<div class="ticket" data-id="${e.id}" data-on="${e.on}" style="--c:${e.bg};--on:${e.on}"><canvas aria-hidden="true"></canvas><div class="ticket-words">${label(e.v)}<a class="ticket-name" href="#events-${e.id}">${e.name}</a><p>${e.line}</p></div></div>`).join('')}
    <div class="past" data-on="${C.ink}"><div class="list-head"><h2>Past events</h2></div><ul>${past.map((e) => `<li data-v="${e.v.join(' ')}"><a class="row" data-id="${e.id}" href="#events-${e.id}"><span class="row-name">${e.name}</span>${label(e.v)}<span class="row-kind">${e.kind}</span><span class="row-year">${e.year}</span></a></li>`).join('')}</ul></div>
    ${foot()}<div class="peek" aria-hidden="true"><canvas></canvas></div></section>`)
  const calls = [], arts = [], peek = node.querySelector('.peek'), list = node.querySelector('.past ul')
  node.querySelector('.list-head').append(filter(() => [...list.children]))
  let peekArt
  return {
    node, bg: live[0]?.bg || C.white,
    source: (id) => node.querySelector(`[data-id="${id}"]`),
    mount() {
      live.forEach((e) => {
        const t = node.querySelector(`.ticket[data-id="${e.id}"]`), c = cta(e), cv = t.querySelector('canvas')
        t.append(c.node); c.start(); calls.push(c)
        arts.push(grid(cv, e, { area: () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.5, 92, w * 0.5, h - 92 - 110] : [0, 70, w, h * 0.4] } }))
      })
      if (!matchMedia('(hover: hover)').matches || reduced) return
      const px = gsap.quickTo(peek, 'x', { duration: 0.5, ease: 'power3' }), py = gsap.quickTo(peek, 'y', { duration: 0.5, ease: 'power3' })
      list.addEventListener('pointermove', (e) => { // sits above the row you are on, never over its name
        const r = e.target.closest('.row')?.getBoundingClientRect(); if (!r) return
        px(Math.min(innerWidth - 390, Math.max(innerWidth * 0.4, e.clientX - 60))); py(r.top > 230 ? r.top - 225 : r.bottom - 20)
      })
      list.addEventListener('pointerover', (e) => {
        const r = e.target.closest('.row'); if (!r) return
        const ev = events.find((q) => q.id === r.dataset.id)
        if (peekArt) peekArt.show(ev); else peekArt = grid(peek.querySelector('canvas'), ev, { density: 24, still: true })
        peek.classList.add('on')
      })
      list.addEventListener('pointerleave', () => peek.classList.remove('on'))
    },
    enter(kind) {
      if (reduced || kind === 'shrink') return
      gsap.from(node.querySelectorAll('.ticket-words > *, .ticket .cta'), { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.55 })
    },
    destroy() { calls.forEach((c) => c.stop()); arts.forEach((a) => a.destroy()); peekArt?.destroy() },
  }
}
