import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { branch, instances, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, column, finish, glow, matte, oval, rod } from '../sets/field'
import { noiseField } from '../sets/water'
import { accent, light, panel, plane } from './stage'

/** Wet grout reflects less than the polished centre of a block. Reflection
 * samples come from the opposite camera, so the feet stay attached when the
 * photographer changes height or walks sideways. */
function pavement(scene: T.Scene) {
  const wet = new Reflector(new T.PlaneGeometry(45, 95), {
    textureWidth: 544,
    textureHeight: 388,
    multisample: 0,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
      },
      vertexShader: /*glsl*/ `
        uniform mat4 textureMatrix;
        varying vec4 coordinate;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          coordinate=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }
      `,
      fragmentShader: /*glsl*/ `
        varying vec4 coordinate;
        varying vec3 world;
        uniform sampler2D tDiffuse;
        ${noiseField}
        void main(){
          vec2 p=world.xz/vec2(.529,.846);
          vec2 local=fract(p);
          vec2 between=min(local,vec2(1.)-local);
          float groove=smoothstep(.002,.011,min(between.x,between.y));
          float raindrop=noiseAt(p*119.)-.5;
          float grit=noiseAt(p*31.)-.5;
          vec2 n=vec2(noiseAt(p*3.7),noiseAt(p*9.75))-.5;
          vec2 sc=coordinate.xy/coordinate.w;
          vec2 drift=n*vec2(.008,.013)+vec2(.012*grit,.023*raindrop);
          vec3 sharp=texture2D(tDiffuse,sc+drift).rgb;
          vec3 glow=texture2D(tDiffuse,sc-drift*.7).rgb;
          vec3 blur=texture2D(tDiffuse,sc+vec2(0.,.048)*grit).rgb;
          float incidence=abs(normalize(cameraPosition-world).y);
          float layer=.051+.31*pow(1.-incidence,3.);
          float stone=randomAt(floor(p));
          vec3 grain=vec3(.012,.019,.037)*(.82+.49*stone+.43*raindrop+.31*grit);
          vec3 frost=(sharp*.43+glow*.31+blur*.26)*layer*(.75+grit*.62+raindrop*.26);
          vec3 reflected=grain+frost+vec3(.01,.044,.091)*exp(-abs(p.x+3.));
          reflected+=vec3(.06,.013,.024)*exp(-abs(p.x-3.));
          gl_FragColor=vec4(reflected*(.47+.53*groove),1.);
          #include <colorspace_fragment>
        }
      `,
    },
  })
  wet.rotation.x = -Math.PI / 2
  wet.position.z = -28
  scene.add(wet)
  // disposeWorld frees every material. The offscreen target belongs to the
  // mirror rather than to any ordinary material texture slot.
  const material = wet.material as T.ShaderMaterial
  material.addEventListener('dispose', () => wet.getRenderTarget().dispose())
  const shadow = plane(
    scene,
    new T.ShadowMaterial({ opacity: 0.41, depthWrite: false }),
    7,
    7,
    [0, 0.003, -3.6],
  )
  shadow.receiveShadow = true
  shadow.raycast = () => {}
}

function glass(blue: boolean) {
  const r = randomSequence(3021)
  const map = paint(512, 768, (c) => {
    const g = c.createLinearGradient(0, 0, 217, 780)
    g.addColorStop(0, blue ? '#022b4d' : '#3e263f')
    g.addColorStop(0.29, blue ? '#0d6481' : '#8c3c5a')
    g.addColorStop(0.63, blue ? '#36becd' : '#ec976d')
    g.addColorStop(0.72, blue ? '#12496b' : '#963a43')
    g.addColorStop(1, blue ? '#031939' : '#280e2d')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 768)
    for (let k = 0; k < 32; k++) {
      const x = r() * 512
      c.fillStyle = k % 2 ? '#020f235e' : '#fff6dc18'
      c.fillRect(x, 0, 13 * r(), 768)
    }
    for (let k = 0; k < 8; k++) {
      const y = k * 96
      const x = 65 + r() * 315
      c.fillStyle = k % 3 ? '#fbe3c42b' : '#12133789'
      c.fillRect(x, y, 264, 53)
      c.fillStyle = '#e0f5f974'
      c.fillRect(0, y, 512, 2)
    }
    for (let k = 0; k < 140; k++) {
      const x = r() * 512,
        y = r() * 718
      c.fillStyle = k % 2 ? '#fbdfbc6e' : '#c1f4ff5f'
      c.beginPath()
      c.ellipse(x, y, 0.7 + 4 * r(), 2.1 + r() * 3, 0, 0, tau)
      c.fill()
    }
    const shade = c.createLinearGradient(0, 0, 512, 0)
    shade.addColorStop(0, '#0d1226a6')
    shade.addColorStop(0.12, '#202d4311')
    shade.addColorStop(0.84, '#16223b15')
    shade.addColorStop(1, '#0e16289c')
    c.fillStyle = shade
    c.fillRect(0, 0, 512, 768)
  })
  return new T.MeshBasicMaterial({
    map,
    color: blue ? new T.Color(0.61, 1.13, 1.32) : new T.Color(0.96, 0.58, 0.73),
  })
}

