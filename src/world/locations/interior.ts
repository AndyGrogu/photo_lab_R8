import * as T from 'three'
import { paint, randomSequence } from '../sets/common'
import { box, finish, matte } from '../sets/field'
import { panel, plane } from './stage'

/** A framed print with an off-white mount and a narrow wooden return.
 * Use real thickness so the frame still reads from the side. */
export function framed(
  parent: T.Object3D,
  image: T.Texture,
  width: number,
  height: number,
  position: [number, number, number],
  yaw: number,
  tilt = 0,
) {
  const frame = new T.Group()
  frame.position.set(...position)
  frame.rotation.set(tilt, yaw, 0, 'YXZ')
  parent.add(frame)
  box(frame, matte(0x684531), [width + 0.107, height + 0.107, 0.036], [0, 0, -0.021])
  box(frame, matte(0xfff6df), [width + 0.066, height + 0.066, 0.012], [0, 0, -0.004])
  panel(frame, new T.MeshStandardMaterial({ map: image }), width, height, [0, 0, 0.004])
  finish(frame)
  // These prints sit flush with the walls. They must follow the wall's
  // shadow policy, or the studio key projects them across the floor.
  for (const part of frame.children) part.castShadow = false
}

/** Bent strokes follow the grain of the oak. One repeat spans two metres.
 * The plank joints on the floor are offset from one strip to the next. */
export function oak(colour: number, floor = false) {
  const r = randomSequence(447)
  const map = paint(768, 768, (c) => {
    c.fillStyle = '#fff8e9'
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 3900; i++) {
      const x = r() * 768,
        y = r() * 768
      const slope = 1.9 * Math.sin(0.1 * y)
      c.strokeStyle = i % 4 ? '#65300b19' : '#fffadb49'
      c.lineWidth = 0.36 + r() * 1.15
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 38, y + slope, x + 83, y - slope * 1.57, x + 126, y + 0.7)
      c.stroke()
    }
    if (!floor) return
    for (let j = 0; j < 10; j++) {
      const y = j * 76.8
      c.fillStyle = 'rgba(104,61,33,' + r() * 0.24 + ')'
      c.fillRect(0, y, 768, 76.8)
      const x = (j % 3) * 256 + r() * 87
      c.fillStyle = '#3e271d72'
      c.fillRect(0, y, 768, 1.2)
      c.fillRect(x, y, 1.2, 76.8)
      c.fillStyle = '#fffde2a3'
      c.fillRect(0, y + 1.3, 768, 1.3)
      c.fillRect(x + 1.3, y, 1.1, 76.8)
    }
  })
  map.anisotropy = 4
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({
    map,
    color: colour,
    bumpMap: map,
    bumpScale: floor ? 0.0021 : 0.0006,
    roughness: floor ? 0.71 : 0.54,
  })
}

export function boards(scene: T.Scene, colour: number) {
  const wood = oak(colour, true)
  wood.map!.repeat.set(8, 8)
  const ground = plane(scene, wood, 16, 16, [0, 0, -3])
  ground.rotation.z = Math.PI / 2
}
