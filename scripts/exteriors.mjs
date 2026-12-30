// Bake the same exterior meshes as the web scene for use in a modeller.
// These are illustrative shapes and colours in scene units, not CAD drawings.
import * as T from 'three'
import { Document, NodeIO } from '@gltf-transform/core'
import { writeFile, mkdir } from 'node:fs/promises'
import validator from 'gltf-validator'
import sharp from 'sharp'
import { pen, geometryBox, notebook } from '../src/deskGeometry.js'
const io = new NodeIO()
const image = (name, rect) => Object.assign(new T.Texture(), { userData: { name, rect } })
const groups = [
  ['octane', pen('octane', 'rose', image)],
  ['spin', pen('spin', 'orange', image)],
  ['loop', pen('loop', 'blue', image)],
  ['geometry', geometryBox(image)],
  ['peacock', notebook(image('plume'))],
]
await mkdir('models/exteriors', { recursive: true })
for (const [id, group] of groups) {
  const doc = new Document(),
    buffer = doc.createBuffer(),
    scene = doc.createScene(id)
  const node = doc.createNode(group.name).setScale([0.03, 0.03, 0.03])
  scene.addChild(node)
  const materials = new Map()
  function accessor(array, type) {
    return doc.createAccessor().setType(type).setArray(array).setBuffer(buffer)
  }
  for (const part of group.children) {
    const { geometry: g, material: m } = part
    if (!materials.has(m)) {
      const mat = doc
        .createMaterial(part.name)
        .setBaseColorFactor([...m.color.toArray(), 1])
        .setMetallicFactor(0.04)
        .setRoughnessFactor(0.49)
      if (m.map) {
        const { name, rect } = m.map.userData
        const source = sharp('public/assets/' + name + '.webp')
        if (rect) {
          const [left, top, width, height] = rect
          source.extract({ left, top, width, height })
        }
        const png = await source.png().toBuffer()
        const tex = doc.createTexture(name).setImage(png).setMimeType('image/png')
        mat.setBaseColorTexture(tex)
      }
      materials.set(m, mat)
    }
    const primitive = doc
      .createPrimitive()
      .setMaterial(materials.get(m))
      .setAttribute('POSITION', accessor(g.attributes.position.array, 'VEC3'))
      .setAttribute('NORMAL', accessor(g.attributes.normal.array, 'VEC3'))
    if (g.index) primitive.setIndices(accessor(g.index.array, 'SCALAR'))
    if (m.map) {
      const uv = g.attributes.uv.array.slice()
      for (let i = 1; i < uv.length; i += 2) uv[i] = 1 - uv[i]
      primitive.setAttribute('TEXCOORD_0', accessor(uv, 'VEC2'))
    }
    const mesh = doc.createMesh(part.name).addPrimitive(primitive)
    node.addChild(
      doc
        .createNode(part.name)
        .setTranslation(part.position.toArray())
        .setRotation(part.quaternion.toArray())
        .setScale(part.scale.toArray())
        .setMesh(mesh),
    )
  }
  const bytes = await io.writeBinary(doc)
  const report = await validator.validateBytes(bytes)
  if (report.issues.numErrors) throw Error(JSON.stringify(report.issues.messages.slice(0, 4)))
  await writeFile('models/exteriors/' + id + '.glb', bytes)
  console.log(id, group.children.length, 'meshes. Valid GLB,', bytes.length, 'bytes')
}
