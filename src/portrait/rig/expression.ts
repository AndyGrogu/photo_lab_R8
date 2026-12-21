import {
  BufferAttribute,
  Color,
  Vector3,
  Vector4,
  type Bone,
  type MeshStandardMaterial,
  type SkinnedMesh,
} from 'three'
import { smileAt } from './reaction'
import { eyesClosed, type LocationId, type Pose } from '../types'

interface PortraitStyle {
  lip: number
  cheek: number
  liner: number
  smile: number
  laugh: number
}

// Tint the skin and lips inside the lighting pass. Window light, a sodium
// lamp and open shade should read differently even with the same makeup.
const palette: Record<LocationId, PortraitStyle> = {
  yuyuantan: { lip: 0xec7381, cheek: 0.28, liner: 0.33, smile: 1.09, laugh: 0.94 },
  'summer-palace': { lip: 0xb92f3a, cheek: 0.12, liner: 0.5, smile: 0.83, laugh: 0.8 },
  ditan: { lip: 0xad4831, cheek: 0.19, liner: 0.54, smile: 0.92, laugh: 0.87 },
  'palace-snow': { lip: 0xcf3246, cheek: 0.32, liner: 0.39, smile: 1.0, laugh: 0.96 },
  beidaihe: { lip: 0xc95d5b, cheek: 0.14, liner: 0.57, smile: 0.87, laugh: 0.82 },
  'gallery-798': { lip: 0x993238, cheek: 0.1, liner: 0.68, smile: 0.78, laugh: 0.82 },
  sanlitun: { lip: 0x9a2557, cheek: 0.17, liner: 0.95, smile: 0.94, laugh: 0.99 },
  'hutong-cafe': { lip: 0xcd6158, cheek: 0.17, liner: 0.39, smile: 0.86, laugh: 0.79 },
  orchard: { lip: 0xef7961, cheek: 0.29, liner: 0.24, smile: 1.11, laugh: 1.0 },
  'book-aisle': { lip: 0xe17073, cheek: 0.22, liner: 0.34, smile: 1.06, laugh: 0.91 },
  'sunset-court': { lip: 0xe87054, cheek: 0.23, liner: 0.18, smile: 1.12, laugh: 1.04 },
  atelier: { lip: 0x9d3040, cheek: 0.12, liner: 0.77, smile: 0.8, laugh: 0.78 },
}

// The exported smile, laugh and closed lids all lift the mouth corners.
// Share that movement across the channels instead of summing full poses.
const smiles: Partial<Record<Pose['expression'], number>> = {
  smile: 1,
  wink: 0.78,
  smirk: 0.33,
  bliss: 0.83,
  spark: 0.36,
  surprise: 0.21,
  glance: 0.46,
}
export function expressionWeights(id: LocationId, pose: Pose) {
  const style = palette[id]
  const timed = pose.moment !== undefined ? smileAt(pose.moment) : undefined
  const mood = timed ? 'calm' : pose.expression
  const smile = timed?.smile ?? smiles[mood] ?? 0
  const laugh = timed?.laugh ?? (mood === 'spark' ? 0.79 : Number(mood === 'laugh'))
  return {
    smile: smile * style.smile,
    laugh: laugh * style.laugh,
    curious: mood === 'surprise' ? 0.48 : Number(mood === 'curious'),
    serene: Number(eyesClosed(mood)),
    wink: Number(mood === 'wink'),
    smirk: Number(mood === 'smirk'),
    surprise: Number(mood === 'surprise'),
    pout: Number(mood === 'pout'),
    puff: Number(mood === 'puff'),
    cool: Number(mood === 'cool'),
    glance: Number(mood === 'glance'),
    focused: Number(mood === 'focused'),
  }
}

