// Makes the three A3 posters. Run: node print/build.mjs   (then node src/build.mjs for the page with the downloads)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { site } from '../src/config.mjs'
import { groups, modules } from '../src/erp.mjs'
import { features } from '../src/pay.mjs'
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.join(here, '../..'), out = path.join(here, '../public/posters')
const puppeteer = createRequire(path.join(repo, 'edurapay-videos/x.js'))('puppeteer-core'), QR = createRequire(path.join(repo, 'eduraerp/x.js'))('qrcode')
mkdirSync(out, { recursive: true })
const icons = JSON.parse(readFileSync(path.join(here, '../src/icons.json')))
const icon = (n, mm, color = 'currentColor') => `<svg class="i" viewBox="0 0 24 24" style="width:${mm}mm;height:${mm}mm;color:${color}">${icons[n]}</svg>`
const A = '../public/assets', brand = (kind, n) => `${A}/brand/${kind}/${n}.svg`, img = (n) => `${A}/img/${n}.webp`
const qr = (await QR.toString(`tel:${site.phone.replace(/ /g, '')}`, { type: 'svg', errorCorrectionLevel: 'M', margin: 3, color: { dark: '#0d1338', light: '#ffffff' } }))
const at = (o) => Object.entries(o).map(([k, v]) => `${k}:${typeof v === 'number' ? `${v}mm` : v}`).join(';')
const phone = (name, w, pos) => `<div class="phone" style="${at({ width: w, ...pos })}"><img src="${img(name)}"></div>`
const laptop = (name, w, pos) => `<div class="lap" style="${at({ width: w, ...pos })}"><img src="${img(name)}"></div>`
const page = (inner, bg) => `<div class="page"><section class="sheet" style="background:${bg}"><div class="trim">${inner}</div></section></div>`
const foot = (deep) => `<div class="foot" style="background:${deep}"></div><div class="contact"><div style="flex:1"><h2 style="font-size:35pt">Book a demo</h2><p style="font-size:23pt;font-weight:600;margin-top:2.4mm">${site.phone} <span style="font-weight:400;opacity:.75;font-size:17pt;margin-left:5mm">www.edurapay.in</span></p></div><p style="font-size:14pt;font-weight:600;text-align:right;line-height:1.2">Scan to<br>call us</p><div class="qr">${qr}</div></div>`
// The elephant's head from the logo, large. u = mm for one unit of the drawing
const head = (u, x, y, light) => `<svg class="abs" viewBox="0 0 260 230" style="left:${x}mm;top:${y}mm;width:${260 * u}mm;height:${230 * u}mm;overflow:visible"><circle cx="86" cy="110" r="66" fill="${light}"/><path d="M112 36H136A60 60 0 0 1 196 96V130H160V172H112Z" fill="#fff"/><path d="M176 108V178a24 24 0 0 0 48 0V166" fill="none" stroke="#fff" stroke-width="40"/><circle cx="150" cy="92" r="9.5" fill="#0d1338"/></svg>`

// A payment page of EduRaPay, drawn in mm so that it stays sharp in print
const line = (a, b) => `<div style="display:flex;justify-content:space-between;padding:1.05mm 0"><span style="color:var(--muted)">${a}</span><b style="font-weight:620">${b}</b></div>`
const paid = (w, pos) => { const k = w / 66; return `<div class="phone" style="${at({ width: w, ...pos })}"><div class="glass" data-site="pay" style="border-radius:7%/3.4%;height:${w * 2.12}mm"><div style="zoom:${k};width:62.6mm;padding:12mm 5mm 5mm;font-size:8.6pt;text-align:center"><div style="width:19mm;height:19mm;border-radius:50%;background:var(--good);display:grid;place-items:center;margin:0 auto 5mm;color:#fff">${icon('check', 11)}</div><h3 style="font-size:12.5pt">Payment received</h3><p style="font:700 32pt/1.15 var(--display);letter-spacing:-.045em">₹3,750</p><div style="border:.3mm solid var(--line);border-radius:3mm;padding:2.4mm 3mm;margin-top:4mm;text-align:left">${line('Student', 'Zaid Mulla')}${line('Class', 'S.Y. B.A. A')}${line('Fee', 'Annual, part 2')}${line('Paid by', 'UPI')}${line('Receipt', 'R-1042')}</div><p style="color:var(--muted);text-align:left;margin:4mm 0 1.6mm">Paid earlier this year</p><div style="border:.3mm solid var(--line);border-radius:3mm;padding:2.4mm 3mm;text-align:left">${line('Annual, part 1', '₹3,750')}${line('Exam fee', '₹1,600')}</div><div style="background:var(--brand);color:#fff;border-radius:3mm;padding:3.2mm;margin-top:6mm;font:640 10pt var(--display)">Download receipt</div></div></div></div>` }

