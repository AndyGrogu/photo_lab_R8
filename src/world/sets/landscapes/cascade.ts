import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { instances, randomSequence } from '../common'
import { noiseField, type WaterTime } from '../water'

const gravity = 9.81

/** Horizontal stream velocity is set at the lip. The vertical distance grows
 * quadratically in flight time, stretching the texture as the water falls. */
function sheet(x: number, height: number, lip: number, width: number, speed: number) {
  const flight = Math.sqrt((2 * (height + 0.055)) / gravity)
  // The first four rows cover the upstream surface visible from high angles.
  const geometry = new ParametricGeometry(
    (u, row, p) => {
      const v = (row * 30 - 4) / 26
      const t = v * flight
      const offset = (u - 0.5) * width
      const twist = Math.sin(offset * 13) * 0.024 + Math.sin(offset * 4.8) * 0.039
      const stream = 0.12 * Math.sin(u * 10) + 0.07 * Math.cos(u * 6) + Math.sin(29 * u) * 0.019
      p.set(
        x +
          offset * (1 + 0.13 * v) +
          0.042 * Math.sin(7 * offset + v * 4) * v +
          stream * v * v * width * 0.58,
        height - (gravity * Math.max(t, 0) ** 2) / 2 + twist * (1 - v),
        lip +
          speed * t +
          Math.min(v, 0) * 14 +
          twist +
          v * 0.049 * Math.sin(26 * offset + v * 0.91),
      )
    },
    Math.ceil(width * 29),
    30,
  )
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * width, ((uv.getY(i) * 30 - 4) / 26) * flight)
  return { geometry, width, flight }
}

const rushing = /* glsl */ `
  uniform float time,interval,width,flight;
  varying vec2 channel;
  varying vec3 world;
  ${noiseField}

  // The local velocity is one second of texture travel per second of time.
  // Average short intervals explicitly. Resolve finer, fully traversed
  // turbulence to its expected intensity as shutter time grows.
  float flow(vec2 q, float rate) {
    float span = interval*rate;
    float v=noiseAt(q);
    if(span>.14){
      for(int k=1;k<=2;k++){
        vec2 delta=vec2(0.,float(k)*.2*span);
        v+=noiseAt(q+delta)+noiseAt(q-delta);
      }
      v=mix(v*.2,.5,smoothstep(1.2,5.,span));
    }
    return v;
  }
  void main(){
    float down=max(.0,channel.y/flight);
    float age=channel.y-time;
    float u=channel.x;
    float x=world.x;
    float bank=noiseAt(vec2(x*4.3,world.z*.31));
    float vein=noiseAt(vec2(u*24.,down*.74));
    float bow=flow(vec2(u*8.,age*3.4),3.4)-.5;
    float fibre=u+(.013+.115*down*down)*bow+.017*sin(u*17.+down*4.);
    float silk=flow(vec2(fibre*47.,age*11.),11.);
    float churn=flow(vec2(fibre*76.,age*52.),52.);
    float spray=flow(vec2(fibre*156.,age*137.),137.);
    float edge=min(u,width-u)+.093*bow-.034*churn-.062*noiseAt(vec2(7.1*u,down*9.));
    float curtain=smoothstep(.003,.112,edge);
    float split=noiseAt(vec2(u*5.6,down*1.14+1.75));
    float density=.23*silk+.18*churn+.22*vein+.14*bank+.23*split+bow*.43;
    float opacity=curtain*smoothstep(.13,.56,density+.17*(split-.52));
    if(opacity<.025)discard;
    float white=smoothstep(.11,.86,density+.38*(churn-.5)+.32*(spray-.5));
    float wet=mix(.62,1.,smoothstep(.03,.39,down));
    vec3 shade=mix(vec3(.028,.089,.082),vec3(.84,.95,.98),white);
    shade*=wet*(.6+.13*vein+.32*bank+.1*split);
    shade+=vec3(.49)*smoothstep(.78,.99,spray)*silk;
    float mist=smoothstep(.73,1.,down)*(.23+.48*spray);
    shade=mix(shade,vec3(.64,.83,.85),mist);
    opacity=mix(opacity,.98*curtain,mist);
    gl_FragColor=vec4(shade,opacity);
    #include <colorspace_fragment>
  }
`

