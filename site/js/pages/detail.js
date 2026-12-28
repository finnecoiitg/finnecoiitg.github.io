// The full page of one event or one course.
import gsap from '../../vendor/gsap/index.js'
import { SplitText } from '../../vendor/gsap/SplitText.js'
import { events, courses, status, C } from '../data.js'
import { grid } from '../grid.js'
import { cta } from '../cta.js'
import { facts, lookOf } from '../parts.js'
import { days } from '../days.js'
import { label } from '../vertical.js'
import { foot } from '../foot.js'
import { el, reduced, reveal } from '../util.js'
gsap.registerPlugin(SplitText)

const table = (title, rows) => rows.length ? `<div><h2>${title}</h2><dl class="table">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>` : ''
const eventParts = (e) => {
  const side = table('Results', e.results) + table('Prizes', e.prizes) + (e.who ? `<div><h2>Who can enter</h2><p class="who">${e.who}</p></div>` : '')
  return (e.rounds.length ? `<section class="band" data-on="${C.ink}"><div class="head"><h2>How it ${status(e).state === 'closed' ? 'ran' : 'runs'}</h2></div><ol class="steps">${e.rounds.map(([d, t, x]) => `<li><b>${d}</b><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>` : '')
    + (side ? `<section class="band green" data-on="${C.ink}"><div class="sides">${side}</div></section>` : '')
}
const courseParts = (c) => {
  const d = c.daily && status(c).state === 'live' ? status(c).day : 0
  return c.syllabus.length ? `<section class="band" data-on="${C.ink}"><div class="head"><h2>Day by day</h2></div><ol class="syllabus">${c.syllabus.map(([t, x], i) => `<li class="${d && i === d - 1 ? 'today' : ''}${d && i >= d ? ' later' : ''}"><b>${i + 1}</b><div><h3>${t}</h3><p>${x}</p></div></li>`).join('')}</ol></section>` : ''
}

export function detail(kind) {
  const all = kind === 'event' ? events : courses.map((c) => ({ ...lookOf(c), ...c })), list = kind === 'event' ? 'events' : 'courses'
  return (ctx, id) => {
    let e = all.find((q) => q.id === id), art, call, split, seen
    const node = el(`<section class="page detail"><div class="lead tall"><canvas aria-hidden="true"></canvas><div class="lead-words"></div></div><div class="rest"></div></section>`)
    const lead = node.querySelector('.lead'), words = node.querySelector('.lead-words'), rest = node.querySelector('.rest'), cv = node.querySelector('canvas')
    const area = () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.52, 92, w * 0.48, h - 92 - 60] : [0, 76, w, 250] }
    function fill(delay = 0) {
      call?.stop(); split?.revert(); split = null; seen?.disconnect()
      const next = all[(all.indexOf(e) + 1) % all.length]
      words.innerHTML = `<a class="back" href="#${list}">All ${list}</a><h1>${e.name}</h1><div class="under">${label(e.v)}<span>${kind === 'event' ? [e.kind, e.year].filter(Boolean).join(', ') : e.length}</span></div><p>${e.about}</p>${facts(e.facts)}`
      call = cta(e); words.append(call.node); call.start()
      if (e.daily && status(e).state === 'live') words.append(el(days(e)))
      lead.style.setProperty('--c', e.bg); lead.style.setProperty('--on', e.on); lead.dataset.on = e.on
      rest.innerHTML = (kind === 'event' ? eventParts(e) : courseParts(e)) + `<a class="next-up" href="#${list}-${next.id}" data-on="${next.on}" style="--c:${next.bg};--on:${next.on}"><span>Next ${kind}</span><b>${next.name}${next.year ? ' ' + next.year : ''}</b></a>` + foot()
      document.title = `${e.name} ${e.year || ''}`.trim() + ' · FEC'
      ctx.dress()
      seen = reveal(node, '.head > *, .steps > li, .sides > div, .syllabus > li, .next-up > *')
      if (reduced) return
      split = SplitText.create(words.querySelector('h1'), { type: 'words,chars' })
      gsap.fromTo(split.chars, { yPercent: 110, fontVariationSettings: '"wdth" 50' }, { yPercent: 0, fontVariationSettings: '"wdth" 100', duration: 0.9, ease: 'expo.out', stagger: 0.014, delay })
      gsap.fromTo([...words.children].filter((n) => n.tagName !== 'H1'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, delay: delay + 0.1, clearProps: 'all' })
    }
    const keys = (k) => { if (k.key === 'Escape') location.hash = '#' + list }
    return {
      node, get bg() { return e.bg }, get id() { return e.id },
      mount(how) { art = grid(cv, e, { area }); fill(how === 'gate' ? 0.55 : 0); addEventListener('keydown', keys) },
      enter() {},
      async swap(next) {
        e = all.find((q) => q.id === next)
        await gsap.to([words, rest], { opacity: 0, duration: reduced ? 0 : 0.25, ease: 'power2.in' })
        node.scrollTop = 0; art.show(e); fill(); gsap.set([words, rest], { opacity: 1 })
      },
      destroy() { removeEventListener('keydown', keys); call.stop(); art.destroy(); seen?.disconnect() },
    }
  }
}
export const eventBg = (id) => events.find((e) => e.id === id).bg
export const courseBg = (id) => lookOf(courses.find((c) => c.id === id)).bg
