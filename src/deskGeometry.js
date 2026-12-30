import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Dimensions are in scene units. Models are visual studies of the catalogue photographs.
const plastic = (color, shine = 34) =>
  new T.MeshPhongMaterial({ color, specular: 0x464646, shininess: shine })
const print = (map) => new T.MeshBasicMaterial({ map })
function part(parent, name, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.name = name
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}
function plate(width, height, r, depth) {
  const shape = new T.Shape(),
    x = width / 2,
    y = height / 2
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.quadraticCurveTo(x, -y, x, -y + r)
  shape.lineTo(x, y - r)
  shape.quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y)
  shape.quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r)
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  if (depth)
    return new T.ExtrudeGeometry(shape, {
      depth,
      bevelSize: 0.038,
      bevelThickness: 0.036,
      bevelSegments: 4,
      curveSegments: 12,
    })
  const g = new T.ShapeGeometry(shape)
  const { position, uv } = g.attributes
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5)
  return g
}

export function geometryBox(photo) {
  const box = new T.Group()
  box.name = 'Octane • closed geometry case'
  part(box, 'Shell', plate(5.54, 2.22, 0.28, 0.27), plastic(0x185438), 0, 0, -0.27)
  part(box, 'Lip', plate(5.56, 2.24, 0.28, 0.025), plastic(0x0a2219), 0, 0, 0.031)
  part(box, 'Lid', plate(5.58, 2.25, 0.28, 0.14), plastic(0x357a42, 65), 0, 0, 0.097)
  part(
    box,
    'Catalogue artwork',
    plate(5.58, 2.25, 0.28),
    print(photo('geometry', [31, 421, 256, 101])),
    0,
    0,
    0.276,
  )
  for (const x of [-1.57, 1.57]) {
    const hinge = part(
      box,
      'Hinge',
      new T.CylinderGeometry(0.071, 0.071, 0.81, 24),
      plastic(0x13442e, 60),
      x,
      1.15,
      0,
    )
    hinge.rotation.z = Math.PI / 2
  }
  part(
    box,
    'Clasp',
    new RoundedBoxGeometry(0.79, 0.16, 0.18, 3, 0.06),
    plastic(0x214830, 38),
    0,
    -1.16,
    0.038,
  )
  return box
}

export function pen(kind, colour, photo) {
  const pen = new T.Group()
  pen.name = kind + ' • ' + colour
  const palette = {
    rose: [0xef367f, 0x1568bc, 190],
    lime: [0x9ec977, 0x287ac2, 316],
    blue: [0x205dc4, 0x11356c, 60],
    orange: [0xf38c60, 0x1264bb, 252],
    ink: [0x19212d, 0xb12237, 124],
  }
  const [base, accent, cx] = palette[colour]
  const body = plastic(base),
    cap = plastic(accent, 54),
    chrome = plastic(0xc5cbd2, 82)
  const tube = (name, t, b, len, y, mat, z = 0) =>
    part(pen, name, new T.CylinderGeometry(t, b, len, 36), mat, 0, y, z)
  const strip = (name, y, z, w, h, rect) =>
    part(pen, name, new T.PlaneGeometry(w, h), print(photo('octane', rect)), 0, y, z)
  tube('Barrel', 0.188, 0.171, 4.35, -0.85, body)
  tube('Lower collar', 0.174, 0.168, 0.11, -3.048, cap)
  if (kind === 'octane') {
    tube('Sealed cap', 0.217, 0.205, 2.04, 2.09, body)
    tube('Band', 0.213, 0.213, 0.068, 1.014, cap)
    tube('Crown', 0.216, 0.222, 0.156, 3.1, cap)
    part(pen, 'Clip', new RoundedBoxGeometry(0.224, 1.81, 0.09, 5, 0.044), cap, 0, 2.225, 0.226)
    part(pen, 'Clip end', new T.SphereGeometry(0.119, 24, 12), cap, 0, 1.425, 0.23).scale.z = 0.52
    strip('Octane mark', 2.37, 0.276, 0.171, 1.16, [cx - 9, 90, 18, 120])
    strip('Barrel print', -0.781, 0.19, 0.16, 1.85, [cx - 9, 371, 18, 190])
    tube('End plug', 0.16, 0.146, 0.082, -3.126, cap)
  } else {
    tube('Grip', 0.194, 0.182, 1.33, -2.33, body)
    for (let i = 0; i < 13; i++) tube('Grip rib', 0.191, 0.191, 0.022, -2.98 + i * 0.052, body)
    tube('Cone', 0.168, 0.032, 0.53, -3.37, body)
    tube('Nib', 0.035, 0.013, 0.117, -3.692, chrome)
    tube('Clip housing', 0.192, 0.189, 1.8, 2.19, body)
    if (kind === 'spin') {
      const peg = tube('Pivot', 0.18, 0.18, 0.47, 3.05, body)
      peg.rotation.x = Math.PI / 2
      part(
        pen,
        'Swing clip',
        new RoundedBoxGeometry(0.125, 1.73, 0.108, 4, 0.05),
        body,
        0.23,
        2.27,
        0.234,
      ).rotation.z = 0.25
    } else {
      const arch = new T.CatmullRomCurve3([
        new T.Vector3(0, 3.03, 0),
        new T.Vector3(0.2, 3.45, 0),
        new T.Vector3(0.53, 3.2, 0),
        new T.Vector3(0.36, 2.45, 0),
        new T.Vector3(0.12, 2.25, 0),
      ])
      part(pen, 'Loop', new T.TubeGeometry(arch, 40, 0.077, 12, false), body)
    }
  }
  return pen
}
export function notebook(texture) {
  const model = new T.Group()
  model.name = 'Peacock notebook'
  const w = 4.59,
    h = (w * 1092) / 811
  part(model, 'Back board', plate(w, h, 0.062, 0.025), plastic(0x224d3d), 0, 0, -0.25)
  part(
    model,
    'Text block',
    new RoundedBoxGeometry(w - 0.03, h - 0.03, 0.32, 3, 0.024),
    plastic(0xfffbed, 4),
    0,
    0,
    -0.01,
  )
  const edges = plastic(0xd1cec3, 2)
  for (let i = 1; i < 8; i++) {
    part(model, 'Pages', new T.BoxGeometry(w - 0.024, h - 0.026, 0.006), edges, 0, 0, -0.17 + i * 0.04)
  }
  part(
    model,
    'Spine',
    new RoundedBoxGeometry(0.078, h + 0.022, 0.49, 3, 0.032),
    plastic(0x174c45),
    -w / 2 - 0.008,
    0,
    -0.017,
  )
  part(model, 'Front board', plate(w, h, 0.06, 0.025), plastic(0xfffdf5), 0, 0, 0.17)
  part(model, 'Printed cover', plate(w + 0.016, h + 0.016, 0.07), print(texture), 0, 0, 0.234)
  return model
}
