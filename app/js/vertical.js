// The label every item carries, and the filter that sorts a page by it.
import { verticals } from './data.js'
import { el } from './util.js'
import { settle } from './motion.js'

// Slanted bars, one per vertical. The lit ones are this item's.
const bars = (v) => `<svg viewBox="0 0 55 22" aria-hidden="true">${verticals.map((q, i) => `<path d="M${i * 11} 7l8-4.700v13l-8 4.700z"${v.includes(q.id) ? '' : ' opacity=".28"'}/>`).join('')}</svg>`
export const label = (v) => `<span class="v">${bars(v)}<span>${verticals.filter((q) => v.includes(q.id)).map((q) => q.name).join(', ')}</span></span>`

export function filter(items) { // items: elements with data-v. Verticals with nothing here get no button.
  const has = verticals.filter((q) => items.some((i) => i.dataset.v.split(' ').includes(q.id)))
  const node = el(`<div class="filter" role="group" aria-label="Show one vertical"><button aria-pressed="true" data-f="">All</button>${has.map((q) => `<button aria-pressed="false" data-f="${q.id}">${bars([q.id])}${q.name}</button>`).join('')}</div>`)
  const set = (f) => {
    node.dataset.now = f
    node.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f))
    items.forEach((i) => { i.hidden = !!f && !i.dataset.v.split(' ').includes(f) })
  }
  node.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { set(b.dataset.f); settle(items.filter((i) => !i.hidden)) } })
  return { node, set, get now() { return node.dataset.now || '' } }
}