// The original model is a single textured surface. Work in its undistorted
// millimetre coordinates so the makeup follows the active blend shapes.
// The eyes belong to different UV islands. Use the local UV derivative on
// each triangle, fading the offset out before it can pull on the eye corners.
const makeup = /* glsl */ `
  #include <map_fragment>
  vec3 p = sitterPosition;
  float ax = abs(p.x);
  float glimmer = 0.;
  float gloss = 0.;
  float closedLid = 0.;
  float smile = sitterMood.x;
  float laugh = sitterMood.y;
  float shut = max(sitterMood.z, p.x > 0. ? sitterDetail.x : 0.);
  float halfSmile = sitterDetail.y * smoothstep(-14.,24.,p.x);
  smile += .48 * halfSmile;
  float surprise = sitterDetail.z;
  float intent = sitterDetail.w;
  float puff = sitterAccent.x;
  float cool = sitterAccent.y;
  float glance = sitterAccent.z;
  float profile = 1.-smoothstep(.06,.62,sitterView.z);
  float curious = sitterMood.w;
  vec3 lipColour = sitterTint.rgb;
  float blush = sitterTint.a;

  // The scan includes a painted white base under the neck. The articulated
  // shoulders overlap its narrower neck section, including in profile.
  if (p.y < 1396. || (p.y < 1411. && ax > 60. && p.z < 13.)) discard;
  // Use the shoulder albedo, sky occlusion and finish through the overlap
  // (see fitting.complexion). Leave the darker original bob intact.
  float height = (p.y-1375.)/44.;
  float sky = 1.-.052*exp(-height*height)*(1.-smoothstep(40.,102.,ax));
  vec3 throat = vec3(.86316,.521,.40198)*sky;
  float neckBlend = (1.-smoothstep(1423.,1468.,p.y))*smoothstep(.06,.24,diffuseColor.r);
  // The underside of the jaw occludes the upper throat, even with fill.
  float underJaw = smoothstep(1412.,1450.,p.y)*(1.-smoothstep(1451.,1478.,p.y))
                 * smoothstep(-22.,26.,p.z)*(1.-smoothstep(51.,82.,p.z));
  diffuseColor.rgb = mix(diffuseColor.rgb,throat,neckBlend)
                   * (1.-vec3(.17,.21,.23)*underJaw);

  // Fine lines follow the underlying crown where the new gathered tresses
  // meet the original scan. Attenuate sub-pixel strands on distant portraits.
  float hair = (1.-smoothstep(.031,.115,diffuseColor.r))*smoothstep(1406.,1412.,p.y)
    * max(max(smoothstep(50.,59.,ax),smoothstep(1592.,1611.,p.y)),1.-smoothstep(62.,83.,p.z));
  float flow = atan(p.x,p.z-20.) + sign(p.x)*.17*smoothstep(1510.,1650.,p.y);
  float fine = flow*362. + 2.7*sin(.034*p.y + flow*6.);
  float fibre = .097*sin(fine)*(1.-smoothstep(.5,3.8,fwidth(fine)));
  float sheen = .76 + fibre + .062*sin(57.*flow+.013*p.y) + .056*sin(124.*flow);
  diffuseColor.rgb = mix(diffuseColor.rgb, sitterHair*sheen, hair*.87);

  if (sitterGathered>.5 && p.y<1530. && p.z<84.) {
    // A gathered nape has a gently uneven hairline below the occiput.
    float back = 1.-smoothstep(-52.,-12.,p.z);
    float edge = 1459. + 33.*smoothstep(-51.,35.,p.z)
      + back * (2.8*cos(.112*p.x) + .75*sin(.61*p.x) + .42*sin(1.69*p.x));
    float nape = (1.-smoothstep(edge-10.,edge,p.y))*(1.-smoothstep(45.,75.,p.z));
    vec3 neckTone = mix(throat,vec3(.62,.32,.21),smoothstep(1418.,1464.,p.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,neckTone,nape);
    neckBlend=max(neckBlend,nape);
  }
  mat2 faceAxes = mat2(dFdx(p.xy),dFdy(p.xy));
  vec2 gradX = dFdx(vMapUv), gradY = dFdy(vMapUv);
  if (p.z > 86. && abs(determinant(faceAxes)) > 0.000001) {
    mat2 uvAt = mat2(gradX,gradY)*inverse(faceAxes);
    vec2 cheek = (vec2(ax,p.y)-vec2(40.,1531.))/vec2(17.,13.);
    float warmth = exp(-dot(cheek,cheek))*(blush+.035*smile+.075*laugh+.095*puff+.04*shut*smile);

    vec2 rel = vec2(ax-33.,p.y-1559.5);
    if (abs(rel.x) < 23. && abs(rel.y) < 18.) {
      float outer = smoothstep(-9.,16.,rel.x);
      float w = 1.-smoothstep(10.,17.7,abs(rel.x));
      float h = 1.-smoothstep(5.5,12.5,abs(rel.y));
      vec2 turn = p.x > 0. ? sitterGaze.xy : sitterGaze.zw;
      // At grazing angles, keep the visible iris inside the narrowing lid.
      vec2 iris = sin(turn)*vec2(13.,9.5);
      iris.x *= (1.+.2*glance)*(1.-.21*profile);
      iris.y -= .34*glance;
      float lower = max(-turn.y,0.);
      // Cheek and lower lid already rise together on the actual mesh.
      // Avoid closing the eye again in the projected iris, especially when
      // following a camera just below the eye line during a laugh.
      float open = 1.-.018*smile+.043*laugh+.06*curious-.28*lower+.079*surprise-.20*intent
                    -.064*halfSmile-.095*cool+.036*puff-.068*glance;
      float scale = open*(1.-.78*shut);
      float rise = .23*smile+.44*laugh+.6*iris.y;
      float pivot = mix(rise,-3.45,shut);
      vec2 offset = vec2(-iris.x * (1.-smoothstep(6.5,14.3,abs(rel.x))),
                        (rel.y-pivot)/max(scale,.3)-rel.y);
      offset.y = clamp(offset.y,-6.6,6.6);
      vec2 uv = vMapUv+uvAt*offset*w*h;
      vec3 live = textureGrad(map,uv,gradX,gradY).rgb;

      // A resting eyelid dips in the middle. Cheek lift on a closed-eye
      // smile raises the centre and the outer lashes with it.
      float happy = sitterMood.z*smoothstep(.1,.49,sitterMood.x);
      float lash = mix(-3.85+.0105*rel.x*rel.x+.096*rel.x,
                       -.96-.0168*rel.x*rel.x+.052*rel.x+.84*smoothstep(10.,16.,rel.x),happy);
      float lid = rel.y-lash;
      float sweep = 1.-smoothstep(12.,17.,abs(rel.x));
      float crease = exp(-.34*(lid-4.6)*(lid-4.6))*sweep;
      float lashWidth = .88+.83*outer+.47*exp(-.025*rel.x*rel.x)+happy*(.58+.65*outer);
      float lashes = (1.-smoothstep(.15,lashWidth,abs(lid)))*sweep;
      float lashCurve = rel.x+lid*(.27+.18*outer);
      float ends = pow(abs(cos(1.95*lashCurve+.44*sin(rel.x))),8.)
                * exp(-.51*(lid+1.7)*(lid+1.7))*sweep*outer;
      float shadowLid = exp(-.052*(lid-2.9)*(lid-2.9))*sweep;
      vec3 skin = mix(vec3(.78,.43,.325),vec3(.825,.52,.404),smoothstep(-5.,8.,lid));
      skin *= 1.-.084*crease-.24*exp(-.16*lid*lid)*sweep-(.28+.36*happy)*ends;
      skin *= 1.-vec3(.04,.12,.13)*shadowLid;
      // Taper the lash band towards the tear duct. A soft fold above
      // and the raised lower lid break up the otherwise flat closed eye.
      float fold = exp(-.41*pow(abs(lid-4.6+.008*rel.x*rel.x),2.))*sweep;
      float lowerLid = exp(-.25*(lid+3.5)*(lid+3.5))*sweep;
      float fringe = smoothstep(-.28,.85,cos(1.57*rel.x+.81*lid+.32*sin(rel.x)))
                   *exp(-.44*(lid+2.2)*(lid+2.2))*outer*sweep;
      skin *= 1.+happy*(.10*lowerLid-.28*fold-.67*fringe-.084*shadowLid);
      lashes *= mix(1.,mix(.38,1.,smoothstep(-16.,3.,rel.x)),happy);
      skin = mix(skin,vec3(.043,.014,.009),.94*lashes);
      float closure = smoothstep(.31,.92,shut);
      float mask = (1.-smoothstep(13.8,19.5,abs(rel.x)))*(1.-smoothstep(5.8,11.,abs(rel.y)));
      closedLid = closure*mask;
      diffuseColor.rgb = mix(live,skin,closedLid);
      // Pigment on the upper lid and the outer third, under the brow.
      float line = mix(4.65-.024*rel.x*rel.x,lash,shut);
      float height = rel.y-(line*mix(open,1.,shut)+rise*(1.-shut));
      float wing = (1.-smoothstep(.1,1.15,abs(height)))*smoothstep(-9.,8.,rel.x)
                     * (1.-smoothstep(12.5,17.,rel.x));
      float shadow = exp(-.047*(height-2.6)*(height-2.6))*outer*sweep;
      diffuseColor.rgb *= 1.-sitterLiner*(vec3(.18,.34,.34)*shadow+.72*wing);
      vec2 pupil = vec2(rel.x*sign(p.x)-iris.x,(rel.y-rise)/open);
      float catchlight = 1.-smoothstep(.22,.99,length(pupil-vec2(-1.42,1.6)));
      float bounce = 1.-smoothstep(.13,.70,length(pupil-vec2(1.67,-1.24)));
      glimmer = (.63*catchlight+.13*bounce)*(1.-shut)*w*h*(1.-.58*profile);
    }

    diffuseColor.rgb *= 1.+vec3(.16,-.38,-.17)*warmth;

    if (ax < 31. && abs(p.y-1491.5) < 16.) {
      // Part the lips along the vermilion seam. Surprise opens the centre
      // more than a laugh, keeping the corners attached to the cheeks.
      float arch = max(0.,1.-(ax*ax)/535.);
      float oval = sqrt(max(0.,1.-ax*ax/298.));
      float opening = (laugh+.065*smile+.155*curious)*sqrt(arch)
                    + (surprise*1.21+cool*.22)*oval;
      // As the view becomes tangential the near lip covers the back
      // of the mouth. Leave only a fine seam at the silhouette.
      opening *= 1.-.76*profile;
      float dy = p.y-1491.55+.70*smoothstep(7.,24.,ax);
      float top = 2.66*opening-.36*surprise*exp(-.15*ax*ax);
      float bottom = -3.46*opening-.18*surprise*oval;
      vec3 lips = diffuseColor.rgb;
      float chroma = 1. - lips.g / max(lips.r,.012);
      float tint = smoothstep(.38,.68,chroma)*(1.-smoothstep(20.5,28.,ax))
                  * (1.-smoothstep(6.,12.,abs(dy)));
      vec3 pigment = lipColour*(.45+.78*lips.r);
      lips = mix(lips,pigment,.56*tint);
      // The tongue sits farther behind the lip than the dental arch, so
      // each shifts by a different amount in a three-quarter view.
      vec2 slope = sitterView.xy / max(.35,sitterView.z);
      vec2 toothPos = vec2(p.x,dy) - slope*3.2;
      float tx = abs(toothPos.x);
      float dark = smoothstep(8.,21.,tx);
      float index = .106*tx+.00128*tx*tx;
      float edge = min(fract(index),1.-fract(index));
      float seam = 1.-smoothstep(.008,.11,edge);
      float cut = 1.-smoothstep(.015,.24,edge);
      float side = smoothstep(6.,12.,tx);
      float incisor = .31*cut+.16*side+.0028*tx*tx;
      float tooth = smoothstep(-.25,.40,toothPos.y+2.02*laugh+.10*surprise-incisor);
      vec3 enamel = vec3(.693,.62,.541)*(1.-.65*dark-.158*seam-.038*cut-.13*surprise);
      enamel *= .72+.28*smoothstep(0.,1.85,top-dy);
      // Recess the tongue behind the lower lip. Even from above it can
      // catch light only along a narrow band near the bottom of the opening.
      vec2 tonguePos = vec2(p.x,dy)-slope*6.4;
      float ridge = tonguePos.y+3.49+.013*tonguePos.x*tonguePos.x;
      float tongue = (1.-smoothstep(-.64,.61,ridge))*(1.-smoothstep(.48,1.64,dy-bottom))
                   *smoothstep(.25,.86,surprise)*(1.-profile);
      vec3 rose = vec3(.246,.044,.055)*(1.-.12*exp(-.22*tonguePos.x*tonguePos.x));
      vec3 mouth = mix(vec3(.085,.013,.021),rose,tongue);
      float visible = smoothstep(.18,.53,opening)*smoothstep(.12,.62,sitterView.z);
      mouth = mix(mouth,enamel,tooth*visible);
      float rim = min(dy-bottom,top-dy);
      mouth *= .69+.31*smoothstep(.0,1.16,rim);
      float feather = max(.38, .56*fwidth(rim));
      float inside = smoothstep(-feather,feather,rim)*smoothstep(.015,.14,opening);
      diffuseColor.rgb = mix(lips,mouth,inside);
      gloss = tint*(1.-inside);
    }
  }
`

