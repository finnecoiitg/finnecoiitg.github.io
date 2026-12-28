// The pieces shared between pages.
import { status } from './data.js'
import { label } from './vertical.js'
import { picture } from './world.js'

export const arrow = '<svg class="arrow" viewBox="0 0 22 16" aria-hidden="true"><path d="M0 8h20M13 1l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
export const facts = (list) => list.length ? `<dl class="facts">${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''
export const when = (e) => [e.kind, e.year].filter(Boolean).join(', ')
export const head = (title, text = '', link = '') => `<div class="head"><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>${link}</div>`
export const link = (href, text) => `<a class="more" href="${href}"${href[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${text}${arrow}</a>`

export const card = (e) => { const live = status(e).state !== 'closed'; return `<li data-v="${e.v.join(' ')}"><a class="card" data-id="${e.id}" href="#events-${e.id}">
  <div class="pic"><canvas data-art="${e.art}" aria-hidden="true"></canvas>${live ? '<b class="soon">Coming next</b>' : ''}</div>
  <div class="card-words"><h3>${e.name}${live ? ' ' + e.year : ''}</h3><p>${e.about}</p><div class="meta">${label(e.v)}<span>${when(e)}</span></div></div></a></li>` }

export const course = (c) => `<li data-v="${c.v.join(' ')}"><a class="card plain" data-id="${c.id}" href="#courses-${c.id}">
  <b class="length">${c.length}</b><h3>${c.name}</h3><p>${c.about}</p><div class="meta">${label(c.v)}${arrow}</div></a></li>`
export const tile = (href, name, text) => `<li><a class="tile" href="${href}"${href[0] === '#' ? '' : ' target="_blank" rel="noopener"'}><h3>${name}</h3><p>${text}</p>${arrow}</a></li>`

export function pictures(node) {
  const all = [...node.querySelectorAll('canvas[data-art]')].map((cv) => picture(cv, cv.dataset.art))
  return { destroy() { all.forEach((p) => p.destroy()) } }
}
