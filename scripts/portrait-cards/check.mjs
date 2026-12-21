import {
  portraitLessons,
  backViews,
  seats,
  propLessons,
  expectedLight,
} from '../courses/course-coverage.mjs'
import { guides } from '../edition.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const file = pathToFileURL(process.argv[2] ?? 'public/' + guides.portraits).href
console.log('Offline portrait card check', file)
const out = 'test-results/portrait-cards'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })

async function visit(profile, width, height, check) {
  const touch = profile !== 'desk'
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    offline: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push(req.url())
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.setDefaultTimeout(6000)
  const q = (sel) => page.locator(sel)
  const tap = (sel) => (touch ? q(sel).tap() : q(sel).click())
  const photo = (name) =>
    page.screenshot({
      path: out + '/' + profile + '-' + name + '.png',
      scale: 'css',
      animations: 'disabled',
    })
  try {
    await page.goto(file)
    await q('#photo').evaluate((el) => el.decode())
    await check({ page, q, tap, photo })
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

async function rehearse({ page, q, tap, photo }) {
  const line = () => q('#line').innerText()
  await photo('start')
  await tap('#go')
  const original = await line()
  await tap('#pin')
  await tap('#try')
  assert.notEqual(await line(), original)
  await photo('prompt')
  await tap('#go')
  assert.equal(await line(), original)
  await photo('spoken')
  await tap('#compare')
  await photo('reason')
  assert.equal(await q('#better').innerText(), original)
  await tap('#again')
  assert.notEqual(await line(), original)
  await tap('#read')
  await tap('#prev')
  assert.equal(await q('#prev').isDisabled(), true)
  await tap('#steps button:nth-child(5)')
  const positive = await line()
  await tap('#responses button:nth-child(2)')
  const retry = await line()
  assert.notEqual(positive, retry)
  await tap('#pin')
  await photo('feedback')
  await page.reload()
  assert.equal(await line(), retry)
  await tap('#angle')
  await photo('tips')
  await tap('#study summary')
  await q('#study img[data-light=back]').waitFor()
  await q('#study').scrollIntoViewIfNeeded()
  await photo('backlight')
  await tap('#study img[data-light=back]')
  await q('#study img[data-light=reflector]').waitFor()
  assert.ok(await q('#study input').isChecked())
  await photo('reflector')
  await tap('#study summary')
  await tap('#map summary')
  await q('#map[open] svg').waitFor()
  await q('#map').scrollIntoViewIfNeeded()
  await photo('angle')
  await tap('#map summary')
  await tap('#tips .return')
  await tap('#show')
  await q('#picture[open] img').evaluate((el) => el.decode())
  assert.equal(await q('#picture').innerText(), '')
  assert.equal(await q('#picture img').getAttribute('src'), await q('#photo').getAttribute('src'))
  const rect = await q('#picture').boundingBox()
  assert.deepEqual(rect, { x: 0, y: 0, ...page.viewportSize() })
  await photo('photo')
  await tap('#picture button')
  await tap('#browse')
  assert.equal(await q('#cards .thumb').count(), portraitLessons.length)
  await photo('all')
  await tap('#filters button:last-child')
  assert.equal(await q('#cards .thumb').count(), 2)
  await photo('saved')
  await tap('#cards .thumb:first-child')
  assert.equal(await line(), original)
  await tap('#pin')
  await tap('#browse')
  await tap('#filters button:last-child')
  assert.equal(await q('#cards .thumb').count(), 1)
  await tap('#cards .thumb')
  assert.equal(await line(), retry)
  await tap('#lang')
  await page.reload()
  assert.equal(await q('html').getAttribute('lang'), 'en')
  assert.notEqual(await line(), retry)
  await photo('english')
  await tap('#help')
  assert.match(await q('#storage').innerText(), /browser/)
  await tap('#about .return')
  await tap('#go')
  assert.equal(await q('#progress').innerText(), 'Done 1 / ' + portraitLessons.length)
  assert.match(await q('#session').innerText(), /218/)
  await photo('next')
  // A saved line keeps the label of its original pose, even on a different card.
  for (const [id, step] of [
    [233, 1],
    [225, 3],
    [235, 2],
  ]) {
    await tap('#browse')
    await q('#cards .thumb')
      .nth(id - portraitLessons[0])
      .tap()
    await q('#steps button').nth(step).tap()
    await tap('#pin')
  }
  await tap('#browse')
  await tap('#filters button:last-child')
  const titles = await q('#cards .thumb span').allTextContents()
  for (const label of ['Sit', 'Back', 'Prop'])
    assert.ok(titles.some((title) => title.endsWith(' · ' + label)))
  await photo('saved-poses')
  console.log(
    'PASS touch, read/reveal, compare, isolated photo, two bookmarks, review, locale, reload',
  )
}

async function walk({ page, q, tap, photo }) {
  await tap('#lang')
  await photo('start')
  await tap('#strip .thumb:nth-child(2)')
  await photo('landscape')
  await tap('#strip .thumb:first-child')
  await tap('#steps button:first-child')
  const report = await page.evaluate(
    async ({ backViews, seats, propLessons, lights }) => {
      const q = (sel) => document.querySelector(sel)
      const txt = (sel) => q(sel).textContent
      const click = (sel) => q(sel).click()
      const sessions = JSON.parse(txt('#data'))
      let rehearsals = 0
      const routes = [],
        problems = []
      for (const s of sessions) {
        for (const [j, c] of s.cards.entries()) {
          const verify = (sel, value) => {
            if (txt(sel) !== value.en) problems.push([c.lesson, sel, txt(sel), value.en])
          }
          const checkLine = (value) => {
            rehearsals++
            verify('#line', value)
            click('#try')
            if (!txt('#line') || txt('#line') === value.en) problems.push([c.lesson, 'rehearsal'])
            click('#go')
            verify('#line', value)
            click('#read')
          }
          const advance = (value) => {
            checkLine(value)
            click('#go')
          }
          await q('#photo').decode()
          const image = q('#photo')
          const upright = image.naturalHeight > image.naturalWidth
          if (
            image.naturalWidth < 200 ||
            image.naturalHeight < 200 ||
            upright !== c.view.vertical ||
            image.src !== c.src
          )
            problems.push([c.lesson, 'photo', image.naturalWidth, image.naturalHeight])
          verify('#title', c.title)
          verify('#place', s.place)
          verify('#person', s.name)
          verify('#brief', c.brief)
          click('#angle')
          const { guide, lesson } = c
          const rear = backViews.includes(lesson)
          const position = seats[lesson]
          if (guide.light !== lights[lesson] || !txt('#light')) problems.push([lesson, 'lighting'])
          verify('#light-name', guide.lightLabel)
          verify('#reflector', guide.reflector)
          q('#study').open = true
          const pair = [...document.querySelectorAll('#study img')]
          await Promise.all(pair.map((img) => img.decode()))
          if (
            pair.length !== 2 ||
            pair[0].src === pair[1].src ||
            pair.some(
              (img, n) =>
                img.src !== c.study[n] ||
                img.naturalHeight > img.naturalWidth !== upright ||
                getComputedStyle(img).objectFit !== 'contain',
            )
          )
            problems.push([lesson, 'reflector photos'])
          if (q('#study input').checked || !pair[0].clientWidth || pair[1].clientWidth)
            problems.push([lesson, 'initial reflector'])
          pair[0].click()
          if (!q('#study input').checked || pair[0].clientWidth || !pair[1].clientWidth)
            problems.push([lesson, 'reflector toggle'])
          q('#study').open = false
          verify('#focus', guide.check)
          if (guide.focusTarget !== (rear ? 'head' : 'eye') || (rear && /eye/i.test(txt('#focus'))))
            problems.push([lesson, 'focus target'])
          if (guide.light !== 'ambient' || rear) verify('#light', guide.lightTip)
          for (const [sel, value, expected] of [
            ['#grip', guide.propTip, propLessons.includes(lesson)],
            ['#support', guide.support, !!position],
          ]) {
            if (!!value !== expected || q(sel).hidden === expected)
              problems.push([lesson, sel, 'visibility'])
            if (expected) verify(sel, value)
          }
          const labels = Array.from(
            document.querySelectorAll('#steps button'),
            (el) => el.textContent,
          )
          if (
            (position && labels[1] !== (position === 'recline' ? 'Lean' : 'Sit')) ||
            (propLessons.includes(lesson) && labels[2] !== 'Prop') ||
            labels[3] !== (rear ? 'Back' : lesson === 236 ? 'Turn' : 'Face')
          )
            problems.push([lesson, 'cue labels', labels])
          if (rear || lesson === 236) {
            q('#map').open = true
            const box = q('#map svg').getBoundingClientRect()
            const arrow = q('#map-face path:last-child').getBoundingClientRect()
            if (!box.width || arrow.top < box.top || arrow.bottom > box.bottom)
              problems.push([lesson, 'clipped face arrow'])
            q('#map').open = false
          }
          if (c.view.lens === 85 && !txt('#setting').includes('85 mm prime'))
            problems.push([c.lesson, 'prime lens'])
          verify('#framing', c.framing)
          if (/In (Frame|Position),/.test(txt('#framing')))
            problems.push([c.lesson, 'desktop hint'])
          verify('#why', c.reason)
          for (const [name, yaw] of [
            ['camera', c.view.bearing],
            ['shoulders', c.pose.body],
            ['face', c.pose.face],
          ]) {
            if (q('#map-' + name).getAttribute('transform') !== 'rotate(' + -yaw + ')')
              problems.push([c.lesson, 'overhead view', name])
          }
          click('#tips .return')
          if (j === 0) advance(s.welcome)
          for (const [i, cue] of c.cues.entries()) {
            const compare = i === c.quiz.step
            if (q('#compare').hidden === compare) problems.push([c.lesson, 'compare', i])
            if (compare) {
              click('#compare')
              if (!txt('#model-question').includes(c.quiz.question.en))
                problems.push([c.lesson, 'model prompt'])
              verify('#model-reply', c.quiz.reply)
              verify('#better', cue)
              verify('#alternative', c.quiz.alternative)
              verify('#explain', c.quiz.explain)
              verify('#request', c.change.request)
              verify('#invitation', c.change.answer)
              click('#words [data-close]')
            }
            advance(cue)
          }
          checkLine(c.encourage)
          click('#responses button:last-child')
          advance(c.correction)
          if (j === 3) advance(s.close)
          routes.push(c.lesson)
        }
      }
      return { routes, problems, rehearsals }
    },
    {
      backViews,
      seats,
      propLessons,
      lights: Object.fromEntries(portraitLessons.map((id) => [id, expectedLight(id)])),
    },
  )
  assert.deepEqual(report.problems, [])
  assert.deepEqual(report.routes, portraitLessons)
  await q('#gallery[open]').waitFor()
  await tap('#filters button:nth-child(2)')
  assert.equal(await q('#cards .thumb').count(), 0)
  await tap('#filters button:first-child')
  await photo('complete')
  await tap('#gallery [data-close]')
  await page.reload()
  assert.equal(
    await q('#progress').innerText(),
    'Done ' + portraitLessons.length + ' / ' + portraitLessons.length,
  )
  await photo('last')
  console.log(
    'PASS',
    report.routes.length,
    'photos,',
    report.rehearsals,
    'rehearsals and all wording comparisons and camera diagrams',
  )
}

async function stress({ page, q, tap, photo }) {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked')
      },
    })
  })
  await page.reload()
  await tap('#help')
  assert.match(await q('#storage').innerText(), /无法保存/)
  await tap('#about .return')
  const sizes = [
    [320, 568],
    [375, 667],
    [390, 844],
    [568, 320],
    [667, 375],
    [844, 390],
    [768, 1024],
    [820, 1180],
    [1000, 680],
    [1366, 768],
  ]
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await page.reload()
    await q('#photo').evaluate((el) => el.decode())
    if (width === 320 || width === 844) await photo(String(width))
    const failure = await page.evaluate(() => {
      const q = (sel) => document.querySelector(sel)
      const $ = (sel) => Array.from(document.querySelectorAll(sel))
      const rect = (sel) => q(sel).getBoundingClientRect()
      const top = rect('header').bottom
      const bottom = rect('footer').top
      const count = JSON.parse(q('#data').textContent).flatMap((s) => s.cards).length
      for (const lang of ['zh-CN', 'en']) {
        if (document.documentElement.lang !== lang) q('#lang').click()
        for (let i = 0; i < count; i++) {
          q('#browse').click()
          $('#cards .thumb')[i].click()
          for (const [step, button] of $('#steps button').entries()) {
            button.click()
            const line = rect('#line')
            const dock = rect('#go')
            if (
              document.body.scrollWidth > innerWidth ||
              q('main').scrollWidth > q('main').clientWidth ||
              line.bottom > bottom + 2 ||
              line.top < top - 2 ||
              dock.right > innerWidth ||
              dock.bottom > innerHeight
            )
              return {
                lang,
                i,
                step,
                line: [line.top, line.bottom],
                top,
                bottom,
                width: [q('main').scrollWidth, q('main').clientWidth],
                dock: [dock.right, dock.bottom],
              }
          }
        }
      }
      return null
    })
    assert.equal(failure, null, width + 'x' + height + ' ' + JSON.stringify(failure))
  }
  console.log(
    'PASS both languages,',
    sizes.length,
    'viewport sizes,',
    portraitLessons.length,
    'cards and six steps, blocked file storage',
  )
}

try {
  await Promise.all([
    visit('phone', 390, 844, rehearse),
    visit('desk', 1366, 810, walk),
    visit('size', 320, 568, stress),
  ])
} finally {
  await browser.close()
}
