// Look at the site on this computer: node src/serve.mjs, then open http://localhost:4300
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../public', import.meta.url)), port = Number(process.env.PORT) || 4300
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' }
const file = (path) => { const at = join(root, normalize(path)); return at.startsWith(root) && existsSync(at) && statSync(at).isFile() && at }
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), at = file(path) || file(`${path}.html`) || file(join(path, 'index.html')), send = at || file('404.html'), size = statSync(send).size
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? ''), start = range ? Number(range[1]) : 0, end = range?.[2] ? Number(range[2]) : size - 1
  res.writeHead(at ? (range ? 206 : 200) : 404, { 'content-type': types[extname(send)] ?? 'application/octet-stream', 'content-length': end - start + 1, 'accept-ranges': 'bytes', ...(range && { 'content-range': `bytes ${start}-${end}/${size}` }) }); createReadStream(send, { start, end }).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
