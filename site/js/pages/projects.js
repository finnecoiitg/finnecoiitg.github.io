// Every project sits beside a small working model of its idea.
import { projects } from '../data.js'
import { label, filter } from '../vertical.js'
import { link } from '../parts.js'
import { demo } from '../demos.js'
import { foot } from '../foot.js'
import { el, reveal, words, reduced } from '../util.js'

export function projectsPage(ctx, id) {
  const node = el(`<section class="page projects">
    <div class="open scene" data-art="walks"><div><h1>Projects</h1><p>Built by our members, with the code open for anyone to read. The models below run in your browser on made-up prices, so go ahead and break them.</p></div></div>
    <section class="band"><div class="head"></div><ul class="works">${projects.map((p) => `<li data-v="${p.v.join(' ')}" id="p-${p.id}"><div class="demo"></div>
      <div class="works-words"><div class="meta">${label(p.v)}<span>${p.tag}</span></div><h2>${p.name}</h2><p>${p.about}</p>${link(p.url, 'Read the code')}</div></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const list = node.querySelector('.works'), demos = []
  let seen
  node.querySelector('.head').append(filter(() => [...list.children]))
  const show = (q, smooth) => node.querySelector('#p-' + q)?.scrollIntoView({ block: 'center', behavior: smooth && !reduced ? 'smooth' : 'auto' })
  return {
    node, id,
    mount() {
      projects.forEach((p, i) => p.demo && demos.push(demo(p.demo, list.children[i].querySelector('.demo'))))
      words(node.querySelector('h1'), 0.1); seen = reveal(node, '.open p, .works > li, .foot > *')
      if (id) show(id)
    },
    swap(q) { this.id = q; if (q) show(q, true); else node.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }) },
    destroy() { demos.forEach((d) => d.destroy()); seen?.disconnect() },
  }
}
