import gsap from '../vendor/gsap/index.js'
import { events, courses, verticals, projects } from './data.js'
import { markSVG } from './logo.js'
import { world } from './world.js'
import { scenes } from './scenes.js'
import { glide } from './glide.js'
import { reveal, reduced } from './util.js'
import { home } from './pages/home.js'
import { team } from './pages/team.js'
import { vertical } from './pages/vertical.js'
import { eventsPage } from './pages/events.js'
import { detail } from './pages/detail.js'
import { coursesPage } from './pages/courses.js'
import { projectsPage } from './pages/projects.js'

const stage = document.getElementById('stage'), bar = document.querySelector('.bar'), menu = document.querySelector('.menu')
document.querySelector('.bar-logo').innerHTML = markSVG
const make = { home, team, vertical, events: eventsPage, event: detail('event'), courses: coursesPage, course: detail('course'), projects: projectsPage }
const parent = { vertical: 'team', event: 'events', course: 'courses' }
const titles = { home: 'Finance and Economics Club, IIT Guwahati', team: 'Team · FEC', events: 'Events · FEC', courses: 'Courses · FEC', projects: 'Projects · FEC' }
const ctx = { scenes: null, rescene() { ctx.scenes?.stop(); ctx.scenes = scenes(page.node); ctx.scenes.sync() } }
let page, name, busy = true, listTop = 0, unglide

function parse() { // #team, #team-quant, #events, #events-quantstorm-2026, #courses-blockbase, #projects-pair-trading
  const [, a, b] = location.hash.match(/^#([a-z]+)(?:-(.+))?$/) || []
  const has = (list) => list.some((q) => q.id === b)
  if (a === 'events' && has(events)) return { name: 'event', id: b }
  if (a === 'courses' && has(courses)) return { name: 'course', id: b }
  if (a === 'team' && has(verticals)) return { name: 'vertical', id: b }
  if (a === 'projects') return { name: a, id: has(projects) ? b : undefined }
  return ['team', 'events', 'courses'].includes(a) ? { name: a } : { name: 'home' }
}

function mount(to) {
  unglide?.(); page?.destroy(); stage.replaceChildren(); page = null
  const next = make[to.name](ctx, to.id)
  stage.append(next.node); page = next; name = to.name; unglide = glide(next.node)
  if (titles[name]) document.title = titles[name]
  if (next.title) document.title = next.title + ' · FEC'
  next.mount(); ctx.rescene()
  next.node.addEventListener('scroll', () => {
    bar.classList.toggle('solid', next.node.scrollTop > 60)
  }, { passive: true })
  bar.classList.remove('solid')
  bar.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + (parent[name] || name))); here()
}

const here = () => { const a = bar.querySelector('nav a[aria-current]'), i = bar.querySelector('.here'); i.style.width = a.offsetWidth + 'px'; i.style.transform = `translateX(${a.offsetLeft}px)` } // the light behind the current page's link slides across
const wait = (s) => new Promise((r) => setTimeout(r, reduced ? 0 : s * 1000))
const box = ({ left, top, width, height }) => ({ left, top, width, height })
const whole = () => ({ left: 0, top: 0, width: innerWidth, height: innerHeight })
async function grow(from, to, card) { // a card opens into its own page with its picture, and folds back
  const n = document.createElement('div'), pic = card.querySelector('canvas[data-done]'); n.className = 'grow'
  if (pic) { const c = pic.cloneNode(); c.getContext('2d').drawImage(pic, 0, 0); n.append(c) }
  document.body.append(n)
  await gsap.fromTo(n, box(from), { ...box(to), duration: reduced ? 0.01 : 0.7, ease: 'expo.inOut' })
  return () => gsap.to(n, { opacity: 0, duration: reduced ? 0 : 0.45, onComplete: () => n.remove() })
}

async function go() {
  if (busy) return
  const to = parse()
  if (to.name === name && to.id === page.id) return
  busy = true; setMenu(false)
  try {
    if (to.name === name && page.swap) await page.swap(to.id)
    else if (parent[to.name] === name && page.source?.(to.id)) {
      listTop = page.node.scrollTop
      const card = page.source(to.id), done = await grow(card.getBoundingClientRect(), whole(), card)
      mount(to); done()
    } else if (parent[name] === to.name && name !== 'vertical') {
      const id = page.id
      reveal.off = true; mount(to); reveal.off = false
      page.node.scrollTop = listTop; listTop = 0
      const from = page.source(id) || page.node.querySelector(`[data-id="${id}"]`)
      let r = from.getBoundingClientRect()
      if (r.top > innerHeight - 40 || r.bottom < 40) { from.scrollIntoView({ block: 'center' }); r = from.getBoundingClientRect() }
      ctx.scenes.sync(); (await grow(whole(), r, from))()
    } else if (to.name === 'vertical' && name === 'team' || name === 'vertical' && to.name === 'team') { // the same formation stays on screen
      const id = to.id || page.id; await gsap.to(stage, { opacity: 0, duration: reduced ? 0 : 0.35 }); mount(to)
      if (to.name === 'team') { page.node.querySelector('#v-' + id)?.scrollIntoView(); ctx.scenes.sync() }
      gsap.to(stage, { opacity: 1, duration: reduced ? 0 : 0.6 })
    } else { // the page clears, the bars gather into the FEC mark, then fly to the next page's formation
      await gsap.to(stage, { opacity: 0, duration: reduced ? 0 : 0.3, ease: 'power2.in' })
      world.dim(0); world.turn(0); world.lift(0); world.show('logo', { middle: true, time: 1 })
      await wait(1.15)
      mount(to)
      gsap.to(stage, { opacity: 1, duration: reduced ? 0 : 0.35 })
    }
  } finally { busy = false }
  go() // catch up if the address changed mid-move
}

const setMenu = (on) => { document.body.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu' }
menu.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')))
bar.querySelector('nav').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })
addEventListener('hashchange', go); addEventListener('resize', here); document.fonts.ready.then(here)

mount(parse()); busy = false
