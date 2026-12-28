import { events, verticals } from './data.js'
import { markSVG } from './logo.js'
import * as gate from './gate.js'
import { home } from './pages/home.js'
import { team } from './pages/team.js'
import { eventsPage } from './pages/events.js'
import { eventPage } from './pages/event.js'
import { coursesPage } from './pages/courses.js'

const stage = document.getElementById('stage'), root = document.documentElement, bar = document.querySelector('.bar')
document.querySelector('.bar-logo').innerHTML = markSVG
const make = { home, team, events: eventsPage, event: eventPage, courses: coursesPage }
const titles = { home: 'Finance and Economics Club, IIT Guwahati', team: 'Team · FEC', events: 'Events · FEC', courses: 'Courses · FEC' }
let page, name, busy = true, listTop = 0

function parse() { // #team, #team-quant, #events, #events-quantstorm-2026, #courses
  const [, a, b] = location.hash.match(/^#([a-z]+)(?:-(.+))?$/) || []
  if (a === 'events' && events.some((e) => e.id === b)) return { name: 'event', id: b }
  if (a === 'team') return { name: 'team', id: verticals.some((v) => v.id === b) ? b : undefined }
  return ['events', 'courses'].includes(a) ? { name: a } : { name: 'home' }
}

// Header ink follows whatever section is underneath it.
function dress() {
  if (!page) return
  const n = page.node, all = n.dataset.on ? [n] : [...n.querySelectorAll('[data-on]')]
  const under = (px) => (all.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 48 && r.bottom > 48 && r.left <= px && r.right > px }) || all[0]).dataset.on
  root.style.setProperty('--on-l', under(50)); root.style.setProperty('--on-r', under(innerWidth - 60))
}
const ctx = { dress }

function mount(to, kind) {
  page?.destroy(); stage.replaceChildren()
  page = null
  const next = make[to.name](ctx, to.id)
  stage.append(next.node); page = next; name = to.name
  if (titles[name]) document.title = titles[name]
  next.mount(kind)
  let last = next.node.scrollTop
  next.node.addEventListener('scroll', () => {
    const y = next.node.scrollTop
    if (Math.abs(y - last) > 6) { bar.classList.toggle('away', y > last && y > 90); last = y }
    dress()
  }, { passive: true })
  bar.classList.remove('away'); dress()
  document.querySelector('meta[name=theme-color]').content = next.bg
  bar.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + (name === 'event' ? 'events' : name)))
}

async function go() {
  if (busy) return
  const to = parse()
  if (to.name === name) {
    if (name === 'team' && to.id) page.select(to.id)
    if (name !== 'event' || to.id === page.id) return
  }
  busy = true
  try {
    if (name === 'event' && to.name === 'event') { await page.swap(to.id); dress() }
    else if (name === 'events' && to.name === 'event') {
      listTop = page.node.scrollTop
      const e = events.find((q) => q.id === to.id)
      const sheet = await gate.grow(page.source(to.id).getBoundingClientRect(), gate.full(), e.bg)
      mount(to, 'grow'); sheet.remove(); page.enter('grow')
    } else if (name === 'event' && to.name === 'events') {
      const id = page.id, colour = page.bg
      mount(to, 'shrink'); page.node.scrollTop = listTop
      const row = page.source(id)
      let r = row.getBoundingClientRect()
      if (r.top > innerHeight - 40 || r.bottom < 40) { row.scrollIntoView({ block: 'center' }); r = row.getBoundingClientRect() }
      const sheet = await gate.grow(gate.full(), r, colour)
      sheet.remove(); page.enter('shrink'); dress()
    } else {
      await gate.close()
      mount(to, 'gate'); page.enter('gate')
      await gate.open()
    }
  } finally { busy = false }
  go() // catch up if the address changed mid-move
}

async function start() {
  gate.startCovered()
  await Promise.race([document.fonts.load('800 40px "Anybody Variable"'), new Promise((r) => setTimeout(r, 1500))])
  mount(parse(), 'gate'); page.enter('gate')
  addEventListener('hashchange', go); addEventListener('resize', dress)
  await gate.open()
  busy = false
  go()
}
start()
