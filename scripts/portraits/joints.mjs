// Emit one block per location for scripts/cast/check.py. Use the simulator's
// real cue and interpolation code, not a second implementation of its IK.
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import { Group, Matrix4 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Pose the actual skins in Node. Only texture maps require a browser.
// Preserve the GLB chunk sizes and every accessor in the binary payload.
async function loadModel(id) {
  const file = await readFile('public/cast/rim/' + id + '.glb')
  const length = file.readUInt32LE(12)
  const manifest = JSON.parse(file.toString('utf8', 20, 20 + length))
  delete manifest.images
  delete manifest.textures
  manifest.materials = manifest.materials.map(({ name }) => ({ name }))
  file.fill(32, 20, 20 + length)
  file.write(JSON.stringify(manifest), 20)
  const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)
  return (await new GLTFLoader().parseAsync(bytes, '')).scene
}

// Sitting recuts the skirt or beach wrap and changes its skin weights.
// Export these small panels once per stance, before skinning.
function panels(model) {
  const names = ['skirt', 'hemTape', 'beachLace', 'beachFringe', 'beachKnot']
  const cloth = {}
  for (const name of names) {
    const part = model.getObjectByName(name)
    if (!part) continue
    cloth[name] = ['position', 'skinWeight', 'skinIndex'].map((key) =>
      Array.from(part.geometry.getAttribute(key).array),
    )
  }
  return cloth
}

const server = await createServer({
  configFile: false,
  cacheDir: 'test-results/.vite-poses',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
})
try {
  const load = (id) => server.ssrLoadModule('/' + id + '.ts')
  const { rigActor } = await load('src/portrait/actor')
  const { attachGrip } = await load('src/portrait/rig/grasp')
  const { seated, supportsStance, supportsHands } = await load('src/portrait/session')
  const { stories } = await load('src/portrait/stories/index')
  const { alternatives } = await load('src/portrait/direction/alternatives')
  const { cuePose } = await load('src/portrait/direction/coaching')
  const { locations, waiting } = await load('src/portrait/types')
  const { phrases } = await load('src/portrait/direction/phrases')
  const steps = Object.keys(phrases.stance)
  const gestures = Object.keys(phrases.hands)
  const requested = process.argv.slice(2)
  for (const site of requested.length ? requested : locations) {
    const model = await loadModel(site)
    const actor = rigActor(model, site)
    const prop = new Group()
    attachGrip(prop, actor.bones, site)
    const frames = {},
      drapes = {},
      samples = {}
    function grab(k) {
      actor.root.updateMatrixWorld(true)
      const { stance, hands } = actor.pose
      if (seated(stance)) drapes[stance] ??= panels(model)
      // Rotate the stage back to the model's axes. The contact planes at
      // y=0 and y=.44 and all inter-part distances stay invariant.
      const stage = new Matrix4().makeRotationY(-actor.bearing)
      const local = (part) => new Matrix4().multiplyMatrices(stage, part.matrixWorld).elements
      frames[k] = Object.fromEntries(Object.values(actor.bones).map((b) => [b.name, local(b)]))
      const sample = (samples[k] = { stance, hands, still: !actor.moving })
      if (hands === 'hold') sample.grip = local(prop)
    }
    function sample(a, b, label, n) {
      actor.setPose(a)
      actor.setPose(b, true)
      // A new support or a change of props is a cut with one distinct frame.
      if (!actor.moving) {
        grab(label + '-cut')
        return
      }
      const start = performance.now()
      for (let j = 0; j <= n; j++) {
        actor.advance(start + (550 * j) / n)
        if (!label.startsWith('switch-') || (j > 0 && j < n)) grab(label + '-' + j)
      }
      if (actor.moving) throw new Error('Pose has not settled in ' + site)
    }
    const poses = stories[site].looks.map((x) => x.pose)
    for (const [i, p] of poses.entries()) {
      actor.setPose(p)
      grab('main-' + i)
      for (const moment of [1.19, 1.85, 2.25, 2.9]) {
        actor.setPose({ ...p, moment })
        grab('smile-' + i + '-' + moment)
      }
      actor.setPose({ ...p, ...alternatives[site][i].pose })
      grab('alternate-' + i)
      for (let step = 0; step < 3; step++)
        sample(cuePose(p, step), cuePose(p, step + 1), 'cue-' + i + '-' + step, 6)
      for (const [j, goal] of poses.entries())
        if (i !== j) sample(p, goal, 'turn-' + i + '-' + j, 16)
    }
    for (const stance of steps) {
      if (!supportsStance(site, stance)) continue
      const available = gestures.filter((hands) => supportsHands(stance, hands))
      for (const hands of available) {
        actor.setPose({ ...waiting, stance, hands })
        grab('free-' + stance + '-' + hands)
        if (seated(stance))
          for (const next of available) {
            if (next !== hands)
              sample(
                { ...waiting, stance, hands },
                { ...waiting, stance, hands: next },
                'switch-' + stance + '-' + hands + '-' + next,
                6,
              )
          }
      }
    }
    actor.dispose()
    process.stdout.write(JSON.stringify({ site, frames, samples, drapes }) + '\n')
  }
} finally {
  await server.close()
}