// Relative morphs in the scan's bind space. Masking the exported lid and
// smile displacements preserves the artist's eyelid and cheek topology.
function addExpressions(skin: SkinnedMesh) {
  const g = skin.geometry
  const ids = skin.morphTargetDictionary!
  const base = g.getAttribute('position')
  const positions = g.morphAttributes.position!
  const normals = g.morphAttributes.normal!
  const lid = positions[ids.serene!]!,
    grin = positions[ids.smile!]!
  const mask = (n: number) => Math.exp(-n * n)
  const mm = 1 / 1680
  for (const key of ['wink', 'smirk', 'surprise', 'pout', 'focused', 'puff', 'cool', 'glance']) {
    const delta = new BufferAttribute(new Float32Array(base.count * 3), 3)
    const normal = new BufferAttribute(new Float32Array(base.count * 3), 3)
    const move = (index: number, dx: number, dy: number, dz: number) =>
      delta.setXYZ(index, dx * mm, dy * mm, dz * mm)
    for (let i = 0; i < base.count; i++) {
      const x = base.getX(i) * 1680,
        y = base.getY(i) * 1680,
        z = base.getZ(i) * 1680
      const edge = key === 'puff' ? 44 : 80
      if (z < edge || y < 1420 || y > 1620) continue
      const front = Math.min(1, (z - edge) / (key === 'puff' ? 32 : 13))
      const mouth = mask(x / 27) * mask((y - 1492) / 14) * front
      const eye = mask((Math.abs(x) - 31) / 21) * mask((y - 1580) / 11) * front
      if (key === 'wink' || key === 'smirk') {
        const source = key === 'wink' ? lid : grin
        const factor = Math.tanh(x / 13) * 0.5 + 0.5
        const weight = key === 'wink' ? factor * mask((y - 1559) / 30) : 0.53 * factor
        const lift = key === 'smirk' ? mm * 1.15 * eye * factor : 0
        const n = normals[ids[key === 'wink' ? 'serene' : 'smile']!]!
        delta.setXYZ(
          i,
          source.getX(i) * weight,
          source.getY(i) * weight + lift,
          source.getZ(i) * weight,
        )
        normal.setXYZ(i, n.getX(i) * weight, n.getY(i) * weight, n.getZ(i) * weight)
      } else if (key === 'pout') {
        move(i, -0.45 * x * mouth, (1.24 + 0.23 * (y - 1492)) * mouth, 6.8 * mouth)
      } else if (key === 'puff') {
        const cheek =
          mask((Math.abs(x) - 51) / 26) * mask((y - 1514) / 28) * front * front * (3 - 2 * front)
        move(
          i,
          7.6 * Math.sign(x) * cheek - 0.355 * x * mouth,
          1.1 * cheek + 0.86 * mouth,
          8 * cheek + 5 * mouth,
        )
      } else if (key === 'cool') {
        move(
          i,
          -0.05 * x * mouth,
          0.69 * eye * Math.tanh(x / 12) + 0.63 * mouth * Math.tanh((y - 1492) / 3),
          1.36 * mouth,
        )
      } else if (key === 'glance') {
        const corner = mask((Math.abs(x) - 18) / 10) * mouth
        move(i, -0.78 * mouth, 0.56 * eye + 0.88 * corner * Math.tanh(x / 15), 0.74 * mouth)
      } else if (key === 'surprise') {
        const jaw = mask(x / 41) * mask((y - 1465) / 32) * front
        move(
          i,
          -0.11 * x * mouth,
          1.54 * eye - 2.84 * jaw + 1.52 * mouth * Math.tanh((y - 1492) / 5),
          0.94 * mouth - jaw,
        )
      } else {
        move(
          i,
          -3 * Math.sign(x) * eye,
          -3.6 * eye - 1.8 * mouth * mask((Math.abs(x) - 19) / 10),
          eye,
        )
      }
    }
    ids[key] = positions.length
    positions.push(delta)
    normals.push(normal)
    skin.morphTargetInfluences!.push(0)
  }
}

