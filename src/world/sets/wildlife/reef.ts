import * as T from 'three'
import { instances, mesh, model, modelMesh, randomSequence, tau, type XYZ } from '../common'
import { crossing, daylight, matte, oval } from '../field'
import { noiseField } from '../water'

function waterColumn(scene: T.Scene) {
  const water = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec3 ray;
      ${noiseField}
      void main(){
        vec3 d=normalize(ray);
        float depth=smoothstep(-.25,.32,d.y);
        float x=d.x+.24*d.y;
        float rays=.5*noiseAt(vec2(x*11.,0.))+.34*noiseAt(vec2(x*39.,.4))+.16*noiseAt(vec2(x*116.,1.));
        vec3 water=mix(vec3(.001,.024,.077),vec3(.026,.57,.68),depth*depth);
        gl_FragColor=vec4(water*(.52+.96*rays),1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const dome = mesh(scene, new T.SphereGeometry(28, 32, 24), water, [0, 0, 0])
  dome.renderOrder = -100
  dome.raycast = () => {}
  scene.fog = new T.FogExp2(0x086f88, 0.255)
}

function coral(scene: T.Scene) {
  const random = randomSequence(5083)
  const limbs: { origin: T.Vector3; tip: T.Vector3; width: number; color: T.Color }[] = []
  function grow(start: T.Vector3, axis: T.Vector3, level: number, tint: T.Color) {
    const end = start.clone().add(axis)
    limbs.push({ origin: start, tip: end, width: axis.length() * 0.134, color: tint })
    if (level === 0) return
    for (const s of [-1, 1]) {
      const angle = s * (0.21 + 0.65 * random())
      const dir = axis.clone().applyAxisAngle(new T.Vector3(0, 0, 1), angle)
      dir.y += axis.length() * 0.24
      dir.z += (random() - 0.5) * axis.length() * 0.6
      dir.setLength(axis.length() * (0.62 + 0.25 * random()))
      grow(end, dir, level - 1, tint.clone().lerp(new T.Color(0xffdabd), 0.025 + 0.063 * random()))
    }
  }
  const origins: XYZ[] = [
    [-0.416, 0.51, -1.43],
    [0.427, 0.48, -1.5],
    [0.04, 0.36, -1.55],
    [-0.67, 0.71, -1.79],
    [0.6, 0.72, -1.91],
  ]
  for (let i = 0; i < 33; i++)
    origins.push([random() * 4 - 2, random() * 0.54 + 0.13, -2.1 - random() * 3.4])
  const palettes = [0xec5f57, 0xee8d29, 0xb35395, 0xeb4764, 0xd78d3c]
  origins.forEach(([x, y, z], i) => {
    const tint = new T.Color(palettes[i % palettes.length])
    for (let j = 0; j < 5; j++)
      grow(
        new T.Vector3(x, y, z),
        new T.Vector3((j - 2) * 0.057, 0.124 + random() * 0.048, (random() - 0.5) * 0.14),
        i < 5 ? 5 : 4,
        tint,
      )
  })
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3()
  const growth = instances(
    scene,
    new T.CylinderGeometry(0.63, 1, 1, 5),
    matte(0xffffff),
    limbs.length,
    (o, c, i) => {
      const { origin, tip, color, width } = limbs[i]!
      o.position.copy(origin).lerp(tip, 0.5)
      dir.subVectors(tip, origin)
      o.scale.set(width, dir.length() * 1.13, width)
      o.quaternion.setFromUnitVectors(up, dir.normalize())
      c.copy(color).multiplyScalar(0.74 + random() * 0.35)
    },
  )
  growth.receiveShadow = true
  instances(scene, new T.IcosahedronGeometry(1, 1), matte(0xffffff), 240, (o, c, i) => {
    const [x, y, z] = origins[i % origins.length]!
    o.position.set(x + (random() - 0.5) * 0.39, y - 0.12, z)
    o.scale.set(0.18 + random() * 0.23, 0.14 + random() * 0.09, 0.19)
    o.rotation.set(random() * 0.63, random() * tau, random() * 0.54)
    c.setHSL(0.44 + random() * 0.22, 0.52, 0.15 + random() * 0.25)
  })
  instances(scene, new T.SphereGeometry(1, 8, 5), matte(0xffffff), 660, (o, c, i) => {
    const a = i * 2.4
    const r = 0.178 * random()
    const x = r * Math.sin(a)
    o.position.set((i % 2 ? -0.228 : 0.236) + x, 0.728 + random() * 0.064, -1.26 + r * Math.cos(a))
    o.rotation.z = -x * 4
    o.scale.set(0.006, 0.036 + random() * 0.042, 0.006)
    c.setHSL(i % 2 ? 0.81 : 0.19, 0.72, 0.44 + random() * 0.34)
  })
}

export async function reef() {
  const scene = new T.Scene()
  const fish = await model('moorish-idol', 0.185)
  const t = { value: 0 }
  modelMesh(fish).material.onBeforeCompile = (shader) => {
    shader.uniforms.strokeTime = t
    shader.vertexShader =
      'uniform float strokeTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.x+=.142*sin(strokeTime*8.4+3.*position.z)*smoothstep(.12,.97,-position.z);
    `,
      )
  }
  fish.rotation.y = 1.57
  fish.position.set(-0.042, 0.919, -1.13725)
  const eye = new T.Vector3(-0.0751, 0.39424, 0.34617).multiplyScalar(0.185)
  oval(fish, matte(0xdcaa52), [0.002, 0.009, 0.009], eye.toArray())
  oval(fish, matte(0x101724, 0.22), [0.0025, 0.0068, 0.0068], [eye.x - 0.0008, eye.y, eye.z])
  oval(
    fish,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    [0.001, 0.0011, 0.0011],
    [eye.x - 0.003, eye.y + 0.002, eye.z + 0.002],
  )
  scene.add(fish)
  const anchor = fish.localToWorld(eye.clone().add(new T.Vector3(-0.0033, 0, 0)))
  const motion = crossing('reef', fish, anchor.toArray(), 1.22)
  const school = new T.Group()
  scene.add(school)
  for (const [x, y, z, scale] of [
    [-0.34, 1.04, -1.82, 0.82],
    [0.34, 1.18, -2.18, 0.74],
    [0.58, 0.99, -2.68, 0.84],
    [-0.39, 1.28, -2.81, 0.75],
    [-0.14, 1.12, -2.35, 0.61],
  ] as const) {
    const other = fish.clone()
    other.position.set(x, y, z)
    other.scale.setScalar(scale)
    other.rotation.y = -1.78
    school.add(other)
  }
  const random = randomSequence(948)
  const bubbles = instances(
    scene,
    new T.SphereGeometry(1, 7, 4),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.48,
      color: 0xc1faf9,
      depthWrite: false,
    }),
    460,
    (obj, c) => {
      obj.position.set((random() - 0.5) * 1.7, 0.5 + random() * 1.11, -0.84 - random() * 2.49)
      obj.scale.setScalar(0.00055 + random() ** 3 * 0.003)
      c.setScalar(0.16 + 0.75 * random())
    },
  )
  bubbles.raycast = () => {}
  waterColumn(scene)
  coral(scene)
  daylight(scene, [0, 1, -1.12], 0.85, 0.64, 2.8, 0xdbffff, 2.46)
  scene.add(new T.HemisphereLight(0x9aeaff, 0x428695, 0.62))
  return {
    scene,
    subject: motion.subject,
    setTime(seconds: number) {
      motion.setTime(seconds)
      t.value = seconds
      school.position.x = -0.11 * Math.sin(seconds * 0.76)
      bubbles.position.y = 0.084 * Math.sin(seconds * 0.72)
    },
  }
}
