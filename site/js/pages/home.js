import gsap from '../../vendor/gsap/index.js'
import { SplitText } from '../../vendor/gsap/SplitText.js'
import { events, verticals, headline, C } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { label } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reduced } from '../util.js'
gsap.registerPlugin(SplitText)

const HOLD = 6.5
const slides = [
  { name: 'Finance and Economics Club', line: 'IIT Guwahati', art: 'logo', bg: C.ink, on: C.white, cells: [C.white, C.green] },
  ...events.filter((e) => e.slide),
]

export function home(ctx) {
  const node = el(`<section class="page home">
    <div class="hero" aria-roledescription="carousel" aria-label="Past events" tabindex="0">
      <canvas aria-hidden="true"></canvas>
      <div class="slide"></div>
      <div class="dots">${slides.map((s) => `<button aria-label="${s.name}"><i></i></button>`).join('')}<button class="pause" aria-label="Pause slides"></button></div>
    </div>
    <div class="now"></div>
    <div class="teams">${verticals.map((t) => `<a class="team" href="#team-${t.id}" style="--c:${t.bg};--on:${t.on}" data-on="${t.on}"><span class="team-name">${t.name}</span><span class="team-line">${t.line}</span></a>`).join('')}</div>
    ${foot()}</section>`)
  const $ = (q) => node.querySelector(q), hero = $('.hero'), box = $('.slide'), bars = [...node.querySelectorAll('.dots i')], pause = $('.pause')
  let at = 0, art, clock = 0, paused = reduced, split, call, swapping
  const big = headline()

  // The picture sits right of the words, or above them on a phone.
  const area = () => { const w = hero.clientWidth, h = hero.clientHeight; return w > 760 ? [w * 0.47, 92, w * 0.53, h - 92 - h * 0.07] : [0, 70, w, h * 0.5] }

  function words() {
    const s = slides[at]
    split?.revert(); split = null
    box.innerHTML = (s.v ? label(s.v) : '') + `<${at ? 'h2' : 'h1'} class="slide-name">${s.name}</${at ? 'h2' : 'h1'}><p>${s.line}</p>` + (s.id ? `<a class="more" href="#events-${s.id}">See ${s.name}${s.year ? ' ' + s.year : ''}</a>` : '')
    hero.dataset.on = s.on; box.style.color = s.on; $('.dots').style.color = s.on
    ctx.dress()
    if (reduced) return
    split = SplitText.create($('.slide-name'), { type: 'words,chars' })
    gsap.fromTo(split.chars, { yPercent: 110, fontVariationSettings: '"wdth" 50' }, { yPercent: 0, fontVariationSettings: '"wdth" 100', duration: 0.9, ease: 'expo.out', stagger: 0.016 })
    gsap.fromTo(box.querySelectorAll('p, .more'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.07, delay: 0.2 })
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
      art = grid($('canvas'), slides[0], { area })
      if (big) {
        call = cta(big)
        $('.now').append(el(`<a class="now-name" href="${big.daily ? '#courses' : '#events-' + big.id}">${big.name}</a>`), call.node); call.start()
        node.classList.add('has-now')
      } else $('.now').remove()
      words(); gsap.ticker.add(tick)
    },
    enter() {
      if (reduced) return
      gsap.from(node.querySelectorAll('.now > *'), { yPercent: 60, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08, delay: 0.7, clearProps: 'all' })
    },
    destroy() { gsap.ticker.remove(tick); swapping?.kill(); art.destroy(); call?.stop() },
  }
}
