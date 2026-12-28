// One vertical per screen, each with its own formation.
import { verticals, events, courses, projects } from '../data.js'
import { link } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal, words } from '../util.js'

const count = (list, id, w) => { const n = list.filter((q) => q.v.includes(id)).length; return n ? `<span>${n} ${w}${n === 1 ? '' : 's'}</span>` : '' }
export function team() {
  const node = el(`<section class="page team"><div class="lead scene" data-art="four"><div data-scrub><h1>Team</h1><p>FEC works in four verticals. Scroll to meet each one.</p></div></div>
    ${verticals.map((v) => `<div class="lead scene" data-art="${v.art}" id="v-${v.id}"><div data-scrub><h2>${v.name}</h2><p>${v.about}</p><div class="counts">${count(events, v.id, 'event')}${count(courses, v.id, 'course')}${count(projects, v.id, 'project')}</div>${link('#team-' + v.id, 'Go to ' + v.name)}</div></div>`).join('')}${foot()}</section>`)
  let seen
  return { node, mount() { words(node.querySelector('h1'), 0.1); seen = reveal(node, '.lead > div > :not(h1), .foot h2, .foot .btn, .foot-line') }, destroy() { seen?.disconnect() } }
}
