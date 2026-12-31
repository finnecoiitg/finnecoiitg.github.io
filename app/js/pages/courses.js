import { courses, books, posts, liveCourse, status } from '../data.js'
import { cta } from '../cta.js'
import { course, tile, head, link, lead, draw } from '../parts.js'
import { filter } from '../vertical.js'
import { foot } from '../foot.js'
import { setDay } from '../world.js'
import { el } from '../util.js'

export function coursesPage() {
  const now = liveCourse(), rest = courses.filter((c) => c !== now); setDay(now ? status(now).day : 14)
  const node = el(`<section class="page courses">
    ${lead('books', '<h1>Courses</h1><p>Free and online, written by members of the club. Every course starts from the basics.</p>')}
    ${now ? lead('steps', `<p class="kicker">Running now, day ${status(now).day} of ${now.daily.days}</p><h2>${now.name}</h2><p>${now.about}</p><div class="slot"></div>${link('#courses-' + now.id, 'See the full syllabus')}`) : ''}
    <section class="band library">${head(now ? 'Start any time' : 'All courses')}<ul class="cards">${rest.map((c) => course(c)).join('')}</ul></section>
    <section class="band">${head('Free resources', 'Reading lists, books and case prompts.')}<ul class="cards three">${books.map((b) => tile(b.url, b.name, b.about)).join('')}</ul></section>
    <section class="band">${head('From our blog')}<ul class="cards">${posts.map((p) => tile(p.url, p.name, p.date)).join('')}</ul></section>
    ${foot()}</section>`)
  const call = now && cta(now), sort = filter([...node.querySelectorAll('.library .cards > li')]); let figs
  node.querySelector('.library .head').append(sort.node)
  return {
    node, keep: () => ({ filter: sort.now }),
    mount(kept) { if (kept?.filter) sort.set(kept.filter); if (call) { node.querySelector('.slot').replaceWith(call.node); call.start() } figs = draw(node, null, !!kept) },
    destroy() { call?.stop(); figs.destroy() },
  }
}