function sign(
  scene: T.Scene,
  cool: boolean,
  position: XYZ,
  angle: number,
  w: number,
  h: number,
  label: string,
) {
  const outer = cool ? '#27ccf7' : '#fb3679'
  const inner = cool ? '#d3faff' : '#ffdcea'
  const map = paint(1024, 416, (c) => {
    c.fillStyle = cool ? '#07344c' : '#39122a'
    c.fillRect(0, 0, 1024, 416)
    c.font = 'italic 194px Georgia,serif'
    c.textAlign = 'center'
    c.shadowColor = outer
    c.shadowBlur = 38
    c.strokeStyle = outer
    c.lineWidth = 23
    for (let i = 0; i < 3; i++) {
      c.strokeText(label, 512, 255, 840)
      c.strokeRect(19, 19, 986, 378)
    }
    c.shadowBlur = 0
    c.strokeStyle = inner
    c.lineWidth = 5
    c.strokeRect(24, 24, 976, 368)
    c.strokeText(label, 512, 255, 840)
  })
  const material = new T.MeshBasicMaterial({ map, color: new T.Color(1.62, 1.41, 1.66) })
  const sign = panel(scene, material, w, h, position, angle)
  sign.name = (cool ? 'Cyan' : 'Rose') + ' neon • ' + label
  const glowLight = glow(scene, position, w * 2.34, cool ? 0x10c4ff : 0xfa2b65)
  glowLight.position.z += 0.027
  glowLight.material.opacity = 0.27
}

