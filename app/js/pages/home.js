// Short sections, each a summary with a link to its page.
import { events, courses, verticals, projects, posts, achievements, liveCourse, status, summary, partners, testimonials } from '../data.js'
import { label } from '../vertical.js'
import { draw, fig, pic, link, row, when, arrow, days } from '../parts.js'
import { solid } from '../world.js'
import { cta } from '../cta.js'
import { picture } from '../demos.js'
import { foot } from '../foot.js'
import { el, reduced } from '../util.js'

const section = (id, title, more, body) => `<section class="sec" id="s-${id}"><div class="sec-head"><h2>${title}</h2>${more}</div>${body}</section>`
const said = (id) => { const list = testimonials.filter((t) => t.about === id).slice(0, 3); return list.length ? `<div class="saids">${list.map((t) => `<figure class="said"><blockquote>${t.quote}</blockquote><figcaption><b>${t.name}</b>${t.role ? `<span>${t.role}</span>` : ''}</figcaption></figure>`).join('')}</div>` : '' }
const rows = (list) => `<ul class="rows">${list.join('')}</ul>`

// The running course: how far it is, today's lesson, and a countdown to the next.
const running = (c) => { const { day } = status(c), today = c.syllabus[day - 1]; return `<div class="run"><div class="run-now"><p class="kicker">${day ? `Running now, day ${day} of ${c.daily.days}` : 'Starting soon'}</p><h3><a href="#courses-${c.id}">${c.name}</a></h3>${days(c)}${today ? `<p class="lesson"><span>Today</span><b>${today[0]}</b>${today[1]}</p>` : ''}<div class="slot"></div></div>` }
const brief = (c) => `<li><a class="brief" href="#courses-${c.id}"><div><h3>${c.name}</h3><p>${c.line}</p></div><span>${c.length}</span>${arrow}</a></li>`

