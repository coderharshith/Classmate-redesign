import React, { useMemo, useEffect, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { ratio } from './catalog'

function ruled(ruling, back = false) {
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = 1080
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#fffcf6'
  ctx.fillRect(0, 0, 768, 1080)
  const grid = /Square|Graph/.test(ruling),
    outline = /Four/.test(ruling)
  const blank = /Unruled/.test(ruling) || (back && /blank/.test(ruling))
  function line(x, y, x2, y2, red = false) {
    ctx.strokeStyle = red ? '#e7a99f' : '#abc4dd'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }
  if (!blank) {
    for (let y = 110; y < 1050; y += grid ? 32 : outline ? 74 : 39) {
      line(0, y, 768, y, outline)
      if (outline) {
        line(0, y + 16, 768, y + 16)
        line(0, y + 32, 768, y + 32)
        line(0, y + 48, 768, y + 48, true)
      }
    }
    if (grid) for (let x = 14; x < 768; x += 32) line(x, 110, x, 1038)
    line(78, 0, 78, 1080, true)
    line(0, 102, 768, 102, true)
  }
  let shade = ctx.createLinearGradient(0, 0, 768, 0)
  shade.addColorStop(0, '#5746334d')
  shade.addColorStop(0.07, '#5c43100c')
  shade.addColorStop(0.25, '#fff0')
  shade.addColorStop(1, '#795b2510')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 768, 1080)
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = true
  tex.anisotropy = 4
  return tex
}
function Rig({ product: p, params, cover, revision, onReady }) {
  const { size, viewport, invalidate } = useThree()
  const glb = useLoader(GLTFLoader, innerWidth < 760 ? p.lowDetailModelUrl : p.modelUrl)
  const stock = useLoader(T.TextureLoader, p.frontCoverImage)
  const design = useMemo(() => {
    const image = cover ? new T.CanvasTexture(cover) : stock.clone()
    image.flipY = true
    image.colorSpace = T.SRGBColorSpace
    image.anisotropy = 4
    image.needsUpdate = true
    return image
  }, [cover, stock])
  const paper = useMemo(() => ruled(p.rulingType), [p.rulingType])
  const reverse = useMemo(() => ruled(p.rulingType, true), [p.rulingType])
  const group = useRef(),
    state = useRef({ open: 0, page: 0, x: 0, y: -0.46, z: -0.06, zoom: 1, explode: 0, dx: 0, dy: 0 })
  const setup = useMemo(() => {
    const model = glb.scene.clone(true)
    const find = (name) => model.getObjectByName(name)
    const cover = find('Front_Cover'),
      back = find('Back_Cover'),
      block = find('Page_Block')
    const W = -2 * cover.position.x,
      H = cover.geometry.boundingBox.max.y * 2
    const mixer = new T.AnimationMixer(model),
      opening = mixer.clipAction(glb.animations.find((a) => a.name === 'Open_Cover'))
    opening.play()
    opening.paused = true
    const pages = [],
      mats = [],
      geos = []
    const material = (mesh, props) => {
      mesh.material = new T.MeshStandardMaterial(props)
      mats.push(mesh.material)
    }
    material(find('Artwork'), { map: design, roughness: 0.68 })
    for (const mesh of [cover, back, find('Spine')].filter(Boolean))
      material(mesh, { color: p.spineColour, roughness: 0.62 })
    material(find('First_Page'), { map: paper, roughness: 0.95 })
    // The face and reverse use the same curved sheet, with separate UVs.
    for (let i = 1; i <= 5; i++) {
      const sheet = find('Page_Turn_0' + i),
        geo = (sheet.geometry = sheet.geometry.clone())
      geos.push(geo)
      material(sheet, { map: paper, side: T.FrontSide })
      const flip = new T.Mesh(geo.clone())
      geos.push(flip.geometry)
      material(flip, { map: reverse, side: T.BackSide })
      const uv = flip.geometry.attributes.uv
      for (let v = 0; v < uv.count; v++) uv.setX(v, 1 - uv.getX(v))
      sheet.add(flip)
      pages.push({ sheet, flip, rest: geo.attributes.position.array.slice(), z: sheet.position.z })
    }
    const dims = new T.Vector3()
    block.geometry.boundingBox.getSize(dims)
    const edges = new T.BufferGeometry(),
      pts = []
    for (let j = 0; j < 42; j++) {
      const z = block.position.z + dims.z * (j / 42 - 0.5),
        x = dims.x * 0.5 + 0.00002,
        y = dims.y * 0.5 + 0.00002
      pts.push(x, -y, z, x, y, z, -x, -y, z, x, -y, z, -x, y, z, x, y, z)
    }
    edges.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    const edgeMat = new T.LineBasicMaterial({ color: 0xc4baa6, transparent: true, opacity: 0.42 })
    geos.push(edges)
    mats.push(edgeMat)
    find('Notebook_Root').add(new T.LineSegments(edges, edgeMat))
    return {
      model,
      W,
      H,
      opening,
      mixer,
      pages,
      cover,
      back,
      frontZ: cover.position.z,
      backZ: back.position.z,
      dispose: () => {
        geos.forEach((g) => g.dispose())
        mats.forEach((m) => m.dispose())
        mixer.stopAllAction()
      },
    }
  }, [glb, design, paper, reverse, p.spineColour])
  useEffect(() => () => setup.dispose(), [setup])
  useEffect(() => () => design.dispose(), [design])
  useEffect(
    () => () => {
      paper.dispose()
      reverse.dispose()
    },
    [paper, reverse],
  )
  useEffect(() => {
    design.needsUpdate = true
    invalidate()
  }, [revision, design, invalidate])
  useEffect(() => {
    onReady?.()
    invalidate()
  }, [setup])
  useEffect(() => invalidate(), [params, invalidate])
  useFrame((_, delta) => {
    const { W, H, model, mixer, opening, pages, cover, back, frontZ, backZ } = setup
    const s = state.current
    let active = false
    for (const key of Object.keys(s)) {
      const end = params[key] ?? (key === 'zoom' ? 1 : 0),
        diff = end - s[key]
      if (Math.abs(diff) > 0.0001 && !params.instant) {
        s[key] += diff * (1 - Math.exp(-Math.min(0.055, delta) * (key === 'page' ? 6.3 : 8.4)))
        active = true
      } else s[key] = end
    }
    opening.time = opening.getClip().duration * s.open
    mixer.update(0)
    const spread = s.explode * W * 0.48
    cover.position.z = frontZ + spread
    back.position.z = backZ - spread
    pages.forEach(({ sheet, flip, rest, z }, i) => {
      const t = T.MathUtils.clamp(s.page - i, 0, 1)
      if (sheet.userData.t !== t) {
        const pos = sheet.geometry.attributes.position,
          alt = flip.geometry.attributes.position
        const curl = Math.sin(t * Math.PI)
        for (let j = 0; j < pos.count; j++) {
          const u = rest[j * 3] / W,
            v = rest[j * 3 + 1] / H
          const bend = curl * (1.1 * (1 - u) + 0.32 * v),
            angle = t * (2.82 - i * 0.022) + bend
          const arc = rest[j * 3] * (1 - 0.048 * curl)
          const x = arc * Math.cos(angle),
            z = arc * Math.sin(angle)
          pos.setXYZ(j, x, v * H, z)
          alt.setXYZ(j, x, v * H, z)
        }
        pos.needsUpdate = alt.needsUpdate = true
        sheet.geometry.computeVertexNormals()
        flip.geometry.computeVertexNormals()
        sheet.userData.t = t
      }
      sheet.position.z = z + spread * (0.72 - i * 0.135) + t * (i - 2) * 0.00021
    })
    const aspect = ratio(p),
      width =
        Math.min(
          (viewport.height * (0.78 - 0.085 * s.open)) / aspect,
          (viewport.width * 0.68) / (1 + s.open * 0.77),
        ) * s.zoom
    model.scale.set(width / W, (width * aspect) / H, width / W)
    model.position.x = width * s.open * 0.466
    const g = group.current
    if (g) {
      g.rotation.set(s.x, s.y, s.z, 'YXZ')
      g.position.set(s.dx * width, s.dy * width, 0)
    }
    if (active) invalidate()
  })
  return (
    <group ref={group}>
      <primitive object={setup.model} dispose={null} />
    </group>
  )
}
export default function Model(props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 38, near: 0.1, far: 40 }}
      dpr={[1, innerWidth < 760 ? 1.25 : 1.8]}
      frameloop="demand"
      flat
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: !!props.cover }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', props.onLoss, { once: true })
      }}
    >
      <hemisphereLight args={[0xfffcf6, 0xe1e7ff, 1.9]} />
      <directionalLight position={[2, 4, 6]} intensity={1.62} />
      <directionalLight position={[-3, 2, -5]} intensity={1.85} />
      <Rig {...props} />
    </Canvas>
  )
}
