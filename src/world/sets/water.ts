import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// A single, continuous random field. Integer cells are in world space so that
// panning a long lens never changes the pattern of waves or spray.
export const noiseField = /*glsl*/ `
  float randomAt(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noiseAt(vec2 p){
    vec2 c=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(randomAt(c),randomAt(c+vec2(1.,0.)),f.x),
               mix(randomAt(c+vec2(0.,1.)),randomAt(c+1.),f.x),f.y);
  }
`

export interface WaterTime {
  time: { value: number }
  interval: { value: number }
}

const pool = /*glsl*/ `
  // One main impact and two smaller ones. Ripples expand outwards while
  // the foam floats downstream in the +Z direction.
  float impact(vec2 p){
    return min(length((p-vec2(-.45,-7.68))*vec2(.38,1.)),
      min(length((p-vec2(1.91,-7.5))*vec2(.68,1.))+.12,
          length((p-vec2(-2.51,-7.04))*vec2(.78,1.))+.26));
  }
  vec3 shadeWater(vec2 p,vec2 screen,float incidence) {
    float distance=impact(p);
    float pressure=exp(-distance*1.43);
    vec2 stream=p*vec2(3.,4.)-vec2(.1,time*1.8);
    float a=noiseAt(stream+noiseAt(p*2.45-time*.39));
    float b=noiseAt(p*vec2(16.,43.)+vec2(2.,-4.)*time);
    float c=noiseAt(p*vec2(7.,17.)+vec2(-.5,1.65)*time);
    float waves=(a-.5)*.42+(c-.5)*.66+(b-.5)*.33;
    waves+=sin(distance*27.-time*12.+a*6.)*.24*pressure;
    vec2 delta=vec2(.014*(c-.5),.051*waves)*(1.+pressure);
    vec3 reflection=texture2D(tDiffuse,clamp(screen+delta,.001,.999)).rgb;
    vec3 depthColor=mix(vec3(.009,.064,.068),vec3(.035,.219,.202),
      .33+.53*noiseAt(p*.86)+.14*waves);
    vec3 water=mix(depthColor,reflection,.17+.44*pow(1.-incidence,4.));
    float fleck=noiseAt(stream*5.1+vec2(a,b)*2.);
    float foam=smoothstep(.38,.74,a*.37+fleck*.3+b*.33+pressure*.63);
    foam*=min(1.,pressure*2.8);
    water+=pow(max(0.,waves),5.)*5.;
    water=mix(water,vec3(.64,.84,.88)*(.64+b*.52),foam);
    return water*(.84+waves*.58+.17*c);
  }
`

const river = /*glsl*/ `
  vec3 shadeWater(vec2 p,vec2 screen,float incidence) {
    float a=noiseAt(p*vec2(.08,.389)+vec2(time*.35,time*.44));
    float b=noiseAt(p*vec2(.36,2.1)-vec2(.52,.6)*time);
    float c=noiseAt(p*vec2(1.14,6.9)+vec2(.34,.89)*time);
    float ripple=dot(vec3(a,b,c)-.5,vec3(.27,.47,.26));
    vec2 bend=vec2((b-.5)*.015,ripple*.105);
    vec3 mirror=texture2D(tDiffuse,clamp(screen+bend,.001,.999)).rgb;
    vec3 blur=texture2D(tDiffuse,clamp(screen-bend*.37,.001,.999)).rgb;
    vec3 reflection=mix(mirror,blur,.19+.24*smoothstep(.04,.5,interval));
    float fresnel=.13+.58*pow(1.-incidence,3.);
    return vec3(.004,.014,.036)*(.82+a*.43)+reflection*fresnel*(.82+ripple);
  }
`

const calm = /*glsl*/ `
  vec3 shadeWater(vec2 p,vec2 screen,float incidence){
    float wave=noiseAt(p*vec2(3.,22.)+time*.44)-.5;
    vec2 delta=vec2(.003,.011)*wave;
    vec3 sky=texture2D(tDiffuse,clamp(screen+delta,.001,.999)).rgb;
    float fresnel=.19+.67*pow(1.-incidence,3.);
    return mix(vec3(.014,.174,.151)*(.83+wave*.23),sky,fresnel);
  }
`

