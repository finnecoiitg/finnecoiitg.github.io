import { events, courses, verticals, projects, posts, achievements, status, summary, partners, testimonials } from '../data.js'
import { label } from '../vertical.js'
import { draw, fig, head, link, arrow } from '../parts.js'
import { solid } from '../world.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

const slides = [{ name: 'Finance and Economics Club', line: 'We teach markets, run national competitions and build things that trade.', art: 'logo' }, ...events.filter((e) => e.slide)]
const n = (list, one, many = one + 's') => `${list.length} ${list.length === 1 ? one : many}`
const contents = [
  ['#about', 'About the club', 'Who we are and what we have done'],
  ['#achievements', 'Achievements', `${n(achievements.filter((a) => a.group === 'won'), 'result')} by our members, with proof`],
  ['#team', 'Team', n(verticals, 'vertical')],
  ['#events', 'Events', `${n(events.filter((e) => status(e).state === 'closed'), 'past event')}, and what comes next`],
  ['#courses', 'Courses', `${n(courses, 'free course')}, plus ${n(posts, 'article')}`],
  ['#projects', 'Projects', `${n(projects, 'project')} you can try`],
]
const areas = [
  ['events', 'Events', 'trophy', 'National competitions, hackathons and workshops.', 'Explore events'],
  ['courses', 'Courses', 'books', 'Free and online, starting from the basics.', 'Explore courses'],
  ['projects', 'Projects', 'laptop', 'Built by members, with the code open to read.', 'Explore projects'],
]
const said = (id) => testimonials.filter((t) => t.about === id).slice(0, 2).map((t) => `<figure class="said"><blockquote>${t.quote}</blockquote><figcaption><b>${t.name}</b>${t.role ? `<span>${t.role}</span>` : ''}</figcaption></figure>`).join('')

export function home() {
  const node = el(`<section class="page home">
    <div class="hero scene" role="group" aria-roledescription="carousel" aria-label="The club and its past events">${fig('logo')}
      <div class="slides">${slides.map((s, i) => { const h = i ? 'h2' : 'h1'; return `<div class="slide"><p class="kicker">${s.v ? label(s.v) : 'IIT Guwahati, since 2014'}</p><${h}>${s.name}</${h}><p>${s.line}</p>${s.id ? link('#events-' + s.id, `See ${s.name}${s.year ? ' ' + s.year : ''}`) : link('#events', 'See our events')}</div>` }).join('')}</div>
      <div class="dots">${slides.map((s) => `<button aria-label="${s.name}${s.year ? ' ' + s.year : ''}"><i></i></button>`).join('')}</div>
    </div>
    <div class="now-here"></div>
    <nav class="band contents" aria-label="On this site"><ul>${contents.map(([h, t, x]) => `<li><a href="${h}"><b>${t}</b><span>${x}</span>${arrow}</a></li>`).join('')}</ul></nav>
    <section class="band"><dl class="numbers three">${summary.map(([a, t]) => `<div><dt>${t}</dt><dd>${a}</dd></div>`).join('')}</dl></section>
    <section class="friends scene"><h2>Past sponsors</h2><div class="friends-box">${solid() ? fig('partners') : ''}<div class="tags" aria-hidden="true"></div></div><ul class="${solid() ? 'sr' : 'plain-list'}">${partners.map(([, name, role]) => `<li>${name}<small>${role}</small></li>`).join('')}</ul></section>
    <section class="lead scene pick">${fig('four')}<div class="words"><h2 class="small">Our verticals</h2><div class="names">${verticals.map((v) => `<a href="#team-${v.id}">${v.name}</a>`).join('')}</div></div></section>
    <section class="band"><ul class="areas">${areas.map(([id, t, art, x, b]) => `<li><div class="pic"><canvas data-art="${art}" data-fit="middle" aria-hidden="true"></canvas></div><h2>${t}</h2><p>${x}</p><a class="btn quiet" href="#${id}">${b}</a>${said(id)}</li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const $ = (q) => node.querySelector(q), hero = $('.hero'), all = [...node.querySelectorAll('.slide')], dots = [...node.querySelectorAll('.dots button')], tags = {}
  if (solid()) partners.forEach(([key, name, role]) => { tags[key] = el(`<p hidden><b>${name}</b><span>${role}</span></p>`); $('.tags').append(tags[key]) })
  let at = 0, figs
  const go = (i) => {
    at = (i + slides.length) % slides.length
    all.forEach((s, j) => s.classList.toggle('on', j === at)); dots.forEach((d, j) => d.toggleAttribute('aria-current', j === at))
    figs?.of($('.hero .fig')).set(slides[at].art)
  }
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)))
  hero.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(at + d); if (document.activeElement.closest('.dots')) dots[at].focus() } })
  let from = null // swipe on a phone
  hero.addEventListener('touchstart', (e) => { from = [e.touches[0].clientX, e.touches[0].clientY] }, { passive: true })
  hero.addEventListener('touchend', (e) => { if (!from) return; const t = e.changedTouches[0], dx = t.clientX - from[0]; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - from[1])) go(at + (dx < 0 ? 1 : -1)); from = null })
  // The shape beside the names is the one you are pointing at.
  const pick = (i) => figs.of($('.pick .fig')).set(i < 0 ? 'four' : verticals[i].art)
  node.querySelectorAll('.names a').forEach((a, i) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(i) }); a.addEventListener('focus', () => pick(i)) })
  $('.names').addEventListener('pointerleave', () => pick(-1))
  return { node, mount(kept) { figs = draw(node, tags); go(kept?.slide || 0) }, keep: () => ({ slide: at }), destroy() { figs.destroy() } }
}
