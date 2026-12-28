import { events, courses, verticals } from './data.js'
import { markSVG } from './logo.js'
import * as gate from './gate.js'
import { reveal } from './util.js'
import { home } from './pages/home.js'
import { team } from './pages/team.js'
import { vertical } from './pages/vertical.js'
import { eventsPage } from './pages/events.js'
import { detail, eventBg, courseBg } from './pages/detail.js'
import { coursesPage } from './pages/courses.js'

const stage = document.getElementById('stage'), root = document.documentElement, bar = document.querySelector('.bar')
document.querySelector('.bar-logo').innerHTML = markSVG
const make = { home, team, vertical, events: eventsPage, event: detail('event'), courses: coursesPage, course: detail('course') }
const parent = { vertical: 'team', event: 'events', course: 'courses' }
const ground = { vertical: (id) => verticals.find((v) => v.id === id).bg, event: eventBg, course: courseBg }
const titles = { home: 'Finance and Economics Club, IIT Guwahati', team: 'Team · FEC', events: 'Events · FEC', courses: 'Courses · FEC' }
let page, name, busy = true, listTop = 0, last = 0

function parse() { // #team, #team-quant, #events, #events-quantstorm-2026, #courses, #courses-blockbase
  const [, a, b] = location.hash.match(/^#([a-z]+)(?:-(.+))?$/) || []
  const has = (list) => list.some((q) => q.id === b)
  if (a === 'events' && has(events)) return { name: 'event', id: b }
  if (a === 'courses' && has(courses)) return { name: 'course', id: b }
  if (a === 'team' && has(verticals)) return { name: 'vertical', id: b }
  return ['team', 'events', 'courses'].includes(a) ? { name: a } : { name: 'home' }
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
  if (next.title) document.title = next.title + ' · FEC'
  next.mount(kind)
  last = 0
  next.node.addEventListener('scroll', () => {
    const y = next.node.scrollTop
    if (Math.abs(y - last) > 6) { bar.classList.toggle('away', y > last && y > 90); last = y }
    dress()
  }, { passive: true })
  bar.classList.remove('away'); dress()
  document.querySelector('meta[name=theme-color]').content = next.bg
  bar.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + (parent[name] || name)))
}

async function go() {
  if (busy) return
  const to = parse()
  if (to.name === name && to.id === page.id) return
  busy = true
  try {
    if (to.name === name && page.swap) { await page.swap(to.id); dress() }
    else if (parent[to.name] === name) { // a card, row or panel grows into its page
      listTop = page.node.scrollTop
      const sheet = await gate.grow(page.source(to.id).getBoundingClientRect(), gate.full(), ground[to.name](to.id))
      mount(to, 'grow'); sheet.remove(); page.enter('grow')
    } else if (parent[name] === to.name) { // and shrinks back
      const id = page.id, colour = ground[name](id)
      reveal.off = true; mount(to, 'shrink'); reveal.off = false
      page.node.scrollTop = listTop; listTop = 0
      const from = page.source(id)
      let r = from.getBoundingClientRect()
      if (r.top > innerHeight - 40 || r.bottom < 40) { from.scrollIntoView({ block: 'center' }); r = from.getBoundingClientRect() }
      last = page.node.scrollTop // so the menu does not take this for scrolling down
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