function avenue(scene: T.Scene) {
  const facades = new T.Group()
  const blue = glass(true)
  const pink = glass(false)
  const frame = matte(0x202a35, 0.39)
  const beam = matte(0x070e17, 0.47)
  const bronze = matte(0x673834, 0.56)
  const ice = new T.MeshBasicMaterial({ color: new T.Color(0.21, 1.82, 3.15) })
  const coral = new T.MeshBasicMaterial({ color: new T.Color(3.7, 0.143, 0.622) })
  const cream = new T.MeshBasicMaterial({ color: new T.Color(3.37, 2.08, 0.86) })
  const r = randomSequence(905)
  scene.add(facades)
  const lamps: XYZ[] = []
  for (const side of [-1, 1]) {
    const style = side === -1 ? blue : pink
    const neon = side === -1 ? ice : coral
    for (let i = 0; i < 10; i++) {
      const z = -1 - i * 4.41
      const x = side * (i === 0 ? 5.42 : 3.37 + 1.44 * r())
      const height = 7 + r() * 5.43
      box(facades, frame, [1.54, height, 4.46], [x + 0.7 * side, height * 0.5, z])
      for (const y of [1.63, 5.22, 8.55]) {
        for (let j = -1; j <= 1; j++) {
          const pos = z + j * 1.42
          const pane = panel(
            facades,
            y === 1.63 || r() > 0.33 ? style : side === -1 ? pink : blue,
            1.36,
            2.82,
            [x - 0.092 * side, y, pos],
            -Math.PI * 0.5 * side,
          )
          pane.name = 'Glazed arcade'
          box(facades, beam, [0.14, 2.9, 0.078], [x - 0.12 * side, y, pos + 0.71])
          if (y === 1.63 && i % 3)
            box(facades, neon, [0.084, 2.48, 0.044], [x - 0.18 * side, y, pos + 0.53])
        }
        box(facades, beam, [0.53, 0.18, 4.61], [x - 0.14 * side, y + 1.53, z])
        box(facades, neon, [0.11, y === 1.63 ? 0.063 : 0.036, 4.59], [x - 0.41 * side, y + 1.61, z])
      }
      const colour = i % 3 === 1 ? cream : neon
      box(facades, beam, [0.81, 0.195, 4.53], [x - 0.35 * side, 3.37, z])
      for (let j = 0; j < 7; j++) {
        const p: XYZ = [x - 0.68 * side, 3.238, z - 1.92 + j * 0.624]
        lamps.push(p)
      }
      box(facades, colour, [0.79, 0.033, 4.47], [x - 0.36 * side, 3.48, z])
      box(facades, beam, [0.31, 0.113, 4.5], [x - 0.126 * side, 0.099, z])
      if (i === 0) continue
      const k = x - 0.52 * side
      const off = z + 1.74
      column(facades, bronze, 0.028, 0.061, 2.8, [k, 1.38, off], 9)
      column(facades, bronze, 0.141, 0.139, 0.18, [k, 0.094, off], 12)
      for (const y of [1.06, 1.13, 2.36])
        column(facades, colour, 0.058, 0.061, 0.023, [k, y, off], 12)
    }
  }
  const farWindow = instances(facades, new T.PlaneGeometry(0.811, 0.884), cream, 960, (o, c, i) => {
    const f = i % 40
    const j = Math.floor(i / 40)
    o.position.set((f - 19.57) * 0.928, 2.75 + j * 1.03, -46.17)
    c.setScalar(r() > 0.71 ? 0.14 + r() * 0.34 : 0.003)
    if (r() < 0.47) c.setRGB(0.002, 0.026, 0.13 + 0.29 * r())
  })
  for (let k = -13; k <= 13; k++) {
    const x = k * 1.81
    box(facades, frame, [0.19, 29, 0.49], [x, 14.25, -46])
    box(facades, frame, [1.73, 0.22, 0.67], [x + 0.936, 3.96, -46])
    panel(facades, k % 2 ? blue : pink, 1.61, 3.7, [x + 0.913, 1.89, -45.91])
  }
  for (let k = 0; k < 7; k++) box(facades, frame, [38, 0.127, 0.34], [0, 3.986 + k * 3.09, -45.93])
  for (const [x, y, z] of [
    [2.93, 2.294, -8.53],
    [-2.76, 2.26, -9.19],
    [2.89, 2.04, -17.45],
    [-3.11, 1.88, -19.26],
  ] as const) {
    const side = Math.sign(x)
    for (const d of [-0.161, 0.161]) {
      rod(facades, beam, [x, y + d, z - 0.09], [side * 4.84, y + d, z - 0.91], 0.02, 5)
    }
    rod(facades, beam, [x, y - 0.141, z - 0.1], [x, y + 0.17, z - 0.1], 0.05, 6)
  }
  farWindow.raycast = () => {}
  box(facades, beam, [38, 36, 0.2], [0, 17.78, -46.36])
  instances(facades, new T.SphereGeometry(0.044, 7, 5), cream, lamps.length, (o, c, i) => {
    o.position.set(...lamps[i]!)
    c.setScalar(0.57 + 1.34 * r())
  })
  finish(facades)
  for (const piece of facades.children) piece.castShadow = false
  sign(scene, false, [2.93, 2.294, -8.53], -0.53, 1.79, 0.684, 'Rose')
  sign(scene, true, [-2.76, 2.26, -9.19], 0.429, 1.64, 0.622, 'lumière')
  sign(scene, false, [2.89, 2.04, -17.45], -0.21, 1.32, 0.55, 'After')
  sign(scene, true, [-3.11, 1.88, -19.26], 0.135, 1.25, 0.53, 'Exit')
}

