// Runs after `vite build`. Puts the website beside the EduRaPay app in dist/.
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const from = fileURLToPath(new URL('./public', import.meta.url)), dist = fileURLToPath(new URL('../dist', import.meta.url)), site = 'https://www.edurapay.in'
const skip = ['robots.txt', 'sitemap.xml', '404.html'] // the app has its own
cpSync(from, dist, { recursive: true, filter: (path) => !skip.includes(path.slice(from.length + 1)) && !path.endsWith('.DS_Store') })

// The demo form uses the same EmailJS account as before
const mail = ['SERVICE_ID', 'TEMPLATE_ID', 'PUBLIC_KEY'].map((name) => process.env[`VITE_EMAILJS_${name}`]?.trim() ?? '')
const fill = mail.every((value) => /^[\w-]+$/.test(value)) ? mail.join('|') : ''
if (!fill) console.warn('EmailJS is not set: the demo form will open the email app of the visitor')

const pages = []
const walk = (folder) => readdirSync(join(from, folder)).forEach((name) => {
  const path = join(folder, name)
  if (statSync(join(from, path)).isDirectory()) return walk(path)
  if (!name.endsWith('.html') || skip.includes(path)) return
  let at = join(dist, path)
  if (name !== 'index.html') { const folder = at.slice(0, -5); mkdirSync(folder, { recursive: true }); renameSync(at, join(folder, 'index.html')); at = join(folder, 'index.html') } // /erp/timetable
  writeFileSync(at, readFileSync(at, 'utf8').replace('data-mail=""', `data-mail="${fill}"`))
  pages.push('/' + path.replace(/\/?index\.html$/, '').replace(/\.html$/, ''))
})
walk('')
rmSync(join(dist, 'website'), { recursive: true, force: true })
const app = ['/blog', '/pricing', '/terms', '/privacy', '/refund', '/data-deletion']
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages.sort(), ...app].map((path) => `<url><loc>${site}${path}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log(`${pages.length} pages of the website, and the app in shell.html`)
