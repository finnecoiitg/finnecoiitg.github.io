import gsap from '../../vendor/gsap/index.js'
import { events, courses, verticals, projects, status, headline, intro, proud, facts4, partners, posts } from '../data.js'
import { cta } from '../cta.js'
import { label } from '../vertical.js'
import { card, row, pictures, head, link, arrow } from '../parts.js'
import { foot } from '../foot.js'
import { el, reduced, reveal, words } from '../util.js'

const HOLD = 7
const slides = [{ name: 'Finance and Economics Club', line: 'We teach markets, run national competitions and build things that trade. IIT Guwahati, since 2014.', art: 'logo' }, ...events.filter((e) => e.slide)]

export function home(ctx) {
  const big = headline(), open = (e) => status(e).state !== 'closed'
  const shown = [...events.filter(open), ...events.filter((e) => e.slide && !open(e))].slice(0, 3)
  const node = el(`<section class="page home">
    <div class="hero scene" data-art="logo" aria-roledescription="carousel" aria-label="The club and its past events" tabindex="0">
      <div class="slide"></div>
      <div class="dots">${slides.map((s) => `<button aria-label="${s.name}"><i></i></button>`).join('')}<button class="pause" aria-label="Pause slides"></button></div>
      <div class="now"></div>
    </div>
    ${proud.map((p) => `<section class="proud scene" data-art="${p.art}"><div><h2 class="${p.big.length > 12 ? 'long' : ''}">${p.big}</h2><p>${p.text}</p><small>${p.small}</small></div></section>`).join('')}
    <section class="band paper"><p class="intro-text">${intro}</p>
      <dl class="numbers">${facts4.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <div class="partners"><h3>We have worked with</h3><p>${partners.map((p) => `<span>${p}</span>`).join(' ')}</p></div></section>
    <section class="band">${head('Four verticals', 'Every event, course and project belongs to at least one of them.')}
      <div class="panels">${verticals.map((t) => `<a class="panel" href="#team-${t.id}"><canvas data-art="${t.art}" aria-hidden="true"></canvas><div><h3>${t.name}</h3><p>${t.about}</p>${arrow}</div></a>`).join('')}</div></section>
    <section class="band edge">${head('Events', 'Competitions, hackathons and workshops.', link('#events', 'All events'))}<ul class="cards">${shown.map(card).join('')}</ul></section>
    <section class="band paper">${head('Courses', 'Free, online, and written by members of the club.', link('#courses', 'All courses'))}<ul class="rows">${courses.slice(0, 4).map(row).join('')}</ul></section>
    <section class="band">${head('Projects', 'Things our members have built. Each has a small model you can play with.', link('#projects', 'All projects'))}
      <ul class="tiles">${projects.map((p) => `<li><a href="#projects-${p.id}"><h3>${p.name}</h3><span>${p.tag}</span>${arrow}</a></li>`).join('')}</ul></section>
    <section class="band edge">${head('Writing', '', link('https://feciitg.medium.com/', 'All posts on Medium'))}
      <ul class="tiles">${posts.map((p) => `<li><a href="${p.url}" target="_blank" rel="noopener"><h3>${p.name}</h3><span>${p.date}</span>${arrow}</a></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const $ = (q) => node.querySelector(q), hero = $('.hero'), box = $('.slide'), bars = [...node.querySelectorAll('.dots i')], pause = $('.pause')
  let at = 0, clock = 0, paused = reduced, pics, call, swapping, seen, seenBig

  function fill(delay = 0) {
    const s = slides[at], h = at ? 'h2' : 'h1'
    box.innerHTML = (s.v ? label(s.v) : '') + `<${h}>${s.name}</${h}><p>${s.line}</p>` + (s.id ? link('#events-' + s.id, `See ${s.name}${s.year ? ' ' + s.year : ''}`) : link('#events', 'See our events'))
    words(box.querySelector(h), delay)
    if (!reduced) gsap.fromTo(box.querySelectorAll('.v, p, .more'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: delay + 0.25 })
  }
  function go(n) {
    n = (n + slides.length) % slides.length
    if (n === at) return
    at = n; clock = 0; hero.dataset.art = slides[at].art; ctx.scenes.sync()
    swapping?.kill()
    if (reduced) return fill()
    swapping = gsap.to(box, { opacity: 0, y: -16, duration: 0.3, ease: 'power2.in', onComplete: () => { gsap.set(box, { opacity: 1, y: 0 }); fill() } })
  }
  const tick = (t, dms) => {
    if (!paused && !document.hidden && node.scrollTop < innerHeight * 0.4) clock += Math.min(dms, 100) / 1000
    bars.forEach((b, i) => { b.style.transform = `scaleX(${i === at ? (reduced ? 1 : Math.min(1, clock / HOLD)) : 0})` })
    if (clock >= HOLD) go(at + 1)
  }
  const setPause = (v) => { paused = v; pause.classList.toggle('play', v); pause.setAttribute('aria-label', v ? 'Play slides' : 'Pause slides') }
  node.querySelectorAll('.dots button:not(.pause)').forEach((b, i) => b.addEventListener('click', () => go(i)))
  pause.addEventListener('click', () => setPause(!paused))
  hero.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(at + d) } })
  let sx = null
  hero.addEventListener('pointerdown', (e) => { sx = [e.clientX, e.clientY] })
  hero.addEventListener('pointerup', (e) => { if (!sx) return; const dx = e.clientX - sx[0]; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sx[1])) go(at + (dx < 0 ? 1 : -1)); sx = null })
  hero.addEventListener('pointercancel', () => { sx = null })

  return {
    node,
    mount() {
      setPause(paused); pics = pictures(node)
      if (big) { call = cta(big); $('.now').append(el(`<a class="now-name" href="#${big.daily ? 'courses' : 'events'}-${big.id}">${big.name}</a>`), call.node); call.start() } else $('.now').remove()
      fill(0.15); gsap.ticker.add(tick)
      seen = reveal(node, '.intro-text, .numbers > div, .partners, .head, .panels, .cards > li, .rows > li, .tiles > li, .foot > *')
      if (reduced) return
      seenBig = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seenBig.unobserve(e.target); words(e.target); gsap.fromTo([...e.target.parentNode.children].slice(1), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.25 }) } }), { root: node, threshold: 0.4 })
      node.querySelectorAll('.proud h2').forEach((n) => seenBig.observe(n))
    },
    destroy() { gsap.ticker.remove(tick); swapping?.kill(); pics.destroy(); call?.stop(); seen?.disconnect(); seenBig?.disconnect() },
  }
}
