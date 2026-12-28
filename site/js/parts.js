// The pieces shared between pages: an event is always a card, a course is always a row.
import { status, verticals } from './data.js'
import { label } from './vertical.js'
import { grid } from './grid.js'

export const facts = (list) => list.length ? `<dl class="facts">${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''

export const card = (e) => `<li data-v="${e.v.join(' ')}"><a class="card" data-id="${e.id}" href="#events-${e.id}" style="--c:${e.bg};--on:${e.on}">
  <canvas data-art="${e.id}" aria-hidden="true"></canvas>
  <div class="card-words"><div class="card-top">${label(e.v)}<span>${[e.kind, e.year].filter(Boolean).join(', ')}</span></div>
  <h3>${e.name}</h3><p>${e.about}</p>${facts(e.facts.slice(0, 2))}<span class="more">${status(e).state === 'closed' ? 'See the full event' : 'See what’s coming'}</span></div></a></li>`

export const row = (c) => `<li data-v="${c.v.join(' ')}"><a class="row" data-id="${c.id}" href="#courses-${c.id}">
  <div><h3>${c.name}</h3>${label(c.v)}</div>
  <div class="row-about"><p>${c.about}</p><span class="more">${c.syllabus.length ? 'See the syllabus' : 'See the course'}</span></div>
  <b>${c.length}</b></a></li>`

export function drawCards(node, list, opts = {}) {
  return [...node.querySelectorAll('canvas[data-art]')].map((cv) => grid(cv, list.find((q) => q.id === cv.dataset.art), { density: 26, min: 7, ...opts }))
}
export const lookOf = (c) => { const v = verticals.find((q) => q.id === c.v[0]) || verticals[0]; return { art: v.art, bg: v.bg, on: v.on, cells: v.cells } }
