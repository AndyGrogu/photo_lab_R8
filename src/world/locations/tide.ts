import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { instances, mesh, paint, randomSequence, tau, type XYZ } from '../sets/common'
import { box, finish, matte, oval, rod } from '../sets/field'
import { noiseField } from '../sets/water'
import { horizon } from './outdoors'
import { seafront, shadeSand } from './seafront'
import { accent, light } from './stage'

const sunDirection: XYZ = [-0.332, 0.063, -1]
const highSun: XYZ = [3.8, 5.72, -3.61]
const lowSun: XYZ = [-1.22, 1.92, -3.37]
const changeLight = new WeakMap<T.Scene, (daylight: boolean) => void>()

/** Keep the same light objects when the photographer changes the time.
 * The sky, sea and shadows all follow the new sun on the next frame. */
export function setBeachDaylight(scene: T.Scene, daylight: boolean) {
  changeLight.get(scene)!(daylight)
}

/** Signed distance to the run-up edge. Keep a level patch around the model
 * for weight shifts and a single step, including at a low camera position. */
export const surfDistance = (x: number, z: number) =>
  -z - 6.68 + 0.286 * x + 0.176 * Math.sin(0.78 * x) + 0.095 * Math.sin(2.12 * x)

export function sandHeight(x: number, z: number) {
  const q = surfDistance(x, z)
  const wet = T.MathUtils.smoothstep(q, -1.74, 1.84)
  const relief =
    0.003 * Math.sin(x * 19 + 0.19 * Math.sin(z * 31)) + 0.007 * Math.cos(z * 12 - x * 7.2)
  const edge = T.MathUtils.smoothstep(Math.abs(x), 0.96, 4.1)
  return -0.22 * wet + edge * (0.024 + relief + 0.022 * Math.sin(x * 2.21 + z * 1.34)) * (1 - wet)
}

function beach(scene: T.Scene) {
  const r = randomSequence(997)
  const map = paint(512, 512, (c) => {
    const pixels = c.createImageData(512, 512)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const n = 153 + 99 * r()
      pixels.data.set([n * 1.028, n * 0.994, n * 0.974, 255], i)
    }
    c.putImageData(pixels, 0, 0)
    for (let i = 0; i < 1950; i++) {
      c.fillStyle = i % 2 ? '#49231139' : '#ffe5cf72'
      c.fillRect(r() * 512, r() * 512, 1 + r() * 2, r() * 1.4 + 0.8)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(32, 22)
  map.anisotropy = 8
  const sand = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.0015,
    roughness: 0.82,
    vertexColors: true,
  })
  const ground = new T.PlaneGeometry(54, 35, 206, 166)
  ground.rotateX(-Math.PI / 2).translate(0, 0, -5.4)
  const p = ground.getAttribute('position')
  const colours = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  const tint = new T.Color()
  const dry = new T.Color(0xf4dcb9),
    wet = new T.Color(0xa98671)
  const uv = ground.getAttribute('uv')
  for (let i = 0; i < p.count; i++) {
    // A wide, continuous shore with detail concentrated around the swash.
    const x = p.getX(i) + 88 * (p.getX(i) / 27) ** 7
    const z = p.getZ(i) + 0.286 * x + 34 * ((p.getZ(i) + 5.4) / 17.5) ** 5
    p.setXYZ(i, x, 0, z)
    uv.setXY(i, x / 54, z / 35)
    const d = surfDistance(x, z)
    p.setY(i, sandHeight(x, z))
    const band = T.MathUtils.smoothstep(d + r() * 0.18, -1.31, -0.62)
    tint.lerpColors(dry, wet, band)
    tint.multiplyScalar(0.91 + 0.115 * r() + 0.044 * Math.cos(x * 3.13 - z * 1.9))
    colours.setXYZ(i, tint.r, tint.g, tint.b)
  }
  ground.setAttribute('color', colours)
  ground.computeVertexNormals()
  mesh(scene, ground, sand, [0, 0, 0])
  const shells = instances(
    scene,
    new T.SphereGeometry(1, 7, 4),
    matte(0xb88a66),
    540,
    (o, c, i) => {
      const x = 9.4 * r() - 4.7
      const z = i < 344 ? -4.97 + 0.31 * x + r() * 0.61 : -4.03 + r() * 3.32
      o.position.set(x, sandHeight(x, z) + 0.0006, z)
      o.scale.set(0.013, 0.004, 0.007).multiplyScalar(0.35 + 1.26 * r())
      o.rotation.set(0, r() * tau, 0)
      c.setScalar(0.51 + 1.37 * r())
    },
  )
  shells.receiveShadow = true
  shells.raycast = () => {}
  const noon = shadeSand(ground, highSun)
  const evening = shadeSand(ground, lowSun)
  return (day: boolean) => ground.setAttribute('color', day ? noon : evening)
}

