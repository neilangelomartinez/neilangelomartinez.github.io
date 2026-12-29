const one = selector => document.querySelector(selector)
const toggle = one('#toggle')
const nav = one('#nav')
function menu(open) {
  nav.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.addEventListener('click', () => {
  const opening = !nav.classList.contains('open')
  menu(opening)
  if (opening) nav.querySelector('a').focus()
})
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && e.target !== toggle) menu(false)
})
nav.addEventListener('click', () => menu(false))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false)
    toggle.focus()
  }
})
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit' })
function showTime() { one('#time').textContent = clock.format(new Date()) }
showTime()
setInterval(showTime, 10000)

for (let i = 0; i < 45; i++) {
  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse')
  const attributes = {cx: 300, cy: 301, rx: 282 - i * 1.45, ry: 278 - i * 3.4, transform: 'rotate(' + (i * 2.75 - 30) + ' 300 301)'}
  for (const [name, value] of Object.entries(attributes)) ring.setAttribute(name, value)
  one('#rings').append(ring)
}
document.querySelectorAll('[data-ratio]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-ratio]').forEach(other => other.setAttribute('aria-pressed', String(btn === other)))
  one('.preview img').style.width = (Number(btn.dataset.ratio) / 1.5 * 100) + '%'
}))
one('#source').addEventListener('input', e => {
  one('#url').value = e.target.value ? '?' + new URLSearchParams({utm_source: e.target.value}) : 'Enter a source to generate the query.'
})
one('#safe').addEventListener('click', () => {
  const frame = one('#frame')
  frame.hidden = !frame.hidden
  one('#safe').setAttribute('aria-pressed', String(!frame.hidden))
})

// Only show public activity on this portfolio or on the two showcased projects.
async function publicActivity() {
  const account = 'neilangelomartinez'
  const projects = ['utmkit', 'creative-inspector', account + '.github.io']
  const response = await fetch('https://api.github.com/users/' + account + '/events/public?per_page=30', {credentials:'omit', referrerPolicy:'no-referrer'})
  if (!response.ok) return
  const events = await response.json()
  const push = events.find(e => e.type === 'PushEvent' && projects.includes(e.repo.name.split('/')[1]) && e.repo.name.startsWith(account + '/'))
  if (!push) return
  const day = new Date(push.created_at).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})
  one('#event').textContent = 'Pushed to ' + push.repo.name.split('/')[1] + ' · ' + day
}
publicActivity().catch(() => {}) // The profile link also works without API access.
