import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sailboat } from './boat'
import { sail } from './sail'
import type { LakeId, World } from './types'

// Mean sidereal day, JPL Solar System Dynamics. The sky is illustrative.
const starRate = (2 * Math.PI) / 86164.09054
const noise = /*glsl*/ `
float random2(vec2 p){
  vec3 q=fract(p.xyx * vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p) {
  vec2 c=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(random2(c),random2(c+vec2(1.,0.)),f.x),
             mix(random2(c+vec2(0.,1.)),random2(c+1.),f.x),f.y);
}
`

function waterSurface(night: boolean, dusk: boolean) {
  const sea = new Reflector(new T.PlaneGeometry(960, 960), {
    textureWidth: 1024,
    textureHeight: 768,
    multisample: 0,
    color: night ? 0x0b2546 : dusk ? 0x3b536b : 0x157b88,
    shader: {
      uniforms: {
        textureMatrix: { value: null },
        tDiffuse: { value: null },
        color: { value: null },
        phase: { value: 0 },
        dusk: { value: dusk ? 1 : 0 },
        night: { value: night ? 1 : 0 },
      },
      vertexShader: /*glsl*/ `
        uniform mat4 textureMatrix;
        varying vec4 screen;
        varying vec3 world;
        void main(){
          world = (modelMatrix * vec4(position,1.)).xyz;
          screen = textureMatrix * vec4(position,1.);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }
      `,
      fragmentShader:
        /*glsl*/ noise +
        `
        uniform sampler2D tDiffuse;
        uniform float phase,dusk,night;
        uniform vec3 color;
        varying vec3 world;
        varying vec4 screen;
        void main(){
          vec3 delta=cameraPosition-world;
          float distanceToEye=length(delta);
          vec3 eye=delta/distanceToEye;
          vec2 p=world.xz;
          float a = noise2(p*vec2(1.5,10.)+vec2(phase,phase*.35));
          float b = noise2(p*vec2(6.,29.)-vec2(phase*.34,phase*.78));
          float c = noise2(p*vec2(.73,2.6)+phase*.32);
          float h = (a*.55+b*.27+c*.18)-.5;
          vec2 ripples=vec2((b-.5)*.009+.002*sin(p.x*7.+p.y*13.),h*.063);
          vec2 uv=screen.xy/screen.w;
          ripples*=min(1.,40./distanceToEye);
          vec3 reflected = texture2D(tDiffuse,clamp(uv+ripples,.001,.999)).rgb;
          float fresnel = .21+(.49+.12*dusk)*pow(clamp(1.-eye.y,0.,1.),3.);
          vec3 base=color*(.83+h*.5+.33*c);
          vec3 water=mix(base,reflected,fresnel)*(.85+1.06*h);
          vec3 sun=normalize(vec3(.31,.068,-1.));
          vec3 normal=normalize(vec3((b-.5)*.12,1.,h*.28));
          float highlight=pow(max(dot(reflect(-eye,normal),sun),0.),340.);
          water+=dusk*highlight*vec3(2.9,1.1,.3);
          water+=(1.-night)*.28*smoothstep(.32,.47,h);
          float shade=length((p-vec2(0.,-18.))*vec2(.28,.78));
          water *= .47+.53*smoothstep(.3,1.2,shade);
          gl_FragColor=vec4(water,1.);
        }`,
    },
  })
  sea.rotation.x = -Math.PI / 2
  return sea
}

