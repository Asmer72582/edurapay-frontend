import { statSync } from 'node:fs'
import { demo, icon, page } from './parts.mjs'
const size = (file) => { const mb = statSync(new URL(`../public/posters/${file}`, import.meta.url)).size / 1e6; return mb < 1 ? `${Math.round(mb * 1000)} KB` : `${mb.toFixed(1)} MB` }
export const posters = [
  ['both', 'Both together', 'What each product does, what they do together, and how to begin.', 'EduRa-poster-A3'],
  ['edurapay', 'EduRaPay', 'How a fee is paid in four steps, and everything the accounts office gets.', 'EduRaPay-poster-A3'],
  ['eduraerp', 'EduRaERP', 'All 19 modules, with a line about each one.', 'EduRaERP-poster-A3'],
]
export const postersPage = () => page({ kind: 'home', current: 'posters', title: 'Posters of EduRaPay and EduRaERP', text: 'A3 posters of EduRaPay and EduRaERP to print or to send on WhatsApp.', path: 'posters.html', body: `
<section class="band"><div class="wrap"><div class="head"><h1 class="page-title">Print it. <mark>Pin it up.</mark></h1><p class="lead">Three A3 posters. The PDF is for your printer, the picture is for WhatsApp, and the print shop file has 3 mm extra on every side.</p></div>
<ul class="posters">${posters.map(([id, name, text, file]) => `<li><a class="sheet" href="posters/${file}.pdf"><img src="posters/${id}.webp" width="1120" height="1584" alt="Poster: ${name}. ${text}"></a><h2>${name}</h2><p>${text}</p><div class="get"><a href="posters/${file}.pdf" download>${icon('file-text')}PDF, A3<small>${size(`${file}.pdf`)}</small></a><a href="posters/${file}.png" download>${icon('smartphone')}Picture<small>${size(`${file}.png`)}</small></a><a href="posters/${file}-print-shop.pdf" download>${icon('package')}Print shop<small>${size(`${file}-print-shop.pdf`)}</small></a></div></li>`).join('')}</ul></div></section>${demo('Both')}` })