function waterfallSpray(scene: T.Scene, clock: WaterTime) {
  const random = randomSequence(4562)
  const seeds: number[] = []
  for (let i = 0; i < 9200; i++) seeds.push(random(), random(), random())
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const material = new T.ShaderMaterial({
    uniforms: { ...clock },
    transparent: true,
    depthWrite: false,
    vertexShader: /*glsl*/ `
      uniform float time,interval;
      varying float brightness;
      void main(){
        float seed=position.x;
        float apex=.016+pow(position.y,4.)*.56;
        float speed=sqrt(2.*9.81*apex);
        float life=2.*speed/9.81;
        float phase=fract(time/life+position.z);
        float age=phase*life;
        float angle=seed*50.;
        vec3 p=vec3(-.4+(seed-.5)*4.6,speed*age-4.905*age*age,-7.58);
        if(seed>.78)p.x=1.35+(seed-.78)*5.8;
        if(seed<.15){p.x=-2.94+seed*6.;p.z=-7.;}
        p.xz+=vec2(cos(angle),sin(angle)+.5)*age*1.29;
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((.65+position.z*2.2)*projectionMatrix[1][1]*4.5/-view.z,1.,7.);
        brightness=(.39+.56*position.z)/(1.+interval*123.);
      }
    `,
    fragmentShader: /*glsl*/ `
      varying float brightness;
      void main(){
        float mask=1.-smoothstep(.14,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.88,.965,1.,mask*brightness);
        #include <colorspace_fragment>
      }
    `,
  })
  const spray = new T.Points(geometry, material)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0.4, 0.3, -7.5), 4)
  spray.raycast = () => {}
  scene.add(spray)
  // Airborne droplets scatter light over a wider volume around the pool.
  const mist = new T.ShaderMaterial({
    uniforms: { ...clock },
    transparent: true,
    depthWrite: false,
    vertexShader: /*glsl*/ `
      varying vec2 coords;
      varying float width;
      void main(){
        coords=uv-.5;
        width=length(instanceMatrix[0].xyz);
        vec4 centre=modelViewMatrix*instanceMatrix[3];
        centre.xy+=position.xy*vec2(width,length(instanceMatrix[1].xyz));
        gl_Position=projectionMatrix*centre;
      }
    `,
    fragmentShader: /*glsl*/ `
      uniform float time;
      varying vec2 coords;
      varying float width;
      void main(){
        float falloff=1.-smoothstep(.0,.5,length(coords));
        gl_FragColor=vec4(.73,.85,.87,falloff*(.089+.018*sin(time*3.+width*76.)));
        #include <colorspace_fragment>
      }
    `,
  })
  const cloud = instances(scene, new T.PlaneGeometry(), mist, 124, (o, _, i) => {
    const x =
      i < 68 ? random() * 2.11 - 1.48 : i < 105 ? random() * 0.99 + 1.66 : random() * 0.34 - 2.72
    o.position.set(x, 0.027 + random() ** 3 * 0.118, (x < -2 ? -6.92 : -7.47) + random() * 0.39)
    o.scale.set(0.33 + random() * 0.63, 0.21 + random() * 0.59, 1)
  })
  cloud.renderOrder = 2
  cloud.raycast = () => {}
}

export function cascade(scene: T.Scene, clock: WaterTime) {
  for (const { geometry, width, flight } of [
    sheet(-0.45, 3.16, -8.632, 2.39, 1.07),
    sheet(-1.64, 3.02, -8.62, 0.59, 1.16),
    sheet(0.89, 2.94, -8.74, 0.29, 1.01),
    sheet(1.88, 2.06, -8.31, 1.57, 1.24),
    sheet(2.72, 1.93, -8.17, 0.21, 0.87),
    sheet(-2.5, 1.46, -7.68, 1.07, 1.14),
    sheet(-3.1, 1.36, -7.74, 0.17, 1.27),
  ]) {
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: true,
      forceSinglePass: true,
      uniforms: { ...clock, width: { value: width }, flight: { value: flight } },
      vertexShader: /*glsl*/ `
        varying vec2 channel;
        varying vec3 world;
        void main(){
          channel=uv;
          world=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: rushing,
    })
    scene.add(new T.Mesh(geometry, material))
  }
  waterfallSpray(scene, clock)
}