function lanterns(scene: T.Scene) {
  const r = randomSequence(742)
  const poles = new T.Group()
  scene.add(poles)
  const charcoal = matte(0x192235)
  const warm = new T.MeshBasicMaterial({ color: new T.Color(5.8, 2.39, 0.73) })
  const lights: XYZ[] = []
  const slats: XYZ[] = []
  for (let i = 0; i < 6; i++) {
    const z = -8.69 - i * 4.36
    const lo = 3.31 + r() * 0.96
    const rope = branch(
      poles,
      [
        [-3.96, lo + 0.99, z],
        [0.27, lo, z - 0.29],
        [4.17, lo + 1.26, z],
      ],
      0.009,
      charcoal,
      26,
    )
    for (let k = 0; k < 22; k++) {
      const p = rope.getPoint(k / 22)
      lights.push([p.x, p.y - 0.078, p.z])
      slats.push([p.x, p.y - 0.034, p.z])
    }
  }
  for (const side of [-1, 1])
    for (let k = 0; k < 7; k++) {
      const x = side * (2.25 + r() * 0.382)
      const z = -9.27 - 3.31 * k
      column(poles, charcoal, 0.027, 0.076, 1.64, [x, 0.83, z], 9)
      column(poles, charcoal, 0.106, 0.083, 0.18, [x, 1.699, z], 10)
      oval(poles, warm, [0.107, 0.109, 0.107], [x, 1.859, z], 10)
      if (k < 3) {
        const halo = glow(scene, [x, 1.86, z + 0.04], 1.05, 0xffad5c)
        halo.material.opacity = 0.52
      }
    }
  const bulbs = instances(scene, new T.SphereGeometry(1, 7, 5), warm, lights.length, (o, c, i) => {
    o.position.set(...lights[i]!)
    o.scale.setScalar(0.024 + 0.036 * r())
    c.setScalar(0.71 + 0.66 * r())
  })
  bulbs.raycast = () => {}
  instances(
    scene,
    new T.CylinderGeometry(0.012, 0.013, 0.069, 5),
    charcoal,
    slats.length,
    (o, _, i) => {
      o.position.set(...slats[i]!)
    },
  )
  for (let side = -1; side <= 1; side += 2)
    for (let k = 0; k < 6; k++) {
      const x = side * (2.76 + r() * 0.42),
        z = -14.51 - 4.17 * k
      column(poles, charcoal, 0.047, 0.091, 2.51, [x, 1.25, z], 7)
      for (let j = 0; j < 6; j++) {
        rod(
          poles,
          charcoal,
          [x, 1.24 + j * 0.15, z],
          [x + r() - 0.5, 2.48 + r(), z + r() * 0.97 - 0.4],
          0.018,
          5,
        )
      }
    }
  finish(poles)
  const colour = new T.MeshBasicMaterial({ color: new T.Color(3.8, 1.91, 0.91) })
  const dots = instances(scene, new T.SphereGeometry(1, 6, 4), colour, 288, (o, c, i) => {
    const side = i % 2 ? 1 : -1
    const z = -13 - 27 * r()
    o.position.set(side * (2.31 + r() * 1.64), 0.67 + 1.84 * r(), z)
    o.scale.setScalar(0.02 + 0.067 * r())
    c.setScalar(0.29 + 1.63 * r())
    if (i % 5 === 0) c.setRGB(0.091, 0.81, 2.8)
  })
  dots.raycast = () => {}
}

/** A cinema and the open square behind the shops. Isolated points of light
 * in the apartment windows become defocus discs at portrait distances. */