// ---- EduRaPay ----
const steps = [['The link arrives', 'By WhatsApp or email, for one student and one fee.'], ['The family checks it', 'College, student and amount are on one page.'], ['They pay their way', 'UPI, card or netbanking, on a Razorpay checkout.'], ['The receipt is ready', 'The family has proof. The office sees it as paid.']]
const pay = page(`${head(0.66, 4, 113, 'var(--pay-light)')}${paid(59, { left: 136, top: 115.5 })}
<img class="abs" src="${brand('pay', 'horizontal-on-dark')}" style="left:18mm;top:15mm;height:15mm">
<h1 class="abs" style="left:17mm;top:38mm;font-size:86pt">Fees paid<br>from <mark>one link.</mark></h1>
<p class="abs" style="left:208mm;top:117mm;width:71mm;font-size:18pt;font-weight:500;line-height:1.28">No queue at the counter. No cash in an envelope. No screenshot to check by hand.</p>
<div class="abs" style="left:-3mm;right:-3mm;top:246mm;bottom:-3mm;background:#fff"></div>
<ol class="grid" style="top:255mm;grid-template-columns:repeat(4,1fr);gap:7mm;color:var(--night)">${steps.map(([t, p], n) => `<li style="border-top:1mm solid var(--sun);padding-top:3.4mm"><h3 style="font-size:17.5pt">${n + 1}. ${t}</h3><p style="font-size:12.5pt;margin-top:1.6mm;color:#4a3f66">${p}</p></li>`).join('')}</ol>
<ul class="grid" style="top:293mm;grid-template-columns:repeat(3,1fr);gap:7mm 8mm;color:var(--night)">${features.map(([n, t, p]) => `<li style="display:flex;gap:3.6mm">${icon(n, 8.5, 'var(--pay)')}<div><h3 style="font-size:15.5pt;line-height:1.1">${t}</h3><p style="font-size:11pt;margin-top:1mm;color:#4a3f66;line-height:1.28">${p}</p></div></li>`).join('')}</ul>
${foot('var(--night)')}`, 'var(--pay)')

// ---- EduRaERP ----
export const short = { students: 'One record with marks, fees and documents', admissions: 'Online applications, from form to class', enquiries: 'Your own form, every answer in one list', 'student-portal': 'Attendance, results, timetable and fees', academics: 'Programs, subjects, teachers and calendar', timetable: 'Made in five steps, with clash warnings', attendance: 'Per day or per lecture, with reports', exams: 'Marks, result PDFs and mark sheets', fees: 'Plans, installments, receipts and dues', 'smart-qr': 'Scan, find your name, pay', 'accounts-audit': 'Vouchers, statements, audit checklist', faculty: 'Profile, teaching hours, leave, results', 'staff-hr': 'Records, leave, payroll and access', library: 'Catalogue, issue and return', transport: 'Vehicles, routes and student passes', inventory: 'Assets, stock, suppliers, purchases', communication: 'Messages and notices to families', 'dashboard-reports': 'Today’s work, and reports for any year', 'years-settings': 'Promotion, alumni and a new year' }
if (modules.some((m) => !short[m.slug])) throw Error('A module has no short line')
const list = (id) => { const g = groups.find((x) => x.id === id); return `<div style="margin-bottom:5.5mm"><h3 style="font-size:17pt;color:var(--erp);padding-bottom:1.6mm;border-bottom:.7mm solid var(--sun)">${g.name}</h3>${modules.filter((m) => m.group === id).map((m) => `<div style="display:flex;gap:3mm;align-items:center;padding:1.5mm 0;border-bottom:.25mm solid var(--line)">${icon(m.icon, 6.6, 'var(--ink)')}<div style="line-height:1.22"><b style="font-size:12pt;font-weight:680">${m.name}</b><br><span style="color:var(--muted);font-size:9.8pt">${short[m.slug]}</span></div></div>`).join('')}</div>` }
const erp = page(`<img class="abs" src="${brand('erp', 'horizontal-on-dark')}" style="left:18mm;top:15mm;height:15mm">
<h1 class="abs" style="left:17mm;top:37mm;font-size:81pt">Your whole college,<br><mark>in one place.</mark></h1>
<div class="abs" style="left:-3mm;right:-3mm;top:206mm;bottom:-3mm;background:#fff"></div>
${laptop('dashboard', 177, { left: 18, top: 107 })}${phone('p-home', 53, { right: 18, top: 107 })}
<h2 class="abs" style="left:18mm;top:232mm;font-size:26pt;color:var(--ink)">${modules.length} modules. One record for each student.</h2>
<div class="grid" style="top:247mm;grid-template-columns:repeat(3,1fr);gap:8mm;color:var(--ink)"><div>${list('students')}${list('people')}</div><div>${list('teaching')}${list('control')}</div><div>${list('money')}${list('campus')}</div></div>
${foot('var(--navy)')}`, 'var(--erp)')

