// One vertical, on its own: what it does, then its events, courses and projects, kept apart.
import { verticals, events, courses, projects, C } from '../data.js'
import { grid } from '../grid.js'
import { card, row, drawCards } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal } from '../util.js'

export function vertical(ctx, id) {
  const v = verticals.find((q) => q.id === id), mine = (list) => list.filter((q) => q.v.includes(id))
  const ev = mine(events), co = mine(courses), pr = mine(projects)
  const node = el(`<section class="page vertical">
    <div class="lead" data-on="${v.on}" style="--c:${v.bg};--on:${v.on}"><canvas aria-hidden="true"></canvas><div class="lead-words"><a class="back" href="#team">All verticals</a><h1>${v.name}</h1><p>${v.about}</p></div></div>
    <section class="band" data-on="${C.ink}"><div class="head"><h2>What we work on</h2></div><ul class="work">${v.work.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></section>
    ${v.people.length ? `<section class="band" data-on="${C.ink}"><div class="head"><h2>People</h2></div><ul class="people">${v.people.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></section>` : ''}
    ${ev.length ? `<section class="band line" data-on="${C.ink}"><div class="head"><h2>Events</h2><p>What ${v.name} runs or takes part in.</p></div><ul class="cards">${ev.map(card).join('')}</ul></section>` : ''}
    ${co.length ? `<section class="band green" data-on="${C.ink}"><div class="head"><h2>Courses</h2><p>Free, and open to anyone.</p></div><ul class="rows">${co.map(row).join('')}</ul></section>` : ''}
    ${pr.length ? `<section class="band" data-on="${C.ink}"><div class="head"><h2>Projects</h2><p>Code you can read and reuse on GitHub.</p></div><ul class="work">${pr.map((p) => `<li><a href="${p.url}" target="_blank" rel="noopener"><h3>${p.name}</h3><p>${p.about}</p><span class="more">View the code</span></a></li>`).join('')}</ul></section>` : ''}
    ${foot()}</section>`)
  const cv = node.querySelector('.lead canvas')
  let art, arts = [], seen
  return {
    node, id, bg: v.bg, title: v.name,
    mount() {
      art = grid(cv, v, { area: () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.5, 92, w * 0.5, h - 92 - 50] : [0, 76, w, 250] } })
      arts = drawCards(node, events); seen = reveal(node, '.lead-words > *, .head > *, .work > li, .people > li, .cards > li, .rows > li')
    },
    enter() {},
    destroy() { art.destroy(); arts.forEach((a) => a.destroy()); seen?.disconnect() },
  }
}
