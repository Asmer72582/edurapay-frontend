import { groups, modules } from './erp.mjs'
import { site } from './config.mjs'
import { demo, faq, icon, mini, page, mascot } from './parts.mjs'
const img = (name, alt, lazy = true) => `<img src="../assets/img/${name}.webp" ${name.startsWith('p-') ? 'width="640" height="1385"' : 'width="1500" height="938"'} alt="${alt}"${lazy ? ' loading="lazy"' : ''}>`
const laptop = (name, alt, lazy) => `<div class="laptop"><div class="lid">${img(name, alt, lazy)}</div><div class="deck"></div></div>`
const phone = (name, alt, lazy) => `<div class="phone"><div class="glass">${img(name, alt, lazy)}</div></div>`

const day = [
  ['8:00', 'The week is already planned', 'Teachers open today’s lectures on the phone. Students see which room to go to.', laptop('timetable', 'Weekly timetable of a class')],
  ['9:00', 'The first class is marked', 'Everyone present, then a tap for the two who are not. Saved before the lecture starts.', phone('p-mark', 'Marking attendance on a phone')],
  ['11:00', 'A fee is paid at the gate', 'A student scans the QR stand, finds the name and pays. No form and no queue.', phone('p-qr3', 'Fee page after scanning the QR')],
  ['1:00', 'The accounts are up to date', 'The payment is on the fee page, with a receipt. What is still overdue stays on top.', laptop('fees', 'Fees and payments page')],
  ['4:00', 'The principal sees the whole day', 'Attendance, collection and open work on one page, before going home.', laptop('dashboard', 'Dashboard of the college')],
]
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-34" width="8" height="36" fill="var(--roof)"/><circle cy="-62" r="36" fill="var(--leaf)"/><path d="M0-98a36 36 0 0 1 0 72a50 50 0 0 0 0-72z" fill="var(--leaf-dark)"/></g>`
const windows = (x, y, cols, rows) => Array.from({ length: cols * rows }, (_, n) => `<rect x="${x + (n % cols) * 34}" y="${y + Math.floor(n / cols) * 44}" width="18" height="28" rx="9" fill="var(--hill-near)"/>`).join('')
const campus = `<svg viewBox="0 0 1440 300" aria-hidden="true"><path d="M0 170C200 90 420 150 640 120S1120 60 1440 150V300H0Z" fill="var(--hill)"/><path d="M0 232C260 180 520 236 800 214S1260 180 1440 226V300H0Z" fill="var(--hill-near)"/>
<g transform="translate(150 78)"><rect y="62" width="400" height="130" fill="var(--stone)"/><path d="M250 62h150v130H250z" fill="var(--stone-shade)"/><path d="M-10 62H410L396 46H4Z" fill="var(--roof)"/>${windows(22, 80, 4, 2)}${windows(262, 80, 4, 2)}<rect x="164" y="-20" width="72" height="212" fill="var(--stone)"/><path d="M206-20h30v212h-30z" fill="var(--stone-shade)"/><path d="M156-20H244L200-66Z" fill="var(--roof)"/><circle cx="200" cy="20" r="23" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/><g transform="translate(200 20)" stroke="var(--ink)" stroke-linecap="round"><path data-hand d="M0 0V-10" stroke-width="4"/><path data-hand d="M0 0V-17" stroke-width="2.5"/></g><path d="M182 192v-40a18 18 0 0 1 36 0v40z" fill="var(--roof)"/></g>
${tree(110, 272, 1)}${tree(590, 276, 1.15)}${tree(660, 270, .8)}${tree(1290, 266, 1.1)}${tree(1370, 272, .85)}<path d="M0 268C300 250 900 284 1440 262V300H0Z" fill="var(--leaf)"/></svg>`

