// Four panels. Each one opens into that vertical's own page.
import { verticals, events, courses, C } from '../data.js'
import { drawCards } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal } from '../util.js'

const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
export function team() {
  const node = el(`<section class="page team-page"><div class="top" data-on="${C.ink}"><h1>Team</h1><p>FEC works in four verticals. Pick one to see what it does, what it runs, and what it has built.</p></div>
    <ul class="panels">${verticals.map((v) => `<li><a class="panel" data-id="${v.id}" data-on="${v.on}" href="#team-${v.id}" style="--c:${v.bg};--on:${v.on}"><canvas data-art="${v.id}" aria-hidden="true"></canvas>
      <div><h2>${v.name}</h2><p>${v.about}</p><span class="panel-count">${count(events.filter((e) => e.v.includes(v.id)).length, 'event')}, ${count(courses.filter((c) => c.v.includes(v.id)).length, 'course')}</span></div></a></li>`).join('')}</ul>${foot()}</section>`)
  let arts = [], seen
  return {
    node, bg: C.white,
    source: (id) => node.querySelector(`.panel[data-id="${id}"]`),
    mount() { arts = drawCards(node, verticals, { density: 30 }); seen = reveal(node, '.top > *, .panel > div > *') },
    enter() {},
    destroy() { arts.forEach((a) => a.destroy()); seen?.disconnect() },
  }
}
