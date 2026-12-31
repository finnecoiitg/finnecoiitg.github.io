// The full page of one event or one course.
import { events, courses, verticals, status } from '../data.js'
import { cta } from '../cta.js'
import { facts, when, head, lead, draw } from '../parts.js'
import { label } from '../vertical.js'
import { foot } from '../foot.js'
import { setDay } from '../world.js'
import { el } from '../util.js'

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

export const detail = (kind) => (id) => {
  const all = kind === 'event' ? events : courses, list = kind + 's', e = all.find((q) => q.id === id), next = all[(all.indexOf(e) + 1) % all.length], call = cta(e)
  if (e.daily) setDay(status(e).day)
  const node = el(`<section class="page detail">
    ${lead(artOf(e), `<h1>${e.name}</h1><div class="meta">${label(e.v)}<span>${kind === 'event' ? when(e) : e.length}</span></div><p>${e.about}</p>${facts(e.facts)}`, '', e.photo)}
    ${kind === 'event' ? eventParts(e) : courseParts(e)}
    <a class="next-up" href="#${list}-${next.id}"><span>Next ${kind}</span><b>${next.name}${next.year ? ' ' + next.year : ''}</b></a>${foot()}</section>`)
  node.querySelector('.words').append(call.node); let figs
  return { node, title: `${e.name} ${e.year || ''}`.trim(), mount(kept) { call.start(); figs = draw(node, null, !!kept) }, destroy() { call.stop(); figs.destroy() } }
}
