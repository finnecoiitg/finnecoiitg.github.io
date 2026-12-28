import { verticals, events, courses, projects } from '../data.js'
import { pictures, arrow } from '../parts.js'
import { foot } from '../foot.js'
import { el, reveal, words } from '../util.js'

const count = (list, id, w) => { const n = list.filter((q) => q.v.includes(id)).length; return n ? `<span>${n} ${w}${n === 1 ? '' : 's'}</span>` : '' }
export function team() {
  const node = el(`<section class="page team"><div class="open scene" data-art="four"><div><h1>Team</h1><p>FEC works in four verticals. Pick one to see what it does, what it runs and what it has built.</p></div></div>
    <ul class="band squads">${verticals.map((v) => `<li><a class="squad" data-id="${v.id}" href="#team-${v.id}"><div class="pic"><canvas data-art="${v.art}" aria-hidden="true"></canvas></div>
      <div><h2>${v.name}</h2><p>${v.about}</p><div class="counts">${count(events, v.id, 'event')}${count(courses, v.id, 'course')}${count(projects, v.id, 'project')}</div></div>${arrow}</a></li>`).join('')}</ul>${foot()}</section>`)
  let pics, seen
  return {
    node, source: (id) => node.querySelector(`.squad[data-id="${id}"]`),
    mount() { pics = pictures(node); words(node.querySelector('h1'), 0.1); seen = reveal(node, '.open p, .squads > li, .foot > *') },
    destroy() { pics.destroy(); seen?.disconnect() },
  }
}
