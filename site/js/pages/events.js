import { events, status, C } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { card, drawCards, facts } from '../parts.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reveal } from '../util.js'

export function eventsPage() {
  const live = events.filter((e) => status(e).state !== 'closed'), past = events.filter((e) => status(e).state === 'closed')
  const node = el(`<section class="page events">
    <div class="top" data-on="${C.ink}"><h1>Events</h1><p>We run national competitions, hackathons and workshops. Students from other colleges can enter too.</p></div>
    ${live.map((e) => `<div class="lead short" data-id="${e.id}" data-on="${e.on}" style="--c:${e.bg};--on:${e.on}"><canvas data-live="${e.id}" aria-hidden="true"></canvas><div class="lead-words">${label(e.v)}<h2>${e.name} ${e.year}</h2><p>${e.about}</p>${facts(e.facts)}<a class="more" href="#events-${e.id}">Full details</a></div></div>`).join('')}
    <section class="band past" data-on="${C.ink}"><div class="head"><h2>Past events</h2></div><ul class="cards">${past.map(card).join('')}</ul></section>
    ${foot()}</section>`)
  const calls = [], list = node.querySelector('.cards')
  let arts = [], seen
  node.querySelector('.past .head').append(filter(() => [...list.children]))
  return {
    node, bg: C.white,
    source: (id) => node.querySelector(`[data-id="${id}"]`),
    mount() {
      live.forEach((e) => {
        const t = node.querySelector(`.lead[data-id="${e.id}"]`), cv = t.querySelector('canvas'), c = cta(e)
        t.querySelector('.more').before(c.node); c.start(); calls.push(c)
        arts.push(grid(cv, e, { area: () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.5, 40, w * 0.5, h - 80] : [0, 20, w, 230] } }))
      })
      arts.push(...drawCards(node, events)); seen = reveal(node, '.top > *, .lead-words > *, .head > *, .cards > li')
    },
    enter() {},
    destroy() { calls.forEach((c) => c.stop()); arts.forEach((a) => a.destroy()); seen?.disconnect() },
  }
}
