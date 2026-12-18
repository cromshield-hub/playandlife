import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { assemble } from '../tools/build.mjs'
import { validate } from '../tools/resources.mjs'
import sample from '../examples/stage-check/assets.json' with { type: 'json' }

test('require pinned, unique asset and animation IDs', () => {
  validate(sample)
  assert.throws(() => validate({ ...sample, revision: 'main' }))
  for (const assets of [[{ id: '../out' }], [...sample.assets, sample.assets[0]],
    [{ id: 'hero', clips: ['wave', 'wave'] }]]) {
    assert.throws(() => validate({ ...sample, assets }))
  }
})

test('only build projects under games or examples', async () => {
  await assert.rejects(assemble(['games/..']), /Usage/)
  await assert.rejects(assemble(['examples/stage-check', '--latest']), /Usage/)
})

test('stage check exports just the selected model and clips', {
  skip: !existsSync(process.env.RESOURCES_DIR || '../resources') && 'requires private resources checkout'
}, async () => {
  const dir = await assemble([])
  assert.deepEqual((await readdir(dir)).sort(), ['THREE-LICENSE.txt', 'assets', 'game.js', 'index.html'])
  assert.deepEqual(await readdir(join(dir, 'assets')), ['rose-v1-lee.glb'])
  const bytes = await readFile(join(dir, 'assets/rose-v1-lee.glb'))
  const json = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
  assert.deepEqual(json.animations.map(a => a.name).sort(), ['wave', 'wink'])
})
