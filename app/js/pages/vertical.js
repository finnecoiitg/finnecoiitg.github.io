// One vertical, on its own: what it does, then its events, courses and projects, kept apart.
import { verticals, events, courses, projects, posts, social } from '../data.js'
import { card, course, tile, draw, head, lead } from '../parts.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

const two = (list) => `<ul class="work">${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul>`
export function vertical(id) {
  const v = verticals.find((q) => q.id === id), mine = (list) => list.filter((q) => q.v.includes(id)), ev = mine(events), co = mine(courses), pr = mine(projects), own = [id]
  const node = el(`<section class="page vertical">
    ${lead(v.art, `<h1>${v.name}</h1><p>${v.about}</p>`)}
    <section class="band">${head('What we work on')}${two(v.work)}</section>
    ${v.people.length ? `<section class="band">${head('People')}${two(v.people)}</section>` : ''}
    ${id === 'content' ? `<section class="band">${head('From our blog')}<ul class="cards">${posts.map((p) => tile(p.url, p.name, p.date)).join('')}</ul></section>
    <section class="band">${head('Follow the club')}<ul class="cards">${social.map(([n, u]) => tile(u, n, new URL(u).hostname.replace('www.', ''))).join('')}</ul></section>` : ''}
    ${ev.length ? `<section class="band">${head('Events')}<ul class="cards">${ev.map((e) => card(e, own)).join('')}</ul></section>` : ''}
    ${co.length ? `<section class="band">${head('Courses', 'Free, and open to anyone.')}<ul class="cards">${co.map((c) => course(c, own)).join('')}</ul></section>` : ''}
    ${pr.length ? `<section class="band">${head('Projects', 'Each has a small model you can play with.')}<ul class="cards three">${pr.map((p) => tile('#projects-' + p.id, p.name, p.tag)).join('')}</ul></section>` : ''}
    ${foot()}</section>`)
  let figs
  return { node, title: v.name, mount(kept) { figs = draw(node, null, !!kept) }, destroy() { figs.destroy() } }
}
