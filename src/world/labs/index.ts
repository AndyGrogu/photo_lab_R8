import * as T from 'three'
import { DEPTH_ROW_RIG } from './depthRow'
import { workshop } from './workshop'
import { box, column, finish, grain, matte } from '../sets/field'
import { instances, mesh, paint } from '../sets/common'
import { contacts } from '../sets/surfaces'
import { PENDULUM_RIG, angleAt } from './pendulum'
import type { SceneInfo, World } from '../types'

/** The upstream calibration rigs, placed at standing height with all distances in metres. */
export function createLab(info: SceneInfo): World {
  const scene = new T.Scene()
  const { id, height, subjectDistanceM: d } = info
  const subject = new T.Vector3(0, height, -d)
  const stage = new T.Group()
  stage.position.y = height
  scene.add(stage)
  const dim = info.kelvin < 4900
  const shade = id === 'backlit-portrait'
  const snow = id === 'snow-field'
  scene.background = new T.Color(snow || shade ? '#c6ddef' : '#323a41')
  const fill = new T.HemisphereLight(dim ? 0xffe4c4 : 0xfff9f1, 0x677783, shade ? 1.4 : 1.6)
  const key = new T.DirectionalLight(dim ? 0xffdbb0 : 0xfff6e3, shade ? 3.5 : 2.0)
  key.position.set(-3, height + 4, shade ? -8 : 1)
  key.target.position.set(0, height, -d)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 25 })
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.004
  scene.add(fill, key, key.target)
  const mat = (color: string, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness: 0.65, metalness })
  function place(
    geometry: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    group = stage,
  ) {
    const object = new T.Mesh(geometry, material)
    object.position.set(x, y, z)
    object.receiveShadow = object.castShadow = true
    group.add(object)
    return object
  }
  const floor = (y: number, color: number) => {
    const surface = grain(color, 56, 54)
    surface.bumpMap = surface.map
    surface.bumpScale = snow ? 0.009 : 0.003
    box(stage, surface, [120, 0.05, 120], [0, y - 0.025, -12])
  }
  const black = '#151d26'
  if (id === 'pendulum') {
    const { lengthM, bobRadiusM, ruleSpacingM } = PENDULUM_RIG
    const depth = info.backgroundDistanceM,
      spacing = (ruleSpacingM * depth) / 4.5
    floor(-0.74, 0x454950)
    box(stage, grain(0xd2d6d3, 6, 4), [depth * 3, depth * 1.6, 0.1], [0, 0, -depth - 0.05])
    const marks = instances(
      stage,
      new T.BoxGeometry(0.11 * spacing, depth * 0.92, 0.005),
      matte(0xffffff),
      29,
      (o, c, i) => {
        o.position.set((i - 14) * spacing, 0, -depth + 0.01)
        c.setHex(i === 14 ? 0xcc5d32 : 0x141e27)
      },
    )
    marks.receiveShadow = true
    const rail = matte(0x31444f, 0.46)
    const metal = matte(0xb8c3c5, 0.32)
    const joinery = new T.Group()
    stage.add(joinery)
    box(joinery, rail, [depth * 3, 0.091, 0.083], [0, -0.702, -depth + 0.052])
    box(joinery, metal, [depth * 3, 0.012, 0.084], [0, -0.655, -depth + 0.055])
    // The labels count intervals. The far wall has a proportionally wider pitch.
    const scale = paint(2048, 124, (g) => {
      g.fillStyle = '#e5e6df'
      g.fillRect(0, 0, 2048, 124)
      g.textAlign = 'center'
      g.font = 'bold 40px Arial'
      for (let i = -14; i <= 14; i++) {
        const px = 1024 + i * 64
        g.fillStyle = i === 0 ? '#c55125' : '#273a46'
        g.fillRect(px - 2, 0, 4, i % 5 ? 23 : 41)
        if (i % 5 === 0) g.fillText(String(i), px, 93)
      }
    })
    mesh(
      joinery,
      new T.PlaneGeometry(32 * spacing, 0.187),
      new T.MeshStandardMaterial({ map: scale }),
      [0, -0.49, -depth + 0.023],
    )
    finish(joinery)
    const arm = new T.Group()
    arm.position.set(0, lengthM, -d)
    stage.add(arm)
    place(
      new T.CylinderGeometry(0.006, 0.006, lengthM, 12),
      mat('#929292', 0.3),
      0,
      -lengthM / 2,
      0,
      arm,
    )
    const coating = grain(0xff7021, 2, 1)
    coating.roughness = 0.32
    coating.metalness = 0.12
    place(new T.SphereGeometry(bobRadiusM, 56, 36), coating, 0, -lengthM, 0, arm)
    column(arm, rail, 0.009, 0.02, 0.019, [0, -lengthM + bobRadiusM + 0.006, 0], 20)
    column(arm, metal, 0.008, 0.008, 0.018, [0, -lengthM + bobRadiusM + 0.022, 0], 20)
    place(
      new T.TorusGeometry(bobRadiusM, 0.003, 8, 36),
      mat('#eead64'),
      0,
      -lengthM,
      0,
      arm,
    ).rotation.x = Math.PI / 2
    box(stage, rail, [0.18, 0.05, 0.07], [0, lengthM, -d]).castShadow = false
    const axle = column(stage, metal, 0.029, 0.029, 0.119, [0, lengthM, -d], 24)
    axle.rotation.x = Math.PI / 2
    axle.castShadow = false
    // The renderer caches the static key shadow. No frozen bob silhouette
    // should be left at the first position when the arm swings away.
    arm.traverse((node) => {
      node.castShadow = false
    })
    return {
      scene,
      subject,
      setTime(seconds) {
        const a = angleAt(PENDULUM_RIG, seconds)
        arm.rotation.z = a
        subject.set(lengthM * Math.sin(a), height + lengthM * (1 - Math.cos(a)), -d)
      },
    }
  }
  if (id.startsWith('depth-row')) {
    const {
      markerDistancesM,
      markerHeightM: h,
      markerWidthM: w,
      lateralStepM: step,
    } = DEPTH_ROW_RIG
    floor(-0.42, 0x646d70)
    box(stage, grain(0x8fa0ab, 16, 9), [60, 24, 0.1], [0, 2, -20])
    const steel = matte(0x425361, 0.41)
    const rim = matte(0xcad3cf, 0.38)
    const rubber = matte(0x1a232a)
    const rack = new T.Group()
    stage.add(rack)
    const feet: [number, number, number][] = []
    markerDistancesM.forEach((dist, i) => {
      // Spread the far charts in angular space so even 7 and 11 m are legible at 70 mm.
      const x = i < 2 ? (i - 1) * step : [0.35, 0.98, 2.12][i - 2]!
      const card = document.createElement('canvas')
      card.width = 320
      card.height = 480
      const g = card.getContext('2d')!
      g.fillStyle = '#f1f2e8'
      g.fillRect(0, 0, 320, 480)
      g.fillStyle = i === 1 ? '#e75421' : '#213443'
      g.fillRect(0, 0, 320, 110)
      g.fillStyle = 'white'
      g.font = 'bold 78px sans-serif'
      g.textAlign = 'center'
      g.fillText(dist + 'm', 160, 83)
      g.fillStyle = black
      for (let b = 0; b < 4; b++) {
        const width = 2 ** (4 - b)
        for (let p = 24; p < 295; p += 2 * width) g.fillRect(p, 138 + 80 * b, width, 61)
      }
      const map = new T.CanvasTexture(card)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      column(rack, steel, 0.013, 0.017, 0.224, [x, -0.304, -dist - 0.032])
      column(rack, rim, 0.018, 0.018, 0.078, [x, -0.271, -dist - 0.032])
      box(rack, rubber, [w + 0.012, h + 0.012, 0.035], [x, 0, -dist - 0.02])
      box(rack, steel, [0.222, 0.015, 0.144], [x, -0.411, -dist - 0.032])
      box(rack, rim, [0.205, 0.006, 0.131], [x, -0.402, -dist - 0.032])
      column(rack, rubber, 0.024, 0.034, 0.035, [x, -0.389, -dist - 0.032])
      for (const side of [-1, 1])
        column(rack, rubber, 0.005, 0.005, 0.003, [x + side * 0.082, -0.397, -dist - 0.032], 8)
      feet.push([x, -0.419, -dist - 0.032])
      place(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map }), x, 0, -dist)
    })
    finish(rack)
    contacts(stage, feet, 0.535, 0.361, 0.71)
  } else if (id.startsWith('dim-interior')) {
    workshop(stage, id === 'dim-interior-evening')
  } else if (shade) {
    floor(-1.37, 0x747968)
    const bg = new T.MeshBasicMaterial({ color: new T.Color(2.8, 2.6, 2.3) })
    place(new T.PlaneGeometry(160, 80), bg, 0, 1, -40)
    const wood = grain(0xc8916e, 0.69, 6.7)
    const linen = grain(0x486775, 3.27, 4.35)
    const straw = grain(0xe7b958, 18, 4.2)
    const dark = mat(black)
    const woven = matte(0x643322)
    const edge = matte(0x98adb3)
    const shine = new T.MeshBasicMaterial({ color: 0xc2d5da })
    const body = new T.Group()
    stage.add(body)
    const head = matte(0xc2916a)
    head.bumpMap = wood.map
    head.bumpScale = 0.00056
    place(new T.SphereGeometry(0.15, 56, 42), head, 0, 0, -3).scale.set(0.97, 1.23, 1)
    place(new T.CapsuleGeometry(0.18, 0.55, 16, 32), linen, 0, -0.58, -3).scale.x = 1.7
    column(body, wood, 0.085, 0.104, 0.24, [0, -0.19, -3])
    column(body, straw, 0.24, 0.24, 0.02, [0, 0.109, -3], 64)
    column(body, straw, 0.123, 0.156, 0.13, [0, 0.17, -3], 64)
    column(body, woven, 0.144, 0.155, 0.039, [0, 0.14, -3], 64)
    mesh(body, new T.TorusGeometry(0.238, 0.006, 8, 72), woven, [0, 0.11, -3]).rotation.x =
      Math.PI / 2
    column(body, edge, 0.105, 0.143, 0.085, [0, -0.172, -3], 32)
    column(body, linen, 0.11, 0.146, 0.068, [0, -0.181, -3], 32)
    for (let j = 0; j < 6; j++) {
      column(body, edge, 0.011, 0.011, 0.011, [0, -0.311 - j * 0.085, -2.808], 12).rotation.x =
        Math.PI / 2
    }
    box(body, linen, [0.036, 0.529, 0.014], [0, -0.552, -2.819])
    for (const sign of [-1, 1]) {
      const x = 0.058 * sign
      mesh(body, new T.SphereGeometry(0.012, 20, 14), dark, [x, 0.007, -2.864])
      mesh(body, new T.SphereGeometry(0.0031, 9, 8), shine, [x - 0.003, 0.011, -2.852])
      mesh(body, new T.SphereGeometry(0.029, 16, 14), wood, [0.139 * sign, -0.008, -3]).scale.set(
        0.71,
        1.42,
        0.67,
      )
      mesh(body, new T.SphereGeometry(0.025, 16, 12), woven, [x, 0.036, -2.863]).scale.set(
        1,
        0.16,
        0.19,
      )
    }
    finish(body)
    place(new T.SphereGeometry(0.021, 16, 12), wood, 0, -0.015, -2.854)
    place(new T.SphereGeometry(0.036, 16, 12), mat('#633b34'), 0, -0.075, -2.87).scale.set(
      1,
      0.12,
      0.3,
    )
  } else if (snow) {
    floor(-0.9, 0xf1f5fb)
    scene.fog = new T.FogExp2(0xe5ecf3, 0.038)
    // Keep the original stand positions and the five distance posts. The
    // scalloped boughs share two instanced meshes for the entire forest.
    const pine = new T.ConeGeometry(1, 1, 24, 4)
    const p = pine.getAttribute('position')
    const colors = []
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        y = p.getY(i) + 0.5
      const r = 1 + 0.174 * Math.cos(11 * a + y) + 0.064 * Math.cos(14 * a - y * 3)
      p.setXYZ(i, p.getX(i) * r, p.getY(i) - 0.079 * (1 - y) * Math.sin(a * 9 + y), p.getZ(i) * r)
      const level = 0.44 + 0.56 * y
      colors.push(level, level, level)
    }
    pine.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    pine.computeVertexNormals()
    for (const snowy of [false, true]) {
      const tint = new T.MeshStandardMaterial({
        color: snowy ? 0xf4f8fe : 0x345551,
        vertexColors: true,
      })
      const needles = instances(stage, pine, tint, 70 * 7, (o, c, n) => {
        const i = Math.floor(n / 7),
          j = n % 7,
          t = j / 7
        const x = 23 * Math.sin(i * 8.43),
          z = -22 - 7 * Math.cos(i * 1.73),
          h = 2 + 1.4 * Math.cos(i * 5.12)
        o.position.set(x, -0.8 + h * (0.26 + t * 0.86 + (snowy ? 0.067 : 0)), z)
        o.rotation.y = i * 2.42 + j * 1.77
        const r = h * (1 - 0.77 * t) * (snowy ? 0.307 : 0.313)
        o.scale.set(r, h * (0.428 - 0.194 * t), r)
        c.setScalar(0.91 + 0.09 * Math.sin(i * 5.3 + j))
      })
      needles.castShadow = needles.receiveShadow = true
    }
    const timber = grain(0x9b7047, 0.38, 0.74)
    const cap = grain(0xfcfdfa, 1, 1)
    const red = matte(0xbd482a)
    const posts = new T.Group()
    stage.add(posts)
    const feet: [number, number, number][] = []
    for (const [i, dist] of [6, 9, 13, 18, 25].entries()) {
      const x = (i - 2) * 0.9
      box(posts, timber, [0.12, 0.91, 0.12], [x, -0.45, -dist])
      box(posts, cap, [0.15, 0.065, 0.15], [x, 0.03, -dist])
      mesh(posts, new T.SphereGeometry(0.079, 16, 9), cap, [x, 0.052, -dist]).scale.set(
        1.08,
        0.34,
        1.08,
      )
      box(posts, red, [0.125, 0.1, 0.125], [x, -0.17, -dist])
      feet.push([x, -0.895, -dist])
    }
    finish(posts)
    contacts(stage, feet, 0.664, 0.413, 0.29)
  }
  return { scene, subject }
}
