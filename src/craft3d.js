import * as T from 'three'
import { notebook, pen, geometryBox } from './deskGeometry'

const phase = (t, start, end) => T.MathUtils.smoothstep(t, start, end)
function inkLayers(image) {
  const page = document.createElement('canvas')
  page.width = image.width
  page.height = image.height
  const ctx = page.getContext('2d')
  const texture = new T.CanvasTexture(page)
  texture.colorSpace = T.SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = T.LinearFilter
  const cut = document.createElement('canvas')
  cut.width = 302
  cut.height = 644
  const bird = new Path2D(
    'M24 740 C12 670 13 579 64 506 C36 439 95 379 150 378 C131 349 81 406 66 378 Q54 344 94 337 C48 321 99 231 157 346 C129 283 195 254 196 327 Q199 354 171 378 Q244 391 255 470 Q262 481 273 477 L256 508 Q247 612 117 555 Q84 642 132 704 Q155 660 255 695 Q280 700 275 732 L268 743 Q281 797 239 804 Q253 913 126 893 Q2 873 24 740Z',
  )
  const decal = cut.getContext('2d')
  decal.translate(0, -268)
  decal.clip(bird)
  decal.drawImage(image, 0, 0)
  const cutout = new T.CanvasTexture(cut)
  cutout.colorSpace = T.SRGBColorSpace
  const W = 4.606,
    H = (4.59 * 1092) / 811 + 0.016
  const figure = new T.Mesh(
    new T.PlaneGeometry((W * cut.width) / 811, (H * cut.height) / 1092),
    new T.MeshBasicMaterial({ map: cutout, transparent: true }),
  )
  let applied = -1
  const draw = (t) => {
    const arrive = phase(t, 0.035, 0.47),
      hop = Math.sin(arrive * Math.PI)
    figure.position.set(
      W * (151 / 811 - 0.5) + 5.04 * (1 - arrive),
      H * (0.5 - 590 / 1092) + 0.95 * hop,
      0.238 + hop * 0.53,
    )
    figure.rotation.set(0.17 * hop, 0.36 * hop, 0.13 * Math.sin(arrive * 4 * Math.PI))
    figure.material.opacity = phase(t, 0.03, 0.12) * (1 - phase(t, 0.72, 0.86))
    const paint = Math.round(phase(t, 0.31, 0.87) * 100) / 100
    if (paint === applied) return
    applied = paint
    const w = page.width,
      h = page.height
    ctx.fillStyle = '#fffef7'
    ctx.fillRect(0, 0, w, h)

    if (paint > 0) {
      ctx.save()
      if (paint < 1) {
        ctx.beginPath()
        ctx.moveTo(w, h)
        ctx.lineTo(w, 0)
        for (let i = 0; i <= 60; i++) {
          const v = i / 60
          ctx.lineTo(
            w *
              (1.21 -
                1.49 * paint +
                0.102 * Math.cos(9 * v + 8 * paint) +
                0.075 * Math.sin(14 * v - 8 * paint) +
                0.02 * Math.sin(135 * v)),
            h * v,
          )
        }
        ctx.closePath()
        ctx.clip()
      }
      ctx.drawImage(image, 0, 0)
      ctx.restore()
    }
    const shadow = ctx.createLinearGradient(0, 0, w * 0.065, 0)
    shadow.addColorStop(0, '#0a19252b')
    shadow.addColorStop(0.33, '#ffffff22')
    shadow.addColorStop(0.51, '#0a192525')
    shadow.addColorStop(1, '#0000')
    ctx.fillStyle = shadow
    ctx.fillRect(0, 0, w, h)
    texture.needsUpdate = true
  }
  return { draw, texture, figure, cutout }
}

