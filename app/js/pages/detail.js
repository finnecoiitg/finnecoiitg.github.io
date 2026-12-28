// The full page of one event or one course.
import { events, courses, verticals, status } from '../data.js'
import { cta } from '../cta.js'
import { facts, when, head } from '../parts.js'
import { label } from '../vertical.js'
import { foot } from '../foot.js'
import { setDay } from '../world.js'
import gsap from '../../vendor/gsap/index.js'
import { el, reduced, reveal, words } from '../util.js'

const table = (title, rows) => rows.length ? `<div><h2>${title}</h2><dl class="table">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>` : ''
const eventParts = (e) => {
  const side = table('Results', e.results) + table('Prizes', e.prizes) + (e.who ? `<div><h2>Who can enter</h2><p class="who">${e.who}</p></div>` : '')
  return (e.rounds.length ? `<section class="band">${head(status(e).state === 'closed' ? 'How it ran' : 'How it runs')}<ol class="steps">${e.rounds.map(([d, t, x]) => `<li><b>${d}</b><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>` : '')
    + (side ? `<section class="band"><div class="sides">${side}</div></section>` : '')
}
const courseParts = (c) => {
  const d = c.daily && status(c).state === 'live' ? status(c).day : 0
  return c.syllabus.length ? `<section class="band">${head('Day by day')}<ol class="syllabus">${c.syllabus.map(([t, x], i) => `<li class="${d && i === d - 1 ? 'today' : ''}${d && i >= d ? ' later' : ''}"><b>${i + 1}</b><div><h3>${t}</h3><p>${x}</p></div>${d && i === d - 1 ? '<span>Today</span>' : ''}</li>`).join('')}</ol></section>` : ''
}
const artOf = (e) => e.art || (e.daily && status(e).state === 'live' ? 'steps' : verticals.find((v) => v.id === e.v[0]).art)

export const detail = (kind) => (ctx, id) => {
  const all = kind === 'event' ? events : courses, list = kind + 's'
  let e = all.find((q) => q.id === id), call, seen
  const node = el(`<section class="page detail"><div class="lead scene" data-art="${artOf(e)}"><div class="words" data-scrub></div></div><div class="rest"></div></section>`)
  if (e.daily) setDay(status(e).day)
  const lead = node.querySelector('.lead'), box = node.querySelector('.words'), rest = node.querySelector('.rest')
  function fill() {
    call?.stop(); seen?.disconnect()
    const next = all[(all.indexOf(e) + 1) % all.length]
    if (e.daily) setDay(status(e).day)
    box.innerHTML = `<a class="back" href="#${list}">All ${list}</a><h1>${e.name}</h1><div class="meta">${label(e.v)}<span>${kind === 'event' ? when(e) : e.length}</span></div><p>${e.about}</p>${facts(e.facts)}`
    call = cta(e); box.append(call.node); call.start()
    rest.innerHTML = (kind === 'event' ? eventParts(e) : courseParts(e)) + `<a class="next-up" href="#${list}-${next.id}"><span>Next ${kind}</span><b>${next.name}${next.year ? ' ' + next.year : ''}</b></a>` + foot()
    document.title = `${e.name} ${e.year || ''}`.trim() + ' · FEC'
    words(box.querySelector('h1'), 0.05)
    seen = reveal(node, '.words > :not(h1), .head h2, .head p, .head .filter, .sides h2, .steps > li, .sides > div, .syllabus > li, .foot h2, .foot .btn, .foot-line')
  }
  const keys = (k) => { if (k.key === 'Escape') location.hash = '#' + list }
  return {
    node, get id() { return e.id },
    mount() { fill(); addEventListener('keydown', keys) },
    async swap(next) {
      e = all.find((q) => q.id === next)
      await gsap.to([box, rest], { opacity: 0, duration: reduced ? 0 : 0.3, ease: 'power2.in' })
      node.scrollTop = 0; lead.dataset.art = artOf(e); fill(); gsap.set([box, rest], { opacity: 1 }); ctx.rescene()
    },
    destroy() { removeEventListener('keydown', keys); call.stop(); seen?.disconnect() },
  }
}
