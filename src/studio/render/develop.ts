import { curveInput, isUserStyle, pictureStyles } from '../../camera/pictureStyles'
import {
  activeFilter,
  activeMovieFilter,
  effectiveAlo,
  type MovieSettings,
  type ResolvedCamera,
} from '../../camera'

export const fullScreen = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`

// Extended from the upstream linear-light output pass. The circle diameter
// follows src/optics/optics.ts in sensor mm. Every sample uses scene depth rather
// than the position of a 2D cutout. The aperture integrates in linear RGB.
export const development = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D tMap, tDepth;
  uniform float smoothing, hotPixels, gain, grain, seed, focus, apertureFactor, shake, saturation, contrast, softness;
  uniform vec2 clip, pixel, strip, miniature;
  uniform vec3 balance, tone, tint;
  uniform bool userStyle;
  uniform vec3 axes[6];
  uniform float curve[11];
  uniform vec4 bands;
  uniform float level, alo, clarity;
  uniform int effect, taps;
  uniform bool flipY, fused, hdrPhoto, backlight;
  uniform vec3 peakColor;
  uniform float peakThreshold;
  const vec3 LUMA=vec3(.2126,.7152,.0722);
  float random(vec2 p) {
    vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float circle(vec2 uv) {
    float depth = texture2D(tDepth,uv).r;
    float inverseZ=(1.-depth)/clip.x + depth/clip.y;
    return apertureFactor*(1.-focus*inverseZ);
  }
  vec3 sampleLight(vec2 uv){
    vec4 rgba=texture2D(tMap,uv);
    return fused?rgba.rgb/max(.00001,rgba.a):rgba.rgb;
  }
  vec3 lens(vec2 uv) {
    float coc=circle(uv);
    float radius=clamp(abs(coc),.0,52.);
    if(effect==6){
      float pos=mix(1.-uv.y,uv.x,miniature.x);
      radius=max(radius,smoothstep(.055,.47,abs(pos-miniature.y))*.011/pixel.x);
    }
    if(effect==2) radius+=softness;
    if(effect==11){
      vec2 v=uv-.5;
      radius+=softness*1.7*smoothstep(.04-.018*level,.32-.085*level,dot(v,v));
    }
    vec3 total=sampleLight(uv);
    if(radius < .51 && shake < .42) return total;
    float weight=1.;
    float angle=random(uv/pixel)*6.283185307;
    vec2 unit=vec2(cos(angle),sin(angle));
    // A spiral over the effectively circular opening.
    for(int i=0;i<64;i++){
      if(i>=taps) break;
      float f=(float(i)+.5)/float(taps);
      float d=sqrt(f)*radius;
      vec2 offset=unit*d+shake*vec2(f-.5,.33*sin(8.*f)-.28*f);
      vec2 sampleUV=uv+offset*pixel;
      float other=circle(sampleUV);
      float w = coc > .6 && other < coc-.6 ? smoothstep(d-.7,d+.4,abs(other)) : 1.;
      if(effect==6 || effect==2 || effect==11) w=1.;
      total+=sampleLight(sampleUV)*w;
      weight+=w;
      unit=mat2(-.7373689,.6754903,-.6754903,-.7373689)*unit;
    }
    return total/weight;
  }
  vec3 srgb(vec3 c){
    c=clamp(c,0.,1.);
    return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  }
  // Approximate the six colour sectors in display-referred HSL. The control
  // points are shared by the live view and the saved still.
  vec3 pictureStyle(vec3 rgb) {
    float hi = max(rgb.r,max(rgb.g,rgb.b));
    float lo = min(rgb.r,min(rgb.g,rgb.b));
    float delta = hi-lo;
    if (delta > 0.00001) {
      float h = hi==rgb.r ? (rgb.g-rgb.b)/delta :
                hi==rgb.g ? 2.+(rgb.b-rgb.r)/delta : 4.+(rgb.r-rgb.g)/delta;
      h = mod(h,6.);
      int sector = int(h);
      vec3 adjustment = mix(axes[sector], axes[(sector+1)%6], fract(h));
      float lum = (hi+lo)*.5;
      float sat = delta / (1.-abs(2.*lum-1.));
      h += adjustment.x/60.;
      lum = clamp(lum+adjustment.z*.01*sat*(1.-abs(2.*lum-1.)),0.,1.);
      sat = clamp(sat*(1.+adjustment.y*.01),0.,1.);
      vec3 primary = clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);
      rgb = lum+(primary-.5)*sat*(1.-abs(2.*lum-1.));
    }
    // Piecewise linear master tone curve through the eleven published points.
    const float x[11] = float[11](${curveInput.map((n) => n.toFixed(1)).join(',')});
    vec3 result = vec3(curve[0]);
    for (int i=1; i<11; i++) {
      vec3 weight = clamp((rgb*255.-x[i-1])/(x[i]-x[i-1]),0.,1.);
      result += (curve[i]-curve[i-1])*weight;
    }
    return result/255.;
  }
  // A small Kuwahara filter keeps edges between differently colored
  // strokes. Share the four cardinal samples between the quadrants.
  void stroke(vec3 a,vec3 b,vec3 c,vec3 d,inout float best,inout vec3 paint){
    vec3 mean=(a+b+c+d)*.25;
    float spread=dot((a*a+b*b+c*c+d*d)*.25-mean*mean,LUMA);
    if(spread<best){
      best=spread;
      paint=mean;
    }
  }
  vec3 oil(vec2 uv, vec3 center) {
    vec2 d=pixel*clamp((.0016+.0006*level)/pixel.x,1.,10.);
    vec3 n=sampleLight(uv+vec2(0.,d.y)), s=sampleLight(uv-vec2(0.,d.y));
    vec3 e=sampleLight(uv+vec2(d.x,0.)), w=sampleLight(uv-vec2(d.x,0.));
    vec3 paint=center;
    float best=65504.;
    stroke(center,n,e,sampleLight(uv+d),best,paint);
    stroke(center,n,w,sampleLight(uv+vec2(-d.x,d.y)),best,paint);
    stroke(center,s,w,sampleLight(uv-d),best,paint);
    stroke(center,s,e,sampleLight(uv+vec2(d.x,-d.y)),best,paint);
    return paint;
  }
  void main(){
    vec2 uv=vec2(vUv.x,flipY?1.-(strip.x+vUv.y*strip.y):vUv.y);
    vec2 location=uv/pixel;
    vec2 v=uv-.5;
    float r2=dot(v,v);
    if(effect==3)uv=.5+v*(1.+(-.38+.9*r2)*(1.+level*.45));
    if(effect==12)uv.x+=(.0016+.0009*level)*sin(10.*uv.y+.21*seed);
    vec3 center=sampleLight(uv);
    vec3 c=lens(uv);
    if(smoothing>0. && shake<.42 && abs(circle(uv))<1.){
      vec3 localMean=.25*(sampleLight(uv+vec2(pixel.x,0.))+sampleLight(uv-vec2(pixel.x,0.))+
                          sampleLight(uv+vec2(0.,pixel.y))+sampleLight(uv-vec2(0.,pixel.y)));
      c=mix(c,localMean,smoothing*(1.-smoothstep(.025,.18,length(center-localMean))));
    }
    if(clarity!=0.){
      // Local contrast uses a small neighborhood in sensor space. Keep
      // out-of-focus edges soft and leave a featureless patch unchanged.
      vec2 d=pixel*clamp(.0028/pixel.x,1.,12.);
      vec3 adjacent=.25*(sampleLight(uv+vec2(d.x,0.))+sampleLight(uv-vec2(d.x,0.))+
                         sampleLight(uv+vec2(0.,d.y))+sampleLight(uv-vec2(0.,d.y)));
      float detail=dot(center-adjacent,LUMA)/(.035+dot(center+adjacent,LUMA));
      c*=exp2(.28*clarity*detail*(1.-smoothstep(1.,4.,abs(circle(uv)))));
    }
    if(effect==2)c=mix(c,center,.36)+.065*sqrt(max(c,0.));
    if(effect==5)c*=tone*(1.-1.9*r2);
    if(effect==11)c=c*vec3(1.04,.98,1.05)+.08*sqrt(max(c,0.));
    if(effect==12){
      float line=random(vec2(floor(uv.x*780.),floor(seed*.17)));
      float scratch=step(.997-level*.0019,line)*random(vec2(uv.y,seed));
      c=c*vec3(1.04,.90,.65)*(1.-r2)*(.97+.06*random(vec2(seed,4.)))+.12*scratch;
    }
    if(effect==13)c=mix(c,vec3(.48,.38,.30),.12)*(1.-smoothstep(.08,.47,r2)*(.48+.18*level));
    vec3 side = sampleLight(uv+pixel*vec2(2.,1.));
    float edge=dot(center-side,LUMA);
    if(effect==4){
      float bands=14.-level*5.;
      c=floor(c*bands+.5)/bands-abs(edge)*.5+.026;
    }
    if(effect==10)c+=vec3(edge*1.6);
    if(effect==15){
      float sharp=1.-smoothstep(1.,4.,abs(circle(uv)));
      c=mix(c,oil(uv,center),.83*sharp)+edge*(.34+.16*level);
    }
    c*=balance*gain;
    if(bands.x!=0.) c*=bands.w+bands.x*cos(bands.y+bands.z*(.5-uv.y));
    if(backlight)c=pow(max(c,0.),vec3(.64))*1.17;
    if(hdrPhoto){
      float peak=max(max(c.r,c.g),c.b);
      c*=1.42/(1.+1.42*peak);
    }
    if(effect>=7 && effect<=10 || effect==14){
      c=c*(1.35+.06*c)/(1.+c*.9);
      if(effect==9 || effect==14)c+=edge*.88;
    }
    if(alo>0.){
      float light=dot(c,LUMA);
      float shadows=1.-smoothstep(.006,.235,light);
      float highlights=smoothstep(.72,1.60,light);
      c*=1.+alo*(shadows-.13*highlights);
    }
    float l=dot(c,LUMA);
    c=mix(vec3(l),c,saturation)*tint;
    c=(c-.18)*contrast+.18;
    float n=random(location+seed)-random(location.yx+seed+41.);
    float textureGrain=effect==1?.074:effect==14?.064+.024*level:0.;
    c+=(grain*(.18+.82*(1.-smoothstep(0.,.55,l)))+textureGrain)*n;
    if(hotPixels > 0. && random(floor(location)+17.) > .9998)
      c+=hotPixels*vec3(.55,.19,.32);
    if(effect==12 && abs(v.y)>.397)c=vec3(0.);
    vec3 outColor=srgb(c);
    if(userStyle) outColor=pictureStyle(outColor);
    if(peakThreshold > 0. && abs(edge) > peakThreshold && abs(circle(uv)) < 1.1)outColor=srgb(peakColor);
    gl_FragColor=vec4(outColor,1.);
  }
`

