import { courses, books, liveCourse, status } from '../data.js'
import { cta } from '../cta.js'
import { row, facts, head, link, arrow } from '../parts.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { setDay } from '../world.js'
import { el, reveal, words } from '../util.js'

export function coursesPage() {
  const now = liveCourse(), rest = courses.filter((c) => c !== now)
  setDay(now ? status(now).day : 14)
  const node = el(`<section class="page courses">
    <div class="open scene" data-art="steps"><div><h1>Courses</h1><p>Free and online, written by members of the club.</p></div>
      ${now ? `<div class="running" data-id="${now.id}"><div class="meta">${label(now.v)}<span>Running now, day ${status(now).day} of ${now.daily.days}</span></div><h2>${now.name}</h2><p>${now.about}</p>${facts(now.facts)}<div class="slot"></div>${link('#courses-' + now.id, 'See the full syllabus')}</div>` : ''}</div>
    <section class="band paper library">${head(now ? 'Start any time' : 'All courses')}<ul class="rows">${rest.map(row).join('')}</ul></section>
    <section class="band">${head('Free resources', 'Reading lists, books and case prompts.')}
      <ul class="tiles">${books.map((b) => `<li><a href="${b.url}" target="_blank" rel="noopener"><h3>${b.name}</h3><span>${b.about}</span>${arrow}</a></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const list = node.querySelector('.library .rows')
  node.querySelector('.library .head').append(filter(() => [...list.children]))
  let call, seen
  return {
    node, source: (id) => node.querySelector(`[data-id="${id}"]`),
    mount() {
      if (now) { call = cta(now); node.querySelector('.slot').replaceWith(call.node); call.start() }
      words(node.querySelector('h1'), 0.1); seen = reveal(node, '.open > div:first-child p, .running > *, .head, .rows > li, .tiles > li, .foot > *')
    },
    destroy() { call?.stop(); seen?.disconnect() },
  }
}
