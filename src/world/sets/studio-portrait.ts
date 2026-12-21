import * as T from 'three'
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js'
import { DEFAULT_LIGHTING, type StudioLighting } from '../lighting'
import type { World } from '../types'
import { mesh, paint, tau } from './common'
import { studioSitter } from './people'
import { studioSet } from './studio-set'

function silk(body: T.Group) {
  const cloth = paint(1024, 384, (ctx) => {
    ctx.fillStyle = '#184451'
    ctx.fillRect(0, 0, 1024, 384)
    for (let i = 0; i < 1024; i += 3) {
      ctx.fillStyle = '#e4e1db16'
      ctx.fillRect(i, 0, 1, 384)
    }
    for (let i = 0; i < 384; i += 3) {
      ctx.fillStyle = '#0a0e1c1b'
      ctx.fillRect(0, i, 1024, 1)
    }
    ctx.fillStyle = '#d7b87e'
    for (const y of [7, 12, 363, 371]) ctx.fillRect(0, y, 1024, 2)
  })
  cloth.anisotropy = 8
  const shawl = new ParametricGeometry(
    (u, v, p) => {
      const a = -u * tau,
        x = Math.sin(a),
        z = Math.cos(a)
      const front = Math.max(0, z)
      const back = Math.max(0, -z)
      const drop = (0.15 + 0.09 * front + 0.065 * back - 0.032 * x) * v ** 1.06
      const ripple =
        (0.0027 * Math.sin(11 * a + v * 5) + 0.0042 * Math.sin(4 * a - v * 11)) * (0.47 + v)
      const flare = 1 - Math.exp(-23 * drop)
      const width = 0.077 + 0.157 * flare + ripple
      const depth = 0.076 + 0.102 * flare + ripple
      p.set(
        width * x,
        1.423 + 0.004 * Math.sin(2 * a + 0.28) - drop,
        depth * Math.sign(z) * Math.abs(z) ** 0.87 - 0.008 * flare + 0.006 * Math.sin(v * 20),
      )
    },
    112,
    54,
  )
  mesh(
    body,
    shawl,
    new T.MeshStandardMaterial({ map: cloth, side: T.DoubleSide, roughness: 0.86 }),
    [0, 0, 0],
  )
}

const KEY_INTENSITY = 7.25

function spotlight(scene: T.Scene, target: T.Vector3, angle: number, intensity: number) {
  const light = new T.SpotLight(0xffffff, intensity, 0, angle, 0.76, 2)
  light.target.position.copy(target)
  scene.add(light, light.target)
  return light
}

function shadows(light: T.SpotLight) {
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  light.shadow.camera.near = 0.4
  light.shadow.camera.far = 9
  light.shadow.bias = -0.00032
  light.shadow.normalBias = 0.002
  light.shadow.radius = 0.84
  light.shadow.focus = 0.45
}

function aim(light: T.SpotLight, azimuth: number, elevation: number, distance: number) {
  light.position
    .setFromSphericalCoords(
      distance,
      T.MathUtils.degToRad(90 - elevation),
      T.MathUtils.degToRad(azimuth),
    )
    .add(light.target.position)
}

// Locate a small softbox reflection on the corneal surface. The half-vector
// changes with both the camera and the source, including when arcing sideways.
function catchlights(scene: T.Scene, eyes: T.Vector3[], light: T.SpotLight, radius: number) {
  const source = new T.SphereGeometry(radius, 14, 9)
  const glints = eyes.map((eye) => {
    const reflection = new T.MeshBasicMaterial({ transparent: true, depthWrite: false })
    const glint = mesh(scene, source, reflection, eye.toArray())
    glint.raycast = () => {}
    glint.scale.set(0.91, 1, 0.48)
    return { eye, glint, reflection }
  })
  const half = new T.Vector3(),
    ray = new T.Vector3()
  return (view: T.Vector3) => {
    glints.forEach(({ eye, glint, reflection }) => {
      ray.subVectors(light.position, eye).normalize()
      half.subVectors(view, eye).normalize().add(ray).normalize()
      glint.position.copy(eye)
      glint.position.x += half.x * 0.0064
      glint.position.y += half.y * 0.0052
      glint.position.z += 0.00046
      reflection.opacity =
        T.MathUtils.smoothstep(half.z, 0.56, 0.82) * Math.sqrt(light.intensity / KEY_INTENSITY)
      glint.updateMatrixWorld()
    })
  }
}

export function lightingRig(scene: T.Scene, left: T.Vector3, right: T.Vector3) {
  const target = left.clone().lerp(right, 0.5)
  const key = spotlight(scene, target, 0.91, KEY_INTENSITY)
  const fill = spotlight(scene, target, 0.98, 0)
  const rim = spotlight(scene, target, 0.63, 0)
  aim(fill, -20, 10, 1.8)
  aim(rim, -145, 20, 1.5)
  shadows(key)
  shadows(rim)
  scene.add(new T.AmbientLight(0xffffff, 0.145))
  const primary = catchlights(scene, [left, right], key, 0.00118)
  const bounce = catchlights(scene, [left, right], fill, 0.00078)
  scene.onBeforeRender = (_renderer, _scene, camera) => {
    primary(camera.position)
    bounce(camera.position)
  }
  // Both sources sit at the same distance. Apply the stop difference once.
  // Exposure and colour temperature are handled by the camera pipeline.
  function setLighting(s: StudioLighting) {
    aim(key, s.azimuth, s.elevation, 1.8)
    fill.intensity = key.intensity * 2 ** -s.fillStops
    rim.intensity = s.rim ? 8.4 : 0
  }
  setLighting(DEFAULT_LIGHTING)
  return { key, fill, rim, setLighting }
}

export async function studioPortrait(): Promise<World> {
  const scene = new T.Scene()
  const { body, ...portrait } = await studioSitter(scene)
  silk(body)
  const { left, right } = portrait.eyes[0]!
  studioSet(scene)
  const { setLighting } = lightingRig(scene, left, right)
  return { scene, ...portrait, setLighting }
}
