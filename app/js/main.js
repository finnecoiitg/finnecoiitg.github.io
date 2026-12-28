import { events, courses, verticals, projects, headline, status } from './data.js'
import { markSVG } from './logo.js'
import { solid } from './world.js'
import { cta } from './cta.js'
import { glide } from './glide.js'
import { el } from './util.js'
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
bar.querySelector('.bar-logo').innerHTML = markSVG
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

// What is on now: the open registration or the running course. It sits at the foot of the first screen, or at the top
// of any other page, and stays under the menu once you scroll past it.
let strip
function now(to) {
  strip?.stop(); strip = null
  const e = headline(); if (!e || e.id === to.id) return null
  const s = status(e), node = el(`<aside class="now" aria-label="Current event"><p class="now-name"><span>${s.state === 'soon' ? 'Coming next' : 'Happening now'}</span><a href="#${e.daily ? 'courses' : 'events'}-${e.id}">${e.name}</a></p></aside>`)
  strip = cta(e); node.append(strip.node); strip.start(); return node
}

function show() {
  save()
  const to = parse(); page?.destroy(); setMenu(false)
  page = make[to.name](to.id)
  const kept = arrive(to), top = now(to), spot = page.node.querySelector('.now-here')
  if (top) spot ? spot.replaceWith(top) : page.node.prepend(top)
  stage.replaceChildren(page.node)
  document.title = to.name === 'home' ? 'Finance and Economics Club, IIT Guwahati' : step.title + ' · FEC'
  bar.querySelectorAll('nav a').forEach((a) => { if (a.hash === '#' + (parent[to.name] || to.name)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
  const up = parent[to.name]
  back.hidden = !step.depth && !up; back.href = '#' + (up || 'home'); back.title = 'Back to ' + (step.depth ? step.from : titles[up])
  scrollTo(0, 0); page.mount(kept)
  if (kept) { scrollTo(0, kept.y); document.fonts.ready.then(() => { if (Math.abs(scrollY - kept.y) > 2 && !show.moved) scrollTo(0, kept.y) }) }
}

back.addEventListener('click', (e) => { if (step.depth && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); history.back() } })
document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a && a !== back && a.hash === (location.hash || '#home')) { e.preventDefault(); setMenu(false); scrollTo(0, 0) } }) // already here: go to the top
const setMenu = (on) => { document.body.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu' }
menu.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')))
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })
for (const t of ['wheel', 'touchstart', 'keydown']) addEventListener(t, () => { show.moved = true }, { passive: true, once: true })
addEventListener('hashchange', show); addEventListener('pagehide', save)

glide(); show()
