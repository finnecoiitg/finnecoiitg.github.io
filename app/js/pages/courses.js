import { courses, books, posts, liveCourse, status } from '../data.js'
import { cta } from '../cta.js'
import { course, tile, head, link } from '../parts.js'
import { filter } from '../vertical.js'
import { foot } from '../foot.js'
import { setDay } from '../world.js'
import { el, reveal, words } from '../util.js'

export function coursesPage() {
  const now = liveCourse(), rest = courses.filter((c) => c !== now); setDay(now ? status(now).day : 14)
  const node = el(`<section class="page courses">
    <div class="lead scene" data-art="books"><div data-scrub><h1>Courses</h1><p>Free and online, written by members of the club. Every course starts from the basics.</p></div></div>
    ${now ? `<div class="lead scene" data-art="${now.art}" data-id="${now.id}"><div data-scrub><p class="kicker">Running now, day ${status(now).day} of ${now.daily.days}</p><h2>${now.name}</h2><p>${now.about}</p><div class="slot"></div>${link('#courses-' + now.id, 'See the full syllabus')}</div></div>` : ''}
    <section class="band library">${head(now ? 'Start any time' : 'All courses')}<ul class="cards">${rest.map(course).join('')}</ul></section>
    <section class="band">${head('Free resources', 'Reading lists, books and case prompts.')}<ul class="cards three">${books.map((b) => tile(b.url, b.name, b.about)).join('')}</ul></section>
    <section class="band">${head('From our blog')}<ul class="cards">${posts.map((p) => tile(p.url, p.name, p.date)).join('')}</ul></section>
    ${foot()}</section>`)
  const list = node.querySelector('.library .cards'); let call, seen
  node.querySelector('.library .head').append(filter(() => [...list.children]))
  return {
    node, source: (id) => node.querySelector(`.card[data-id="${id}"]`),
    mount() { if (now) { call = cta(now); node.querySelector('.slot').replaceWith(call.node); call.start() } words(node.querySelector('h1'), 0.1); seen = reveal(node, '.lead > div > :not(h1), .head h2, .head p, .head .filter, .sides h2, .cards > li, .foot h2, .foot .btn, .foot-line') },
    destroy() { call?.stop(); seen?.disconnect() },
  }
}
