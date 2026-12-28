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

// Things rise into place the first time they are scrolled to.
export function reveal(root, selector) {
  if (reduced || reveal.off) return null
  const io = new IntersectionObserver((es) => {
    const now = es.filter((e) => e.isIntersecting).map((e) => e.target)
    if (!now.length) return
    now.forEach((n) => io.unobserve(n))
    gsap.to(now, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'opacity,transform' })
  }, { root, rootMargin: '0px 0px -5% 0px' })
  root.querySelectorAll(selector).forEach((n) => { gsap.set(n, { opacity: 0, y: 36 }); io.observe(n) })
  return io
}

// A heading comes up word by word from behind its own baseline.
export function words(node, delay = 0) {
  if (reduced) return
  const text = node.textContent.trim()
  node.innerHTML = text.split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ')
  gsap.fromTo(node.querySelectorAll('.w > span'), { yPercent: 112 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.07, delay, onComplete: () => { node.textContent = text } })
}

// A number runs up to its value. Keeps the rupee sign and Indian commas.
export function countUp(node, text, delay = 0) {
  if (reduced) return
  const to = +text.replace(/\D/g, ''), o = { v: 0 }, sign = text[0] === '₹' ? '₹' : ''
  node.style.minWidth = node.offsetWidth + 'px'; node.textContent = sign + '0'
  gsap.to(o, { v: to, duration: 1.8, delay, ease: 'expo.out', onUpdate: () => { node.textContent = sign + Math.round(o.v).toLocaleString('en-IN') }, onComplete: () => { node.textContent = text } })
}
