import {
  Mesh,
  InstancedMesh,
  Texture,
  Material,
  Light,
  BufferGeometry,
  Points,
  Line,
  Sprite,
} from 'three'
import type { World } from './types'

export function disposeWorld(world: World) {
  const resources = new Set<Material | BufferGeometry | Texture>()
  const { scene } = world
  world.dispose?.()
  if (scene.background instanceof Texture) resources.add(scene.background)
  if (scene.environment) resources.add(scene.environment)
  scene.traverse((node) => {
    if (
      node instanceof Mesh ||
      node instanceof Points ||
      node instanceof Line ||
      node instanceof Sprite
    ) {
      resources.add(node.geometry)
      const list: Material[] = Array.isArray(node.material) ? node.material : [node.material]
      for (const m of list) {
        if (resources.has(m)) continue
        resources.add(m)
        for (const property of Object.values(m)) {
          if (property instanceof Texture) resources.add(property)
        }
      }
      if (node instanceof InstancedMesh) node.dispose()
    }
    if (node instanceof Light) node.dispose()
  })
  // GLTFLoader may share a decoded bitmap between map variants in one
  // scene. Free it once, after all GPU textures that use it are retired.
  const bitmaps = new Set<ImageBitmap>()
  for (const resource of resources) {
    if (
      resource instanceof Texture &&
      typeof ImageBitmap !== 'undefined' &&
      resource.image instanceof ImageBitmap
    )
      bitmaps.add(resource.image)
    resource.dispose()
  }
  for (const bitmap of bitmaps) bitmap.close()
  scene.clear()
}
