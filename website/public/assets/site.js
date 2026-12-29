{
const $ = (sel, root = document) => root.querySelector(sel), $$ = (sel, root = document) => [...root.querySelectorAll(sel)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))

// Header
const top_ = $('.top'), burger = $('.burger')
burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', String(top_.classList.toggle('open'))))
$$('.top nav a').forEach((link) => link.addEventListener('click', () => { top_.classList.remove('open'); burger.setAttribute('aria-expanded', 'false') }))
addEventListener('keydown', (event) => { if (event.key === 'Escape' && top_.classList.contains('open')) { top_.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus() } })

// Things appear once, and the small pictures only move while they can be seen
let waiting = $$('.r, mark')
const moving = new IntersectionObserver((items) => items.forEach((item) => item.target.classList.toggle('play', item.isIntersecting)))
if (!calm) $$('.art').forEach((item) => moving.observe(item))

// Words that light up
const say = $('.say')
if (say && !calm) { const text = say.textContent.trim(); say.innerHTML = ''; const whole = document.createElement('i'); whole.className = 'hush'; whole.textContent = text; text.split(/\s+/).forEach((word) => { const span = document.createElement('span'); span.textContent = `${word} `; span.setAttribute('aria-hidden', 'true'); say.append(span) }); say.after(whole) } else say?.querySelectorAll('span').forEach((span) => span.classList.add('lit'))

// Stories that stay on the screen while you scroll
const stories = calm ? [] : $$('[data-story]').map((root) => { root.classList.add('pin'); return { root, stick: $('.stick', root), scenes: $$('.scene', root), ticks: $$('.ticks i', root), sun: $('.sunball', root), hands: $$('[data-hand]', root), on: -1 } })
const hero = $('.show .laptop'), slip = $('.ph .slip')

function draw() {
  const high = innerHeight
  if (waiting.length) waiting = waiting.filter((item) => { if (item.getBoundingClientRect().top > high * 0.94) return true; item.classList.add('in'); return false })
  top_.classList.toggle('moved', scrollY > 8)
  if (hero && !calm) { const box = hero.parentElement.getBoundingClientRect(); const p = clamp((box.top - high * 0.12) / (high * 0.55)); hero.style.transform = `rotateX(${p * 26}deg) scale(${1 - p * 0.05})` }
  if (slip && !calm) slip.style.setProperty('--out', String(clamp(0.35 + scrollY / (high * 0.6))))
  if (say && !calm) { const box = say.getBoundingClientRect(); const p = clamp((high * 0.86 - box.top) / (high * 0.5 + box.height * 0.4)); const words = say.children; for (let i = 0; i < words.length; i++) words[i].classList.toggle('lit', i < p * words.length + 0.5) }
  for (const story of stories) {
    const box = story.root.getBoundingClientRect(); if (box.bottom < 0 || box.top > high) continue
    const p = clamp((66 - box.top) / (box.height - story.stick.offsetHeight)); const n = story.scenes.length; const on = Math.min(n - 1, Math.floor(p * n))
    if (on !== story.on) { story.on = on; story.root.dataset.on = on; story.scenes.forEach((scene, i) => { scene.classList.toggle('on', i === on); scene.toggleAttribute('inert', i !== on) }); story.ticks.forEach((tick, i) => tick.classList.toggle('on', i === on)) }
    if (story.sun) { const w = story.stick.offsetWidth, h = story.stick.offsetHeight, size = story.sun.offsetWidth; const phone = w <= 800; story.sun.style.transform = phone ? `translate(${w * 0.08 + p * (w * 0.84 - size)}px, ${h * (0.74 - Math.sin(p * Math.PI) * 0.12)}px)` : `translate(${w * 0.33 + p * (w * 0.65 - size)}px, ${h * (0.62 - Math.sin(p * Math.PI) * 0.6)}px)`; const at = clamp(p * n - 0.5, 0, n - 1), low = Math.floor(at), HOURS = [8, 9, 11, 13, 16], hour = HOURS[low] + (HOURS[Math.min(n - 1, low + 1)] - HOURS[low]) * (at - low); story.hands[0]?.setAttribute('transform', `rotate(${hour * 30})`); story.hands[1]?.setAttribute('transform', `rotate(${hour * 360})`) }
  }
}
let asked = false
const ask = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; draw() }) } }
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw()

// Roles
const tabs = $$('[role=tab]')
const choose = (tab) => tabs.forEach((item) => { const on = item === tab; item.setAttribute('aria-selected', String(on)); item.tabIndex = on ? 0 : -1; document.getElementById(item.getAttribute('aria-controls')).hidden = !on })
tabs.forEach((tab, i) => { tab.addEventListener('click', () => choose(tab)); tab.addEventListener('keydown', (event) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (step) { const next = tabs[(i + step + tabs.length) % tabs.length]; choose(next); next.focus() } }) })

// A new year: every class moves one step
const stairs = $('.stairs')
if (stairs) {
  const button = $('#start-year'), status = $('#year-status'), crowds = $$('.crowd', stairs); let done = false
  button.addEventListener('click', () => {
    done = !done
    const step = $$('.stair', stairs)[1].offsetLeft - $$('.stair', stairs)[0].offsetLeft
    crowds.forEach((crowd, i) => { crowd.style.transitionDelay = `${(done ? crowds.length - 1 - i : i) * 0.13}s`; crowd.style.transform = done ? `translate(${step}px, -62px)` : '' })
    $('span', button).textContent = done ? 'Undo' : 'Start 2027–28'; status.textContent = done ? '2027–28 has started. First year is ready for new admissions.' : '2026–27 is the current year.'
  })
  addEventListener('resize', () => { if (done) button.click() })
}

