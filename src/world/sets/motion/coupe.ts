import * as T from 'three'
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, modelMesh, paint, tau } from '../common'

type Body = T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>

/** A single draw for a machined wheel face, placed over the stationary spokes in the GLB. */
function rim() {
  const parts: T.BufferGeometry[] = []
  function add(geometry: T.BufferGeometry, hex: number) {
    const color = new T.Color(hex)
    const count = geometry.getAttribute('position').count
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
    for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b)
    geometry.setAttribute('color', colors)
    parts.push(geometry)
  }
  add(new T.CylinderGeometry(0.27, 0.27, 0.013, 48).rotateX(Math.PI / 2), 0x171922)
  add(new T.TorusGeometry(0.253, 0.007, 6, 48), 0x959da3)
  add(new T.TorusGeometry(0.268, 0.01, 6, 48), 0x25272e)
  add(new T.CylinderGeometry(0.058, 0.063, 0.037, 24).rotateX(Math.PI / 2), 0x41434a)
  add(new T.CylinderGeometry(0.031, 0.031, 0.04, 24).rotateX(Math.PI / 2), 0xb2b6b8)
  for (let i = 0; i < 9; i++) {
    const spoke = new T.BoxGeometry(0.022, 0.211, 0.016)
    spoke
      .rotateZ(0.15)
      .translate(0, 0.151, 0.011)
      .rotateZ((tau * i) / 9)
    add(spoke, 0x777c87)
  }
  return mergeGeometries(parts)
}

function numberPlate(car: T.Group, body: Body) {
  const map = paint(384, 384, (ctx) => {
    ctx.beginPath()
    ctx.arc(192, 192, 186, 0, tau)
    ctx.fillStyle = '#fcf9ef'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(192, 192, 171, 0, tau)
    ctx.strokeStyle = '#13202d'
    ctx.lineWidth = 7
    ctx.stroke()
    ctx.fillStyle = '#162231'
    ctx.textAlign = 'center'
    ctx.font = 'italic 900 209px Arial'
    ctx.fillText('08', 183, 266)
  })
  const material = new T.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    roughness: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
  for (const side of [-1, 1]) {
    const geometry = new DecalGeometry(
      body,
      new T.Vector3(0.07, 0.566, 0.94 * side),
      new T.Euler(0, side > 0 ? 0 : Math.PI, 0),
      new T.Vector3(0.49, 0.49, 0.43),
    )
    mesh(car, geometry, material, [0, 0, 0])
  }
}

/** The reflected car projects onto y=0 in the eye's direction. This lets its
 * reflection move across the wet road without rendering the entire world twice. */
function reflection(body: Body) {
  const mirrored = new T.Mesh(
    body.geometry,
    new T.ShaderMaterial({
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: { paintMap: { value: body.material.map } },
      vertexShader: `
      varying vec2 vUv;
      varying float vHeight;
      void main(){
        vUv=uv;
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vHeight=p.y;
        p.y=-p.y;
        float t=(cameraPosition.y-.004)/(cameraPosition.y-p.y);
        vec3 floorPoint=mix(cameraPosition,p,t);
        gl_Position=projectionMatrix*viewMatrix*vec4(floorPoint,1.);
      }`,
      fragmentShader: `
      uniform sampler2D paintMap;
      varying vec2 vUv;
      varying float vHeight;
      void main(){
        vec2 offset=vec2(sin(gl_FragCoord.y*1.53)*.0018,0.);
        vec3 paint=texture2D(paintMap,vUv+offset,2.).rgb;
        gl_FragColor=vec4(paint*vec3(.31,.31,.44),.62-.33*vHeight);
        #include <colorspace_fragment>
      }`,
    }),
  )
  mirrored.renderOrder = -1
  body.add(mirrored)
}

export function finishCar(car: T.Group, evening: boolean) {
  car.updateMatrixWorld()
  const body = modelMesh(car)
  body.material.color.setRGB(1, 0.76, 0.8)
  body.material.roughness = 0.78
  if (evening) reflection(body)
  else numberPlate(car, body)

  const geometry = rim()
  const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.58, roughness: 0.42 })
  for (const x of [-1.396, 1.208])
    for (const side of [-1, 1]) {
      const wheel = mesh(car, geometry, metal, [x, 0.374, side * 0.969])
      wheel.name = 'Rotating rim'
      wheel.scale.z = side
    }
  car.traverse((node) => {
    node.castShadow = false
  })
}

export function animateCars(convoy: T.Group) {
  const wheels: T.Object3D[] = []
  convoy.traverse((node) => {
    if (node.name === 'Rotating rim') wheels.push(node)
    if ((node instanceof T.Mesh || node instanceof T.Sprite) && !node.material.depthWrite)
      node.raycast = () => {}
  })
  return (distance: number) => {
    for (const wheel of wheels) wheel.rotation.z = -distance / 0.374
  }
}