function sky(map: T.Texture | null, night: boolean, dusk: boolean) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      map: { value: map },
      desert: { value: !map },
      skyAngle: { value: 0 },
      arc: { value: 0 },
      night: { value: night ? 1 : 0 },
      dusk: { value: dusk ? 1 : 0 },
    },
    vertexShader: /*glsl*/ `
      varying vec3 vDir;
      void main(){
        vDir = (modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:
      /*glsl*/ noise +
      `
      uniform sampler2D map;
      uniform float night, dusk, skyAngle, arc;
      uniform bool desert;
      varying vec3 vDir;
      vec3 starField(vec3 d,float angle,float belt){
        // Rotate the celestial sphere about a northern pole above the lake.
        vec3 pole=normalize(vec3(.41,.65,-.65));
        float c=cos(angle);
        vec3 v=d*c+cross(pole,d)*sin(angle)+pole*dot(pole,d)*(1.-c);
        vec2 coords=vec2(atan(v.x,-v.z),asin(clamp(v.y,-1.,1.)))*(935./3.1415926);
        vec2 p=floor(coords);
        float chance=random2(p);
        vec2 r=fract(coords)-.5;
        float glow=exp(-dot(r,r)*32.)*step(.991-belt*.012,chance);
        vec3 star=mix(vec3(.66,.85,1.),vec3(1.,.79,.59),random2(p.yx));
        return star*glow*random2(p+5.)*2.;
      }
      void main(){
        vec3 d=normalize(vDir);
        float x=atan(d.x,-d.z)/6.2831853;
        float y=asin(d.y)/3.1415926;
        vec2 uv=vec2(fract(x+(dusk>.5?.529:.708)),.503+y*(dusk>.5?.78:.96));
        vec3 light=texture2D(map,uv).rgb;
        if(night>.5){
          float l=dot(light,vec3(.2126,.7152,.0722));
          float gradient=smoothstep(.03,.44,d.y);
          float mask=smoothstep(.154,.24,l)*smoothstep(.025,.19,d.y);
          vec3 dark=light*vec3(.045,.068,.122);
          vec3 space=mix(vec3(.048,.102,.185),vec3(.004,.011,.047),gradient);
          float clouds=noise2(vec2(x,y)*38.)*.55+noise2(vec2(x,y)*124.)*.33+noise2(vec2(x,y)*310.)*.12;
          float belt=1.-smoothstep(.0,.055,abs(x-.074+y*.81));
          space+=vec3(.105,.084,.123)*pow(clouds,2.)*belt;
          vec3 stars=vec3(0.);
          int steps=int(min(12.,1.+arc*2700.));
          for(int i=0;i<12;i++){
            if(i>=steps)break;
            float t=(float(i)+.5)/float(steps)-.5;
            stars+=starField(d,skyAngle+arc*t,belt);
          }
          if(desert){
            float cliffs=.012+.085*noise2(vec2(x*27.,.3))+.018*noise2(vec2(x*144.,.4));
            mask=smoothstep(cliffs,cliffs+.003,d.y);
            dark=vec3(.012,.009,.019)*(.33+noise2(vec2(x,y)*108.));
          }
          light=mix(dark,space+stars/float(steps),mask);
        }else if(dusk>.5){
          float dist=length(d-normalize(vec3(.31,.068,-1.)));
          light*=vec3(1.03,.82,.74);
          light+=vec3(1.,.44,.14)*(.28*exp(-dist*6.)+.72*exp(-dist*36.)+2.*(1.-smoothstep(.011,.013,dist)));
        }else{
          light=pow(light,vec3(.925)) * vec3(.94,1.07,1.19);
          light=mix(vec3(.74,.8,.82),light,.943);
        }
        gl_FragColor=vec4(light,1.);
      }
    `,
  })
  const mesh = new T.Mesh(new T.SphereGeometry(650, 72, 44), material)
  mesh.renderOrder = -100
  return mesh
}

// Plank grain is generated once; all boarding shares one draw call.
function pier() {
  const group = new T.Group()
  const wood = document.createElement('canvas')
  wood.width = 1024
  wood.height = 128
  const ctx = wood.getContext('2d')!
  ctx.fillStyle = '#a17b56'
  ctx.fillRect(0, 0, 1024, 128)
  let seed = 3263
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 1024,
      y = rand() * 128
    ctx.strokeStyle = rand() > 0.42 ? '#50352033' : '#fff2c72b'
    ctx.lineWidth = 0.4 + rand() * 1.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + rand() * 375 - 188, y + rand() * 2.5)
    ctx.stroke()
  }
  ctx.fillStyle = '#291d1670'
  ctx.fillRect(0, 0, 1024, 4)
  ctx.fillRect(0, 122, 1024, 6)
  const map = new T.CanvasTexture(wood)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const deck = new T.MeshStandardMaterial({ map })
  const timber = new T.MeshStandardMaterial({ color: '#764d31' })
  const cap = new T.MeshStandardMaterial({ color: '#ab8764' })
  const wire = new T.MeshStandardMaterial({ color: '#ccb58b' })
  const boards = []
  for (let i = 0; i < 46; i++)
    boards.push(new T.BoxGeometry(1.58, 0.115, 0.203).translate(0, 0.275, -i * 0.214))
  const floor = new T.Mesh(mergeGeometries(boards), deck)
  floor.castShadow = floor.receiveShadow = true
  group.add(floor)
  const columns = [],
    rings = [],
    tops = [],
    cords = []
  for (const side of [-1, 1]) {
    let prev: T.Vector3 | undefined
    for (let i = 0; i < 5; i++) {
      const x = side * 0.89,
        z = -0.12 - i * 2.35
      columns.push(new T.CylinderGeometry(0.098, 0.111, 1.5, 16).translate(x, 0.33, z))
      tops.push(new T.CylinderGeometry(0.099, 0.099, 0.016, 16).translate(x, 1.087, z))
      for (let j = 0; j < 4; j++)
        rings.push(
          new T.TorusGeometry(0.101, 0.014, 6, 18)
            .rotateX(Math.PI / 2)
            .translate(x, 0.825 + 0.026 * j, z),
        )
      const end = new T.Vector3(x, 0.855, z)
      if (prev) {
        const line = new T.QuadraticBezierCurve3(prev, new T.Vector3(x, 0.13, z + 1.175), end)
        cords.push(new T.TubeGeometry(line, 16, 0.021, 8))
      }
      prev = end
    }
  }
  group.add(
    new T.Mesh(mergeGeometries(columns), timber),
    new T.Mesh(mergeGeometries(tops), cap),
    new T.Mesh(mergeGeometries([...rings, ...cords]), wire),
  )
  group.position.set(-4.1, 0, 0.53)
  group.rotation.y = -0.116
  return group
}

export async function panoramaSky(scene: T.Scene, id: LakeId | 'arches') {
  const dusk = id === 'dusk'
  const map =
    id === 'arches'
      ? null
      : await new T.TextureLoader().loadAsync('./lake/' + (dusk ? 'evening' : 'alps') + '.webp')
  if (map) {
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = T.RepeatWrapping
  }
  const skyDome = sky(map, id === 'stars' || id === 'arches', dusk)
  skyDome.raycast = () => {}
  scene.add(skyDome)
  return {
    setExposure(seconds: number, samples: number) {
      skyDome.material.uniforms.arc!.value = (seconds * starRate) / samples
    },
    setTime(seconds: number) {
      skyDome.material.uniforms.skyAngle!.value = seconds * starRate
    },
    dispose() {
      map?.dispose()
    },
  }
}

export async function createLake(id: LakeId): Promise<World> {
  const scene = new T.Scene()
  const night = id === 'stars',
    dusk = id === 'dusk'
  const panorama = await panoramaSky(scene, id)
  const sun = new T.DirectionalLight(
    night ? 0x87afff : dusk ? 0xffad57 : 0xfff1d7,
    night ? 0.57 : dusk ? 2.1 : 2.28,
  )
  sun.position.set(dusk ? 10 : -8, 13, dusk ? -27 : -8)
  sun.target.position.set(0, 1.7, -18)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.15, far: 38 })
  sun.shadow.normalBias = 0.006
  sun.shadow.bias = -0.00032
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(
    sun,
    sun.target,
    new T.HemisphereLight(
      night ? 0x667fac : dusk ? 0xffdbca : 0xe2f4ff,
      0x487284,
      night ? 0.52 : dusk ? 1.24 : 1.67,
    ),
  )
  const water = waterSurface(night, dusk)
  const boat = sailboat()
  boat.position.z = -18
  if (night) {
    const lamp = new T.PointLight(0xffaa4b, 3.1, 5)
    lamp.position.set(0.0, 1.64, 0.6)
    boat.add(lamp)
    const globe = new T.Mesh(
      new T.SphereGeometry(0.074, 14, 10),
      new T.MeshBasicMaterial({ color: new T.Color(3, 1.65, 0.53) }),
    )
    globe.position.copy(lamp.position)
    boat.add(globe)
  }
  scene.add(boat, pier(), water)
  const subject = new T.Vector3(0, 1.5, -18)
  const phase = (water.material as T.ShaderMaterial).uniforms.phase!
  return {
    scene,
    subject,
    setExposure: panorama.setExposure,
    setTime(seconds) {
      panorama.setTime(seconds)
      phase.value = seconds * 0.75
      boat.position.y = 0.035 * Math.sin(seconds * 1.04)
      boat.rotation.z = sail.roll(seconds)
      subject.y = sail.subjectY + boat.position.y
    },
    dispose() {
      panorama.dispose()
      water.dispose()
    },
  }
}
