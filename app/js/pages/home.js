import gsap from '../../vendor/gsap/index.js'
import { events, courses, verticals, projects, status, headline, liveCourse, proud, facts4, partners } from '../data.js'
import { cta } from '../cta.js'
import { label } from '../vertical.js'
import { card, course, pictures, head, link } from '../parts.js'
import { demo } from '../demos.js'
import { world, setDay } from '../world.js'
import { foot } from '../foot.js'
import { el, reduced, reveal, words, countUp } from '../util.js'

const HOLD = 9
const slides = [{ name: 'Finance and Economics Club', line: 'We teach markets, run national competitions and build things that trade.', art: 'logo' }, ...events.filter((e) => e.slide)]

export function home(ctx) {
  const big = headline(), now = liveCourse(), open = (e) => status(e).state !== 'closed', star = projects.find((p) => p.demo === 'spread') || projects[0]
  const shown = [...events.filter(open), ...events.filter((e) => e.slide && !open(e))].slice(0, 4), rest = courses.filter((c) => c !== big && c !== now).slice(0, 3)
  setDay(now ? status(now).day : 14)
  const node = el(`<section class="page home">
    <div class="hero scene" data-art="logo" aria-roledescription="carousel" aria-label="The club and its past events" tabindex="0">
      <div class="ride" data-scrub><div class="slide"></div></div>
      <div class="hero-foot"><div class="dots">${slides.map((s) => `<button aria-label="${s.name}"><i></i></button>`).join('')}<button class="pause" aria-label="Pause slides"></button></div><div class="now"></div></div>
    </div>
    <section class="story scene" data-art="${proud[0].art}" style="--n:${proud.length}"><div class="pin">${proud.map((p) => `<div class="beat"><h2 class="${p.big.length > 12 ? 'long' : ''}">${p.big}</h2><p>${p.text}</p><small>${p.small}</small></div>`).join('')}</div></section>
    <section class="friends scene" data-art="partners"><div data-scrub><h2>Past sponsors</h2></div><ul class="${world.solid ? 'sr' : 'plain-list'}">${partners.map(([, name, role]) => `<li>${name}${role ? `<small>${role}</small>` : ''}</li>`).join('')}</ul></section>
    <section class="band"><dl class="numbers">${facts4.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></section>
    <section class="pick scene" data-art="${verticals[0].art}"><div data-scrub><p class="kicker">Four verticals</p>
      <div class="names">${verticals.map((v) => `<a href="#team-${v.id}">${v.name}</a>`).join('')}</div><div class="about"></div></div></section>
    <section class="band">${head('Events', 'Competitions, hackathons and workshops you can enter.', link('#events', 'All events'))}<ul class="rail" tabindex="0" aria-label="Events, scroll sideways">${shown.map(card).join('')}</ul></section>
    <section class="band">${head('Courses', 'Free, online, and written by members.', link('#courses', 'All courses'))}<ul class="cards three">${rest.map(course).join('')}</ul></section>
    <section class="band">${head('Projects', 'Built by members. Move the sliders, this one is live.', link('#projects', 'All projects'))}
      <div class="feature"><div class="demo"></div><div><h3>${star.name}</h3><p>${star.about}</p>${link('#projects-' + star.id, 'See the project')}</div></div></section>
    ${foot()}</section>`)
  const $ = (q) => node.querySelector(q), hero = $('.hero'), box = $('.slide'), bars = [...node.querySelectorAll('.dots i')], pause = $('.pause')
  const story = $('.story'), beats = [...node.querySelectorAll('.beat')], pick = $('.pick'), names = [...node.querySelectorAll('.names a')], about = $('.about'), rail = $('.rail')
  const tags = el('<div class="tags" aria-hidden="true"></div>'), named = Object.fromEntries(partners.map(([key, name, role]) => [key, el(`<p><b>${name}</b><span>${role}</span></p>`)]))
  tags.append(...Object.values(named))
  let at = 0, clock = 0, paused = reduced, pics, call, swapping, seen, model, beat = -1, chosen = -1

  function fill(delay = 0) {
    const s = slides[at], h = at ? 'h2' : 'h1'
    box.innerHTML = `<p class="kicker">${s.v ? label(s.v) : 'IIT Guwahati, since 2014'}</p><${h}>${s.name}</${h}><p>${s.line}</p>` + (s.id ? link('#events-' + s.id, `See ${s.name}${s.year ? ' ' + s.year : ''}`) : link('#events', 'See our events'))
    words(box.querySelector(h), delay)
    if (!reduced) gsap.fromTo(box.querySelectorAll('p, .more'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, delay: delay + 0.2 })
  }
  function go(n) {
    n = (n + slides.length) % slides.length; if (n === at) return
    hero.dataset.way = n > at ? 1 : -1; at = n; clock = 0; hero.dataset.art = slides[at].art; ctx.scenes.sync(); swapping?.kill()
    if (reduced) return fill()
    swapping = gsap.to(box, { opacity: 0, y: -14, duration: 0.35, ease: 'power2.in', onComplete: () => { gsap.set(box, { opacity: 1, y: 0 }); fill() } })
  }
  const tick = (t, dms) => {
    if (!paused && !document.hidden && node.scrollTop < innerHeight * 0.4) clock += Math.min(dms, 100) / 1000
    bars.forEach((b, i) => { b.style.transform = `scaleX(${i === at ? (reduced ? 1 : Math.min(1, clock / HOLD)) : 0})` })
    if (clock >= HOLD) go(at + 1)
  }
  const setPause = (v) => { paused = v; pause.classList.toggle('play', v); pause.setAttribute('aria-label', v ? 'Play slides' : 'Pause slides') }
  node.querySelectorAll('.dots button:not(.pause)').forEach((b, i) => b.addEventListener('click', () => go(i))); pause.addEventListener('click', () => setPause(!paused))
  hero.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(at + d) } })
  let sx = null
  hero.addEventListener('pointerdown', (e) => { sx = [e.clientX, e.clientY] }); hero.addEventListener('pointercancel', () => { sx = null })
  hero.addEventListener('pointerup', (e) => { if (!sx) return; const dx = e.clientX - sx[0]; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sx[1])) go(at + (dx < 0 ? 1 : -1)); sx = null })

  // The story stays on screen while you scroll and changes its line and its scene.
  function tell() {
    const r = story.getBoundingClientRect(), x = -r.top / (r.height / beats.length) + 0.35, n = Math.max(0, Math.min(beats.length - 1, Math.floor(x)))
    story.dataset.turn = ((0.5 - Math.max(0, Math.min(1, x - n))) * 0.5).toFixed(3) // the scene keeps turning with the scroll
    if (n === beat) return
    const old = beats[beat], way = n > beat ? 1 : -1; beat = n; story.dataset.way = way; story.dataset.art = proud[n].art; const b = beats[n]
    beats.forEach((q) => { if (q !== b && q !== old) gsap.set(q, { autoAlpha: 0 }) })
    if (reduced) { if (old) gsap.set(old, { autoAlpha: 0 }); gsap.set(b, { autoAlpha: 1, y: 0 }); return }
    if (old) gsap.to(old, { autoAlpha: 0, y: way * -24, duration: 0.4, ease: 'power2.in', overwrite: true })
    gsap.fromTo(b, { autoAlpha: 0, y: way * 28 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: old ? 0.3 : 0, overwrite: true })
    if (/^₹?[\d,]+$/.test(proud[n].big)) countUp(b.querySelector('h2'), proud[n].big, 0.3)
  }
  function choose(n) {
    if (n === chosen) return
    pick.dataset.way = n > chosen ? 1 : -1; chosen = n; const v = verticals[n]; names.forEach((a, i) => a.classList.toggle('on', i === n)); pick.dataset.art = v.art; ctx.scenes?.sync()
    about.innerHTML = `<p>${v.about}</p>${link('#team-' + v.id, 'Go to ' + v.name)}`
    if (!reduced) gsap.fromTo(about.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07 })
  }
  names.forEach((a, i) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') choose(i) }); a.addEventListener('focus', () => choose(i)); a.addEventListener('click', (e) => { if (chosen !== i) { e.preventDefault(); choose(i) } }) })
  // Pull the rail with a mouse.
  let drag = null
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') drag = { x: e.clientX, s: rail.scrollLeft, far: 0 } })
  const pull = (e) => { if (!drag) return; drag.far = Math.max(drag.far, Math.abs(e.clientX - drag.x)); if (drag.far > 6) { rail.classList.add('held'); rail.scrollLeft = drag.s - (e.clientX - drag.x) } }
  const drop = () => { if (!drag) return; const far = drag.far; drag = null; setTimeout(() => rail.classList.remove('held'), 0); if (far > 6) rail.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation() }, { capture: true, once: true }) }
  rail.addEventListener('dragstart', (e) => e.preventDefault())

  return {
    node,
    mount() {
      node.after(tags); world.tags(named); setPause(paused); pics = pictures(node); model = demo(star.demo, $('.feature .demo'))
      if (big) { call = cta(big); $('.now').append(el(`<a class="now-name" href="#${big.daily ? 'courses' : 'events'}-${big.id}">${big.name}</a>`), call.node); call.start() } else $('.now').remove()
      fill(0.5); gsap.ticker.add(tick); choose(0); tell(); node.addEventListener('scroll', tell, { passive: true }); addEventListener('pointermove', pull); addEventListener('pointerup', drop)
      if (!reduced) gsap.from('.hero-foot', { opacity: 0, duration: 1.4, delay: 1 })
      seen = reveal(node, '.friends h2, .numbers > div, .head h2, .head p, .head .more, .cards > li, .rail > li, .feature, .foot h2, .foot .btn, .foot-line'); setTimeout(() => world.ready(), 1500)
    },
    destroy() { world.tags({}); gsap.ticker.remove(tick); removeEventListener('pointermove', pull); removeEventListener('pointerup', drop); swapping?.kill(); pics.destroy(); model.destroy(); call?.stop(); seen?.disconnect() },
  }
}
