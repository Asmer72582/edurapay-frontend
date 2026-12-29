// Makes every page: node src/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { site } from './config.mjs'
import { groups, modules } from './erp.mjs'
import { payHome } from './pay.mjs'
import { home } from './home.mjs'
import { postersPage } from './posters-page.mjs'
import { erpHome } from './erp-home.mjs'
import { demo, icon, mascot, mini, page } from './parts.mjs'

const root = fileURLToPath(new URL('../public/', import.meta.url)), made = []
// Links are written as if every page sat one folder deep. Here they become clean addresses such as /erp/timetable.
const clean = (html, path) => html.replace(/(href|src|poster)="([^"]+)"/g, (whole, name, link) => {
  if (/^(#|\/|data:|[a-z]+:)/.test(link)) return whole
  const [file, hash] = link.split('#'), here = path.includes('/') || file.startsWith('../') ? path.replace(/[^/]+$/, '') || 'x/' : ''
  return `${name}="${new URL(file, `http://x/${here}`).pathname.replace(/(^|\/)index\.html$/, '$1').replace(/(.)\/$/, '$1').replace(/\.html$/, '')}${hash ? `#${hash}` : ''}"`
})
const save = (path, html) => { made.push(path); mkdirSync(root + path.replace(/[^/]+$/, ''), { recursive: true }); writeFileSync(root + path, clean(html, path).replace(/\n\s+\n/g, '\n')) }

save('erp/index.html', erpHome())
save('pay/index.html', payHome())
const size = (name) => (name.startsWith('p-') ? 'width="640" height="1385"' : 'width="1500" height="938"')
modules.forEach((item, at) => {
  const next = modules[(at + 1) % modules.length], group = groups.find((one) => one.id === item.group)
  const soon = item.soon && !site.ready[item.soon[0]]
  const phone2 = item.img2?.startsWith('p-')
  const shot = item.phone
    ? `<div class="phone"><div class="glass"><img src="../assets/img/${item.img}.webp" ${size(item.img)} alt="${item.name} on a phone, with sample data"></div></div>`
    : `<div class="laptop"><div class="lid"><img src="../assets/img/${item.img}.webp" ${size(item.img)} alt="The ${item.name} page of EduRaERP, with sample data"></div><div class="deck"></div></div>${phone2 ? `<div class="phone side"><div class="glass"><img src="../assets/img/${item.img2}.webp" ${size(item.img2)} alt="${item.name} on a phone, with sample data"></div></div>` : ''}`
  save(`erp/${item.slug}.html`, page({ kind: 'erp', title: `${item.name} in EduRaERP`, text: item.lead, path: `erp/${item.slug}.html`, current: 'modules', body: `
<section class="m-hero"><div class="wrap"><a class="crumb" href="index.html#modules">${icon('arrow-left')} All modules</a><h1>${item.head.replace(/([.?!] )([^.?!]+[.?!]?)$/, '$1<span class="unit"><mark>$2</mark></span>')}</h1><p class="lead">${item.lead}</p><div class="btns"><a class="btn" href="#demo">See it in a demo ${icon('arrow-right')}</a></div><div class="shot">${shot}</div></div></section>
<section class="band"${item.phone || phone2 ? ' style="padding-top:clamp(120px,14vw,200px)"' : ''}><div class="wrap"><div class="head"><h2>How it works</h2></div><ol class="how">${item.steps.map(([name, text], n) => `<li class="r" style="--n:${n}"><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol></div></section>
<section class="band" style="padding-top:0"><div class="wrap split"><div><h2>What it covers</h2>${item.img2 && !phone2 ? '' : `<div class="art" style="margin-top:36px;padding:32px;border-radius:var(--r-l);background:var(--pale);display:grid;place-items:center;max-width:380px">${mini(item.mini)}</div>`}</div><div><ul class="cover ticked">${item.covers.map((text) => `<li>${icon('check')}<span>${text}</span></li>`).join('')}${item.soon ? `<li>${icon(soon ? 'clock' : 'check')}<span>${item.soon[1]} ${soon ? '<span class="soon">Coming soon</span>' : ''}</span></li>` : ''}</ul>${item.img2 && !phone2 ? `<img class="second r" style="margin-top:44px" loading="lazy" src="../assets/img/${item.img2}.webp" ${size(item.img2)} alt="Another page of ${item.name}, with sample data">` : ''}</div></div></section>
<section class="band on-deep"><div class="wrap"><div class="head"><h2>Who uses it</h2></div><dl class="who">${item.roles.map(([name, text], n) => `<div class="r" style="--n:${n}"><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl></div></section>
<section class="band"><div class="wrap"><div class="head rest">${mascot('erp', at % 2 ? 'cheer' : 'hello')}<h2>It works <mark>with the rest</mark></h2><p class="lead">${item.name} is part of ${group.name.toLowerCase()}. What you enter here is used by every other module, so nobody types it twice.</p><p style="margin-top:14px"><a class="more" href="${next.slug}.html">Next: ${next.name} ${icon('arrow-right')}</a></p></div><nav class="all" aria-label="All modules">${modules.map((one) => `<a href="${one.slug}.html"${one === item ? ' aria-current="page"' : ''}>${icon(one.icon)}${one.name}</a>`).join('')}</nav></div></section>
${demo('EduRaERP')}` }))
})
save('index.html', home())
save('posters.html', postersPage())
save('404.html', page({ kind: 'home', current: '', index: false, title: 'Page not found', text: 'This page does not exist.', path: '404.html', body: `<section class="band"><div class="wrap tell"><div><h1 class="page-title">This page <mark>is absent.</mark></h1><p class="lead" style="margin-top:20px">The address may have changed. These are here:</p><div class="btns"><a class="btn" href="index.html">Home page</a><a class="btn line" href="pay/index.html">EduRaPay</a><a class="btn line" href="erp/index.html">EduRaERP</a></div></div>${mascot('erp', 'hello')}</div></section>${demo('Both')}` }))
const address = (path) => `${site.siteUrl}/${path.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`
if (site.siteUrl) writeFileSync(`${root}sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${made.filter((path) => path !== '404.html').map((path) => `<url><loc>${address(path)}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(`${root}robots.txt`, `User-agent: *\nAllow: /\n${site.siteUrl ? `Sitemap: ${site.siteUrl}/sitemap.xml\n` : ''}`)
console.log(`${made.length} pages`)