function surf(scene: T.Scene) {
  const water = new T.Mesh(
    new ParametricGeometry(
      (u, v, p) => {
        const t = u * 2 - 1
        const x = t * (16 + 158 * Math.abs(t) ** 2 + 701 * t ** 8)
        const z = -5.42 + 0.286 * x - v * (7.3 + 65 * v + 903 * v ** 6)
        const q = surfDistance(x, z)
        const crest = q + 0.135 * Math.sin(1.36 * x + q * 0.71) + 0.045 * Math.sin(4.19 * x + q * 2)
        const far = T.MathUtils.smoothstep(q, 17, 54)
        const wash = 0.028 * Math.sin(3.8 * crest) + 0.014 * Math.sin(9 * crest + 0.83 * x)
        const breaker =
          0.139 * Math.exp(-((crest - 2.41) ** 2) * 4.2) +
          0.247 * Math.exp(-((crest - 5.56) ** 2) * 2.3) +
          0.24 * Math.exp(-((crest - 10.9) ** 2) * 1.55)
        p.set(x, -0.096 + (wash + breaker) * (1 - far) * T.MathUtils.smoothstep(q, 0, 0.93), z)
      },
      174,
      107,
    ),
    new T.ShaderMaterial({
      uniforms: {
        sun: { value: new T.Vector3(...sunDirection).normalize() },
        day: { value: true },
      },
      side: T.DoubleSide,
      vertexShader: /*glsl*/ `
      varying vec3 world;
      void main(){
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: /*glsl*/ `
      varying vec3 world;
      uniform vec3 sun;
      uniform bool day;
      ${noiseField}
      void main(){
        vec2 p=world.xz;
        vec3 v=normalize(world-cameraPosition);
        float d=-p.y-6.68+.286*p.x+.176*sin(.78*p.x)+.095*sin(2.12*p.x);
        float swell=noiseAt(p*vec2(.47,2.81))-.5;
        float wind=noiseAt(p*vec2(2.54,13.6)+swell*.71)-.5;
        float r=noiseAt(p*vec2(9.8,39.6)+wind*.37)-.5;
        float dist=length(world-cameraPosition);
        float rough=swell*.58+wind*.28+r*.14;
        float fresnel=pow(1.-abs(v.y),4.);
        float sunlight=length(v.xz-sun.xz);
        float sky=exp(-sunlight*3.2);
        vec3 ocean=mix(vec3(.006,.119,.203),vec3(.036,.342,.374),smoothstep(-.28,.42,rough));
        if(day) ocean=mix(vec3(.019,.436,.469),vec3(.009,.155,.342),smoothstep(1.6,25.,d));
        vec3 clouds=day?vec3(.089,.37,.68):mix(vec3(.241,.233,.284),vec3(.857,.41,.25),sky);
        float crest=d+.135*sin(1.36*p.x+d*.71)+.045*sin(4.19*p.x+d*2.);
        float rim=abs(d+.13*swell+.03*r);
        float foam=1.-smoothstep(.02,.33,rim);
        float streak=noiseAt(p*vec2(.41,1.17)+swell*.42);
        foam+=(.69+.58*streak)*(1.-smoothstep(.02,.67,abs(crest-2.43+.27*wind)));
        foam+=(.47+.83*streak)*(1.-smoothstep(.04,.88,abs(crest-5.68+.47*swell)));
        foam+=(.22+.98*streak)*(1.-smoothstep(.07,1.04,abs(crest-10.9+.81*swell)));
        foam+=.34*(1.-smoothstep(0.,1.79,d));
        float fizz=noiseAt(p*22.+wind*1.9);
        foam=smoothstep(.39,.79,foam*.77+fizz*.52+wind*.24)*(1.-smoothstep(11.1,14.,d));
        vec3 colour=mix(ocean,clouds,.12+.53*fresnel);
        colour*=.87+rough*.9;
        float ribbon=exp(-max(0.,sunlight-.019)*33.);
        float glitter=smoothstep(.032,.33,rough+.22*r+.097);
        float line=1.-smoothstep(.025,.086,abs(v.y+sun.y+rough*.124));
        colour+=(day?vec3(.84,1.,1.31):vec3(1.33,.54,.139))*ribbon*(.14+glitter*2.16+line*.67);
        colour+=(day?vec3(.63,.82,1.):vec3(2.11,.93,.4))*glitter*glitter*(sky*.37+.062);
        colour=mix(colour,(day?vec3(.81,.96,1.):vec3(.92,.76,.624))*(.8+.33*fizz+.42*sky),foam);
        colour=mix(colour,day?vec3(.078,.287,.501):mix(vec3(.224,.245,.322),vec3(.912,.46,.24),sky),
          .91*smoothstep(50.,196.,dist));
        gl_FragColor=vec4(colour,1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  scene.add(water)
  return water.material.uniforms
}

function sails(scene: T.Scene, x: number, z: number, size: number) {
  const boat = new T.Group()
  boat.position.set(x, -0.094, z)
  boat.scale.setScalar(size)
  scene.add(boat)
  const canvas = matte(0xffedd7)
  canvas.side = T.DoubleSide
  canvas.emissive.setHex(0x745544)
  const mast = matte(0x432629)
  const hull = matte(0xf4c08a)
  const seam = matte(0xc6773f)
  oval(boat, hull, [3.51, 0.522, 0.94], [0.19, 0.282, 0], 16)
  box(boat, mast, [6.36, 0.21, 0.34], [0, 0.573, 0.32])
  box(boat, canvas, [2, 0.74, 0.27], [-0.42, 0.879, 0.1])
  box(boat, mast, [1.58, 0.39, 0.3], [-0.42, 0.924, 0.15])
  rod(boat, mast, [0, 0.34, 0], [0, 9.3, 0], 0.047)
  for (const side of [-1, 1]) {
    const y = side === 1 ? 7.47 : 6.26
    const span = side === 1 ? 3.11 : 2.63
    const sail = new ParametricGeometry(
      (u, v, p) => {
        const w = (1 - 0.982 * v) * span
        const x = (0.063 + w * u) * side
        p.set(x, 1.26 + v * y - 0.22 * u, 0.71 * (1 - 0.91 * v) * Math.sin(Math.PI * u))
      },
      6,
      8,
    )
    mesh(boat, sail, canvas, [0, 0, 0])
    rod(boat, seam, [0.06 * side, 1.6, 0], [(span - 0.084) * side, 1.37, 0], 0.056, 4)
  }
  finish(boat)
}

function dunes(scene: T.Scene) {
  const r = randomSequence(781)
  const grass = new ParametricGeometry(
    (u, v, p) => {
      const w = 0.032 * (1.01 - v)
      p.set(w * (u - 0.5), v - 0.33 * v ** 3, 0.162 * v + 0.332 * v * v)
    },
    1,
    6,
  )
  const blades = new T.MeshStandardMaterial({ side: T.DoubleSide, emissive: 0x2b1305 })
  const clumps = Array.from(
    { length: 43 },
    (_, i) => new T.Vector3(1.28 + r() * 2.44, 0, -4.13 + r() * 1.04 + 0.43 * Math.cos(i * 0.32)),
  )
  for (const [x, z] of [
    [-8.85, -1.98],
    [-11.2, -5.27],
    [0.96, 5.71],
    [7.63, 2.25],
    [10.1, -1.88],
    [-6.98, 4.53],
  ] as const)
    for (let i = 0; i < 16; i++) clumps.push(new T.Vector3(x + 2.19 * r() - 1.1, 0, z + 0.91 * r()))
  const stalks = instances(scene, grass, blades, clumps.length * 19, (o, c, i) => {
    const at = clumps[i % clumps.length]!
    o.position.set(at.x + r() * 0.19, 0, at.z + r() * 0.19)
    o.position.y = sandHeight(o.position.x, o.position.z) - 0.02
    o.rotation.set(-r() * 0.63, r() * tau, 0.063 + 0.29 * r())
    // Keep the dune beside the sitter low enough to shoot along the sand.
    o.scale.setScalar(0.257 + r() * (at.x > 0 && at.x < 4 && at.z < 0 ? 0.185 : 0.686))
    c.setHSL(0.072 + 0.089 * r(), 0.46 + r() * 0.36, 0.18 + 0.28 * r())
  })
  stalks.castShadow = stalks.receiveShadow = true
  const stones = matte(0x594953)
  instances(scene, new T.DodecahedronGeometry(1, 1), stones, 78, (o, c, i) => {
    const x = (i % 2 ? -1 : 1) * (93 + r() * 65)
    const height = (Math.abs(x) - 87) * 0.17
    o.position.set(x, 0.21, -127 + r() * 9.54)
    o.rotation.set(0, tau * r(), r() * 0.16)
    o.scale.set(4 + r() * 8, height * (0.19 + r() * 0.91), 8 + r() * 4)
    c.setScalar(0.58 + r() * 0.71)
  })
}

export function tide(scene: T.Scene) {
  scene.fog = new T.FogExp2(0xe6a980, 0.0033)
  const { lamp, fill } = light(scene, highSun, 0xfff8e1, 3.25, 0xd9f0ff, 0xffe0bc, 1.67)
  const right = accent(scene, [4.8, 2.35, 2.9], 0xffe5d6, 1.72)
  const left = accent(scene, [-3.6, 2.1, 3.7], 0xffdcbd, 0.6)
  const sky = horizon(scene, 0x5a6ca4, 0xffaa79, 0.55, {
    direction: sunDirection,
    tint: 0xffb45f,
    radius: 0.017,
    marine: true,
  })
  const cast = beach(scene)
  const sea = surf(scene)
  sails(scene, 51, -157, 1.14)
  sails(scene, 81, -192, 0.87)
  dunes(scene)
  seafront(scene)
  changeLight.set(scene, (day) => {
    const direction: XYZ = day ? highSun : lowSun
    cast(day)
    lamp.position
      .set(...direction)
      .setLength(12)
      .add(lamp.target.position)
    lamp.color.setHex(day ? 0xfff8e1 : 0xffad58)
    lamp.intensity = day ? 3.25 : 3.67
    fill.color.setHex(day ? 0xd9f0ff : 0xe9eafc)
    fill.groundColor.setHex(day ? 0xffe0bc : 0xffbf96)
    fill.intensity = day ? 1.38 : 1.64
    right.color.setHex(day ? 0xfff9f3 : 0xffe5d6)
    right.intensity = day ? 0.59 : 1.72
    left.color.setHex(day ? 0xfff4df : 0xffdcbd)
    left.intensity = day ? 1.84 : 0.6
    scene.fog!.color.setHex(day ? 0xbcd9e4 : 0xe6a980)
    sky.zenith!.value.setHex(day ? 0x287dc7 : 0x5a6ca4)
    sky.horizon!.value.setHex(day ? 0xb2dfee : 0xffaa79)
    sky.tint!.value.setHex(day ? 0xfffae3 : 0xffb45f)
    sky.sun!.value.set(...(day ? highSun : sunDirection)).normalize()
    sea.sun!.value.copy(sky.sun!.value)
    sea.day!.value = day
  })
  setBeachDaylight(scene, true)
}
