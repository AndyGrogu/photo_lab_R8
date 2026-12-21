import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Bone, Group } from 'three'
import { rigActor, type Actor } from '../../src/portrait/actor'
import { STAGE_Z } from '../../src/portrait/scene/framing'
import type { LocationId } from '../../src/portrait/types'

interface Node {
  name: string
  translation?: number[]
  children?: number[]
}

const rigs = new Map<LocationId, Actor>()
/** Only the glTF joint tree is needed for the headless score tests. */
export function portraitRig(id: LocationId) {
  if (!rigs.has(id)) {
    const file = readFileSync(resolve('public/cast/rim/' + id + '.glb'))
    const json = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    const nodes: Node[] = json.nodes
    const bones = nodes.map(({ name, translation }) => {
      const bone = new Bone()
      bone.name = name
      if (translation) bone.position.fromArray(translation)
      return bone
    })
    nodes.forEach((n, i) => n.children?.forEach((j) => bones[i]!.add(bones[j]!)))
    const model = new Group()
    model.add(bones[json.skins[0].skeleton]!)
    const rig = rigActor(model, id)
    rig.root.position.z = STAGE_Z
    rigs.set(id, rig)
  }
  return rigs.get(id)!
}
