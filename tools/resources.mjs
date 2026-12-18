import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const run = promisify(execFile)
const safe = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(value)

export function validate(manifest) {
  const { schema, revision, assets } = manifest
  if (schema !== 1 || typeof revision !== 'string' || !/^[a-f0-9]{40}$/.test(revision))
    throw Error('Expected schema 1 and a full resources commit SHA')
  if (!Array.isArray(assets)) throw Error('Missing assets list')
  const ids = new Set()
  for (const { id, clips = [] } of assets) {
    if (!safe(id) || ids.has(id)) throw Error('Invalid or duplicate asset ' + id)
    if (!Array.isArray(clips) || !clips.every(safe) || new Set(clips).size !== clips.length)
      throw Error('Invalid clips for ' + id)
    ids.add(id)
  }
}

// Read a pinned revision without checking it out over the artist's working files.
export async function prepare(manifest, tmp, out, local = false) {
  validate(manifest)
  const root = resolve(process.env.RESOURCES_DIR || join(import.meta.dirname, '../../resources'))
  const git = async (...args) => (await run('git', ['-C', root, ...args],
    { encoding: 'buffer', maxBuffer: 128 * 1024 * 1024 })).stdout
  const { revision } = manifest
  const get = path => local ? readFile(join(root, path)) : git('show', revision + ':' + path)
  const catalog = JSON.parse(await get('catalog.json'))
  if (catalog.schema !== 1) throw Error('Unsupported resources catalog')
  const selected = manifest.assets.map(({ id, clips = [] }) => {
    const asset = catalog.assets.find(item => item.id === id)
    if (!asset) throw Error('Unknown asset ' + id)
    if (clips.length && !asset.glb) throw Error('No baked clips for ' + id)
    return { ...asset, clips }
  })

  const files = local ? await git('ls-files', '-z', '--cached', '--others', '--exclude-standard')
                      : await git('ls-tree', '-rz', '--name-only', revision)
  for (const path of files.toString().split('\0')) {
    if (!/^(src|studio\/rose|motions)\/[\w./-]+\.(js|json)$/.test(path)) continue
    await mkdir(dirname(join(tmp, path)), { recursive: true })
    await writeFile(join(tmp, path), await get(path))
  }
  const assets = selected.map(({ id, kind, rig, glb }) => ({ id, kind, rig, glb: Boolean(glb) }))
  await writeFile(join(tmp, 'catalog.json'), JSON.stringify({ schema: 1, assets }))
  const models = selected.filter(item => item.glb)
  if (!models.length) return assets

  const moduleAt = path => import(pathToFileURL(join(tmp, path)))
  const { bake } = await moduleAt('studio/rose/bake.js')
  const { default: library } = await moduleAt('motions/library.js')
  await mkdir(join(out, 'assets'))
  for (const { id, source, clips } of models) {
    const model = library.models.find(m => m.id === id)
    if (!model || source !== 'studio/rose/' + model.file) throw Error('Unsupported model ' + id)
    const motions = library.motions.filter(m => clips.includes(m.id))
    const result = await bake(await get(source), model, { ...library, motions }, 60)
    for (const name of clips) {
      if (!result.clips.includes(name)) throw Error('Missing or incompatible clip ' + id + '/' + name)
    }
    await writeFile(join(out, 'assets', id + '.glb'), result.bytes)
  }
  return assets
}