const sea = /*glsl*/ `
  vec3 shadeWater(vec2 p,vec2 screen,float incidence){
    float a=noiseAt(p*vec2(.28,.81)+vec2(time*.37,-time*.63))-.5;
    float b=noiseAt(p*vec2(1.41,4.4)+vec2(-time*.22,time*.73)+a)-.5;
    float c=noiseAt(p*vec2(3.4,11.5)+time*1.5)-.5;
    float freeze=1.-smoothstep(.015,.34,interval);
    float wave=(.53*a+.32*b+.15*c)*(.62+.38*freeze);
    vec2 offset=vec2(b*.017,wave*.19);
    vec3 sky=texture2D(tDiffuse,clamp(screen+offset,.001,.999)).rgb;
    vec3 sea=mix(vec3(.006,.059,.086),vec3(.028,.25,.28),smoothstep(-.27,.34,wave));
    float sparkle=smoothstep(.285,.411,wave+.122*c)*freeze;
    #ifdef HEADLAND
      vec3 water=mix(vec3(.011,.053,.089),sky,.094+.37*pow(1.-incidence,6.));
      float shoal=length((p-vec2(-5.5,-139.647))*vec2(.76,1.17))-15.;
      float outcrop=length((p-vec2(13.,-111.))*vec2(.78,1.16))-4.8;
      float wash=1.-smoothstep(.65,3.62,min(shoal,outcrop)+1.9*a);
      float spray=noiseAt(p*vec2(2.97,7.4)+vec2(time,-1.56*time)+wave);
      float foam=smoothstep(.44,.72,spray*.7+a*.49+b*.29+.15)*wash;
      float sun=exp(-abs(p.x+0.131*p.y)*.055);
      water=water*(.78+wave*1.16)+vec3(1.,.68,.34)*(sparkle*(.29+sun)+sun*.23*(.39+wave));
      vec3 surf=mix(water,vec3(.68,.82,.87),foam*.81);
      return mix(surf,vec3(.372,.246,.237),smoothstep(275.,618.,-p.y)*.82);
    #else
      vec3 water=mix(sea,sky,.16+.43*pow(1.-incidence,9.));
      return water*(.74+wave*.89)+vec3(1.6,1.51,1.31)*sparkle;
    #endif
  }
`

/** Reflect the same geometry the camera sees, including moving vehicle lights.
 * The shutter already samples separate times. Each pass only integrates its
 * own fraction of the interval, keeping long trails continuous. */
export function reflectingWater(scene: T.Scene, kind: 'pool' | 'river' | 'calm' | 'sea' | 'coast') {
  const size = kind === 'pool' ? 54 : kind === 'calm' ? 144 : kind === 'river' ? 2530 : 1260
  const water = new Reflector(new T.PlaneGeometry(size, size), {
    textureWidth: 896,
    textureHeight: 608,
    multisample: 0,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
        time: { value: 0 },
        interval: { value: 0 },
      },
      vertexShader: /*glsl*/ `
        uniform mat4 textureMatrix;
        varying vec4 screen;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          screen=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }
      `,
      fragmentShader: /*glsl*/ `
        uniform sampler2D tDiffuse;
        uniform float time,interval;
        varying vec4 screen;
        varying vec3 world;
        ${noiseField}
        ${{ pool, river, calm, sea, coast: '#define HEADLAND\n' + sea }[kind]}
        void main(){
          float incidence=clamp(normalize(cameraPosition-world).y,0.,1.);
          vec3 light=shadeWater(world.xz,screen.xy/screen.w,incidence);
          gl_FragColor=vec4(light,1.);
          #include <colorspace_fragment>
        }
      `,
    },
  })
  water.rotation.x = -Math.PI / 2
  scene.add(water)
  const uniforms = (water.material as T.ShaderMaterial).uniforms
  const clock: WaterTime = { time: uniforms.time!, interval: uniforms.interval! }
  return {
    clock,
    setTime(seconds: number) {
      clock.time.value = seconds
    },
    setExposure(seconds: number, samples: number) {
      clock.interval.value = seconds / samples
    },
    dispose() {
      water.dispose()
    },
  }
}
