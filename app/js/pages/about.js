import { intro, proud, facts4 } from '../data.js'
import { draw, lead, link } from '../parts.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

export function about() {
  const node = el(`<section class="page about">
    ${lead('logo', `<h1>About the club</h1><p>${intro}</p>`)}
    <section class="band"><dl class="numbers">${facts4.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></section>
    ${proud.map((p) => lead(p.art, `<h2>${p.big}</h2><p class="say">${p.text}</p><p class="small">${p.small}</p>${p.link ? link(...p.link) : ''}`, 'half')).join('')}
    ${foot()}</section>`)
  let figs
  return { node, mount(kept) { figs = draw(node, null, !!kept) }, destroy() { figs.destroy() } }
}
