import gsap from '../vendor/gsap/index.js'
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

export function el(html) {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}

export function countdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), p = (n) => String(n).padStart(2, '0')
  const d = Math.floor(s / 86400)
  return (d ? d + 'd ' : '') + [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(p).join(':')
}

// Digits that roll instead of blinking.
export function roller(node) {
  let last = ''
  return (text) => {
    if (text === last) return
    const shape = (s) => s.replace(/\d/g, '0')
    if (shape(text) !== shape(last)) {
      node.innerHTML = '<span class="roll" aria-hidden="true">' + [...text].map((c) =>
        /\d/.test(c) ? '<span class="d"><b>' + [...'0123456789'].map((n) => `<i>${n}</i>`).join('') + '</b></span>'
          : `<span class="s${c === ':' ? ' colon' : ''}">${c === ' ' ? '&nbsp;' : c}</span>`).join('') + '</span><span class="sr"></span>'
    }
    const digits = text.match(/\d/g) || []
    node.querySelectorAll('.d b').forEach((b, i) => { b.style.transform = `translateY(${-digits[i] * 10}%)` })
    node.querySelector('.sr').textContent = text
    last = text
  }
}

// Things rise into place from the side they enter: from below when you scroll down, from above when you scroll up.
// They reset once they are off the screen, so it works every time and in both directions.
export function reveal(root, selector) {
  if (reduced) return null
  const quiet = reveal.off, parts = new Map(); let first = true
  const io = new IntersectionObserver((es) => {
    const come = []
    for (const e of es) {
      const n = e.target, at = parts.get(n)
      if (e.isIntersecting) { if (!at.shown) { at.shown = true; if (first && quiet) put(at, 0, true); else come.push(at) } }
      else if (at.shown || first) { at.shown = false; put(at, e.boundingClientRect.top < e.rootBounds.top ? -1 : 1) }
    }
    first = false
    come.forEach((at, i) => gsap.to(at.move, at.text ? { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05, delay: i * 0.06, overwrite: true } : { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: i * 0.06, overwrite: true, clearProps: 'opacity,transform' }))
  }, { root, rootMargin: '-3% 0px -5% 0px' })
  const put = (at, side) => { gsap.killTweensOf(at.move); gsap.set(at.move, at.text ? { opacity: 0, y: side * 22 } : side ? { opacity: 0, y: side * 22 } : { clearProps: 'opacity,transform' }) }
  root.querySelectorAll(selector).forEach((n) => { const text = /^H[12]$/.test(n.tagName), at = { text, move: text ? split(n) : n, shown: false }; parts.set(n, at); if (!quiet) put(at, 1); io.observe(n) })
  return io
}

const split = (node) => { node.innerHTML = node.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' '); return node.querySelectorAll('.w > span') }
// A heading comes up softly, word by word.
export function words(node, delay = 0) {
  if (reduced) return
  const text = node.textContent.trim()
  gsap.fromTo(split(node), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.06, delay, onComplete: () => { node.textContent = text } })
}

// A number runs up to its value. Keeps the rupee sign and Indian commas.
export function countUp(node, text, delay = 0) {
  if (reduced) return
  const to = +text.replace(/\D/g, ''), o = { v: 0 }, sign = text[0] === '₹' ? '₹' : ''
  node.style.minWidth = node.offsetWidth + 'px'; node.textContent = sign + '0'
  gsap.to(o, { v: to, duration: 1.8, delay, ease: 'expo.out', onUpdate: () => { node.textContent = sign + Math.round(o.v).toLocaleString('en-IN') }, onComplete: () => { node.textContent = text } })
}