// ---- Both ----
const does = (rows, color) => `<ul style="display:grid;gap:3.1mm;margin-top:7mm">${rows.map(([n, t]) => `<li style="display:flex;gap:3.6mm;align-items:center;font-size:15pt;font-weight:520;line-height:1.15">${icon(n, 7.4, 'var(--sun)')}${t}</li>`).join('')}</ul>`
const both = page(`<div class="abs" style="left:148.5mm;right:-3mm;top:-3mm;bottom:-3mm;background:var(--erp)"></div>
<img class="abs" src="${brand('pay', 'horizontal-on-dark')}" style="left:18mm;top:15mm;height:14mm"><img class="abs" src="${brand('erp', 'horizontal-on-dark')}" style="left:162mm;top:15mm;height:14mm">
<h1 class="abs" style="left:17mm;top:41mm;font-size:63pt">Collect<br><mark>the fees.</mark></h1><h1 class="abs" style="left:161mm;top:41mm;font-size:63pt">Run the<br><mark>college.</mark></h1>
<div class="abs" style="left:18mm;top:96mm;width:117mm"><p style="font-size:17pt;line-height:1.3">One link for each fee. Families pay from the phone, and the office sees who paid.</p>${does([['link', 'Payment links on WhatsApp or email'], ['smartphone', 'UPI, card and netbanking'], ['receipt-indian-rupee', 'A receipt every time'], ['layers', 'Amounts by category, and installments'], ['chart-column', 'Paid, pending and overdue'], ['building-2', 'More than one campus']])}</div>
<div class="abs" style="left:162mm;top:96mm;width:117mm"><p style="font-size:17pt;line-height:1.3">One record for each student, from admission to alumni. ${modules.length} modules use it.</p>${does([['graduation-cap', 'Admissions and student records'], ['clock', 'Timetable and attendance'], ['chart-pie', 'Exams and results'], ['users', 'Teachers, staff and payroll'], ['scale', 'Fees, accounts and audit'], ['smartphone', 'Portal for students and parents']])}</div>
${paid(63, { left: 45, top: 190 })}${laptop('dashboard', 119, { left: 160, top: 243 })}
<svg class="abs" viewBox="0 0 297 420" style="left:0;top:0;width:297mm;height:420mm"><path d="M112 240C130 200 168 196 190 226" fill="none" stroke="#ffd02e" stroke-width="1.5" stroke-dasharray="0 4.6" stroke-linecap="round"/><circle cx="111" cy="243" r="8" fill="#ffd02e"/><rect x="183" y="226" width="16" height="16" rx="1.8" fill="#ffd02e"/></svg>
<div class="abs" style="left:-3mm;right:-3mm;top:331mm;height:42mm;background:var(--sun);color:var(--sun-ink)"></div>
<h2 class="abs" style="left:18mm;top:339.5mm;width:112mm;font-size:29pt;color:var(--sun-ink)">Paid on the phone. Written in the records.</h2><p class="abs" style="left:150mm;top:339.5mm;width:129mm;font-size:15.5pt;color:var(--sun-ink);font-weight:500">Use one, or both together. With both, a payment appears in the fees, the receipt and the accounts, and nobody types it twice.</p>
${foot('var(--navy)')}`, 'var(--pay)')

