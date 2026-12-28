// The label every item carries, and the filter that sorts a page by it.
import gsap from '../vendor/gsap/index.js'
import { verticals } from './data.js'
import { el, reduced } from './util.js'

// Four slanted bars, one per vertical. The lit ones are this item's.
const bars = (v) => `<svg viewBox="0 0 44 22" aria-hidden="true">${verticals.map((q, i) => `<path d="M${i * 11} 7l8-4.700v13l-8 4.700z"${v.includes(q.id) ? '' : ' opacity=".28"'}/>`).join('')}</svg>`
export const label = (v) => `<span class="v">${bars(v)}<span>${verticals.filter((q) => v.includes(q.id)).map((q) => q.name).join(', ')}</span></span>`

export function filter(items) { // items: () => elements with data-v
  const all = verticals.map((q) => q.id)
  const node = el(`<div class="filter" role="group" aria-label="Show one vertical"><button aria-pressed="true" data-f="">All</button>${verticals.map((q) => `<button aria-pressed="false" data-f="${q.id}">${bars([q.id])}${q.name}</button>`).join('')}</div>`)
  node.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return
    node.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b))
    const { Flip } = await import('../vendor/gsap/Flip.js'); gsap.registerPlugin(Flip) // only fetched when somebody filters
    const list = items(), was = Flip.getState(list)
    list.forEach((i) => { i.hidden = !!b.dataset.f && !i.dataset.v.split(' ').includes(b.dataset.f) })
    if (reduced) return
    Flip.from(was, {
      targets: list, duration: 0.6, ease: 'expo.out', simple: true,
      onEnter: (n) => gsap.fromTo(n, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out', stagger: 0.03, clearProps: 'opacity,transform' }),
    })
  })
  return node
}
