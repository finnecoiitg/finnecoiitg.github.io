// The pieces shared between pages.
import { status, verticals } from './data.js'
import { label } from './vertical.js'
import { shape } from './world.js'

export const arrow = '<svg class="arrow" viewBox="0 0 22 16" aria-hidden="true"><path d="M0 8h20M13 1l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
const out = (href) => (href[0] === '#' ? '' : ' target="_blank" rel="noopener"')
export const facts = (list) => list.length ? `<dl class="facts">${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''
export const when = (e) => [e.kind, e.year].filter(Boolean).join(', ')
export const head = (title, text = '', link = '') => `<div class="head"><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>${link}</div>`
export const link = (href, text) => `<a class="more" href="${href}"${out(href)}>${text}${arrow}</a>`
export const fig = (art) => `<canvas class="fig" data-art="${art}" aria-hidden="true"></canvas>`
const img = (p, lazy = '') => `<img src="./app/img/${p[0]}" width="${p[1]}" height="${p[2]}" alt="${p[3]}"${lazy}>`
// Words on the left; on the right a 3D shape that answers the cursor, or a photo if there is one.
export const lead = (art, words, more = '', photo) => `<div class="lead scene ${more}">${photo ? `<div class="photo">${img(photo)}</div>` : fig(art)}<div class="words">${words}</div></div>`
export const pic = (e, inside = '') => `<div class="pic${e.photo ? ' has-photo' : ''}">${e.photo ? img(e.photo, ' loading="lazy"') : `<canvas data-art="${e.art}" data-fit="middle" aria-hidden="true"></canvas>`}${inside}</div>`

// One shape beside several texts. It stays in view and turns into the shape of the text you have reached, in both directions.
export const story = (list) => `<section class="story scene"><div class="story-fig">${fig(list[0][0])}</div><div>${list.map(([art, words]) => `<div class="story-row" data-art="${art}"><div class="words">${words}</div></div>`).join('')}</div></section>`
export function follow(node, figs) {
  const rows = [...node.querySelectorAll('.story-row')], cv = node.querySelector('.story .fig'), line = matchMedia('(max-width: 899px)').matches ? 68 : 52
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; rows.forEach((r) => r.classList.toggle('on', r === e.target)); figs.of(cv).set(e.target.dataset.art) }), { rootMargin: `-${line}% 0px -${99 - line}% 0px` })
  rows[0].classList.add('on'); rows.forEach((r) => io.observe(r)); return () => io.disconnect()
}
// The days of a running course as bars: done, today, still to come.
export const days = (c) => { const { day } = status(c), n = c.daily.days; return `<div class="days" role="img" aria-label="Day ${day} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i + 1 < day ? 'done' : i + 1 === day ? 'today' : ''}" style="--n:${i / (n - 1)}"></i>`).join('')}</div>` }
export const artOf = (e) => e.art || (e.daily && status(e).state === 'live' ? 'steps' : verticals.find((v) => v.id === e.v[0]).art)

// v: the verticals to name. A vertical's own page passes only itself.
export const card = (e, v = e.v) => { const live = status(e).state !== 'closed'; return `<li data-v="${e.v.join(' ')}"><a class="card" href="#events-${e.id}">
  ${pic(e, live ? '<b class="soon">Coming next</b>' : '')}
  <div class="card-words"><h3>${e.name}${live ? ' ' + e.year : ''}</h3><p>${e.about}</p><div class="meta">${label(v)}<span>${when(e)}</span></div></div></a></li>` }
export const course = (c, v = c.v) => `<li data-v="${c.v.join(' ')}"><a class="card plain" href="#courses-${c.id}">
  <b class="length">${c.length}</b><h3>${c.name}</h3><p>${c.about}</p><div class="meta">${label(v)}${arrow}</div></a></li>`
// One line of a list: name and label, a sentence, a small note.
export const row = (href, name, sub, text, note = '') => `<li><a class="row" href="${href}"${out(href)}><div><h3>${name}</h3>${sub}</div><p>${text}</p><span class="note">${note}${arrow}</span></a></li>`
export const tile = (href, name, text) => `<li><a class="tile" href="${href}"${out(href)}><h3>${name}</h3><p>${text}</p>${arrow}</a></li>`

// Fill every 3D canvas on a page.
export function draw(node, tags, calm) { // calm: shapes are already built, for coming back to a spot
  const all = [...node.querySelectorAll('canvas[data-art]')].map((cv) => { const s = shape(cv, { live: cv.closest('.scene'), tags: cv.dataset.art === 'partners' ? tags : null, calm }); s.canvas = cv; return s })
  return { of: (cv) => all.find((s) => s.canvas === cv), destroy() { all.forEach((s) => s.destroy()) } }
}
