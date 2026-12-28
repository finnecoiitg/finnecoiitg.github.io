// The pieces shared between pages.
import { status } from './data.js'
import { label } from './vertical.js'
import { picture } from './world.js'

export const arrow = '<svg class="arrow" viewBox="0 0 22 16" aria-hidden="true"><path d="M0 8h20M13 1l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
export const facts = (list) => list.length ? `<dl class="facts">${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''
export const when = (e) => [e.kind, e.year].filter(Boolean).join(', ')
export const head = (title, text = '', link = '') => `<div class="head"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}${link}</div>`
export const link = (href, text) => `<a class="more" href="${href}"${href[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${text}${arrow}</a>`

export const card = (e) => `<li data-v="${e.v.join(' ')}"><a class="card" data-id="${e.id}" href="#events-${e.id}">
  <div class="pic"><canvas data-art="${e.art}" aria-hidden="true"></canvas></div>
  <div class="card-words"><div class="meta">${label(e.v)}<span>${status(e).state === 'closed' ? when(e) : 'Coming next'}</span></div>
  <h3>${e.name}${status(e).state === 'closed' ? '' : ' ' + e.year}</h3><p>${e.about}</p>${facts(e.facts.slice(0, 2))}</div></a></li>`

export const row = (c) => `<li data-v="${c.v.join(' ')}"><a class="row" data-id="${c.id}" href="#courses-${c.id}">
  <div><h3>${c.name}</h3>${label(c.v)}</div><p>${c.about}</p><b>${c.length}</b>${arrow}</a></li>`

export function pictures(node, view) {
  const all = [...node.querySelectorAll('canvas[data-art]')].map((cv) => picture(cv, cv.dataset.art, view))
  return { destroy() { all.forEach((p) => p.destroy()) } }
}
