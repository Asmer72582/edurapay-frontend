// The home page: both products together.
import { groups, modules } from './erp.mjs'
import { features, paid } from './pay.mjs'
import { site } from './config.mjs'
import { demo, faq, icon, mascot, page, phone } from './parts.mjs'
const row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`
const laptop = (name, alt) => `<div class="laptop"><div class="lid"><img src="../assets/img/${name}.webp" width="1500" height="938" alt="${alt}"></div><div class="deck"></div></div>`

const ledger = [
  ['wallet', 'The fee', 'Annual fee, part 2 of Zaid Mulla', 'Due', 'Paid'],
  ['receipt-indian-rupee', 'The receipt', 'Numbered, for the family and the office', 'None', 'R-1042'],
  ['chart-column', 'Collected this year', 'On the dashboard of the principal', '₹24,71,000', '₹24,74,750'],
  ['scale', 'The accounts', 'Bank and student fees, both sides', 'Open', 'Written'],
]
// What each product does alone and together. 1 yes, 0 no.
const table = [
  ['Send a payment link to a family', 1, 0], ['Take UPI, card and netbanking', 1, 0], ['Receipts and collection reports', 1, 1], ['Fees in installments, with due dates', 1, 1],
  ['Student records and admissions', 0, 1], ['Timetable, attendance and results', 0, 1], ['Teachers, staff and payroll', 0, 1], ['Accounts and audit', 0, 1], ['Student and parent portal with all of it', 0, 1],
]
const cell = (on) => (on ? `<td>${icon('check')}<span class="hush">Yes</span></td>` : '<td class="no"><span aria-hidden="true">–</span><span class="hush">No</span></td>')
const film = (id, title, text, minutes) => `<figure class="film" data-site="${id === 'edurapay' ? 'pay' : 'erp'}"><video controls preload="none" playsinline width="1280" height="720" poster="../film/${id}.jpg" aria-label="${title}"><source src="../film/${id}.mp4" type="video/mp4"><track kind="captions" src="../film/${id}.vtt" srclang="en" label="English"></video><figcaption><h3>${title}</h3><p>${text}</p><span class="note">${minutes}, with sound and captions</span></figcaption></figure>`

export const home = () => page({ kind: 'home', title: 'EduRaPay and EduRaERP: fee collection and college management', text: 'EduRaERP runs the college, from admission to alumni. EduRaPay collects the fees from one link. Use one, or both together.', path: 'index.html', body: `
<section class="duo-hero"><div class="wrap"><h1>Run the college.<br><mark>Collect the fees.</mark></h1><p class="lead">EduRaERP keeps every record of a school or college in one place. EduRaPay brings in the fees from one link. Take one, or let them work together.</p><div class="btns"><a class="btn" href="#demo">Book a demo ${icon('arrow-right')}</a><a class="btn line" href="#films">Watch the films</a></div></div>
<div class="stage"><div class="wrap"><a class="tab-pay" href="../pay/index.html">EduRaPay ${icon('arrow-right')}</a><a class="tab-erp" href="../erp/index.html">EduRaERP ${icon('arrow-right')}</a>${phone(paid)}${laptop('dashboard', 'Dashboard of EduRaERP with attendance, fees and open work of a sample college')}<i class="token" aria-hidden="true"><b></b></i></div></div></section>

<section class="band on-deep" id="together"><div class="wrap"><div class="head"><h2>Paid on the phone. <mark>Written in the records.</mark></h2><p class="lead">With both products, nobody types a payment twice. Press Pay and watch what happens in the college.</p></div>
<div class="till" id="till" data-step="0">${phone(`<div class="app tint"><h5>Greenfield College</h5><div class="box">${row('Student', 'Zaid Mulla')}${row('Class', 'S.Y. B.A. A')}${row('Fee', 'Annual, part 2')}${row('Due', '15 January')}</div><div class="box"><span>Amount to pay</span><p class="sum">₹3,750</p></div><div class="box">${row('Fee for the year', '₹7,500')}${row('Already paid', '₹3,750')}</div><button class="go" type="button">Pay ₹3,750</button></div>`)}
<div><ol class="ledger">${ledger.map(([name, title, text, before, after]) => `<li>${icon(name)}<div><h3>${title}</h3><p>${text}</p></div><span class="state"><s>${before}</s><b>${after}</b></span></li>`).join('')}</ol><p class="note" id="till-status" role="status">Nothing is paid yet.</p><p class="note">A playable example with invented amounts. No money moves.</p></div></div></div></section>

