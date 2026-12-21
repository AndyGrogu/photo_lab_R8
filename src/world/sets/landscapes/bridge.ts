import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batchParts, instances, mesh, type XYZ } from '../common'
import type { WaterTime } from '../water'

// Uniform-speed streams repeat beyond the visible span. Integrating a light
// over one shutter sample gives a smooth trace, even at a multi-second exposure.
const lights = /*glsl*/ `
  uniform float time, interval, velocity, stepLength, phase;
  varying vec2 road;
  float pulseArea(float x,float length) {
    float cycles=floor(x/stepLength);
    return (cycles+smoothstep(0.,length,x-cycles*stepLength))*length;
  }
  float moving(float x,float width,float travel){
    x+=.5*width;
    return (pulseArea(x+travel*.5,width)-pulseArea(x-travel*.5,width))/travel;
  }
  void main(){
    float span=max(abs(velocity)*interval,max(.08,fwidth(road.x)));
    float x=road.x-time*velocity-phase;
    float y=abs(road.y);
    float size=max(.082,fwidth(road.y)*.67);
    float core=exp(-y*y/(size*size))*.104/size;
    float halo=exp(-y*y/.30);
    float front=x-sign(velocity)*2.1;
    float back=x+sign(velocity)*2.1;
    float head=core*moving(front,.41,span)+.0045*halo*moving(front,2.8,span);
    float tail=core*moving(back,.43,span)+.0075*halo*moving(back,2.8,span);
    vec3 energy=vec3(61.,52.,37.)*head*(velocity<0.?1.:.008)
      +vec3(56.,.72,.13)*tail*(velocity>0.?1.:.009);
    gl_FragColor=vec4(energy,1.);
    #include <colorspace_fragment>
  }
`

