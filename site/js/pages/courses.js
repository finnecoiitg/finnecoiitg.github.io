import gsap from '../../vendor/gsap/index.js'
import { courses, books, liveCourse, C } from '../data.js'
import { cta } from '../cta.js'
import { row, facts } from '../parts.js'
import { days } from '../days.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reduced, reveal } from '../util.js'

export function coursesPage() {
  const now = liveCourse(), rest = courses.filter((c) => c !== now)
  const node = el(`<section class="page courses">
    <div class="top" data-on="${C.ink}"><h1>Courses</h1><p>Free and online, written by members of the club. Work through one day by day, or start with the free resources at the end of this page.</p></div>
    ${now ? `<div class="running" data-id="${now.id}" data-on="${C.white}"><div class="running-words"><div><p class="tag">Running now</p><h2>${now.name}</h2>${label(now.v)}</div><div><p>${now.about}</p>${facts(now.facts)}<a class="more" href="#courses-${now.id}">See the full syllabus</a></div></div>${days(now)}</div>` : ''}
    <section class="band library" data-on="${C.ink}"><div class="head"><h2>${now ? 'Start any time' : 'All courses'}</h2></div><ul class="rows">${rest.map(row).join('')}</ul></section>
    <section class="shelf-wrap" data-on="${C.ink}"><div class="head"><h2>Free resources</h2><p>Reading lists, books and case prompts. Pick one off the shelf.</p></div>
      <ul class="shelf">${books.map((b, i) => `<li class="book" style="--c:${b.bg};--on:${b.on};--w:${b.size[0]};--h:${b.size[1]}">
        <button aria-expanded="false" aria-controls="b${i}"><span>${b.name}</span></button>
        <div class="cover" id="b${i}" inert>${label(b.v)}<p class="cover-name">${b.name}</p><p>${b.about}</p><a class="btn" href="${b.url}" target="_blank" rel="noopener">Open</a></div></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const all = [...node.querySelectorAll('.book')], list = node.querySelector('.library .rows')
  node.querySelector('.library .head').append(filter(() => [...list.children]))
  const pick = (b) => all.forEach((o) => {
    const on = o === b && !o.classList.contains('open')
    o.classList.toggle('open', on)
    o.querySelector('button').setAttribute('aria-expanded', on); o.querySelector('.cover').inert = !on
  })
  all.forEach((b) => b.querySelector('button').addEventListener('click', () => pick(b)))
  const keys = (e) => { if (e.key === 'Escape') pick(null) }
  let call, io, seen
  return {
    node, bg: C.white,
    source: (id) => node.querySelector(`[data-id="${id}"]`),
    mount() {
      if (now) { call = cta(now); node.querySelector('.running .more').before(call.node); call.start() }
      addEventListener('keydown', keys)
      seen = reveal(node, '.top > *, .running-words > *, .days, .head > *, .rows > li')
      if (reduced) return
      gsap.set(all, { yPercent: 115 })
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        gsap.fromTo(all, { yPercent: 115, rotation: () => gsap.utils.random(-9, 9) }, { yPercent: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform' })
      }, { root: node, threshold: 0.2 })
      io.observe(node.querySelector('.shelf'))
    },
    enter() {},
    destroy() { removeEventListener('keydown', keys); call?.stop(); io?.disconnect(); seen?.disconnect() },
  }
}