function plaza(scene: T.Scene) {
  const square = new T.Group()
  scene.add(square)
  const wall = matte(0x172337)
  const navy = matte(0x0a1022)
  const amber = new T.MeshBasicMaterial({ color: new T.Color(2.09, 0.961, 0.296) })
  const violet = new T.MeshBasicMaterial({ color: new T.Color(1.56, 0.096, 1.94) })
  const cyan = new T.MeshBasicMaterial({ color: new T.Color(0.14, 1.39, 2.34) })
  const light = new T.MeshBasicMaterial({ color: 0xffffff })
  const r = randomSequence(554)
  const lights: XYZ[] = []
  for (let i = -5; i <= 5; i++) {
    const x = 7.85 * i
    const rows = 8 + Math.floor(14 * r())
    const z = 24 + 6.7 * r()
    box(square, wall, [7.69, rows * 1.21, 3.23], [x, rows * 0.605, z])
    for (let floor = 0; floor < rows; floor++)
      for (let j = -3; j <= 3; j++) {
        if (r() > 0.47) continue
        lights.push([x + j * 1.03, 0.74 + floor * 1.21, z - 1.63])
      }
  }
  const skyline = instances(
    square,
    new T.PlaneGeometry(0.73, 0.61),
    light,
    lights.length,
    (o, c, i) => {
      o.position.set(...lights[i]!)
      o.rotation.y = Math.PI
      if (r() > 0.55) c.setRGB(0.25, 0.56, 1.1)
      else c.setRGB(1.18, 0.76, 0.33)
      c.multiplyScalar(0.19 + r() * 1.63)
    },
  )
  skyline.raycast = () => {}
  for (const side of [-1, 1]) {
    const glazing = glass(side < 0)
    const beam = side < 0 ? violet : cyan
    for (let i = 0; i < 4; i++) {
      const x = side * (7.59 + i * 0.72)
      const z = 3.52 + 4.21 * i
      box(square, wall, [2.06, 8.71, 4.51], [x + side, 4.32, z])
      for (let row = 0; row < 2; row++) {
        for (let j = -1; j <= 1; j++) {
          panel(
            square,
            glazing,
            1.315,
            3.09,
            [x - 0.145 * side, 1.77 + row * 3.5, z + j * 1.4],
            (-side * Math.PI) / 2,
          )
          box(
            square,
            navy,
            [0.21, 3.24, 0.117],
            [x - 0.232 * side, 1.73 + row * 3.5, z + 0.69 + j * 1.4],
          )
        }
        box(square, beam, [0.23, 0.081, 4.26], [x - 0.248 * side, 3.36 + row * 3.5, z])
      }
    }
  }
  box(square, navy, [10.7, 7.3, 3.84], [-3.77, 3.65, 14.68])
  const rose = glass(false)
  for (let i = -4; i <= 4; i++) {
    const x = -3.81 + i * 1.151
    panel(square, rose, 1.09, 3.8, [x, 2.06, 12.721], Math.PI)
    box(square, amber, [0.038, 3.79, 0.061], [x + 0.569, 2.06, 12.68])
  }
  box(square, wall, [11.29, 1.03, 3.19], [-3.84, 3.48, 11.52])
  const points: XYZ[] = []
  for (const y of [3.08, 3.91]) {
    box(square, amber, [11.3, 0.053, 0.088], [-3.84, y, 9.928])
    for (let i = 0; i < 34; i++)
      points.push([1.51 - i * 0.326, y + (y < 3.5 ? 0.118 : -0.118), 9.871])
  }
  instances(square, new T.SphereGeometry(0.045, 7, 5), amber, points.length, (o, c, i) => {
    o.position.set(...points[i]!)
    c.setScalar(1.2 + 0.95 * r())
  })
  sign(scene, true, [-3.87, 4.96, 12.681], Math.PI, 5.17, 1.94, 'Cinema')
  sign(scene, false, [7.27, 2.21, 4.39], -1.87, 2.51, 0.971, 'Vinyl')
  // An illuminated, twisting sculpture and warm pavement bollards.
  for (let i = 0; i < 10; i++) {
    const x = 2.96 + i * 0.386,
      z = 9.93 + 0.38 * Math.sin(i * 0.7)
    const height = 1.86 + 1.53 * Math.sin(i * 0.29)
    branch(
      square,
      [
        [x, 0.054, z],
        [x + 0.43, height * 0.41, z + 0.35],
        [x - 0.183, height * 0.79, z + 0.14],
        [x + 0.224, height, z],
      ],
      0.052,
      i % 2 ? violet : cyan,
      16,
    )
    box(square, navy, [0.41, 0.134, 0.64], [x, 0.073, z])
  }
  for (const [x, z] of [
    [5.01, 2.19],
    [-5.76, 1.81],
    [4.72, 6.53],
    [-4.8, 5.17],
    [0.61, 8.42],
    [-6.69, 8.79],
  ] as const) {
    column(square, wall, 0.071, 0.103, 0.94, [x, 0.47, z], 10)
    column(square, amber, 0.076, 0.076, 0.136, [x, 0.932, z], 10)
    glow(scene, [x, 0.954, z], 0.89, 0xffbc58).material.opacity = 0.53
  }
  finish(square)
  for (const o of square.children) o.castShadow = false
}

export function sanlitun(scene: T.Scene) {
  scene.background = new T.Color(0x0d1b36)
  scene.fog = new T.FogExp2(0x172240, 0.022)
  light(scene, [-3.1, 1.52, 2.19], 0x62ddff, 2.48, 0xa8c8ff, 0xc994af, 1.16)
  accent(scene, [2.73, 1.45, -2.03], 0xff317b, 2.96)
  accent(scene, [0.82, 0.47, 3.51], 0xffe4d4, 1.76)
  pavement(scene)
  avenue(scene)
  lanterns(scene)
  plaza(scene)
}
