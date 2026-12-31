import { events, status } from '../data.js'
import { cta } from '../cta.js'
import { card, draw, facts, head, link, lead } from '../parts.js'
import { filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

export function eventsPage() {
  const live = events.filter((e) => status(e).state !== 'closed'), past = events.filter((e) => status(e).state === 'closed')
  const node = el(`<section class="page events">
    ${lead('trophy', '<h1>Events</h1><p>National competitions, hackathons and workshops. Students from other colleges can enter too.</p>')}
    ${live.map((e) => lead(e.art, `<p class="kicker">Coming next</p><h2>${e.name} ${e.year}</h2><p>${e.about}</p>${facts(e.facts)}<div class="slot" data-id="${e.id}"></div>${link('#events-' + e.id, 'Full details')}`, '', e.photo)).join('')}
    <section class="band past">${head('Past events')}<ul class="cards">${past.map((e) => card(e)).join('')}</ul></section>
    ${foot()}</section>`)
  const calls = live.map(cta), sort = filter([...node.querySelectorAll('.past .cards > li')]); let figs
  node.querySelector('.past .head').append(sort.node)
  return {
    node, keep: () => ({ filter: sort.now }),
    mount(kept) { if (kept?.filter) sort.set(kept.filter); live.forEach((e, i) => { node.querySelector(`.slot[data-id="${e.id}"]`).replaceWith(calls[i].node); calls[i].start() }); figs = draw(node, null, !!kept) },
    destroy() { calls.forEach((c) => c.stop()); figs.destroy() },
  }
}
