// One vertical, on its own: what it does, then its events, courses and projects, kept apart.
import { verticals, events, courses, projects } from '../data.js'
import { card, course, tile, pictures, head } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal, words } from '../util.js'

const two = (list) => `<ul class="work">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>`
export function vertical(ctx, id) {
  const v = verticals.find((q) => q.id === id), mine = (list) => list.filter((q) => q.v.includes(id)), ev = mine(events), co = mine(courses), pr = mine(projects)
  const node = el(`<section class="page vertical">
    <div class="lead scene" data-art="${v.art}"><div data-scrub><a class="back" href="#team">All verticals</a><h1>${v.name}</h1><p>${v.about}</p></div></div>
    <section class="band">${head('What we work on')}${two(v.work)}</section>
    ${v.people.length ? `<section class="band">${head('People')}${two(v.people)}</section>` : ''}
    ${ev.length ? `<section class="band">${head('Events')}<ul class="cards">${ev.map(card).join('')}</ul></section>` : ''}
    ${co.length ? `<section class="band">${head('Courses', 'Free, and open to anyone.')}<ul class="cards">${co.map(course).join('')}</ul></section>` : ''}
    ${pr.length ? `<section class="band">${head('Projects', 'Each has a small model you can play with.')}<ul class="cards three">${pr.map((p) => tile('#projects-' + p.id, p.name, p.tag)).join('')}</ul></section>` : ''}
    ${foot()}</section>`)
  let pics, seen
  return { node, id, title: v.name, mount() { pics = pictures(node); words(node.querySelector('h1'), 0.1); seen = reveal(node, '.lead p, .lead .back, .head h2, .head p, .head .filter, .sides h2, .work > li, .cards > li, .foot h2, .foot .btn, .foot-line') }, destroy() { pics.destroy(); seen?.disconnect() } }
}