// EduRaPay: new payments arrive
const feed = $('.feed ul')
if (feed) {
  const people = JSON.parse($('#feed-data').textContent), money = (n) => `₹${n.toLocaleString('en-IN')}`; let at = 0, got = 1842000, left = 624000, timer
  const add = () => { const [name, what, amount, how] = people[at++ % people.length]; const li = document.createElement('li'); li.className = 'new'; const face = document.createElement('i'); face.className = 'face'; face.textContent = name.split(' ').map((word) => word[0]).join(''); const mid = document.createElement('div'); mid.textContent = name; const small = document.createElement('small'); small.textContent = `${what}, ${how}`; mid.append(small); const sum = document.createElement('b'); sum.textContent = money(amount); li.append(face, mid, sum); feed.prepend(li); if (feed.children.length > 6) feed.lastChild.remove()
    got += amount; left = Math.max(0, left - amount); const all = 2610000; for (const [id, value] of [['got', got], ['left', left]]) { $(`#${id}`).textContent = money(value); $(`#${id}-bar`).style.width = `${(value / all) * 100}%` } if (at > 40) { at = 0; got = 1842000; left = 624000 } }
  if (!calm) new IntersectionObserver(([item]) => { clearInterval(timer); if (item.isIntersecting) timer = setInterval(add, 2200) }).observe(feed)
}
const plan = $('#fee-plan')
if (plan) {
  const show = () => { const data = new FormData(plan), total = Number(data.get('category')), parts = Number(data.get('parts')), each = Math.floor(total / parts), list = $('#fee-parts'); $('#fee-total').textContent = `₹${total.toLocaleString('en-IN')}`; list.innerHTML = ''; for (let i = 0; i < parts; i++) { const li = document.createElement('li'), when = document.createElement('span'), sum = document.createElement('b'); when.textContent = new Date(2027, 6 + Math.round((i * 12) / parts), 15).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); sum.textContent = `₹${(i === parts - 1 ? total - each * (parts - 1) : each).toLocaleString('en-IN')}`; li.append(when, sum); list.append(li) } }
  plan.addEventListener('change', show); show()
}

// Home page: one payment, written down in four places
const till = $('#till')
if (till) {
  const go = $('.go', till), rows = $$('.ledger li', till), status = $('#till-status'); let timers = []
  const set = (n) => { till.dataset.step = n; rows.forEach((row, i) => row.classList.toggle('done', i < n)) }
  go.addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = []
    if (till.dataset.step !== '0') { set(0); go.textContent = 'Pay ₹3,750'; status.textContent = 'Nothing is paid yet.'; return }
    go.textContent = 'Paid. Start again'; const gap = calm ? 0 : 420
    rows.forEach((_, i) => timers.push(setTimeout(() => set(i + 1), 120 + i * gap)))
    timers.push(setTimeout(() => { status.textContent = '₹3,750 is paid. The fee, the receipt, the office total and the accounts are up to date.' }, 160 + rows.length * gap))
  })
}
// One film at a time
const films = $$('video'); films.forEach((film) => film.addEventListener('play', () => films.forEach((other) => other !== film && other.pause())))

// Demo request: sent by EmailJS when its keys were there at build time. Without them the visitor's own mail app opens
const form = $('#demo-form')
form?.addEventListener('submit', async (event) => {
  event.preventDefault()
  const data = Object.fromEntries(new FormData(form)); const product = data.product === 'Both' ? 'EduRaPay and EduRaERP' : data.product
  const text = [`I would like to see ${product}.`, '', `Name: ${data.name}`, `College or school: ${data.college}`, `City: ${data.city}`, `Phone: ${data.phone}`, `Email: ${data.email}`, `Students: ${data.size}`, data.message && `\n${data.message}`].filter((line) => line !== '' || true).filter(Boolean).join('\n')
  const status = $('#demo-status'), [service, template, key] = form.dataset.mail.split('|')
  if (key && event.submitter?.value !== 'whatsapp') {
    const button = $('.btn', form); button.disabled = true; status.textContent = 'Sending…'
    try {
      const answer = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ service_id: service, template_id: template, user_id: key, template_params: { from_name: data.name, from_email: data.email, reply_to: data.email, phone: data.phone, institute: data.college, subject: `Demo request: ${product}`, message: text, request_type: 'demo' } }) })
      if (!answer.ok) throw new Error(String(answer.status))
      status.textContent = 'Thank you. Your request has been sent, and we will contact you.'; form.reset(); return
    } catch { status.textContent = `That did not go through. Please call ${form.dataset.phone} or write to ${form.dataset.email}.`; return } finally { button.disabled = false }
  }
  const link = event.submitter?.value === 'whatsapp' ? `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(text)}` : `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Demo of ${product}: ${data.college}`)}&body=${encodeURIComponent(text)}`
  $('#demo-status').textContent = `Your message is ready in your ${event.submitter?.value === 'whatsapp' ? 'WhatsApp' : 'email app'}. Press send there. Nothing opened? Call ${form.dataset.phone}.`
  location.href = link
})
}
