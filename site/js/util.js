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