export async function mountStage(canvas, kind, onLost) {
  const cover = kind === 'cover',
    desk = kind === 'desk'
  const names = cover ? ['plume'] : desk ? ['geometry', 'octane'] : [kind]
  const images = {}
  await Promise.all(
    names.map(async (name) => {
      const img = new Image()
      img.src = '/assets/' + name + '.webp'
      await img.decode()
      images[name] = img
    }),
  )
  if (!canvas.isConnected) return
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  const textures = []
  function photo(name, [x, y, w, h]) {
    const img = images[name],
      map = new T.Texture(img)
    map.colorSpace = T.SRGBColorSpace
    map.repeat.set(w / img.width, h / img.height)
    map.offset.set(x / img.width, 1 - (y + h) / img.height)
    map.anisotropy = 4
    map.needsUpdate = true
    textures.push(map)
    return map
  }
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 50)
  camera.position.z = 15
  const stage = new T.Group()
  scene.add(stage)
  const sun = new T.DirectionalLight(0xfff7ed, 2.2)
  sun.position.set(-2.2, 3.1, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(768, 768)
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 })
  sun.shadow.radius = 7
  sun.shadow.bias = -0.0002
  scene.add(new T.HemisphereLight(0xffffff, 0xcfddf0, 1.84), sun)
  const rim = new T.DirectionalLight(0xd0e8ff, 1.4)
  rim.position.set(4, -1, 3)
  scene.add(rim)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const floor = new T.Mesh(
    new T.PlaneGeometry(33, 33),
    new T.ShadowMaterial({ color: 0x203040, opacity: 0.145 }),
  )
  floor.position.z = cover ? -0.83 : -1.15
  floor.receiveShadow = true
  scene.add(floor)
  const art = cover ? inkLayers(images.plume) : null
  if (cover) stage.add(notebook(art.texture), art.figure)
  else {
    if (desk || kind === 'geometry') stage.add(geometryBox(photo))
    if (kind !== 'geometry') {
      const colours = desk
        ? ['rose', 'lime', 'orange']
        : kind === 'octane'
          ? ['ink', 'lime', 'rose']
          : ['blue', 'orange', 'lime']
      colours.forEach((c, i) => {
        const model = pen(desk ? 'octane' : kind, c, photo)
        if (desk) {
          model.scale.setScalar(0.81)
          model.position.set(1.05 + i * 0.68, -0.38 + i * 0.37, 0.45 + i * 0.19)
          model.rotation.z = -0.42 + i * 0.063
        } else {
          model.position.set((i - 1) * 1.52, i === 1 ? 0.26 : 0, 0)
          model.rotation.z = (1 - i) * 0.155
          model.scale.setScalar(0.91)
        }
        stage.add(model)
      })
    }
    if (desk) {
      const box = stage.children[0]
      box.scale.setScalar(0.88)
      box.position.set(-1.08, 0.37, 0)
      box.rotation.z = 1.22
    }
  }
  let px = 0,
    py = 0,
    progress = -1,
    raf = 0,
    dead = false
  function render() {
    raf = 0
    if (dead) return
    const t = progress
    if (cover) {
      art.draw(t)
      stage.rotation.set(0.1 + px, -0.57 + 0.74 * t + py, 0.1 - 0.21 * t)
      stage.scale.setScalar(0.93 + 0.07 * t)
    } else {
      stage.rotation.set(
        0.21 + px,
        -0.42 + py + 0.19 * t,
        kind === 'geometry' ? -0.32 : desk ? -0.055 : 0.47,
      )
      if (kind === 'geometry') stage.scale.setScalar(1.13)
      if (desk)
        stage.children.forEach((object, i) => {
          const rest = (object.userData.rest ??= object.position.clone())
          const k = 1 - phase(t, i * 0.075, 0.68 + i * 0.075)
          object.position.copy(rest)
          object.position.y += k * (i % 2 ? 3 : -3.8)
          object.rotation.y = (i % 2 ? 1 : -1) * k * 0.94
        })
    }
    renderer.render(scene, camera)
  }
  function invalidate() {
    if (!raf) raf = requestAnimationFrame(render)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const dpr = Math.min(1.65, devicePixelRatio, 1080 / Math.max(w, h))
    renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
    const sx = 4 * Math.max(w / h, 1),
      sy = 4 * Math.max(h / w, 1)
    Object.assign(camera, { left: -sx, right: sx, top: sy, bottom: -sy })
    camera.updateProjectionMatrix()
    invalidate()
  }
  const ob = new ResizeObserver(resize)
  ob.observe(canvas)
  resize()
  canvas.addEventListener('webglcontextlost', onLost)
  return {
    progress(t) {
      if (progress === t) return
      progress = t
      invalidate()
    },
    rotate(x, y) {
      px = x
      py = y
      invalidate()
    },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      ob.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        obj.material?.dispose()
      })
      textures.forEach((t) => t.dispose())
      art?.texture.dispose()
      art?.cutout.dispose()
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
