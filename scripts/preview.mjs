#!/usr/bin/env node
/**
 * Zero-dependency static preview server for the production build in dist/.
 * Usage: npm run preview            (default http://127.0.0.1:4173)
 *        PORT=8080 npm run preview
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const port = Number(process.env.PORT || 4173)
const host = process.env.HOST || '127.0.0.1'
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.map': 'application/json'
}

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('dist/index.html not found. Run "npm run build" first.')
  process.exit(1)
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost')
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '')
    let file = path.resolve(root, rel)
    if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); res.end('Forbidden'); return }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
    if (!fs.existsSync(file)) {
      // SPA fallback for history-mode deep links; hash routing does not need it, but it is harmless.
      if (req.headers.accept && !String(req.headers.accept).includes('text/html')) { res.writeHead(404); res.end('Not found'); return }
      file = path.join(root, 'index.html')
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    })
    fs.createReadStream(file).pipe(res)
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Preview server error: ' + (error && error.message ? error.message : String(error)))
  }
})
server.listen(port, host, () => {
  console.log(`AdPilot preview ready: http://${host}:${port}/`)
  console.log(`Serving: ${root}`)
})
