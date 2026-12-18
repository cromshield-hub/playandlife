import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { assemble } from './build.mjs'

const dir = await assemble(process.argv.slice(2))
const port = Number(process.env.PORT || (process.argv[2]?.startsWith('games/') ? 5276 : 5275))
const types = { 'index.html': 'text/html; charset=utf-8', 'game.js': 'text/javascript', 'THREE-LICENSE.txt': 'text/plain' }
createServer(async (req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html'
  try {
    const type = Object.hasOwn(types, path) ? types[path] :
      /^assets\/[a-z0-9_-]+\.glb$/.test(path) && 'model/gltf-binary'
    if (!type) throw Error('Unknown path')
    const body = await readFile(join(dir, path))
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
