import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { panoramaSky } from '../../lake'
import { instances, mesh, randomSequence, tau, type XYZ } from '../common'
import { box, daylight, finish, grain, matte, oval, rod } from '../field'
import { mist, skyLight } from '../atmosphere'
import { overlook } from './overlook'
import { slickrock } from './slickrock'
import { flyBy, gust } from '../air'
import { noiseField } from '../water'

function thermalBasin() {
  // Runoff channels branch along polar coordinates. The pool itself is
  // comparatively smooth. Outlying mineral crust follows ground coordinates.
  return new T.ShaderMaterial({
    vertexShader: /* glsl */ `
     varying vec2 ground;
     void main(){
       ground=position.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,
    fragmentShader: /* glsl */ `
     varying vec2 ground;
     ${noiseField}
     void main(){
       vec2 p=ground*vec2(.019,.021);
       float stain=noiseAt(p*4.2)*.5+noiseAt(p*9.1)*.32+noiseAt(p*26.)*.18;
       float grit=noiseAt(p*77.)*.57+noiseAt(p*280.)*.43;
       float r=length(p)+.22*(stain-.45);
       vec2 polar=p/max(length(p),.001)*(9.+1.7*r)+stain*.46;
       float vein=noiseAt(polar*1.3)*.5+noiseAt(polar*3.7)*.32+noiseAt(polar*12.1)*.18;
       float run=smoothstep(.64,1.3,r)*(.72*vein+.19*stain+.09*grit);
       float d=r-run*.43+(grit-.5)*.03;
       vec3 color=mix(vec3(.003,.052,.23),vec3(.003,.32,.68),smoothstep(.08,.58,d));
       color=mix(color,vec3(.024,.75,.74),smoothstep(.53,.72,d));
       color=mix(color,vec3(.49,.84,.33),smoothstep(.72,.79,d));
       color=mix(color,vec3(.91,.65,.053),smoothstep(.79,.84,d));
       color=mix(color,vec3(.92,.21,.012),smoothstep(.83,.94,d));
       float mat=r-.83*run;
       vec3 ochre=mix(vec3(.34,.047,.006),vec3(.96,.37,.012),smoothstep(.09,.86,vein*grit*1.72));
       color=mix(color,ochre,smoothstep(.88,1.02,d));
       vec3 crust=mix(vec3(.38,.27,.17),vec3(.87,.85,.77),smoothstep(.12,.74,stain+.19*(grit-.5)));
       color=mix(color,crust,smoothstep(.81,1.23,mat+stain*.12));
       float channels=abs(vein-.46)+.25*smoothstep(1.62,2.49,r);
       color=mix(color,vec3(.67,.179,.036),.77*smoothstep(1.1,1.2,r)*(1.-smoothstep(.017,.068,channels)));
       color*=mix(1.,.67+.61*grit,smoothstep(.61,.98,r));
       gl_FragColor=vec4(color,1.);
       #include <colorspace_fragment>
     }
   `,
  })
}

export function yellowstone() {
  const scene = new T.Scene()
  skyLight(scene, 0xbce9ff, 0x4084c2, [-0.78, 0.62, -1], 0xffeed0, 0.61)
  daylight(scene, [0, 83, 16], 42, -1.2, 1.64)
  scene.fog = new T.FogExp2(0xb8ccdc, 0.00148)
  const elk = overlook(scene)
  const raven = flyBy(
    scene,
    'raven',
    [
      [-70, 89, -39],
      [-8, 67, -27],
      [58, 60, -62],
      [80, 52, -125],
      [-53, 47, -140],
    ],
    11.2,
    1,
  )
  const basin = mesh(scene, new T.PlaneGeometry(580, 590), thermalBasin(), [8, 0, -157])
  basin.rotation.x = -Math.PI / 2
  const rng = randomSequence(6011)
  const shore = new T.Group()
  const brush = grain(0x455740, 12, 8)
  const grove: XYZ[] = []
  for (let i = 0; i < 35; i++) {
    const x = (rng() - 0.5) * 424,
      z = -288 - rng() * 136,
      h = 14 + rng() * 43
    oval(shore, brush, [91, h, 51], [x, -3, z])
    for (let j = 0; j < 117; j++) {
      const a = rng() * tau,
        r = Math.sqrt(rng())
      grove.push([
        x + 90 * r * Math.sin(a),
        -5 + h * Math.sqrt(1 - r * r),
        z + 50 * r * Math.cos(a),
      ])
    }
  }
  for (let i = 0; i < 630; i++) {
    const x = (rng() - 0.5) * 142
    const drift = 6 * Math.sin(0.11 * x) + 5 * Math.cos(0.19 * x)
    grove.push([x, 0, -247 - rng() * 28 + drift], [x, 0, -56 + rng() * 24 + drift])
  }
  const conifer = new T.ConeGeometry(1, 1, 12, 15, true)
  const vertices = conifer.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const s = (i % 26 < 13 ? 1.18 : 0.64) * (0.65 + rng() * 0.73)
    vertices.setXYZ(i, vertices.getX(i) * s, vertices.getY(i) + rng() * 0.05, vertices.getZ(i) * s)
  }
  conifer.computeVertexNormals()
  const pines = instances(scene, conifer, matte(0xffffff), grove.length, (obj, color, i) => {
    const h = 5 + rng() * 10
    obj.position.set(...grove[i]!)
    obj.position.y += h * 0.43
    obj.scale.set(h * 0.155, h, h * 0.155)
    obj.rotation.y = rng() * tau
    color.setHSL(0.24 + rng() * 0.1, 0.28 + rng() * 0.19, 0.043 + rng() * 0.11)
  })
  pines.castShadow = true
  const walkway = grain(0xba9770, 55, 2)
  const handrail = matte(0x614532)
  const deck = new T.Group()
  deck.position.set(0, 0.74, -226)
  deck.rotation.y = -0.11
  box(deck, walkway, [248, 0.22, 2.65], [0, 0, 0])
  for (const z of [-1.24, 1.24]) {
    rod(deck, handrail, [-124, 1, z], [124, 1, z], 0.063)
    for (let x = -123; x < 124; x += 2.1) rod(deck, handrail, [x, -1, z], [x, 1, z], 0.07)
  }
  const jacket = matte(0xc04326)
  for (let i = 0; i < 19; i++) {
    const x = (rng() - 0.5) * 100
    oval(deck, i % 3 ? handrail : jacket, [0.25, 0.75, 0.19], [x, 0.82, 0.45])
    oval(deck, handrail, [0.15, 0.15, 0.15], [x, 1.61, 0.45], 8)
  }
  finish(deck)
  finish(shore)
  scene.add(deck, shore)
  const steam = mist(scene, 0xe3faff, 0.19, 82)
  const wisps = Array.from({ length: 34 }, (_, i) => {
    const x = (rng() - 0.5) * 79 + 7,
      z = -171 - rng() * 31,
      h = 5 + rng() * 13
    return {
      tuft: steam(x, h * 0.5, z, 18 + rng() * 36, h),
      x,
      y: h * 0.5 + 1 + rng() * 3,
      phase: i * 4.7,
    }
  })
  return {
    scene,
    subject: new T.Vector3(0, 0, -130),
    animals: [...raven.animals, elk.face],
    motionRate(camera: T.PerspectiveCamera, t: number) {
      return Math.max(raven.motionRate(camera), elk.motionRate(camera, t))
    },
    setTime(seconds: number) {
      raven.setTime(seconds)
      elk.setTime(seconds)
      for (const { tuft, x, y, phase } of wisps) {
        tuft.position.x =
          x + 6 * gust(seconds + phase * 0.04) + 4 * Math.sin(seconds * 0.42 + phase)
        tuft.position.y = y + 1.3 * Math.sin(seconds * 0.69 + phase)
      }
    },
  }
}

function sandstone() {
  const path = new T.CatmullRomCurve3(
    [
      [-7, -2],
      [-6.9, 3.7],
      [-7.5, 8.5],
      [-6.65, 11.6],
      [-4.36, 13.66],
      [-0.3, 14.57],
      [3.28, 13.79],
      [5.76, 11.05],
      [6.47, 7.36],
      [6.34, 4.32],
      [6.91, 1.13],
      [7.6, -2],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  )
  const radius = [4.29, 3.04, 2.48, 2.16, 1.99, 1.68, 1.54, 1.41, 1.19, 1.24, 2.23, 3.28]
  const shape = new ParametricGeometry(
    (u, v, out) => {
      const i = Math.min(10, Math.floor(v * 11))
      const thickness = T.MathUtils.lerp(radius[i]!, radius[i + 1]!, v * 11 - i)
      const tangent = path.getTangent(v)
      const theta = u * tau
      const ridge =
        0.088 * Math.sin(v * 78 + theta * 2) +
        0.04 * Math.sin(theta * 7 + v * 113) +
        0.031 * Math.cos(v * 251 + theta)
      const width = thickness * (1 + ridge)
      out.copy(path.getPoint(v))
      out.x += width * tangent.y * Math.cos(theta)
      out.y -= width * tangent.x * Math.cos(theta)
      out.z += width * Math.sin(theta) * 1.51 + Math.sin(v * 9.1)
    },
    48,
    168,
  )
  const colors = []
  const p = shape.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + p.getX(i) * 0.22 + 0.05 * Math.sin(p.getX(i) * 2.6)
    const layer =
      0.72 + 0.18 * Math.sin(y * 2.4) + 0.08 * Math.sin(y * 12) + 0.06 * Math.cos(y * 41)
    colors.push(layer, layer ** 1.79, layer ** 2)
  }
  shape.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return shape
}

export async function arches() {
  const scene = new T.Scene()
  const sky = await panoramaSky(scene, 'arches')
  daylight(scene, [0, 7, -34], 28, -1.19, 0.39, 0xffb162, 2.32, 0.85)
  const stone = grain(0xde6841, 4, 13)
  stone.vertexColors = true
  stone.side = T.DoubleSide
  mesh(scene, sandstone(), stone, [0, 0, -34.5])
  slickrock(scene)
  return { scene, subject: new T.Vector3(0, 13.78, -32), ...sky }
}
