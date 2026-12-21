// Build the wheel from the dressed sitter and the actual camera renderer.
// The field gallery reuses these images, so the app never renders a hidden
// second scene while the user is turning the wheel.
import { mkdir, writeFile } from 'node:fs/promises'
import { withRenderer } from '../render/renderer.mjs'

await withRenderer('courses/verify-lessons', async ({ page }) => {
  const sites = await page.evaluate(async () => {
    const { Studio } = await import('/src/studio/Studio.ts')
    const { locations } = await import('/src/portrait/types.ts')
    window.studio = new Studio(document.createElement('canvas'))
    window.studio.active = false
    return locations
  })
  const requested = process.argv.slice(2)
  for (const site of requested.length ? requested : sites) {
    const images = await page.evaluate(async (site) => {
      const { setup } = await import('/src/studio/Studio.ts')
      const { waiting } = await import('/src/portrait/types.ts')
      const { phrases } = await import('/src/portrait/direction/phrases.ts')
      const { expressionCue, pairings, supportsHands, supportsStance, seated } =
        await import('/src/portrait/session.ts')
      const { placeCamera } = await import('/src/portrait/scene/framing.ts')
      const s = window.studio
      await s.load(site)
      const shots = []
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      async function shoot(name, pose, radius, height, y, vertical = false, bearing = 0, x = 0.5) {
        const initial = setup(site)
        initial.vertical = vertical
        initial.direction.model = { ...waiting, ...pose }
        initial.pose = placeCamera({ bearing, radius, height })
        initial.point = { x, y }
        Object.assign(initial.state, {
          mode: 'Av',
          lens: 'rf85',
          focalLengthMm: 85,
          aperture: 8,
          subject: 'people',
          eye: 'auto',
        })
        await capture(name, initial, vertical ? 256 : 512, vertical ? 384 : 416)
      }
      async function capture(name, initial, width, height) {
        const photo = await s.reference(initial)
        if (name === 'wink' && photo.frame.eyeTarget !== 'right')
          throw Error(site + ' wink missed the open eye')
        const image = await createImageBitmap(photo.image)
        canvas.width = width
        canvas.height = height
        const crop = (image.height * width) / height
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(
          image,
          (image.width - crop) / 2,
          0,
          crop,
          image.height,
          0,
          0,
          canvas.width,
          canvas.height,
        )
        image.close()
        shots.push([name, canvas.toDataURL('image/webp', 0.9)])
      }
      for (const expression of Object.keys(phrases.expression))
        await shoot(expression, expressionCue(waiting, expression, false), 1.16, 1.55, 0.423)
      for (const gaze of Object.keys(phrases.gaze))
        await shoot(
          gaze,
          { gaze, face: gaze === 'ahead' || gaze === 'lens' ? 21 : 0 },
          1.12,
          1.55,
          0.434,
        )
      const stances = Object.keys(phrases.stance).filter((stance) => supportsStance(site, stance))
      const seat = stances.find(seated)
      for (const stance of stances) {
        // Use the horizontal lesson composition to show the supporting palm and both feet.
        if (stance === 'sand' || stance === 'recline') {
          const { lessons } = await import('/src/courses/index.ts')
          const { stories } = await import('/src/portrait/stories/index.ts')
          const look = stories[site].looks.findIndex((shot) => shot.pose.stance === stance)
          const lesson = lessons.find((task) => task.scene === site && task.look === look)
          await capture(stance, setup(site, lesson, true), 576, 384)
          continue
        }
        const chair = stance === 'chair'
        await shoot(
          stance,
          { stance, hands: chair ? 'rest' : 'loose', face: 6 },
          chair ? 4.32 : 4.68,
          chair ? 1.07 : 1.25,
          chair ? 0.19 : 0.14,
          true,
          14,
        )
      }
      for (const hands of Object.keys(phrases.hands)) {
        const pair = Object.entries(pairings).find(([, p]) => p.hands === hands.replace(/R$/, 'L'))
        if (pair) {
          const pose = expressionCue({ ...waiting, hands }, pair[0], true)
          const radius = hands === 'doubleV' ? 1.65 : hands === 'nest' ? 1.63 : 1.45
          await shoot(hands, pose, radius, 1.55, 0.39)
        } else if (hands === 'ears') {
          await shoot(hands, { hands, expression: 'wink' }, 2.2, 1.55, 0.5)
        } else if (
          hands === 'flower' ||
          hands.startsWith('heart') ||
          hands.startsWith('call') ||
          hands.startsWith('cover')
        ) {
          const expression =
            hands === 'flower'
              ? 'spark'
              : hands.startsWith('cover')
                ? 'laugh'
                : hands.startsWith('call')
                  ? 'cool'
                  : 'smile'
          await shoot(hands, { hands, expression }, 1.57, 1.55, 0.39)
        } else if (hands === 'rest') {
          if (seat === 'chair')
            await shoot(hands, { hands, stance: seat }, 3.31, 1.15, 0.18, true, 18)
          else if (seat)
            await shoot(
              hands,
              { hands, stance: seat, body: 42, chin: 9 },
              2.9,
              1.24,
              0.23,
              false,
              -7,
              0.36,
            )
        } else if (supportsHands('easy', hands)) {
          const back = hands === 'back'
          const raised = hands.startsWith('hair') || hands === 'shade'
          await shoot(
            hands,
            { hands },
            raised ? 2.35 : 3.25,
            1.37,
            raised ? 0.28 : 0.184,
            true,
            back ? 150 : 0,
          )
        }
      }
      return shots
    }, site)
    const output = 'public/posing/' + site
    await mkdir(output, { recursive: true })
    for (const [name, image] of images)
      await writeFile(output + '/' + name + '.webp', Buffer.from(image.split(',')[1], 'base64'))
    console.log(site, images.length, 'portraits')
  }
  await page.evaluate(() => window.studio.dispose())
})
