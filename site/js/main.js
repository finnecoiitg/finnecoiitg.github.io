import gsap from '../vendor/gsap/index.js'
import { events, courses, verticals, projects } from './data.js'
import { markSVG } from './logo.js'
import { world } from './world.js'
import { scenes } from './scenes.js'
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
const ctx = { scenes: null, rescene() { ctx.scenes = scenes(page.node); ctx.scenes.sync() } }
let page, name, busy = true, listTop = 0, last = 0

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
  page?.destroy(); stage.replaceChildren(); page = null
  const next = make[to.name](ctx, to.id)
  stage.append(next.node); page = next; name = to.name; last = 0
  if (titles[name]) document.title = titles[name]
  if (next.title) document.title = next.title + ' · FEC'
  next.mount(); ctx.rescene()
  next.node.addEventListener('scroll', () => {
    const y = next.node.scrollTop
    bar.classList.toggle('solid', y > 60)
    if (Math.abs(y - last) > 6) { bar.classList.toggle('away', y > last && y > 120); last = y }
  }, { passive: true })
  bar.classList.remove('away', 'solid')
  bar.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + (parent[name] || name)))
}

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
    else if (parent[to.name] === name) {
      listTop = page.node.scrollTop
      const card = page.source(to.id), done = await grow(card.getBoundingClientRect(), whole(), card)
      mount(to); done()
    } else if (parent[name] === to.name) {
      const id = page.id
      reveal.off = true; mount(to); reveal.off = false
      page.node.scrollTop = listTop; listTop = 0
      const from = page.source(id)
      let r = from.getBoundingClientRect()
      if (r.top > innerHeight - 40 || r.bottom < 40) { from.scrollIntoView({ block: 'center' }); r = from.getBoundingClientRect() }
      last = page.node.scrollTop // so the menu does not take this for scrolling down
      ctx.scenes.sync(); (await grow(whole(), r, from))()
    } else { // the page clears, the landscape gathers into the FEC mark, then re-forms for the next page
      await gsap.to(stage, { opacity: 0, duration: reduced ? 0 : 0.3, ease: 'power2.in' })
      world.on(true); world.show('logo'); world.place('middle', 0.8, 'expo.out')
      await wait(0.85)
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
addEventListener('hashchange', go)

world.show('logo')
mount(parse()); busy = false
