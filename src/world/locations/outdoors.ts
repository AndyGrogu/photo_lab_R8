import * as T from 'three'
import { instances, mesh, paint, randomSequence, surface, tau, type XYZ } from '../sets/common'
import { noiseField } from '../sets/water'
import { box, finish, grain, matte, rod } from '../sets/field'
import { contacts } from '../sets/surfaces'
import { paving, plane } from './stage'

const vertex = /*glsl*/ `
  varying vec3 world;
  void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }
`

/** Haze and thin high cloud have no fixed screen position. The disk and its
 * aureole are at infinity, so the camera can move relative to nearby foliage. */
export function horizon(
  scene: T.Scene,
  zenith: number,
  horizonColor: number,
  haze: number,
  glow?: { direction: XYZ; tint: number; radius: number; marine?: boolean },
) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new T.Color(zenith) },
      horizon: { value: new T.Color(horizonColor) },
      haze: { value: haze },
      sun: { value: glow ? new T.Vector3(...glow.direction).normalize() : new T.Vector3(0, -1, 0) },
      tint: { value: new T.Color(glow?.tint ?? 0) },
      radius: { value: glow?.radius ?? 0.01 },
      marine: { value: !!glow?.marine },
    },
    vertexShader: vertex,
    fragmentShader: /*glsl*/ `
      varying vec3 world;
      uniform vec3 zenith,horizon,sun,tint;
      uniform float haze,radius;
      uniform bool marine;
      ${noiseField}
      void main(){
        vec3 dir=normalize(world-cameraPosition);
        float h=max(0.,dir.y);
        vec3 light=mix(horizon,zenith,1.-exp(-h*5.7));
        vec2 q=vec2(dir.x+.17*dir.z,dir.y)*vec2(6.7,31.);
        float field=noiseAt(q)*.5+noiseAt(q*2.2)*.28+noiseAt(q*5.13)*.15+noiseAt(q*14.3)*.07;
        float cloud=smoothstep(.48,.73,field)*smoothstep(.01,.14,h);
        light=mix(light,horizon*(.92+.3*field),cloud*haze);
        if(marine){
          // Perspective projection of two cloud decks onto the dome.
          // Different wind directions keep opposing shores asymmetric.
          vec2 layer=dir.xz/(h+.105);
          vec2 uv=vec2(layer.x*.76+layer.y*.23,layer.y*1.09);
          float billow=noiseAt(uv)*.53+noiseAt(uv*2.4)*.29+
                       noiseAt(uv*5.8)*.12+noiseAt(uv*13.)*.06;
          float fringe=smoothstep(.48,.63,billow)*smoothstep(.014,.096,h);
          float edges=noiseAt(uv*vec2(3.7,2.8))-.48;
          vec3 white=mix(horizon,vec3(1.,.98,.96),.47);
          light=mix(light,white*(.73+.47*billow+edges*.24),fringe*.87);
        }
        float angle=length(dir-sun);
        float halo=.64*exp(-angle*5.)+1.15*exp(-angle*32.);
        float disk=1.-smoothstep(radius*.94,radius*1.1,angle);
        light+=tint*(halo+2.1*disk);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const dome = mesh(scene, new T.SphereGeometry(1140, 48, 24), material, [0, 0, 0])
  dome.renderOrder = -100
  dome.raycast = () => {}
  return material.uniforms
}

/** Irregular tapered limbs. The UV follows the grain, independent of the
 * direction of the branch or of the point from which it is photographed. */
export function limb(
  parent: T.Group,
  material: T.Material,
  points: XYZ[],
  thick: number,
  thin: number,
  steps = 12,
  sides = 7,
) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  const tube = new T.TubeGeometry(path, steps, thick, sides, false)
  const p = tube.getAttribute('position')
  const uv = tube.getAttribute('uv')
  const radial = new T.Vector3()
  const centre = new T.Vector3()
  const length = path.getLength()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    path.getPointAt(t, centre)
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j
      const q = j / sides
      const taper = 1 - (1 - thin / thick) * t
      const radius =
        taper * (1 + 0.08 * Math.sin(q * tau * 3 + t * 6) + 0.028 * Math.cos(q * tau * 2 - t * 11))
      radial.fromBufferAttribute(p, k).sub(centre).multiplyScalar(radius).add(centre)
      p.setXYZ(k, radial.x, radial.y, radial.z)
      uv.setXY(k, q, t * length * 0.68)
    }
  }
  tube.computeVertexNormals()
  mesh(parent, tube, material, [0, 0, 0])
  return path
}

export async function bark(colour: number) {
  const map = await surface('bark_brown_01', 1, 1)
  return new T.MeshStandardMaterial({
    color: colour,
    map,
    bumpMap: map,
    bumpScale: 0.007,
    roughness: 0.91,
  })
}

/** Each canopy patch is oriented once in world space. Individual flowers and
 * leaves close to the sitter use their own curled surfaces instead. */
export function canopy(
  parent: T.Object3D,
  centres: T.Vector3[],
  density: number,
  size: number,
  tone: (tint: T.Color, r: () => number, height: number) => void,
  seed: number,
) {
  const r = randomSequence(seed)
  const map = paint(256, 256, (c) => {
    const islands = Array.from({ length: 23 }, (_, i) => {
      const a = i * 2.4
      const d = 0.95 * Math.sqrt(i / 23) * 96
      return [d * Math.cos(a), d * Math.sin(a)] as const
    })
    for (let i = 0; i < 928; i++) {
      const a = r() * tau
      const spread = 33 * r() ** 0.74
      const [dx, dy] = islands[i % islands.length]!
      const x = 128 + dx + spread * Math.sin(a),
        y = 128 + dy + spread * Math.cos(a)
      const v = Math.floor(148 + r() * 93 - (25 * (y - 128)) / 128)
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
      c.beginPath()
      c.ellipse(x, y, 1.66 + r() * 4.68, 2.96 + r() * 6.2, r() * tau, 0, tau)
      c.fill()
    }
  })
  const clumps = new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.45 })
  const pad = new T.PlaneGeometry(1, 1, 3, 3)
  const pos = pad.getAttribute('position')
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -0.59 * (pos.getX(i) ** 2 + pos.getY(i) ** 2))
  const leaves = instances(parent, pad, clumps, density * centres.length, (o, c, i) => {
    const centre = centres[i % centres.length]!
    const jitter = r() - 0.46
    o.position.copy(centre)
    o.position.x += size * (r() - 0.5) * 1.29
    o.position.y += size * jitter * 0.8
    o.position.z += size * (r() - 0.5) * 1.31
    o.rotation.set((r() - 0.5) * 1.18, (r() - 0.5) * 1.98, r() * tau)
    o.scale.setScalar(size * (0.81 + r() * 0.49))
    tone(c, r, jitter)
  })
  leaves.raycast = () => {}
}

/** Move the horizon as the camera rises. Low and high layers are separate
 * ridges, with metre-scale irregularities in the crowns along the shore. */
export function hills(scene: T.Scene, spring: boolean) {
  const r = randomSequence(42)
  for (let i = 0; i < 3; i++) {
    const shape = new T.PlaneGeometry(1800, 1, 510, 1)
    const p = shape.getAttribute('position')
    const depth = 470 - i * 130
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j)
      const width =
        Math.sin(x * 0.009 + i * 4) * 0.5 +
        0.27 * Math.sin(x * 0.061 + i * 2) +
        0.21 * Math.sin(x * 0.023 + i * 3)
      const height = [45, 25, 7][i]! * (0.82 + width * 0.65) + 4 * r()
      p.setY(j, p.getY(j) > 0 ? height : -4)
    }
    const material = new T.MeshBasicMaterial({ color: [0x96bfc6, 0x609091, 0x306556][i]! })
    mesh(scene, shape, material, [0, 0, -depth])
  }
  const trees = Array.from(
    { length: 181 },
    (_, i) => new T.Vector3((i - 90) * 3, 1 + r() * 4 + 2 * Math.cos(0.17 * i), -154 + r() * 19),
  )
  canopy(
    scene,
    trees,
    9,
    7.3,
    (c, r, y) => {
      c.setHSL(0.189 + 0.111 * r(), 0.42, 0.067 + 0.055 * y + 0.09 * r())
      if (spring && r() < 0.14) c.setHSL(0.962, 0.46, 0.46 + 0.24 * r())
    },
    429,
  )
}

export const bridgePosition = { x: 19, z: -112, spacing: 9, width: 7.7, rise: 7.46 }

/** The paved bank continues on both sides of the sitter. In spring the path
 * turns into a cherry walk. In summer it passes in front of the long gallery. */
export function garden(scene: T.Scene, wood: T.Material, spring: boolean) {
  const r = randomSequence(spring ? 1763 : 172)
  const garden = new T.Group()
  const blooms: T.Vector3[] = []
  const canopyTops: T.Vector3[] = []
  const bushes: T.Vector3[] = []
  const bases: XYZ[] = []
  const rail = matte(0x67452c)
  const cap = matte(0xc4a56f)
  const soil = grain(spring ? 0x8f9862 : 0x6d7f44, 6, 3)
  const bed = spring ? 4.8 : 8.8
  box(garden, soil, [40, 0.08, 12 - bed], [0, 0.001, (12 + bed) / 2])
  for (const side of [-1, 1])
    box(garden, soil, [12, 0.08, bed + 3.75], [side * 14, 0.001, (bed - 3.75) / 2])
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1
    const x = i < 22 ? (i - 10.67) * 1.86 + r() * 0.34 : side * (8.6 + 3.77 * r())
    const z = i < 22 ? bed + 0.74 + (spring ? 4 : 1.86) * r() : -3.06 + (i - 22) * 0.89 + r() * 0.68
    const h = 1.37 + 1.36 * r()
    const tilt = 0.66 * (r() - 0.5)
    bases.push([x, 0.047, z])
    limb(
      garden,
      wood,
      [
        [x, 0, z],
        [x + tilt, h * 0.64, z - 0.13],
        [x - tilt, h, z],
        [x + tilt, h + 1.46, z + 0.21],
      ],
      0.142,
      0.038,
      9,
      7,
    )
    const crowns = spring && i % 5 !== 1 ? blooms : canopyTops
    for (let j = 0; j < 6; j++) {
      const a = 2.41 * j + 1.1 * r()
      const tip = new T.Vector3(
        x + 1.47 * Math.cos(a),
        h + 0.35 + 1.31 * r(),
        z + 1.05 * Math.sin(a),
      )
      limb(
        garden,
        wood,
        [
          [x - tilt, h, z],
          [x + 0.5 * Math.cos(a), h + 0.41, z + 0.47 * Math.sin(a)],
          tip.toArray(),
        ],
        0.06,
        0.012,
        5,
        5,
      )
      crowns.push(tip)
    }
    for (let j = 0; j < 3; j++)
      bushes.push(new T.Vector3(x + r() * 1.8 - 0.9, 0.34 + r() * 0.69, z + r() * 1.4 - 0.86))
    canopyTops.push(new T.Vector3(x, 2.4 + 4 * r(), z + 3.16))
  }
  for (let i = 0; i < 24; i++) {
    const x = (i % 2 ? -1 : 1) * (14.7 + r() * 4.7)
    canopyTops.push(new T.Vector3(x, 0.68 + r() * 2.8, -3.48 + r() * 4.5))
  }
  if (spring) {
    for (let i = -10; i <= 10; i++) {
      const x = i * 1.56
      box(garden, rail, [0.094, 0.84, 0.094], [x, 0.42, 4.67])
      box(garden, cap, [0.117, 0.044, 0.117], [x, 0.846, 4.67])
      if (i === 10) continue
      for (const y of [0.21, 0.72]) box(garden, rail, [1.56, 0.068, 0.072], [x + 0.78, y, 4.67])
      for (const s of [-1, 1])
        rod(
          garden,
          rail,
          [x + 0.78 - s * 0.75, 0.21, 4.67],
          [x + 0.78 + s * 0.75, 0.72, 4.67],
          0.026,
          5,
        )
    }
    canopy(
      scene,
      blooms,
      13,
      1.35,
      (c, r, h) => c.setHSL(0.932 + r() * 0.056, 0.42 + r() * 0.31, 0.41 + 0.42 * r() + 0.14 * h),
      175,
    )
  }
  finish(garden)
  scene.add(garden)
  contacts(scene, bases, 1.71, 1.64, 0.46)
  canopy(
    scene,
    canopyTops,
    16,
    2.67,
    (c, r, h) => c.setHSL(0.193 + 0.13 * r(), 0.4 + 0.32 * r(), 0.054 + 0.156 * r() + h * 0.08),
    431,
  )
  canopy(
    scene,
    bushes,
    14,
    1.26,
    (c, r, h) => c.setHSL(0.18 + 0.084 * r(), 0.39 + 0.27 * r(), 0.058 + 0.119 * r() + h * 0.108),
    265,
  )
}

/** The bridge reflection comes from intersecting the reflected view ray with
 * its arch plane. It moves with camera height and never re-renders the model. */
export function lake(scene: T.Scene, spring: boolean) {
  const { x, z, spacing, width, rise } = bridgePosition
  const water = new T.ShaderMaterial({
    uniforms: {
      bridge: { value: new T.Vector4(x, z, spacing, width) },
      archRise: { value: rise },
      summer: { value: !spring },
    },
    vertexShader: vertex,
    fragmentShader: /*glsl*/ `
      varying vec3 world;
      uniform vec4 bridge;
      uniform float archRise;
      uniform bool summer;
      ${noiseField}
      void main(){
        vec2 p=world.xz;
        vec3 view=normalize(cameraPosition-world);
        float n=noiseAt(p*vec2(1.38,7.14))-.5,
              fine=noiseAt(p*vec2(6.52,37.))+n*.31-.5,
              ripple=n*.68+fine*.41;
        float far=1.-smoothstep(.015,.185,view.y);
        vec3 sky=mix(vec3(.44,.73,.81),vec3(.86,.95,1.),far*.86);
        float shore=1.-smoothstep(.018,.08,view.y+ripple*.045);
        vec3 reflection=mix(sky,vec3(.12,.232,.174),shore);
        if(summer&&view.z>.03){
          float travel=(p.y-bridge.y)/view.z;
          float dx=p.x-bridge.x-view.x*travel+fine*1.6;
          float h=travel*(view.y+ripple*.042+fine*.019)-.25;
          float u=abs(dx)/bridge.z;
          float arch=archRise-.072*floor(u+.5)*floor(u+.5);
          float d=abs(fract(u+.5)-.5)*bridge.z/(bridge.w*.5);
          float open=sqrt(max(0.,1.-d*d))*arch;
          float top=archRise+1.48-.072*u*u;
          if(travel>0.&&u<8.57&&h>open&&h<top)reflection=vec3(.62,.544,.427);
        }
        vec3 base=mix(vec3(.034,.239,.218),reflection,.105+.69*pow(1.-max(view.y,0.),5.1));
        float glint=smoothstep(.34,.55,ripple);
        gl_FragColor=vec4(base*(.87+.47*ripple)+vec3(1.32,1.52,1.63)*glint,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  plane(scene, water, 470, 168, [0, -0.29, -87])
  const path = paving(spring ? 0xc6b8a9 : 0xbfbbad, 38, 15)
  plane(scene, path, 44, 17, [0, 0, 3.65])
  const edge = new T.Group()
  const stone = grain(0xd5d1c3, 2, 1)
  for (let i = -14; i <= 14; i++) {
    box(edge, stone, [1.415, 0.46, 0.32], [1.425 * i, -0.192, -4.9])
    box(edge, stone, [1.415, 0.055, 0.36], [1.425 * i, 0.036, -4.9])
  }
  finish(edge)
  scene.add(edge)
}