export function home() {
  const now = liveCourse(), taught = [...(now ? [now] : []), ...courses.filter((c) => c !== now)].slice(0, 4), won = achievements.filter((a) => a.group === 'won').slice(0, 3)
  const parts = [
    ['verticals', 'Verticals', link('#team', 'Meet the team'), `<div class="pick scene">${fig(verticals[0].art)}<ul>${verticals.map((v, i) => `<li><a${i ? '' : ' class="on"'} data-art="${v.art}" href="#team-${v.id}"><h3>${v.name}</h3><p>${v.line}</p>${arrow}</a></li>`).join('')}</ul></div>`],
    ['events', 'Events', link('#events', 'Explore events'), `<ul class="shots">${events.filter((e) => e.slide).slice(0, 3).map((e, i) => `<li><a${i ? '' : ' class="scene"'} href="#events-${e.id}">${pic(e)}<div class="shot-words"><div class="meta">${label(e.v)}</div><h3>${e.name}</h3><p>${e.line}</p><small>${when(e)}</small></div></a></li>`).join('')}</ul>${said('events')}`],
    ['courses', 'Courses', link('#courses', 'Explore courses'), (now ? running(now) + `<ul class="briefs">${taught.slice(1).map(brief).join('')}</ul></div>` : rows(taught.map((c) => row('#courses-' + c.id, c.name, label(c.v), c.line, c.length)))) + said('courses')],
    ['projects', 'Projects', link('#projects', 'Explore projects'), `<ul class="plots">${projects.filter((p) => p.demo && p.demo !== 'chain').slice(0, 4).map((p) => `<li><a href="#projects-${p.id}"><canvas data-plot="${p.demo}" aria-hidden="true"></canvas><h3>${p.name}</h3><p>${p.line}</p>${label(p.v)}</a></li>`).join('')}</ul>` + said('projects')],
    ['achievements', 'Achievements', link('#achievements', 'See the proof'), `<ul class="medals">${won.map((a) => `<li><b>${a.rank}</b><h3>${a.name}</h3><p>${a.year}</p></li>`).join('')}</ul>`],
    ['writing', 'Writing', link('https://feciitg.medium.com/', 'All posts'), rows(posts.slice(0, 3).map((p) => row(p.url, p.name, '', '', p.date)))],
    ['sponsors', 'Past sponsors', '', `<div class="friends scene">${solid() ? fig('partners') : ''}<div class="tags" aria-hidden="true"></div></div><ul class="${solid() ? 'sr' : 'plain-list'}">${partners.map(([, name, role]) => `<li>${name}<small>${role}</small></li>`).join('')}</ul>`],
  ]
  const node = el(`<section class="page home">
    <div class="hero scene">${fig('logo')}<div class="words"><h1>Finance and Economics Club</h1><p class="say">The home of markets at IIT Guwahati, since 2014.</p><p>We teach finance from the ground up, run national competitions and build things that trade.</p>
      <div class="pair"><a class="btn" href="#events">Explore events</a><a class="btn quiet" href="#about">About the club</a></div></div>${solid() && !reduced ? '<p class="cap"><a hidden></a><button aria-label="Pause the shapes"></button></p>' : ''}</div>
    <nav class="jump" aria-label="On this page"><ul>${parts.map(([id, t]) => `<li><button data-to="s-${id}">${t}</button></li>`).join('')}</ul></nav>
    <dl class="stats">${summary.map(([a, t]) => `<div><dt>${t}</dt><dd>${a}</dd></div>`).join('')}</dl>
    ${parts.map((p) => section(...p)).join('')}${foot()}</section>`)
  const tags = {}
  if (solid()) partners.forEach(([key, name, role]) => { tags[key] = el(`<p hidden><b>${name}</b><span>${role}</span></p>`); node.querySelector('.tags').append(tags[key]) })
  node.querySelector('.jump').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) node.querySelector('#' + b.dataset.to).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) })
  // The shape in the first screen turns from the logo into our events and back.
  const acts = [{ art: 'logo' }, ...events.filter((e) => e.slide)], cap = node.querySelector('.cap'), note = cap?.querySelector('a'), hold = cap?.querySelector('button'), hero = node.querySelector('.hero'); let at = 0, off = false, timer
  const turn = () => {
    if (off || document.hidden || cap.matches(':hover') || hero.getBoundingClientRect().bottom < innerHeight * 0.35) return
    at = (at + 1) % acts.length; const a = acts[at]; figs.of(node.querySelector('.hero .fig')).set(a.art); note.hidden = !a.id; if (a.id) { note.href = '#events-' + a.id; note.innerHTML = `${a.name} ${a.year}`.trim() + arrow }
  }
  hold?.addEventListener('click', () => { off = !off; hold.classList.toggle('off', off); hold.setAttribute('aria-label', off ? 'Play the shapes' : 'Pause the shapes') })
  // The verticals: the shape follows the name you point at. Touch screens have no pointer, so there it goes through them by itself.
  const picks = [...node.querySelectorAll('.pick a')], stand = node.querySelector('.pick .fig'); let spin, plots = [], figs
  const choose = (a) => { if (a.classList.contains('on')) return; picks.forEach((q) => q.classList.toggle('on', q === a)); figs.of(stand).set(a.dataset.art) }
  picks.forEach((a) => { a.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && choose(a)); a.addEventListener('focus', () => choose(a)) })
  const next = () => { const b = stand.getBoundingClientRect(); if (!document.hidden && b.bottom > 150 && b.top < innerHeight) choose(picks[(picks.findIndex((q) => q.classList.contains('on')) + 1) % picks.length]) }
  const call = now && cta(now); if (call) node.querySelector('.slot').replaceWith(call.node)
  return { node, mount(kept) { figs = draw(node, tags, !!kept); call?.start(); plots = [...node.querySelectorAll('[data-plot]')].map((cv) => picture(cv.dataset.plot, cv)); if (!reduced && matchMedia('(hover: none)').matches) spin = setInterval(next, 3600); if (cap) timer = setInterval(turn, 5500) }, destroy() { clearInterval(timer); clearInterval(spin); call?.stop(); plots.forEach((p) => p.destroy()); figs.destroy() } }
}
