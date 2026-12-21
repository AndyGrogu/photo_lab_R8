import { DirectionalLight, HemisphereLight, MathUtils, SpotLight, Scene, Vector3 } from 'three'
import { setBeachDaylight } from '../../world/locations/tide'
import type { LocationId, PortraitLight } from '../types'
import { STAGE_Z } from './framing'

// In room coordinates, point from the sitter towards the window or the
// directional source. The photographer can walk around this fixed key.
const backKeys: Partial<Record<LocationId, [number, number, number]>> = {
  'hutong-cafe': [-2.1, 1.15, -2.55],
  atelier: [5.52, 2.62, -2.35],
  'book-aisle': [-0.83, 1.37, -6.27],
  'gallery-798': [-4, 4.72, -4.19],
  sanlitun: [2.73, 1.45, -2.03],
}
export function portraitLights(scene: Scene, id: LocationId) {
  const key = scene.getObjectByName('portrait-key') as DirectionalLight
  const sky = scene.getObjectByName('portrait-sky') as HemisphereLight
  const accents = scene.children.filter((c): c is DirectionalLight => c.name === 'portrait-bounce')
  const normal = key.position.clone()
  const natural = normal.clone().sub(key.target.position)
  const source = backKeys[id]
  const back = source
    ? new Vector3(...source)
    : new Vector3(natural.x, natural.y, -Math.abs(natural.z))
  const relative = back.setLength(12)
  const power = key.intensity,
    room = sky.intensity
  const lamps = accents.map((l) => l.intensity)
  // Aim a broad, feathered bounce just below the eyes. This keeps light off
  // foreground furniture behind the board as it follows the photographer.
  const board = new SpotLight(0xfff4e3, 0, 3.7, 0.92, 0.94, 2)
  board.name = 'portrait-reflector'
  scene.add(board, board.target)
  let mode: PortraitLight = 'ambient'
  function change(next: PortraitLight) {
    const rear = next !== 'ambient'
    if (id === 'beidaihe') setBeachDaylight(scene, !rear)
    else {
      key.position.copy(rear ? relative : normal)
      if (rear) key.position.add(key.target.position)
      key.intensity = rear ? Math.max(3.6, power) : power
      sky.intensity = room
      accents.forEach((l, i) => (l.intensity = lamps[i]!))
    }
    if (rear) {
      sky.intensity *= 0.43
      for (const light of accents) light.intensity *= light.position.z > 0 ? 0.13 : 0.58
    }
    board.intensity = next === 'reflector' ? 6.9 : 0
    mode = next
  }
  function update(next: PortraitLight, camera: Vector3, target: Vector3) {
    const changed = mode !== next
    if (changed) change(next)
    if (board.intensity) {
      const angle =
        Math.atan2(camera.x, camera.z - STAGE_Z) + MathUtils.degToRad(relative.x > 0 ? -21 : 21)
      board.target.position.copy(target)
      board.target.position.y -= 0.19
      board.position.set(
        target.x + 1.55 * Math.sin(angle),
        target.y + 0.17,
        target.z + 1.55 * Math.cos(angle),
      )
    }
    const bearing = MathUtils.radToDeg(
      Math.atan2(key.position.x - key.target.position.x, key.position.z - key.target.position.z),
    )
    return { changed, bearing }
  }
  return update
}
