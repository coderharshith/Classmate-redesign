import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { edition } from '../src/editions.js'
import sharp from 'sharp'
import validator from 'gltf-validator'
import catalog from '../src/data/products.json' with { type: 'json' }

test('No repeated identifiers, missing artwork or purchasable entries', () => {
  assert.equal(new Set(catalog.map((x) => x.id)).size, catalog.length)
  for (const p of catalog) {
    assert.ok(existsSync('public' + p.frontCoverImage))
    assert.equal(p.isOrderingAvailable, false)
    assert.match(p.source, /^https:/)
    if (p.family) {
      assert.ok(p.widthMm > 0 && p.heightMm > 0)
      assert.ok(existsSync('public' + p.modelUrl))
      assert.ok(existsSync('public' + p.lowDetailModelUrl))
    }
  }
})
test('All family exports load, have clips and pass glTF validation', async () => {
  const models = new Set(catalog.flatMap((p) => [p.modelUrl, p.lowDetailModelUrl]).filter(Boolean))
  assert.equal(models.size, 10)
  for (const uri of models) {
    const data = readFileSync('public' + uri),
      res = await validator.validateBytes(new Uint8Array(data), { uri })
    assert.equal(res.issues.numErrors, 0, uri)
    const gltf = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString('utf8'))
    assert.equal(gltf.animations.length, 8)
    for (const name of [
      'Notebook_Root',
      'Front_Cover',
      'Artwork',
      'Page_Turn_05',
      'Page_Block',
      'Back_Cover',
    ])
      assert.ok(gltf.nodes.some((n) => n.name === name))
  }
})

test('Journal and collection imagery retains the original cover proportions', async () => {
  for (const id of [
    'canopy',
    'plume',
    'manarola',
    'river',
    'dance',
    'kite',
    'peak',
    'friends',
    'urban',
    'physics',
    'magnets',
    'boats',
    'parrots',
  ]) {
    const book = edition(id)
    const metadata = await sharp('public' + book.frontCoverImage).metadata()
    assert.ok(metadata.height >= 740)
    assert.ok(Math.abs(metadata.height / metadata.width - book.artRatio) < 0.002)
  }
})
test('Journal images are stored locally with supporting source notes', () => {
  assert.ok(existsSync('public/assets/wrapper.webp'))
  assert.ok(existsSync('SOURCES.md'))
})

test('The case, pens and painted cover are valid static exterior models', async () => {
  for (const id of ['peacock', 'spin', 'loop', 'octane', 'geometry']) {
    const bytes = readFileSync('models/exteriors/' + id + '.glb')
    const report = await validator.validateBytes(new Uint8Array(bytes))
    assert.equal(report.issues.numErrors, 0, id)
    const data = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'))
    assert.ok(data.meshes.length >= 6)
    assert.equal(data.animations?.length ?? 0, 0)
  }
})