const css = `<meta charset="utf-8"><link rel="stylesheet" href="${A}/tokens.css"><link rel="stylesheet" href="print.css">`
const jobs = [['edurapay', pay, 'EduRaPay-poster-A3'], ['eduraerp', erp, 'EduRaERP-poster-A3'], ['both', both, 'EduRa-poster-A3']]
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] })
await Promise.all(jobs.flatMap(([id, body, name]) => [true, false].map(async (cut) => {
  const w = cut ? 297 : 303, h = cut ? 420 : 426, f = path.join(here, `_${id}${cut ? '' : '-shop'}.html`)
  writeFileSync(f, `<!doctype html><html lang="en"><title>${name}</title>${css}<style>@page{size:${w}mm ${h}mm;margin:0}</style><body class="${cut ? 'cut' : ''}">${body}</body></html>`)
  const p = await browser.newPage(); p.on('requestfailed', (r) => console.log('MISSING', r.url())); await p.setViewport({ width: Math.round(w * 3.7795), height: Math.round(h * 3.7795), deviceScaleFactor: 1.6 })
  await p.goto(`file://${f}`, { waitUntil: 'load' }); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())) })
  if (cut) { // words that leave the page or run into other words
    for (const x of await p.evaluate(() => { const r = [], all = [...document.querySelectorAll('h1,h2,h3,p,b,span,li')].filter((e) => !e.closest('.phone') && e.textContent.trim() && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [e, g.getBoundingClientRect()] }); all.forEach(([e, x], i) => { if (x.left < 40 || x.right > innerWidth - 40 || x.bottom > innerHeight - 30 || (!e.closest('.contact') && x.bottom > document.querySelector('.foot').getBoundingClientRect().top - 12)) r.push(`edge: ${e.textContent.slice(0, 40)}`); all.slice(i + 1).forEach(([f, y]) => { if (!e.contains(f) && !f.contains(e) && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3) r.push(`overlap: ${e.textContent.slice(0, 30)} / ${f.textContent.slice(0, 30)}`) }) }); return r })) console.log(id, x)
    await p.screenshot({ path: path.join(out, `${name}.png`) })
  }
  await p.pdf({ path: path.join(out, `${name}${cut ? '' : '-print-shop'}.pdf`), preferCSSPageSize: true, printBackground: true }); await p.close(); rmSync(f)
})))
// The picture people see when the home page is shared
const share = path.join(here, '_share.html')
writeFileSync(share, `<!doctype html><html lang="en">${css}<style>body{width:1200px;height:630px;position:relative;overflow:hidden;background:var(--pay)}.r{position:absolute;inset:0 0 0 50%;background:var(--erp)}h1{position:absolute;font-size:92px;top:196px}img{position:absolute;top:64px;height:62px}p{position:absolute;top:470px;font-size:30px;width:480px;font-weight:500}</style><div class="r"></div><img src="${brand('pay', 'horizontal-on-dark')}" style="left:64px"><img src="${brand('erp', 'horizontal-on-dark')}" style="left:664px"><h1 style="left:60px">Collect<br><mark>the fees.</mark></h1><h1 style="left:660px">Run the<br><mark>college.</mark></h1><p style="left:64px">Fees paid from one link, by UPI, card or netbanking.</p><p style="left:664px">${modules.length} modules, one record for each student.</p></html>`)
const sp = await browser.newPage(); await sp.setViewport({ width: 1200, height: 630 }); await sp.goto(`file://${share}`, { waitUntil: 'load' }); await sp.evaluate(() => document.fonts.ready); await sp.screenshot({ path: path.join(here, '../public/assets/share.png') }); rmSync(share)
await browser.close()
for (const [id, , name] of jobs) { execFileSync('cwebp', ['-quiet', '-q', '86', '-resize', '1120', '0', `${out}/${name}.png`, '-o', `${out}/${id}.webp`]); execFileSync('cwebp', ['-quiet', '-q', '84', '-resize', '560', '0', `${out}/${name}.png`, '-o', `${out}/${id}-small.webp`]) }
execFileSync('swift', [path.join(here, 'trim.swift'), out, ...jobs.map((j) => j[2])], { stdio: 'inherit' })
