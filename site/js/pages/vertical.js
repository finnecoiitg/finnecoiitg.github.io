// One vertical, on its own: what it does, then its events, courses and projects, kept apart.
import { verticals, events, courses, projects } from '../data.js'
import { card, row, pictures, head, arrow } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal, words } from '../util.js'

const two = (list) => `<ul class="work">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>`
export function vertical(ctx, id) {
  const v = verticals.find((q) => q.id === id), mine = (list) => list.filter((q) => q.v.includes(id))
  const ev = mine(events), co = mine(courses), pr = mine(projects)
  const node = el(`<section class="page vertical">
    <div class="lead scene" data-art="${v.art}"><div><a class="back" href="#team">All verticals</a><h1>${v.name}</h1><p>${v.about}</p></div></div>
    <section class="band paper">${head('What we work on')}${two(v.work)}</section>
    ${v.people.length ? `<section class="band">${head('People')}${two(v.people)}</section>` : ''}
    ${ev.length ? `<section class="band">${head('Events')}<ul class="cards">${ev.map(card).join('')}</ul></section>` : ''}
    ${co.length ? `<section class="band paper">${head('Courses', 'Free, and open to anyone.')}<ul class="rows">${co.map(row).join('')}</ul></section>` : ''}
    ${pr.length ? `<section class="band">${head('Projects', 'Each has a small model you can play with.')}<ul class="tiles">${pr.map((p) => `<li><a href="#projects-${p.id}"><h3>${p.name}</h3><span>${p.tag}</span>${arrow}</a></li>`).join('')}</ul></section>` : ''}
    ${foot()}</section>`)
  let pics, seen
  return {
    node, id, title: v.name,
    mount() { pics = pictures(node); words(node.querySelector('h1'), 0.1); seen = reveal(node, '.lead p, .lead .back, .head, .work > li, .cards > li, .rows > li, .tiles > li, .foot > *') },
    destroy() { pics.destroy(); seen?.disconnect() },
  }
}
