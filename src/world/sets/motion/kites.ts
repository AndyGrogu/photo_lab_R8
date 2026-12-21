import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { branch, mesh, paint, tau, type XYZ } from '../common'
import { daylight, finish, matte, rod, sky } from '../field'
import { kiteMotion } from './action-motion'

function sail(ink: string, trim: string) {
  const group = new T.Group()
  const fabric = paint(1024, 1024, (ctx) => {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, 1024, 1024)
    ctx.lineWidth = 12
    ctx.strokeStyle = trim
    for (let i = 0; i < 12; i++) {
      ctx.beginPath()
      ctx.moveTo(0, 62 + i * 92)
      ctx.quadraticCurveTo(510, -81 + i * 92, 1024, 62 + i * 92)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(512, 374, 335, 0, tau)
    ctx.fillStyle = trim
    ctx.fill()
    ctx.strokeStyle = '#ffffe1'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(512, 374, 272, 0, tau)
    ctx.fillStyle = ink
    ctx.fill()
    ctx.save()
    ctx.translate(512, 374)
    for (let i = 0; i < 16; i++) {
      ctx.rotate(tau / 16)
      ctx.beginPath()
      ctx.ellipse(0, -145, 28, 94, 0, 0, tau)
      ctx.fillStyle = i % 2 ? '#fff0ab' : trim
      ctx.fill()
    }
    ctx.restore()
    ctx.fillStyle = '#ffe293'
    ctx.fillRect(0, 997, 1024, 27)
    for (const x of [0, 983]) ctx.fillRect(x, 0, 41, 1024)
    ctx.fillStyle = '#fff8e729'
    for (let i = 0; i < 1024; i += 4) ctx.fillRect(i, 0, 1, 1024)
  })
  const fabricMaterial = new T.MeshStandardMaterial({
    map: fabric,
    side: T.DoubleSide,
    roughness: 0.76,
    emissive: 0x201714,
  })
  const cloth = new ParametricGeometry(
    (u, v, p) => {
      const r = v < 0.625 ? 0.009 + 1.72 * v : 1.084 - 2.86 * (v - 0.625)
      const x = u * 2 - 1
      p.set(x * r, (v - 0.625) * 2.852, -0.27 * r * Math.abs(x) + 0.043 * r * Math.sin(x * tau))
    },
    42,
    48,
  )
  mesh(group, cloth, fabricMaterial, [0, 0, 0])
  const cane = matte(0xc99450)
  rod(group, cane, [0, -1.78, 0.013], [0, 1.072, 0.013], 0.013)
  branch(
    group,
    [
      [-1.09, 0, -0.283],
      [0, 0, 0.012],
      [1.09, 0, -0.283],
    ],
    0.012,
    cane,
    26,
  )
  const cord = matte(0xf2debc)
  for (const side of [-1, 1]) {
    rod(group, cord, [0, side * 0.633, 0.018], [0, -0.38, 0.712], 0.004)
  }
  finish(group)
  const ribbon = matte(new T.Color(trim).getHex())
  ribbon.side = T.DoubleSide
  const flutter = { value: 0 }
  ribbon.onBeforeCompile = (shader) => {
    shader.uniforms.phase = flutter
    shader.vertexShader =
      'uniform float phase;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.y+=.146*uv.y*sin(phase+uv.y*14.);
      transformed.z+=.181*uv.y*cos(phase+uv.y*10.);
    `,
      )
  }
  for (let j = 0; j < 3; j++) {
    const shape = new ParametricGeometry(
      (u, v, p) => {
        const a = v * 8 + j
        p.set(
          -(v ** 1.48) * (3.4 - j * 0.3) +
            0.131 * Math.sin(v * 15) +
            (u - 0.5) * 0.053 * Math.cos(a),
          -1.768 -
            v * (2.05 - j * 0.271) +
            v * v * 0.76 +
            0.105 * Math.sin(v * 19 + j * 0.19) +
            (u - 0.5) * 0.058 * Math.sin(a),
          0.042 * Math.sin(v * 20 + j),
        )
      },
      2,
      74,
    )
    const streamer = mesh(group, shape, ribbon, [0, 0, 0])
    streamer.raycast = () => {}
  }
  return { group, flutter }
}

export async function kites() {
  const scene = new T.Scene()
  await sky(scene, 'alps', 3.32, 0.154, 0.86)
  const first = sail('#a42327', '#f4bd4e')
  const second = sail('#075480', '#f69653')
  const third = sail('#f9a539', '#c23830')
  first.group.position.set(-0.376, 7.664, -29.383)
  first.group.rotation.set(0.19, 0.26, -0.36)
  second.group.position.set(5.264, 12.39, -49.12)
  second.group.rotation.set(-0.24, -0.44, 0.41)
  third.group.position.set(-6.73, 18.56, -68.33)
  third.group.rotation.set(0.06, 0.41, -0.22)
  const thread = matte(0xe8ddbd)
  const sails = [first, second, third].map(({ group, flutter }, i) => {
    const line = new T.Group()
    scene.add(group, line)
    const origin = group.position.x
    const start = group.localToWorld(new T.Vector3(0, -0.38, 0.712))
    const point: XYZ = [start.x - 8, 0, start.z + 14]
    branch(
      line,
      [start.toArray(), [start.x - 2.69, start.y * 0.57, start.z + 4], point],
      0.006,
      thread,
      24,
    )
    group.traverse((child) => {
      child.castShadow = false
    })
    line.children[0]!.castShadow = false
    line.matrixAutoUpdate = false
    return (seconds: number, dx: number) => {
      group.position.x = origin + dx
      // Keep the ground end of the string fixed as the kite sways.
      line.matrix.makeShear(0, 0, dx / start.y, 0, 0, 0)
      line.matrixWorldNeedsUpdate = true
      flutter.value = seconds * (5.2 + i * 0.47)
    }
  })
  daylight(scene, [0, 7, -29], 8, -0.85, 0.5, 0xfff0dc, 2.23)
  const subject = new T.Vector3(-0.376, 7.664, -29.359)
  return {
    scene,
    subject,
    setTime(seconds: number) {
      sails[0]!(seconds, kiteMotion(seconds).x)
      sails[1]!(seconds, 1.66 * Math.sin(seconds * 0.66))
      sails[2]!(seconds, 2.32 * Math.sin(seconds * 0.38))
      subject.x = first.group.position.x
    },
  }
}
