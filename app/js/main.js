import { events, courses, verticals, projects, headline, status } from './data.js'
import { markSVG } from './logo.js'
import { solid } from './world.js'
import { cta } from './cta.js'
import { glide } from './glide.js'
import { el, reduced } from './util.js'
import { leave, enter, reveal } from './motion.js'
import { home } from './pages/home.js'
import { about } from './pages/about.js'
import { achievementsPage } from './pages/achievements.js'
import { team } from './pages/team.js'
import { vertical } from './pages/vertical.js'
import { eventsPage } from './pages/events.js'
import { detail } from './pages/detail.js'
import { coursesPage } from './pages/courses.js'
import { projectsPage } from './pages/projects.js'

const stage = document.getElementById('stage'), bar = document.querySelector('.bar'), menu = bar.querySelector('.menu'), back = bar.querySelector('.back')
const make = { home, about, achievements: achievementsPage, team, vertical, events: eventsPage, event: detail('event'), courses: coursesPage, course: detail('course'), projects: projectsPage }
const parent = { vertical: 'team', event: 'events', course: 'courses' }
const titles = { about: 'About the club', achievements: 'Achievements', team: 'Team', events: 'Events', courses: 'Courses', projects: 'Projects' }
bar.querySelector('.bar-logo').innerHTML = markSVG + '<span>Finance and<br>Economics Club</span>'
document.documentElement.classList.toggle('no3d', !solid())

function parse() { // #about, #team-quant, #events-quantstorm-2026, #courses-blockbase, #projects-pair-trading
  const [, a, b] = location.hash.match(/^#([a-z]+)(?:-(.+))?$/) || []
  const has = (list) => list.some((q) => q.id === b)
  if (a === 'events' && has(events)) return { name: 'event', id: b }
  if (a === 'courses' && has(courses)) return { name: 'course', id: b }
  if (a === 'team' && has(verticals)) return { name: 'vertical', id: b }
  if (a === 'projects') return { name: a, id: has(projects) ? b : undefined }
  return titles[a] ? { name: a } : { name: 'home' }
}

/* ---- Going back to the exact spot. Every step of the visit gets a key in the browser's history. Under that key we
   keep how far down the page was, plus its slide or filter. Works for our Back button, the browser's own, and reloads. ---- */
const STORE = 'fec-places'
let page, step, places = {}
try { places = JSON.parse(sessionStorage.getItem(STORE)) || {} } catch {}
try { history.scrollRestoration = 'manual' } catch {}
const save = () => { if (page && step) places[step.key] = { y: scrollY, ...page.keep?.() }; try { sessionStorage.setItem(STORE, JSON.stringify(places)) } catch {} }
function arrive(to) { // the step we are on now: a known one if we came back to it, otherwise a new one
  const known = history.state?.key ? history.state : null
  step = known || { key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), depth: step ? step.depth + 1 : 0, from: step?.title }
  step.title = page.title || titles[to.name] || 'Home'
  try { history.replaceState(step, '') } catch {}
  return known && places[known.key]
}

// What is on now, in the menu bar itself: the open registration or the running course. Always there, on every page.
const live = bar.querySelector('.live'); let strip, shown
function now() {
  const e = headline(), key = e && e.id + status(e).state
  if (key === shown) return
  shown = key; strip?.stop(); live.replaceChildren(); live.hidden = !e; if (!e) return
  strip = cta(e); live.append(el(`<p class="live-name"><span>${status(e).state === 'soon' ? 'Coming next' : 'Happening now'}</span><a href="#${e.daily ? 'courses' : 'events'}-${e.id}">${e.name}</a></p>`), strip.node); strip.start()
}
setInterval(now, 30000)

let hide, was
function show(delay = 0) {
  hide?.()
  const to = parse(); page?.destroy(); setMenu(false)
  page = make[to.name](to.id)
  const kept = arrive(to); now()
  stage.replaceChildren(page.node)
  document.title = to.name === 'home' ? 'Finance and Economics Club, IIT Guwahati' : step.title + ' · FEC'
  bar.querySelectorAll('nav a').forEach((a) => { if (a.hash === '#' + (parent[to.name] || to.name)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
  const up = parent[to.name]
  back.hidden = !step.depth && !up; back.href = '#' + (up || 'home'); back.title = 'Back to ' + (step.depth ? step.from : titles[up])
  was = to.name; mark(); scrollTo(0, 0); page.mount(kept)
  if (kept) { scrollTo(0, kept.y); document.fonts.ready.then(() => { if (Math.abs(scrollY - kept.y) > 2 && !show.moved) scrollTo(0, kept.y) }) }
  hide = reveal(page.node, { quiet: !!kept, delay })
}

let busy = false, again = false
async function go() { // the old page leaves, the new one comes in; if the address changes meanwhile, go again
  if (busy) { again = true; return }
  busy = true; setMenu(false)
  try { do {
    save(); again = false; // the spot is kept as it was at the click, whatever moves during the sweep
    const to = parse().name, soft = to === was || parent[to] === was || parent[was] === to, home = (history.state?.depth ?? Infinity) < step.depth
    await leave(soft, home); show(soft ? 60 : 260); await enter(soft, home)
  } while (again) } finally { busy = false }
}
const here = bar.querySelector('.here') // the line under the current page's link slides across
const mark = () => { const a = bar.querySelector('nav a[aria-current]'); if (a) { here.style.width = a.offsetWidth + 'px'; here.style.translate = `${a.offsetLeft}px 0` } }
addEventListener('resize', mark); document.fonts.ready.then(mark)

back.addEventListener('click', (e) => { if (step.depth && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); history.back() } })
document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a && a !== back && a.hash === (location.hash || '#home')) { e.preventDefault(); setMenu(false); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }) } }) // already here: go to the top
const setMenu = (on) => { document.body.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu' }
menu.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')))
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })
for (const t of ['wheel', 'touchstart', 'keydown']) addEventListener(t, () => { show.moved = true }, { passive: true, once: true })
addEventListener('hashchange', go); addEventListener('pagehide', save)

glide(); show()
