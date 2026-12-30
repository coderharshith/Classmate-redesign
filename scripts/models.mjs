// Notebook template units are metres. +Z faces the camera, Y runs up the spine.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import validator from 'gltf-validator'
import { mkdirSync, writeFileSync } from 'node:fs'
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}
mkdirSync('public/models', { recursive: true })
for (const [family, w, h, d] of [
  ['softcover', 0.18, 0.24, 0.008],
  ['spiral', 0.21, 0.297, 0.018],
  ['practical', 0.215, 0.265, 0.013],
  ['drawing', 0.297, 0.42, 0.009],
  ['hardcover', 0.21, 0.297, 0.013],
]) {
  for (const low of [false, true]) {
    const scene = new T.Scene(),
      root = new T.Group()
    root.name = 'Notebook_Root'
    scene.add(root)
    const material = (name, color, metalness = 0, roughness = 0.78) =>
      Object.assign(new T.MeshStandardMaterial({ color, roughness, metalness }), { name })
    const paper = material('Paper', 0xfffcf5),
      board = material('Board', 0x1c375c, 0, 0.48),
      print = material('Printed_face', 0xffffff, 0, 0.62),
      steel = material('Coil', 0x30333f, 0.45, 0.25),
      inside = material('Liner', 0xf9f6ee)
    paper.side = T.DoubleSide
    const mesh = (name, g, m, x = 0, y = 0, z = 0, parent = root) => {
      let n = new T.Mesh(g, m)
      n.name = name
      parent.add(n)
      n.position.set(x, y, z)
      return n
    }
    const box = (x, y, z) =>
      low ? new T.BoxGeometry(x, y, z) : new RoundedBoxGeometry(x, y, z, 2, Math.min(z * 0.45, 0.0015))
    const thickness = family === 'hardcover' || family === 'practical' ? 0.00095 : 0.00046
    const cover = mesh(
      'Front_Cover',
      box(w, h, thickness).translate(w / 2, 0, 0),
      board,
      -w / 2,
      0,
      d / 2 + thickness / 2,
    )
    mesh(
      'Artwork',
      new T.PlaneGeometry(w - 0.00035, h - 0.00035),
      print,
      w / 2,
      0,
      thickness / 2 + 0.000025,
      cover,
    )
    mesh(
      'Inside_Front_Cover',
      new T.PlaneGeometry(w - 0.001, h - 0.001).rotateY(Math.PI),
      inside,
      w / 2,
      0,
      -thickness / 2 - 0.00002,
      cover,
    )
    const back = mesh(
      'Back_Cover',
      box(w, h, thickness).translate(w / 2, 0, 0),
      board,
      -w / 2,
      0,
      -d / 2 - thickness / 2,
    )
    mesh(
      'Inside_Back_Cover',
      new T.PlaneGeometry(w - 0.001, h - 0.001),
      inside,
      w / 2,
      0,
      thickness / 2 + 0.00001,
      back,
    )
    mesh('Page_Block', box(w - 0.0015, h - 0.002, d - 0.00065), paper, 0, 0, -0.000325)
    const page = (n) =>
      mesh(
        n,
        new T.PlaneGeometry(w - 0.0015, h - 0.002, low ? 8 : 36, low ? 3 : 16).translate(
          (w - 0.0015) / 2,
          0,
          0,
        ),
        paper,
        -w / 2 + 0.00075,
        0,
        d / 2 - 0.00062,
      )
    page('First_Page')
    const names = []
    for (let k = 1; k <= 5; k++) {
      const n = 'Page_Turn_0' + k
      page(n).position.z += 0.0001 * (6 - k)
      names.push(n)
    }
    if (family === 'spiral') {
      const rings = [],
        holes = []
      for (let k = 0; k < 24; k++) {
        const y = ((k - 11.5) * h) / 25
        rings.push(
          new T.TorusGeometry(d * 0.67, 0.00085, low ? 3 : 7, low ? 6 : 24)
            .rotateX(Math.PI / 2)
            .translate(-w / 2 + 0.001, y, 0),
        )
        holes.push(
          new T.CircleGeometry(0.00185, low ? 4 : 12).translate(
            -w / 2 + 0.001 + Math.sqrt((d * 0.67) ** 2 - (d / 2 + thickness) ** 2),
            y,
            d / 2 + thickness + 0.00006,
          ),
        )
      }
      mesh('Spiral_Binding', mergeGeometries(rings), steel)
      mesh('Binding_Holes', mergeGeometries(holes), steel)
    } else {
      mesh('Spine', box(0.0016, h, d + thickness), board, -w / 2, 0, 0)
      mesh('Binding', box(0.0009, h - 0.002, d), inside, -w / 2 + 0.00055, 0, 0)
    }
    const keys = (name, times, angles) =>
      new T.QuaternionKeyframeTrack(
        name + '.quaternion',
        times,
        angles.flatMap((a) =>
          new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (a * Math.PI) / 180).toArray(),
        ),
      )
    const clip = (name, ...tracks) => new T.AnimationClip(name, -1, tracks)
    const front = 'Front_Cover',
      base = 'Notebook_Root'
    const animations = [
      clip('Idle', keys(base, [0, 1.8, 3.6], [0, 6, 0])),
      clip('Open_Cover', keys(front, [0, 0.58, 1.15], [0, -83, -164])),
      clip('Close_Cover', keys(front, [0, 0.58, 1.15], [-164, -83, 0])),
      clip('Open_Flat', keys(front, [0, 0.6, 1.2], [0, -90, -178])),
      clip('Cover_Reveal', keys(base, [0, 0.6, 1.2], [-105, -30, 0])),
      clip('Turn_Page_Forward', keys(names[0], [0, 0.4, 0.8], [0, -83, -160])),
      clip('Turn_Page_Backward', keys(names[0], [0, 0.4, 0.8], [-160, -83, 0])),
      clip(
        'Flip_Through',
        ...names.map((n, k) => keys(n, [0.3 * k, 0.3 * k + 0.4, 0.3 * k + 0.8], [0, -88, -160])),
      ),
    ]
    const data = new Uint8Array(await new GLTFExporter().parseAsync(scene, { binary: true, animations }))
    const uri = 'notebook-' + family + (low ? '-low' : '') + '.glb'
    const { issues } = await validator.validateBytes(data, { uri })
    if (issues.numErrors) throw new Error(JSON.stringify(issues.messages))
    writeFileSync('public/models/' + uri, data)
    console.log(uri, data.length, 'bytes', issues.numErrors, 'errors', issues.numWarnings, 'warnings')
  }
}
