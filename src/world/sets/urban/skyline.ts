import * as T from 'three'
import type { World } from '../../types'
import { batchParts, instances, mesh, randomSequence } from '../common'
import { bridge } from '../landscapes/bridge'
import { noiseField, reflectingWater } from '../water'

function twilight(scene: T.Scene, map: T.Texture) {
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { clouds: { value: map } },
    vertexShader: /*glsl*/ `
      varying vec3 direction;
      void main(){
        direction=position-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: /*glsl*/ `
      uniform sampler2D clouds;
      varying vec3 direction;
      ${noiseField}
      void main(){
        vec3 d=normalize(direction);
        vec2 uv=vec2(.42+atan(d.x,-d.z)/6.283185,.504+asin(max(0.,d.y))/3.14159);
        vec3 dusk=texture2D(clouds,uv).rgb;
        float horizon=exp(-max(.0,d.y)*7.2);
        float warm=pow(max(0.,dot(d,normalize(vec3(-.36,-.05,-1.)))),10.);
        vec2 uvCloud=d.xy*vec2(5.,22.);
        float wisps=noiseAt(uvCloud*2.1)*.46+noiseAt(uvCloud*4.1)*.3+noiseAt(uvCloud*9.3)*.24;
        vec3 light=mix(vec3(.001,.008,.039),vec3(.053,.16,.34),horizon);
        light+=dusk*vec3(.042,.102,.27)*(.6+wisps*.69);
        light+=vec3(.63,.149,.083)*warm*horizon*(.49+wisps);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const dome = mesh(scene, new T.SphereGeometry(1090, 64, 36), sky, [0, 0, 0])
  dome.renderOrder = -100
}

/** A window grid in metres keeps floor heights consistent on differently
 * scaled towers. Filter the mullions before they shrink to subpixel widths. */
export function glass(round: boolean) {
  return new T.ShaderMaterial({
    uniforms: { roundWall: { value: round } },
    vertexShader: /*glsl*/ `
      uniform bool roundWall;
      varying vec3 seed,world,face;
      varying vec2 origin,meters;
      void main(){
        vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        float width=roundWall?size.x*3.14159:mix(size.x,size.z,abs(normal.x));
        meters=vec2(width,size.y);
        origin=uv;
        seed=instanceColor;
        face=normalize(mat3(instanceMatrix)*normal);
        world=(instanceMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader: /*glsl*/ `
      varying vec3 seed,world,face;
      varying vec2 origin,meters;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float pane(float coord,float width,float aa){
        return 1.-smoothstep(width-aa,width+aa,abs(fract(coord)-.5));
      }
      void main(){
        vec2 grid=origin*max(vec2(1.),floor(meters/vec2(1.54+seed.x,3.44)));
        vec2 aa=clamp(fwidth(grid)*.58,.005,.48);
        vec2 cell=floor(grid)+floor(seed.xy*100.)*52.;
        float room=hash(cell);
        float suite=hash(floor(cell/vec2(3.,1.)));
        float floorKey=hash(vec2(seed.z,cell.y));
        float glow=step(.36+seed.z*.34,.51*suite+.27*room+.22*floorKey);
        float windows=pane(grid.x,.423,aa.x)*pane(grid.y,.29+.11*seed.x,aa.y);
        float azimuth=clamp(dot(normalize(face),normalize(vec3(.49,.36,1.))),.0,1.);
        float daylight=smoothstep(-10.,180.,world.y);
        vec3 glass=mix(vec3(.002,.006,.018),vec3(.029,.087,.195),daylight);
        glass*=.17+.93*azimuth;
        float tint=smoothstep(.29,.76,.5*floorKey+.3*seed.y+.2*suite);
        vec3 inside=mix(vec3(.27,.61,1.18),vec3(1.63,.74,.168),tint);
        inside*=glow*(.022+.82*room*room+.19*floorKey);
        float blind=smoothstep(.43,.78,fract(grid.y));
        float mullion=pane(grid.x*3.,.42,clamp(aa.x*2.,.02,.48));
        vec3 light=glass*(.58+windows*.93)+windows*inside*(.33+.97*blind)*(.61+.39*mullion);
        vec3 trim=mix(vec3(.028,.6,1.),vec3(1.,.336,.064),step(.49,seed.y));
        float edge=min(origin.x,1.-origin.x)*meters.x;
        float crown=(1.-origin.y)*meters.y;
        float stripe=1.-smoothstep(.24,.67,crown);
        if(seed.y>.53)stripe+=.48*(1.-smoothstep(.03,.46,edge));
        if(seed.x>.75)stripe+=.34*pane(grid.y*.1111+.5,.021,aa.y*.13);
        if(seed.z>.79)stripe+=.33*pane(grid.x*.1666,.064,aa.x*.19);
        if(seed.x<.29)stripe+=.39*(1.-smoothstep(1.,2.8,crown));
        light+=trim*stripe*(.54+.81*seed.x);
        if(face.y>.5)light=vec3(.017,.032,.064);
        float haze=smoothstep(240.,970.,distance(world,cameraPosition));
        light=mix(light,vec3(.063,.101,.186),haze*.86);
        gl_FragColor=vec4(light,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

type Tower = [x: number, z: number, w: number, d: number, h: number, base: number, yaw: number]

function city(scene: T.Scene) {
  const random = randomSequence(172871)
  const skyline: Tower[] = [],
    round: Tower[] = []
  for (let band = 0; band < 5; band++) {
    const z = -365 - band * 82
    for (let i = -11; i <= 11; i++) {
      const x = i * 53 + random() * 11
      const h = 9 + (band === 0 ? 27 : band === 1 ? 64 : band === 2 ? 94 : 140) * random() ** 1.68
      const span = 19 + random() * 23
      const yaw = random() * 0.6 - 0.22
      const location = z - random() * 17
      const buildings = random() < 0.12 ? round : skyline
      buildings.push([x, location, span, span, h, 2, yaw])
      if (h > 40) {
        buildings.push([x, location, span * 0.77, span * 0.77, 6 + random() * 10, h + 2, yaw])
        skyline.push([x, location, span * 0.34, span * 0.34, 5, h + 8, yaw])
      }
    }
  }
  // Distinctive stepped crowns, a pair of slim glass towers, and a cylinder
  // behind the bridge give a stable set of landmarks at the telephoto end.
  for (let i = 0; i < 5; i++)
    skyline.push([
      -106 + i * 1.5,
      -408,
      36 - i * 4,
      37 - i * 5,
      i ? 9 : 89,
      i ? 82 + i * 9 : 2,
      -0.28,
    ])
  for (let i = 0; i < 2; i++) {
    const h = i ? 105 : 126,
      x = 89 + i * 31
    skyline.push([x, -416, 24, 32, h, 2, 0.32], [x, -416, 19, 24, 8, h + 2, 0.32])
  }
  round.push(
    [-52, -447, 31, 31, 94, 2, 0],
    [-52, -447, 24, 24, 9, 96, 0],
    [22, -451, 42, 42, 64, 2, 0],
  )
  for (let i = 0; i < 42; i++) {
    const side = i % 2 ? 1 : -1
    skyline.push([
      side * (323 + random() * 67),
      Math.floor(i / 2) * 52 - 306,
      38,
      38,
      26 + 91 * random(),
      0,
      random(),
    ])
  }
  for (let i = -6; i <= 6; i++) skyline.push([i * 46, 310, 38, 38, 34 + 56 * random(), 2, -0.2])
  for (const buildings of [skyline, round]) {
    const cylinder = buildings === round
    const form = cylinder ? new T.CylinderGeometry(0.5, 0.5, 1, 48) : new T.BoxGeometry()
    instances(scene, form, glass(cylinder), buildings.length, (o, c, i) => {
      const [x, z, w, d, h, base, yaw] = buildings[i]!
      o.position.set(x, base + h * 0.5, z)
      o.scale.set(w, h, d)
      o.rotation.y = yaw
      c.setRGB(random(), random(), random())
    })
  }
  const tip = new T.MeshBasicMaterial({ color: new T.Color(3.6, 0.054, 0.034) })
  const masts = new T.MeshStandardMaterial({ color: 0x627291 })
  for (const [x, z, top] of [
    [-100, -408, 127],
    [89, -416, 136],
    [120, -416, 115],
    [-52, -447, 105],
  ] as const) {
    mesh(scene, new T.CylinderGeometry(0.2, 0.64, 19, 8), masts, [x, top + 8, z])
    mesh(scene, new T.SphereGeometry(0.76, 8, 5), tip, [x, top + 17.55, z])
  }
  const waterfront = new T.MeshStandardMaterial({ color: 0x29364e })
  mesh(scene, new T.BoxGeometry(1420, 12, 630), waterfront, [0, -3.5, -646])
  mesh(scene, new T.BoxGeometry(1420, 12, 530), waterfront, [0, -3.5, 537])
  for (const side of [-1, 1]) {
    mesh(scene, new T.BoxGeometry(320, 12, 610), waterfront, [side * 441, -3.5, -29])
  }
  for (const material of [masts, tip, waterfront]) batchParts(scene, material)
  const warmth = new T.MeshBasicMaterial({ color: new T.Color(2.3, 1.33, 0.49) })
  mesh(scene, new T.BoxGeometry(1050, 0.53, 0.5), warmth, [0, 1.93, -330.8])
  instances(scene, new T.CylinderGeometry(0.09, 0.17, 6, 5), masts, 78, (o, _, i) =>
    o.position.set((i - 39) * 13, 5.5, -332),
  )
  instances(scene, new T.SphereGeometry(0.57, 8, 6), warmth, 78, (o, c, i) => {
    o.position.set((i - 39) * 13, 8.5, -332)
    c.setScalar(0.56 + random() * 1.8)
  })
  const glow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: /*glsl*/ `
      varying vec2 ray;
      varying vec3 tint;
      void main(){
        ray=uv-.5;
        tint=instanceColor;
        vec4 origin=modelViewMatrix*instanceMatrix[3];
        origin.xy+=position.xy*length(instanceMatrix[0].xyz);
        gl_Position=projectionMatrix*origin;
      }
    `,
    fragmentShader: /*glsl*/ `
      varying vec2 ray;
      varying vec3 tint;
      void main(){
        float power=exp(-11.*length(ray));
        gl_FragColor=vec4(tint,power);
      }
    `,
  })
  const lamps = instances(scene, new T.PlaneGeometry(), glow, 96, (o, c, i) => {
    if (i < 78) {
      o.position.set((i - 39) * 13, 8.5, -330)
      c.setRGB(0.61, 0.32, 0.085)
      o.scale.setScalar(13 + random() * 7)
    } else {
      o.position.set(random() * 428 - 214, 8 + random() * 12, -329)
      c.setRGB(0.036, 0.062, 0.16)
      o.scale.setScalar(67 + random() * 69)
    }
  })
  lamps.raycast = () => {}
}

export async function skyline(): Promise<World> {
  const scene = new T.Scene()
  const clouds = await new T.TextureLoader().loadAsync('./lake/evening.webp')
  twilight(scene, clouds)
  const { clock, ...river } = reflectingWater(scene, 'river')
  city(scene)
  const moveCars = bridge(scene, clock)
  moveCars(0)
  scene.add(new T.HemisphereLight(0x7ca9ff, 0xffb075, 0.92))
  const soft = new T.DirectionalLight(0xffefc1, 1.28)
  soft.position.set(8, 2, 7)
  scene.add(soft)
  return {
    scene,
    subject: new T.Vector3(0, 34, -190),
    setExposure: river.setExposure,
    setTime(seconds) {
      river.setTime(seconds)
      moveCars(seconds)
    },
    dispose() {
      river.dispose()
      clouds.dispose()
    },
  }
}