const roles = [
  ['admin', 'Admin', 'Runs the college from one page', ['See what needs an answer today', 'Decide who may open which module', 'Start a new academic year', 'Look back at any past year'], laptop('dashboard', 'Dashboard of an admin')],
  ['teacher', 'Teacher', 'Less paper between two lectures', ['Today’s lectures and rooms', 'Attendance with a few taps', 'Marks for own subjects', 'Leave and notices from the phone'], phone('p-teach', 'Dashboard of a teacher on a phone')],
  ['student', 'Student', 'Knows where they stand', ['Attendance day by day', 'Results as soon as they are published', 'Timetable for the week', 'Fees and receipts'], phone('p-attendance', 'Attendance calendar of a student on a phone')],
  ['parent', 'Parent', 'Does not have to call the office', ['What is paid and what is left', 'Pay with UPI, card or netbanking', 'Receipts in one place', 'Notices about their child'], phone('p-fees', 'Fee page for a parent on a phone')],
  ['accounts', 'Accountant', 'Closes the day without a spreadsheet', ['Counter and online payments together', 'Overdue students on top', 'Vouchers made from fees and salaries', 'Statements for the auditor'], laptop('balance', 'Trial balance in Accounts and audit')],
]
const crowds = [['First year', '114', 'var(--bright)'], ['Second year', '99', 'var(--good)'], ['Third year', '87', 'var(--roof)'], ['Alumni', '', '']]

const card = ([item, size], tone = '') => size === 'big' || size === 'wide'
  ? `<a class="card big ${size} r ${tone}" href="${item.slug}.html"><div class="txt"><h4>${icon(item.icon)}${item.name}</h4><p>${item.lead}</p><span class="more">How it works ${icon('arrow-right')}</span></div><div class="crop">${img(item.img, '')}</div></a>`
  : `<a class="card ${size} r ${tone}" href="${item.slug}.html"><h4>${icon(item.icon)}${item.name}</h4><p>${item.head}</p><div class="art" aria-hidden="true">${mini(item.mini)}</div><span class="more">How it works ${icon('arrow-right')}</span></a>`
// Which modules sit in a row, and how wide. Six columns: big 4, small 2, half 3, wide 6.
const rows = {
  students: [['students', 'big'], ['admissions', 'small'], ['enquiries', 'half'], ['student-portal', 'half']],
  teaching: [['timetable', 'big'], ['academics', 'small'], ['exams', 'small'], ['attendance', 'big']],
  money: [['fees', 'big'], ['smart-qr', 'small'], ['accounts-audit', 'wide']],
  people: [['faculty', 'half'], ['staff-hr', 'half']],
  campus: [['library', 'half'], ['transport', 'half'], ['inventory', 'half'], ['communication', 'half']],
  control: [['dashboard-reports', 'half'], ['years-settings', 'half']],
}

