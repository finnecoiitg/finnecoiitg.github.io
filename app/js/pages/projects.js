// Every project sits beside a small working model of its idea.
import { projects } from '../data.js'
import { label, filter } from '../vertical.js'
import { link, lead, draw } from '../parts.js'
import { demo } from '../demos.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

export function projectsPage(id) {
  const node = el(`<section class="page projects">
    ${lead('laptop', '<h1>Projects</h1><p>Built by our members, with the code open to read. Each one has a small model to play with, running on made-up prices.</p>')}
    <section class="band"><div class="head"></div><ul class="works">${projects.map((p) => `<li class="feature" data-v="${p.v.join(' ')}" id="p-${p.id}">${p.demo ? '<div class="demo"></div>' : ''}
      <div><div class="meta">${label(p.v)}</div><h2>${p.name}</h2><p>${p.about}</p>${link(p.url, 'Read the code')}</div></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const list = [...node.querySelectorAll('.works > li')], sort = filter(list), demos = []; let figs
  node.querySelector('.head').append(sort.node)
  return {
    node, keep: () => ({ filter: sort.now }),
    mount(kept) {
      if (kept?.filter) sort.set(kept.filter)
      projects.forEach((p, i) => p.demo && demos.push(demo(p.demo, list[i].querySelector('.demo')))); figs = draw(node, null, !!kept)
      if (id && !kept) node.querySelector('#p-' + id).scrollIntoView({ block: 'center' })
    },
    destroy() { demos.forEach((d) => d.destroy()); figs.destroy() },
  }
}
