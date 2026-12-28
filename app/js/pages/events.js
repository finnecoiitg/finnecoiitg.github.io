import { events, status } from '../data.js'
import { cta } from '../cta.js'
import { card, pictures, facts, head, link } from '../parts.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reveal, words } from '../util.js'

export function eventsPage() {
  const live = events.filter((e) => status(e).state !== 'closed'), past = events.filter((e) => status(e).state === 'closed')
  const node = el(`<section class="page events">
    <div class="lead scene" data-art="trophy"><div data-scrub><h1>Events</h1><p>National competitions, hackathons and workshops. Students from other colleges can enter too.</p></div></div>
    ${live.map((e) => `<div class="lead scene" data-id="${e.id}" data-art="${e.art}"><div data-scrub><p class="kicker">Coming next</p><h2>${e.name} ${e.year}</h2><p>${e.about}</p>${facts(e.facts)}<div class="slot"></div>${link('#events-' + e.id, 'Full details')}</div></div>`).join('')}
    <section class="band past">${head('Past events')}<ul class="cards">${past.map(card).join('')}</ul></section>
    ${foot()}</section>`)
  const calls = [], list = node.querySelector('.cards'); let pics, seen
  node.querySelector('.past .head').append(filter(() => [...list.children]))
  return {
    node, source: (id) => node.querySelector(`.card[data-id="${id}"]`),
    mount() {
      live.forEach((e) => { const c = cta(e); node.querySelector(`.lead[data-id="${e.id}"] .slot`).replaceWith(c.node); c.start(); calls.push(c) })
      pics = pictures(node); words(node.querySelector('h1'), 0.1); seen = reveal(node, '.lead > div > :not(h1), .head h2, .head p, .head .filter, .sides h2, .cards > li, .foot h2, .foot .btn, .foot-line')
    },
    destroy() { calls.forEach((c) => c.stop()); pics.destroy(); seen?.disconnect() },
  }
}
