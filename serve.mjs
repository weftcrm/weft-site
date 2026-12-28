import './build.mjs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}
const port = Number(process.env.PORT || 4173)
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  if (path === '/it') return res.writeHead(301, { Location: '/it/' }).end()
  const file = path.endsWith('/') ? path + 'index.html' : path
  try {
    const data = await readFile('dist' + file)
    res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(data)
  } catch {
    res.writeHead(404).end('404')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
