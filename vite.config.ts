import { existsSync, statSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
/** `npm run dev`: the app is in shell.html, as on the server. For the website run `node website/src/serve.mjs`. */
const shell: Plugin = {
  name: 'app-shell',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const url = (req.url ?? '/').split('?')[0]
      const known = ['.', 'public'].some((dir) => existsSync(path.join(__dirname, dir, url)) && statSync(path.join(__dirname, dir, url)).isFile())
      if (req.headers.accept?.includes('text/html') && !known && !url.startsWith('/@')) req.url = '/shell.html'
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), shell],
  build: { rollupOptions: { input: path.resolve(__dirname, 'shell.html') } },
  optimizeDeps: {
    include: ['@emailjs/browser'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