<section class="product" data-site="pay"><div class="wrap"><div class="intro"><div><h2>EduRaPay</h2><p class="big">Fees paid from <mark>one link.</mark></p><p class="lead">Send it on WhatsApp. The family checks the student and the amount, pays by UPI, card or netbanking, and has a receipt. The office sees who paid.</p><div class="btns"><a class="btn sun" href="../pay/index.html">See how it works ${icon('arrow-right')}</a></div></div>${mascot('pay', 'show-on-dark')}</div>
<ul class="does">${features.map(([name, title, text], n) => `<li class="r" style="--n:${n % 3}">${icon(name)}<h3>${title}</h3><p>${text}</p></li>`).join('')}</ul></div></section>
<section class="product" data-site="erp"><div class="wrap"><div class="intro"><div><h2>EduRaERP</h2><p class="big">Your whole college, <mark>in one place.</mark></p><p class="lead">From the first question of a family to the alumni list. ${modules.length} modules share one record for each student. Switch off what you do not need.</p><div class="btns"><a class="btn sun" href="../erp/index.html">See how it works ${icon('arrow-right')}</a></div></div>${mascot('erp', 'read-on-dark')}</div>
<div class="shelf">${groups.map((group, n) => `<div class="r" style="--n:${n % 3}"><h3>${group.name}</h3>${modules.filter((one) => one.group === group.id).map((one) => `<a href="../erp/${one.slug}.html">${icon(one.icon)}<span>${one.name}</span>${icon('arrow-right')}</a>`).join('')}</div>`).join('')}</div></div></section>

<section class="band" id="choose"><div class="wrap"><div class="head"><h2>Which one <mark>fits you?</mark></h2><p class="lead">Do you already have a system for records, and only the fees are a problem? Take EduRaPay. Is everything in registers and spreadsheets? Start with EduRaERP.</p></div>
<table class="fit"><thead><tr><th scope="col"><span class="hush">What you need</span></th><th scope="col">EduRaPay</th><th scope="col">EduRaERP</th><th scope="col"><mark>Both</mark></th></tr></thead><tbody>${table.map(([name, pay, erp]) => `<tr><th scope="row">${name}</th>${cell(pay)}${cell(erp)}${cell(pay || erp)}</tr>`).join('')}<tr><th scope="row">Online payments land in the ERP by themselves</th>${cell(0)}${cell(0)}${cell(1)}</tr><tr><th scope="row">QR stand: scan, find your name, pay</th>${cell(0)}${cell(0)}${cell(1)}</tr></tbody></table></div></section>

<section class="band on-deep" id="films"><div class="wrap"><div class="head"><h2>Two short <mark>films</mark></h2></div><div class="films">${film('edurapay', 'Tomorrow', 'Two friends see the queue at the fee counter and decide to pay tomorrow. EduRaPay, told as a story.', 'Under two minutes')}${film('eduraerp', 'A college in one place', 'From registers and spreadsheets to one record. EduRaERP, module by module.', 'Just over two minutes')}</div></div></section>

<section class="band" id="start"><div class="wrap"><div class="head"><h2>How a college <mark>begins</mark></h2></div><ol class="how four">${[['See it', 'We show you the product with a sample college and answer your questions.'], ['Choose', 'Start with one part, such as fees or attendance, or take everything.'], ['Bring your lists', 'Students come in from Excel. Programs, classes and fees are set up once.'], ['Start with one class', 'Try it with real work. Then open it for the whole college.']].map(([name, text], n) => `<li class="r" style="--n:${n}"><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol></div></section>

<section class="band shelf-band"><div class="wrap split middle"><div><h2>Posters for <mark>your notice board</mark></h2><p class="lead" style="margin-top:18px">Everything both products do, on one A3 sheet each. For the staff room, a meeting or WhatsApp.</p><div class="btns"><a class="btn" href="../posters.html">Open the posters ${icon('arrow-right')}</a></div></div><a class="fan" href="../posters.html" aria-label="Open the posters">${['edurapay', 'both', 'eduraerp'].map((name) => `<img src="../posters/${name}-small.webp" width="560" height="792" loading="lazy" alt="">`).join('')}</a></div></section>

${faq('erp', [
  ['Do we have to take both?', 'No. EduRaPay works on its own, next to the system you have. EduRaERP works on its own too, with fees taken at the counter.'],
  ['How do families pay?', 'They open a link or scan a QR code, check the student and the amount, and pay by UPI, card or netbanking on a Razorpay checkout.'],
  ['Do parents need an app?', 'No. The payment page and the portal open in the browser of any phone.'],
  ['Can we bring our present student list?', 'Yes. EduRaERP reads students from one Excel file and shows you what needs a correction before it saves.'],
  ['Who can see our records?', 'Your own staff, and only what you allow. You lock or open each module for a role or for one person. Students see their own record.'],
  ['What is still coming?', `${[!site.ready.machines && 'Attendance from fingerprint and face machines', !site.ready.tally && 'files for TallyPrime', 'automatic fee reminders on WhatsApp'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1')}. These are being tested, and we tell you when they are ready.`],
])}${demo('Both')}` })