export function animateFace(
  skin: SkinnedMesh,
  material: MeshStandardMaterial,
  bones: Record<string, Bone>,
  id: LocationId,
  hairTint: Color,
) {
  const style = palette[id]
  const tint = new Color(style.lip)
  const gaze = new Vector4()
  const expression = new Vector4()
  addExpressions(skin)
  const detail = new Vector4()
  const accent = new Vector3()
  const sight = new Vector3()
  const ids = skin.morphTargetDictionary!
  const amounts = skin.morphTargetInfluences!
  skin.onBeforeRender = (_renderer, _scene, camera) => {
    const left = bones.eyeL!.rotation
    const right = bones.eyeR!.rotation
    gaze.set(left.y, -left.x, right.y, -right.x)
    camera.getWorldPosition(sight)
    // Express the viewing ray at the lips in the head's bind space.
    bones.head!.worldToLocal(sight).multiplyScalar(1680)
    sight.y += 32
    sight.z -= 96
    sight.normalize()
    accent.set(amounts[ids.puff!]!, amounts[ids.cool!]!, amounts[ids.glance!]!)
    detail.set(
      amounts[ids.wink!]!,
      amounts[ids.smirk!]!,
      amounts[ids.surprise!]!,
      amounts[ids.focused!]!,
    )
    expression.set(
      amounts[ids.smile!]!,
      amounts[ids.laugh!]!,
      amounts[ids.serene!]!,
      amounts[ids.curious!]!,
    )
  }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.sitterGaze = { value: gaze }
    shader.uniforms.sitterDetail = { value: detail }
    shader.uniforms.sitterAccent = { value: accent }
    shader.uniforms.sitterView = { value: sight }
    shader.uniforms.sitterMood = { value: expression }
    shader.uniforms.sitterTint = { value: new Vector4(tint.r, tint.g, tint.b, style.cheek) }
    shader.uniforms.sitterHair = { value: hairTint }
    shader.uniforms.sitterGathered = { value: Number(id !== 'gallery-798') }
    shader.uniforms.sitterLiner = { value: style.liner }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 sitterPosition;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsitterPosition = position * 1680.0;',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 sitterPosition;
        uniform vec4 sitterGaze;
        uniform vec4 sitterMood;
        uniform vec4 sitterDetail;
        uniform vec3 sitterAccent;
        uniform vec3 sitterView;
        uniform vec4 sitterTint;
        uniform float sitterLiner;
        uniform vec3 sitterHair;
        uniform float sitterGathered;`,
      )
      .replace('#include <map_fragment>', makeup)
      .replace(
        '#include <normal_fragment_maps>',
        'vec3 naturalNormal = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal,naturalNormal,max(closedLid,neckBlend)));',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(mix(roughnessFactor,.38,gloss*.55),.88,closedLid),.89,neckBlend);',
      )
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight += vec3(glimmer);\n#include <opaque_fragment>',
      )
  }
}
