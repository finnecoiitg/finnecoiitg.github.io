// One vertical per row. Its name is the link to its page.
import { verticals } from '../data.js'
import { draw, lead, arrow } from '../parts.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

export function team() {
  const node = el(`<section class="page team">${lead('four', '<h1>Team</h1><p>FEC works in five verticals. Choose one to see its work.</p>')}
    ${verticals.map((v) => lead(v.art, `<h2><a class="name" href="#team-${v.id}">${v.name}&nbsp;${arrow}</a></h2><p>${v.about}</p>`, 'half')).join('')}${foot()}</section>`)
  let figs
  return { node, mount(kept) { figs = draw(node, null, !!kept) }, destroy() { figs.destroy() } }
}
