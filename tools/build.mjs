import { build } from 'esbuild'
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { prepare } from './resources.mjs'

const base = resolve(import.meta.dirname, '..')
export async function assemble(args) {
  const [name = 'examples/stage-check', flag, ...extra] = args
  if (!/^(games|examples)\/[a-z0-9][a-z0-9_-]*$/.test(name) ||
      (flag !== undefined && flag !== '--local') || extra.length)
    throw Error('Usage: npm run build -- games/<name> [--local]')
  const game = join(base, name)
  const manifest = JSON.parse(await readFile(join(game, 'assets.json'), 'utf8'))
  const destination = join(base, flag ? '.preview' : 'dist', name)
  await mkdir(join(base, '.build'), { recursive: true })
  const tmp = await mkdtemp(join(base, '.build/snapshot-'))
  try {
    const out = join(tmp, 'out')
    await mkdir(out)
    const assets = await prepare(manifest, tmp, out, Boolean(flag))
    const loaders = assets.map(({ id, kind, glb }) => {
      const factory = glb ? 'model' : kind === 'set' ? 'backdrop' : 'instantiate'
      return JSON.stringify(id) + ': () => ' + factory + '(' + JSON.stringify(id) + ')'
    })
    const api = join(tmp, 'api.js')
    await writeFile(api, `
      import { backdrop, instantiate } from './src/index.js'
      import { readGLB } from './src/glb.js'
      async function model(id) {
        const response = await fetch(new URL('./assets/' + id + '.glb', import.meta.url))
        if (!response.ok) throw Error('Cannot load ' + id)
        const result = await readGLB(await response.arrayBuffer())
        result.root.name = id
        return result
      }
      const loaders = { ${loaders.join(',')} }
      export async function load(id) {
        if (!Object.hasOwn(loaders, id)) throw Error('Undeclared asset ' + id)
        return loaders[id]()
      }
    `)
    await build({
      entryPoints: [join(game, 'main.js')], alias: { 'game-assets': api },
      outfile: join(out, 'game.js'), bundle: true, minify: true, format: 'esm',
      target: 'es2022', charset: 'utf8'
    })
    await copyFile(join(game, 'index.html'), join(out, 'index.html'))
    await copyFile(join(base, 'node_modules/three/LICENSE'), join(out, 'THREE-LICENSE.txt'))
    await mkdir(resolve(destination, '..'), { recursive: true })
    await rm(destination, { recursive: true, force: true })
    await rename(out, destination)
    console.log(name, flag ? 'local preview' : manifest.revision, '→', destination)
    return destination
  } finally {
    await rm(tmp, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename)
  await assemble(process.argv.slice(2))