const filters = [
  'grainy',
  'soft',
  'fisheye',
  'watercolor',
  'toy',
  'miniature',
  'hdrStandard',
  'hdrVivid',
  'hdrBold',
  'hdrEmbossed',
  'dream',
  'old',
  'memory',
  'dramatic',
  'oil',
]

const toning = {
  off: [1, 1, 1],
  bw: [1, 1, 1],
  sepia: [1.25, 0.94, 0.64],
  blue: [0.75, 1, 1.32],
  purple: [1.16, 0.87, 1.22],
  green: [0.8, 1.1, 0.79],
} as const

export function processSettings(
  camera: ResolvedCamera,
  sceneKelvin: number,
  movie: MovieSettings | null = null,
) {
  const { mode, scn, style, wbKelvin } = camera
  const filter =
    mode === 'SCN' && (movie || scn === 'hdrBacklight')
      ? 'hdrStandard'
      : movie
        ? activeMovieFilter(camera, movie)
        : activeFilter(camera)
  const effect = filters.indexOf(filter) + 1
  const level = movie ? movie.movieFilterLevel : camera.filterLevel
  let saturation = 1,
    contrast = 1
  if (style === 'portrait') saturation = 0.93
  if (style === 'neutral' || style === 'faithful') saturation = 0.86
  if (style === 'landscape' || filter === 'miniature') saturation = 1.24
  if (style === 'neutral' || style === 'portrait') contrast = 0.93
  if (style === 'fineDetail') contrast = 1.08
  switch (filter) {
    case 'grainy':
    case 'dramatic':
      saturation = 0
      contrast = 1.25 + 0.25 * level
      break
    case 'watercolor':
      saturation = 1 + 0.28 * level
      break
    case 'oil':
      saturation = 1.38 + 0.22 * level
      contrast = 1.21 + 0.14 * level
      break
    case 'memory':
      saturation = 0.68 - 0.19 * level
      break
    case 'toy':
    case 'hdrVivid':
    case 'hdrBold':
      saturation = 1.48
      break
  }
  if (style === 'monochrome') saturation = 0
  // Relative mired difference, with a reference white calibrated per lighting setup.
  const warmth = Math.max(
    -1.45,
    Math.min(1.45, 4200 * (1 / sceneKelvin - 1 / wbKelvin + 5e-6 * camera.wbAB)),
  )
  const assist = mode === 'A+' && !movie
  const amber = assist ? camera.assistAB * 0.077 : 0
  return {
    effect,
    level,
    profile: !movie && !effect && isUserStyle(style) ? pictureStyles[style] : null,
    alo: { off: 0, low: 0.17, standard: 0.34, high: 0.58 }[effectiveAlo(camera)],
    saturation: saturation * (assist ? 1 + 0.16 * camera.assistSaturation : 1),
    contrast: contrast * (assist ? 1 + 0.07 * camera.assistContrast : 1),
    red: 2 ** (0.77 * warmth + amber),
    green: 2 ** (assist ? 0.066 * camera.assistGM : 0.026 * camera.wbGM),
    blue: 2 ** (-1.04 * warmth - amber),
    tint: toning[assist ? camera.assistMono : 'off'],
  }
}
