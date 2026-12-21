import * as T from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { mesh } from '../common'
import { foxPosition, foxStride } from './fox-motion'
import { groom } from './fox-coat'

function face(head: T.Bone) {
  const muzzle = new T.Group()
  head.attach(muzzle)
  const dark = new T.MeshStandardMaterial({ color: 0x170f0c, roughness: 0.22 })
  const glass = new T.MeshStandardMaterial({ color: 0x572508, roughness: 0.14 })
  const light = new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.1, 1.95) })
  const ball = new T.SphereGeometry(1, 18, 12)
  const whiskers: number[] = []
  for (const side of [-1, 1]) {
    const eye = new T.Group()
    eye.position.set(side * 4.9, 62.8, 55.38)
    eye.rotation.y = side * 0.41
    eye.rotation.z = side * 0.23
    muzzle.add(eye)
    mesh(eye, ball, dark, [0, 0, 0]).scale.set(2.1, 1.32, 1.33)
    mesh(eye, ball, glass, [0, 0, 0.69]).scale.set(1.11, 1.17, 0.77)
    mesh(eye, ball, dark, [0, 0, 1.24]).scale.set(0.58, 0.91, 0.29)
    mesh(eye, ball, light, [-0.45, 0.48, 1.39]).scale.setScalar(0.215)
    for (let i = 0; i < 6; i++) {
      const path = new T.QuadraticBezierCurve3(
        new T.Vector3(2.7 * side, 55 + 0.28 * i, 63.6 - 0.43 * i),
        new T.Vector3(8 * side, 55 + 0.67 * i, 65.3 - 0.23 * i),
        new T.Vector3((12 + Math.sin(i)) * side, 52 + 1.3 * i, 64 - 0.56 * i),
      )
      const points = path.getPoints(6)
      for (let j = 0; j < 6; j++)
        whiskers.push(...points[j]!.toArray(), ...points[j + 1]!.toArray())
    }
  }
  const hair = new T.BufferGeometry()
  hair.setAttribute('position', new T.Float32BufferAttribute(whiskers, 3))
  muzzle.add(
    new T.LineSegments(
      hair,
      new T.LineBasicMaterial({
        color: 0xfff2cf,
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
      }),
    ),
  )
  mesh(muzzle, ball, dark, [0, 55.75, 66.16]).scale.set(2.37, 1.64, 1.12)
  muzzle.traverse((o) => {
    o.castShadow = false
  })
  return muzzle
}

/** The fox is in bind-space units (7 mm). The stride and path are both sampled
 * absolutely so a still can revisit the centre of the exposure after its end. */
export function runningFox(group: T.Group, asset: GLTF) {
  const root = asset.scene
  const fox = root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >
  groom(fox)
  const { skeleton, geometry } = fox
  const head = skeleton.getBoneByName('b_Head_05')!
  root.updateMatrixWorld()
  const muzzle = face(head)
  const paw = new T.SphereGeometry(1, 12, 8)
  const velvet = new T.MeshStandardMaterial({ color: 0x241918, roughness: 0.93 })
  for (const joint of [9, 12, 19, 23]) {
    const front = joint <= 12
    const pad = mesh(root, paw, velvet, [
      (joint === 9 || joint === 23 ? -1 : 1) * 6.95,
      2.62,
      front ? 20.85 : -30.58,
    ])
    pad.scale.set(2.87, 2.73, 4.87)
    pad.castShadow = false
    skeleton.bones[joint]!.attach(pad)
  }
  fox.receiveShadow = true
  const run = T.AnimationClip.findByName(asset.animations, 'Run')!
  const mixer = new T.AnimationMixer(root)
  mixer.clipAction(run).play()
  const times = run.tracks[0]!.times
  group.scale.setScalar(0.007)
  group.add(root)
  const vertices = geometry.getAttribute('position')
  const feet: number[] = []
  const p = new T.Vector3()
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getY(i) < 4) feet.push(i)
  }
  const subject = new T.Vector3()
  function setTime(seconds: number) {
    const track = foxPosition(seconds)
    const behind = foxPosition(seconds - 0.19)
    group.rotation.y = Math.atan2(track.x - behind.x, track.z - behind.z)
    // Retiming by key index removes a long hold between keys 16 and 17.
    const key = foxStride(seconds) * 24
    const i = Math.floor(key)
    mixer.setTime(T.MathUtils.lerp(times[i]!, times[i + 1]!, key - i))
    group.position.set(0, 0, 0)
    group.updateMatrixWorld(true)
    let lowest = 0
    for (const index of feet) lowest = Math.min(lowest, fox.getVertexPosition(index, p).y)
    root.position.y = -lowest
    // Select the visible side of the head smoothly while rounding a bend.
    const side = -T.MathUtils.clamp(Math.sin(group.rotation.y) / 0.18, -1, 1)
    muzzle.localToWorld(subject.set(4.9 * side, 62.8, 56.7))
    group.position.set(track.x - subject.x, 0, track.z - subject.z)
    subject.add(group.position)
  }
  setTime(0)
  return { subject, setTime, dispose: () => skeleton.dispose() }
}
