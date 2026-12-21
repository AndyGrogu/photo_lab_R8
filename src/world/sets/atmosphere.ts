import * as T from 'three'
import { mesh, paint, randomSequence, tau, type XYZ } from './common'
import { noiseField } from './water'

/** Scattered light near the horizon. The cloud field lives on the sky dome,
 * so its scale changes with focal length and stays fixed during a pan. */
export function skyLight(
  scene: T.Scene,
  horizon: number,
  zenith: number,
  sun: XYZ,
  tint: number,
  cloud: number,
) {
  const material = new T.ShaderMaterial({
    depthWrite: false,
    side: T.BackSide,
    uniforms: {
      low: { value: new T.Color(horizon) },
      high: { value: new T.Color(zenith) },
      light: { value: new T.Color(tint) },
      dir: { value: new T.Vector3(...sun).normalize() },
      amount: { value: cloud },
    },
    vertexShader: /* glsl */ `
    varying vec3 ray;
    void main(){
      ray=position-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
   `,
    fragmentShader: /* glsl */ `
    varying vec3 ray;
    uniform vec3 low,high,light,dir;
    uniform float amount;
    ${noiseField}
    void main(){
      vec3 d=normalize(ray);
      float dist=length(d-dir);
      float y=max(d.y,0.);
      vec2 p=d.xz/(y+.12)*vec2(1.3,2.4);
      p+=.34*noiseAt(p*1.34);
      float veil=.44*noiseAt(p)+.25*noiseAt(p*2.3)+.17*noiseAt(p*5.8)+.09*noiseAt(p*13.)+.05*noiseAt(p*29.);
      vec3 color=mix(low,high,1.-exp(-5.6*y));
      float haze=smoothstep(.44,.72,veil)*amount*smoothstep(-.015,.09,d.y);
      color=mix(color,low*1.24+light*.27*exp(-dist*2.),haze);
      color+=light*((1.-smoothstep(.012,.013,dist))*3.+.71*exp(-dist*28.)+.49*exp(-dist*5.));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
   `,
  })
  const dome = mesh(scene, new T.SphereGeometry(1160, 64, 36), material, [0, 0, 0])
  dome.renderOrder = -100
  dome.raycast = () => {}
}

/** Overlap translucent tufts at different depths in the valley. */
export function mist(scene: T.Object3D, tint: number, opacity: number, eyeLevel: number) {
  const rng = randomSequence(171)
  const map = paint(512, 256, (ctx) => {
    for (let i = 0; i < 900; i++) {
      const angle = tau * rng(),
        r = rng() ** 0.58
      const x = 256 + 201 * Math.cos(angle) * r,
        y = 128 + 76 * Math.sin(angle) * r
      const radius = 14 + rng() * 38
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
      g.addColorStop(0, 'rgba(255,255,255,' + 0.17 * (1 - r * r) + ')')
      g.addColorStop(1, '#ffffff00')
      ctx.fillStyle = g
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
  })
  const sheet = new T.PlaneGeometry(1, 1)
  const material = new T.MeshBasicMaterial({
    map,
    color: tint,
    transparent: true,
    opacity,
    depthWrite: false,
    fog: false,
  })
  return (x: number, y: number, z: number, width: number, height: number) => {
    // Orient once toward the overlook. A camera-facing sprite changes
    // opacity and silhouette at every pan, even with scene time paused.
    const cloud = new T.Mesh(sheet, material)
    cloud.position.set(x, y, z)
    cloud.lookAt(0, eyeLevel, 0)
    cloud.scale.set(width, height, 1)
    cloud.raycast = () => {}
    scene.add(cloud)
    return cloud
  }
}
