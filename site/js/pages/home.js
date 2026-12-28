import gsap from '../../vendor/gsap/index.js'
import { SplitText } from '../../vendor/gsap/SplitText.js'
import { events, courses, verticals, status, headline, intro, numbers, posts, C } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { label } from '../vertical.js'
import { card, row, drawCards } from '../parts.js'
import { foot } from '../foot.js'
import { el, reduced, reveal } from '../util.js'
gsap.registerPlugin(SplitText)

const HOLD = 6.5
const slides = [
  { name: 'Finance and Economics Club', line: 'IIT Guwahati', art: 'logo', bg: C.ink, on: C.white, cells: [C.white, C.green] },
  ...events.filter((e) => e.slide),
]

export function home(ctx) {
  const big = headline(), open = (e) => status(e).state !== 'closed'
  const shown = [...events.filter(open), ...events.filter((e) => e.slide && !open(e))].slice(0, 3)
  const node = el(`<section class="page home">
    <div class="hero" aria-roledescription="carousel" aria-label="Past events" tabindex="0">
      <canvas aria-hidden="true"></canvas>
      <div class="slide"></div>
      <div class="dots">${slides.map((s) => `<button aria-label="${s.name}"><i></i></button>`).join('')}<button class="pause" aria-label="Pause slides"></button></div>
    </div>
    <div class="now" data-on="${C.ink}"></div>
    <section class="band intro" data-on="${C.ink}"><p class="intro-text">${intro}</p>
      <dl class="numbers">${numbers.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl></section>
    <section class="teams" aria-label="Our four verticals">${verticals.map((t) => `<a class="team" href="#team-${t.id}" style="--c:${t.bg};--on:${t.on}" data-on="${t.on}"><h2>${t.name}</h2><canvas data-art="${t.id}" aria-hidden="true"></canvas><p>${t.about}</p><span class="more">Go to ${t.name}</span></a>`).join('')}</section>
    <section class="band" data-on="${C.ink}"><div class="head"><h2>Events</h2><p>Competitions, hackathons and workshops you can enter.</p><a class="more" href="#events">All events</a></div>
      <ul class="cards">${shown.map(card).join('')}</ul></section>
    <section class="band green" data-on="${C.ink}"><div class="head"><h2>Courses</h2><p>Free, online, and written by members of the club.</p><a class="more" href="#courses">All courses</a></div>
      <ul class="rows">${courses.slice(0, 4).map(row).join('')}</ul></section>
    <section class="band" data-on="${C.ink}"><div class="head"><h2>From the blog</h2><p>What members are reading and arguing about.</p><a class="more" href="https://feciitg.medium.com/" target="_blank" rel="noopener">All posts</a></div>
      <ul class="posts">${posts.map((p) => `<li><a href="${p.url}" target="_blank" rel="noopener"><h3>${p.name}</h3><span>${p.date}</span></a></li>`).join('')}</ul></section>
    ${foot()}</section>`)
  const $ = (q) => node.querySelector(q), hero = $('.hero'), box = $('.slide'), bars = [...node.querySelectorAll('.dots i')], pause = $('.pause')
  let at = 0, art, arts = [], clock = 0, paused = reduced, split, call, swapping, seen

  // The picture sits right of the words, or above them on a phone.
  const area = () => { const w = hero.clientWidth, h = hero.clientHeight; return w > 760 ? [w * 0.47, 92, w * 0.53, h - 92 - h * 0.07] : [0, 70, w, h * 0.46] }

  function words() {
    const s = slides[at], h = at ? 'h2' : 'h1'
    split?.revert(); split = null
    box.innerHTML = (s.v ? label(s.v) : '') + `<${h} class="slide-name">${s.name}</${h}><p>${s.line}</p>` + (s.id ? `<a class="more" href="#events-${s.id}">See ${s.name}${s.year ? ' ' + s.year : ''}</a>` : '')
    hero.dataset.on = s.on; box.style.color = s.on; $('.dots').style.color = s.on
    ctx.dress()
    if (reduced) return
    split = SplitText.create($('.slide-name'), { type: 'words,chars' })
    gsap.fromTo(split.chars, { yPercent: 110, fontVariationSettings: '"wdth" 50' }, { yPercent: 0, fontVariationSettings: '"wdth" 100', duration: 0.9, ease: 'expo.out', stagger: 0.016 })
    gsap.fromTo(box.querySelectorAll('.v, p, .more'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.07, delay: 0.2 })
  }
  function go(n) {
    n = (n + slides.length) % slides.length
    if (n === at) return
    at = n; clock = 0
    art.show(slides[at])
    swapping?.kill()
    if (reduced) return words()
    swapping = gsap.to(box, { opacity: 0, x: 40, duration: 0.28, ease: 'power2.in', onComplete: () => { gsap.set(box, { opacity: 1, x: 0 }); words() } })
  }
  const tick = (t, dms) => {
    if (!paused && !document.hidden && node.scrollTop < innerHeight * 0.5) clock += dms / 1000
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
    node, bg: C.ink,
    mount() {
      setPause(paused)
      art = grid($('.hero canvas'), slides[0], { area })
      arts = drawCards(node, [...events, ...verticals])
      if (big) {
        call = cta(big)
        $('.now').append(el(`<a class="now-name" href="#${big.daily ? 'courses' : 'events'}-${big.id}">${big.name}</a>`), call.node); call.start()
        node.classList.add('has-now')
      } else $('.now').remove()
      words(); gsap.ticker.add(tick)
      seen = reveal(node, '.intro-text, .numbers > div, .team > *, .head > *, .cards > li, .rows > li, .posts > li')
    },
    enter() {
      if (!reduced) gsap.from(node.querySelectorAll('.now > *'), { yPercent: 60, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08, delay: 0.7, clearProps: 'all' })
    },
    destroy() { gsap.ticker.remove(tick); swapping?.kill(); art.destroy(); arts.forEach((a) => a.destroy()); call?.stop(); seen?.disconnect() },
  }
}