export function traffic(deck: T.Group, clock: WaterTime) {
  const strips = new T.PlaneGeometry(560, 2.92)
  const convoys: { vehicles: T.InstancedMesh; phase: number; v: number; gap: number }[] = []
  const tyre = new T.CylinderGeometry(0.32, 0.32, 1.92, 10).rotateX(Math.PI / 2).toNonIndexed()
  const body = mergeGeometries([
    new RoundedBoxGeometry(4.32, 0.76, 1.84, 1, 0.17).translate(0, 0.597, 0),
    new RoundedBoxGeometry(2.73, 0.61, 1.66, 1, 0.28).translate(-0.17, 1.16, 0),
    tyre.clone().translate(-1.31, 0.32, 0),
    tyre.translate(1.31, 0.32, 0),
  ])
  for (const [z, v, gap, phase] of [
    [5.61, -14.1, 34, 4.2],
    [2.13, -19.4, 43, 18.3],
    [-2.13, 17.1, 39, 7.4],
    [-5.61, 12.6, 28.6, 13.5],
  ] as const) {
    const motion = {
      ...clock,
      velocity: { value: v },
      stepLength: { value: gap },
      phase: { value: phase },
    }
    const cars = new T.ShaderMaterial({
      uniforms: motion,
      vertexShader: /*glsl*/ `
        uniform float interval,velocity;
        varying vec3 tint;
        varying float coverage;
        void main(){
          vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
          coverage=clamp(4.4/max(.01,abs(velocity)*interval),.0,1.);
          tint=mix(vec3(.026,.039,.073),vec3(.081,.11,.21),max(normal.y,0.));
          if(position.y<.68 && abs(position.z)>.94)tint=vec3(.003,.005,.009);
          if(position.y>1. && normal.y<.94)tint*=vec3(.16,.21,.33);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader: /*glsl*/ `
        varying vec3 tint;
        varying float coverage;
        void main(){gl_FragColor=vec4(tint,coverage);}
      `,
      transparent: true,
      depthWrite: false,
    })
    const count = 2 * Math.ceil(290 / gap)
    const vehicles = instances(deck, body, cars, count, (o, _, i) => {
      o.position.set((i - count / 2) * gap, 0, z)
      o.rotation.y = v < 0 ? Math.PI : 0
    })
    convoys.push({ vehicles, phase, v, gap })
    const lamp = new T.ShaderMaterial({
      uniforms: motion,
      vertexShader: /*glsl*/ `
        varying vec2 road;
        void main(){
          road=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: lights,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    })
    for (const side of [-1, 1]) {
      const line = mesh(deck, strips, lamp, [0, 0.76, z + side * 0.71])
      line.renderOrder = 3
      line.raycast = () => {}
    }
  }
  // Keep the AF raycaster on the same car body as the moving lights.
  return (seconds: number) => {
    for (const { vehicles, phase, v, gap } of convoys) {
      vehicles.position.x = T.MathUtils.euclideanModulo(phase + seconds * v, gap)
    }
  }
}

function beams(group: T.Group, segments: [XYZ, XYZ, number][], material: T.Material) {
  const up = new T.Vector3(0, 1, 0),
    delta = new T.Vector3()
  instances(group, new T.CylinderGeometry(1, 1, 1, 8), material, segments.length, (o, _, i) => {
    const [a, b, r] = segments[i]!
    o.position.set(...a)
    delta.set(...b).sub(o.position)
    o.position.addScaledVector(delta, 0.5)
    o.scale.set(r, delta.length(), r)
    o.quaternion.setFromUnitVectors(up, delta.normalize())
  })
}

export function bridge(scene: T.Scene, clock: WaterTime) {
  const deck = new T.Group()
  deck.rotation.y = 0.84
  // The front face of the crossbeam meets the optical axis at 190 metres.
  deck.position.set(0, 13, -190 - 1.57 / Math.sin(deck.rotation.y))
  scene.add(deck)
  const steel = new T.MeshStandardMaterial({ color: 0x364967, metalness: 0.17, roughness: 0.55 })
  const concrete = new T.MeshStandardMaterial({ color: 0x9499a9 })
  const porcelain = new T.MeshStandardMaterial({ color: 0xd8e3e9, emissive: 0x253759 })
  const amber = new T.MeshBasicMaterial({ color: new T.Color(2.9, 1.28, 0.32) })
  const cyan = new T.MeshBasicMaterial({ color: new T.Color(0.063, 1.05, 2.16) })
  const road = new T.MeshStandardMaterial({ color: 0x273043 })
  mesh(deck, new T.BoxGeometry(562, 1.75, 17.8), road, [0, -0.875, 0])
  mesh(deck, new T.BoxGeometry(562, 1.07, 13.4), steel, [0, -2.24, 0])
  for (const s of [-1, 1]) {
    mesh(deck, new T.BoxGeometry(562, 0.63, 0.34), concrete, [0, 0.135, s * 8.87])
    mesh(deck, new T.BoxGeometry(562, 0.21, 0.17), amber, [0, -1.2, s * 8.99])
    mesh(deck, new T.BoxGeometry(562, 0.11, 0.14), cyan, [0, -2.42, s * 6.83])
  }
  instances(deck, new T.BoxGeometry(2.14, 0.012, 0.116), concrete, 198, (o, _, i) => {
    o.position.set((Math.floor(i / 2) - 49) * 5.7, 0, i % 2 ? 3.87 : -3.87)
  })
  const cables: [XYZ, XYZ, number][] = [],
    trim: [XYZ, XYZ, number][] = [],
    struts: [XYZ, XYZ, number][] = []
  const lamps: [XYZ, XYZ, number][] = []
  const marker = new T.MeshBasicMaterial({ color: new T.Color(2.6, 0.048, 0.012) })
  const deckHeight = 13
  for (const x of [-248, -211, -172, -133, -96, 0, 114, 201, 248]) {
    const main = x === 0 || x === 114
    mesh(deck, new T.BoxGeometry(main ? 6.44 : 3.32, deckHeight, main ? 20.4 : 9.5), steel, [
      x,
      -8,
      0,
    ])
    mesh(deck, new T.BoxGeometry(main ? 7.54 : 4.52, 1.83, main ? 22.5 : 11.25), concrete, [
      x,
      -12.71,
      0,
    ])
    if (main) {
      for (const y of [-11.44, -4.31])
        mesh(deck, new T.BoxGeometry(6.62, 0.24, 20.67), amber, [x, y, 0])
      instances(deck, new T.BoxGeometry(6.91, 7.32, 0.42), concrete, 8, (o, _, i) => {
        o.position.set(x, -7.85, -9.63 + i * 2.75)
      })
    }
    if (!main) continue
    for (const side of [-1, 1]) {
      const z = side * 9.7
      struts.push([[x, -2.82, z], [x, 24, z * 0.21], 1.43])
      trim.push([[x + 1.12, 0.34, z + 0.82], [x + 1.12, 24, z * 0.21 + 0.82], 0.174])
      for (let i = 0; i < 12; i++) {
        const tip = 28 + i * 2.64
        const base = 10 + i * 4.14
        cables.push([[x - base, 0.5, z], [x, tip, side * 0.86], 0.107])
        cables.push([[x + base, 0.5, z], [x, tip, side * 0.86], 0.107])
      }
    }
    mesh(deck, new T.BoxGeometry(3.09, 39, 3.14), porcelain, [x, 41.8, 0])
    mesh(deck, new T.BoxGeometry(0.43, 37.7, 0.21), cyan, [x, 41.35, 1.63])
    mesh(deck, new T.BoxGeometry(0.24, 37.7, 0.49), amber, [x - 1.62, 41.35, 0.02])
    mesh(deck, new T.BoxGeometry(3.14, 2.8, 9.9), porcelain, [x, 21, 0])
    mesh(deck, new T.BoxGeometry(3.21, 0.38, 3.21), amber, [x, 60.89, 0])
    mesh(deck, new T.SphereGeometry(0.48, 12, 8), marker, [x, 61.8, 0])
  }
  beams(deck, struts, porcelain)
  beams(deck, trim, cyan)
  beams(
    deck,
    cables,
    new T.MeshBasicMaterial({
      color: 0x9faac0,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  for (let i = -11; i <= 11; i++) {
    const x = i * 23.9 + 9
    lamps.push([[x, 0, 0], [x, 5.2, 0], 0.075], [[x, 5.2, -2], [x, 5.2, 2], 0.082])
  }
  beams(deck, lamps, steel)
  for (const material of [steel, concrete, porcelain, amber, cyan, marker])
    batchParts(deck, material)
  instances(deck, new T.BoxGeometry(0.42, 0.22, 1.18), amber, 46, (o, _, i) => {
    o.position.set((Math.floor(i / 2) - 11) * 23.9 + 9, 5.13, i % 2 ? 2 : -2)
  })
  return traffic(deck, clock)
}