export const erpHome = () => page({ kind: 'erp', title: 'EduRaERP: your whole college, in one place', text: 'Admissions, attendance, exams, fees, accounts and more for schools and colleges, on phone, tablet and laptop.', path: 'erp/index.html', body: `
<section class="hero"><div class="floor"></div><div class="wrap"><h1>Your whole college, <span class="keep"><mark>in one place.</mark></span></h1><p class="lead">Admissions, attendance, exams, fees and accounts. One system that everyone can use on the phone they already have.</p><div class="btns"><a class="btn" href="#demo">Book a demo ${icon('arrow-right')}</a><a class="btn line" href="#day">See one day</a></div></div>
<div class="show">${laptop('dashboard', 'Dashboard of EduRaERP with attendance, fees and open work of a sample college', false)}${phone('p-home', 'Student portal on a phone', false)}<div class="chip a">${icon('check')}<div><b>Attendance saved</b><span>F.Y. B.A. A, 34 students</span></div></div><div class="chip b">${icon('wallet')}<div><b>₹3,750 received</b><span>B.A. annual fee</span></div></div></div></section>
<section class="band"><div class="wrap"><div class="tell"><p class="say">Admissions in one register. Fees in another. Attendance on paper. EduRaERP keeps it all on one record, so every person in the college sees the same answer.</p>${mascot('erp', 'read')}</div></div></section>
<section class="day" id="day" data-story><div class="stick"><div class="land"><div class="sunball"></div>${campus}</div>${day.map(([time, title, text, picture]) => `<article class="scene"><div class="wrap"><div class="say-it"><time>${time}</time><h3>${title}</h3><p>${text}</p></div><div class="see">${picture}</div></div></article>`).join('')}<div class="ticks" aria-hidden="true">${day.map(() => '<i></i>').join('')}</div></div></section>
<section class="band" id="modules"><div class="wrap"><div class="head"><h2>Everything a college does. <mark>${modules.length} modules.</mark></h2><p class="lead">Use all of them, or switch off what you do not need. Open one to see how it works.</p></div>
${groups.map((group) => `<div class="group" id="${group.id}"><header><h3>${group.name}</h3><p>${group.line}</p></header><div class="cards">${rows[group.id].map(([slug, size]) => card([modules.find((item) => item.slug === slug), size], slug === 'smart-qr' ? 'dark-card' : '')).join('')}</div></div>`).join('')}</div></section>
<section class="band on-deep" id="roles"><div class="wrap"><div class="head"><h2>Each person sees <mark>their own ERP</mark></h2></div><div class="tabs" role="tablist" aria-label="Roles">${roles.map(([id, name], n) => `<button type="button" role="tab" id="t-${id}" aria-controls="r-${id}" aria-selected="${!n}" tabindex="${n ? -1 : 0}">${name}</button>`).join('')}</div>${roles.map(([id, , title, list, picture], n) => `<div class="role" role="tabpanel" id="r-${id}" aria-labelledby="t-${id}"${n ? ' hidden' : ''}><div><h3 style="font-size:clamp(26px,3vw,40px)">${title}</h3><ul class="ticked">${list.map((text) => `<li>${icon('check')}<span>${text}</span></li>`).join('')}</ul></div><div class="see">${picture}</div></div>`).join('')}</div></section>
<section class="band" id="year"><div class="wrap lift"><div><h2>A new year <mark>without retyping</mark></h2><p class="lead" style="margin-top:18px">Classes move up, the last one becomes alumni, and teachers, fees and holidays come along. Try it.</p><div class="btns"><button class="btn" type="button" id="start-year"><span>Start 2027–28</span></button><a class="btn line" href="years-settings.html">How it works</a></div><p class="note" id="year-status" role="status" style="margin-top:16px">2026–27 is the current year.</p></div>
<div class="stairs" role="img" aria-label="First year has 114 students, second year 99, third year 87. In the new year each group moves one step up and third year becomes alumni.">${crowds.map(([name, count, color], n) => `<div class="stair" style="--s:${n}">${name}${n === 3 ? '<small>stay in touch</small>' : `<small>class</small><div class="crowd" style="--c:${color}"><b>${count}</b><span class="dots"><i></i><i></i><i></i></span></div>`}</div>`).join('')}</div></div></section>
<section class="band" style="background:var(--pale)"><div class="wrap"><div class="head"><h2>You decide <mark>who sees what</mark></h2></div><ul class="facts">${[['lock', 'Access by role', 'Lock or open a module for a role, or for one person.'], ['shield-check', 'Private by default', 'Students see their own record only. The QR page shows short names.'], ['file-text', 'A written trail', 'The activity log keeps who changed what, and when.'], ['smartphone', 'Fits every screen', 'Phone, tablet and laptop, without sideways scrolling.']].map(([name, title, text], n) => `<li class="r" style="--n:${n}">${icon(name)}<h3>${title}</h3><p>${text}</p></li>`).join('')}</ul></div></section>
<section class="band"><div class="wrap"><div class="pair" style="--other:#6a1be0"><div><h2>Fees come in through EduRaPay</h2><p>Families pay from a link or a QR code. The payment and the receipt appear in the ERP.</p><div class="btns"><a class="btn sun" href="../pay/index.html">Meet EduRaPay ${icon('arrow-right')}</a></div></div><div class="see">${phone('p-fees', 'Paying a fee on a phone')}</div></div></div></section>
${faq('erp', [
  ['Can we start with only a few modules?', 'Yes. Switch off what you do not use. It disappears from the menu, and nothing is lost if you switch it on later.'],
  ['Can we take attendance per lecture?', `Yes. Each college chooses once a day or every lecture. ${site.ready.machines ? 'Fingerprint and face machines can mark it too.' : 'Support for fingerprint and face machines is coming soon.'}`],
  ['What happens to old data in a new year?', 'It stays. Each past year keeps its classes, attendance, results, timetable and fees, and you can open it any time.'],
  ['Do parents need to install an app?', 'No. The portal opens in the browser of any phone.'],
  ['Can we use EduRaPay without the ERP?', 'Yes. EduRaPay also works on its own, next to an ERP you already have.'],
])}${demo('EduRaERP')}` })

