import gsap from '../../vendor/gsap/index.js'
import { courses, books, liveCourse, status, C } from '../data.js'
import { cta } from '../cta.js'
import { label, filter } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reduced } from '../util.js'

export function coursesPage() {
  const now = liveCourse(), rest = courses.filter((c) => c !== now)
  const node = el(`<section class="page courses">
    ${now ? `<div class="running" data-on="${C.white}"><div>${label(now.v)}<h1>${now.name}</h1><p>${now.line}</p></div>
      <ol class="days" aria-label="Day ${status(now).day} of ${now.daily.days}">${Array.from({ length: now.daily.days }, (_, i) => `<li>${i + 1}</li>`).join('')}</ol></div>` : ''}
    <div class="library" data-on="${C.ink}"><div class="list-head"><h2>${now ? 'All other courses' : 'Courses'}</h2></div>
      <ul>${rest.map((c) => `<li data-v="${c.v.join(' ')}"><details><summary><span class="course-name">${c.name}</span>${label(c.v)}<span class="course-length">${c.length}</span><i class="plus" aria-hidden="true"></i></summary>
        <div class="course-body"><p>${c.line}</p>${c.url ? `<a class="btn" href="${c.url}" target="_blank" rel="noopener">Start learning</a>` : '<p>No dates yet</p>'}</div></details></li>`).join('')}</ul></div>
    <div class="shelf-wrap" data-on="${C.ink}"><h2>Take one. They’re free.</h2>
      <ul class="shelf">${books.map((b, i) => `<li class="book" data-v="${b.v.join(' ')}" style="--c:${b.bg};--on:${b.on};--w:${b.size[0]};--h:${b.size[1]}">
        <button aria-expanded="false" aria-controls="b${i}"><span>${b.name}</span></button>
        <div class="cover" id="b${i}" inert>${label(b.v)}<p class="cover-name">${b.name}</p><p>${b.kind}</p><a class="btn" href="${b.url}" target="_blank" rel="noopener">Open</a></div></li>`).join('')}</ul></div>
    ${foot()}</section>`)
  const all = [...node.querySelectorAll('.book')], shelf = node.querySelector('.shelf'), days = [...node.querySelectorAll('.days li')]
  node.querySelector('.list-head').append(filter(() => [...node.querySelectorAll('.library li, .book')]))

  node.querySelectorAll('details').forEach((d) => { // opens and closes with movement
    const body = d.querySelector('.course-body')
    d.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault()
      const opening = !d.classList.contains('open')
      d.classList.toggle('open', opening)
      if (opening) d.open = true
      gsap.to(body, { height: opening ? 'auto' : 0, duration: reduced ? 0 : 0.55, ease: 'expo.out', overwrite: true, onComplete: () => { if (!opening) d.open = false } })
    })
  })
  const pick = (b) => all.forEach((o) => {
    const on = o === b && !o.classList.contains('open')
    o.classList.toggle('open', on)
    o.querySelector('button').setAttribute('aria-expanded', on); o.querySelector('.cover').inert = !on
  })
  all.forEach((b) => b.querySelector('button').addEventListener('click', () => pick(b)))
  const keys = (e) => { if (e.key === 'Escape') pick(null) }
  const mark = () => { const d = status(now).day; days.forEach((n, i) => { n.classList.toggle('done', i < d); n.classList.toggle('today', i === d - 1) }) }
  let call, io
  return {
    node, bg: now ? C.ink : C.white,
    mount() {
      gsap.set(node.querySelectorAll('.course-body'), { height: 0 })
      if (now) { call = cta(now); node.querySelector('.running > div').append(call.node); call.start(); mark() }
      addEventListener('keydown', keys)
      if (reduced) return
      gsap.set(all, { yPercent: 115 })
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        gsap.fromTo(all, { yPercent: 115, rotation: () => gsap.utils.random(-9, 9) }, { yPercent: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform' })
      }, { root: node, threshold: 0.25 })
      io.observe(shelf)
    },
    enter() {
      if (reduced || !now) return
      gsap.from(node.querySelectorAll('.running > div > *'), { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.5 })
      gsap.from(days, { scaleY: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04, delay: 0.6, clearProps: 'transform' })
    },
    destroy() { removeEventListener('keydown', keys); call?.stop(); io?.disconnect() },
  }
}
