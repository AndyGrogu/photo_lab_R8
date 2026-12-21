import { mkdir, writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { withRenderer } from './renderer.mjs'
import { landscapeLessons } from '../courses/course-coverage.mjs'
import { guideDir } from '../edition.mjs'

await mkdir(guideDir, { recursive: true })
await withRenderer('render/preview', async ({ page }) => {
  const { studies, faces, sites, pairings, hands } = await page.evaluate(async () => {
    const { Studio, setup } = await import('/src/studio/Studio.ts')
    const { lessons } = await import('/src/courses/index.ts')
    const { landscape } = await import('/src/courses/chapters/landscape.ts')
    const { shutterLabel } = await import('/src/camera/labels.ts')
    const { phrases } = await import('/src/portrait/direction/phrases.ts')
    const { pairings } = await import('/src/portrait/session.ts')
    const s = new Studio(document.createElement('canvas'))
    s.active = false
    const studies = []
    for (const lesson of lessons.filter((l) => l.chapter === landscape.id)) {
      await s.load(lesson.scene)
      const { image, frame } = await s.reference(setup(lesson.scene, lesson, true))
      const url = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.readAsDataURL(image)
      })
      const a = frame.settings
      const exposure = [
        a.focalLengthMm + ' mm',
        'f/' + a.aperture,
        shutterLabel(a.shutterSeconds),
        'ISO ' + a.iso,
      ].join('　')
      studies.push({
        id: lesson.id,
        url,
        exposure,
        title: lesson.title.zh,
        caption: lesson.task.zh,
      })
    }
    s.dispose()
    const { CAST } = await import('/src/portrait/catalog.ts')
    const { locations } = await import('/src/portrait/types.ts')
    return {
      studies,
      faces: phrases.expression,
      hands: phrases.hands,
      pairings,
      sites: locations.map((site) => [site, CAST[site].place.zh]),
    }
  })
  assert.deepEqual(
    studies.map((s) => s.id),
    landscapeLessons,
  )
  const moods = Object.keys(faces)
  const signs = [
    'nest',
    'heartL',
    'flower',
    'ears',
    'coverL',
    'callL',
    'doubleV',
    'pointL',
    'chinL',
  ]
  const previews = [...moods, ...signs]
  const sets = await Promise.all(
    sites.map(([site]) =>
      Promise.all(
        previews.map(
          async (name) =>
            'data:image/webp;base64,' +
            (await readFile('public/posing/' + site + '/' + name + '.webp', 'base64')),
        ),
      ),
    ),
  )
  const portraits = moods.map((mood, i) => ({
    url: sets[0][i],
    title: faces[mood].label.zh,
    caption: faces[mood].line.zh,
  }))
  const gestures = signs.map((sign, i) => {
    const mood = Object.keys(pairings).find((key) => pairings[key].hands === sign)
    return {
      url: sets[0][i + moods.length],
      title: hands[sign].label.zh + (mood ? ' · ' + faces[mood].label.zh : ''),
      caption: hands[sign].line.zh,
    }
  })
  const group = (cards) =>
    cards
      .map(
        ({ url, id, title, exposure, caption }) =>
          `<figure><button aria-label="放大 ${title}"><img alt="${title}" src="${url}"></button><figcaption><h3>${id ? '<small>' + id + '</small>' : ''}${title}</h3>${exposure ? '<div>' + exposure + '</div>' : ''}<p>${caption}</p></figcaption></figure>`,
      )
      .join('')
  const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><title>风光与表情实拍册 · R8 Photo Lab</title>
 <style>
 *{box-sizing:border-box}html{scroll-padding-top:82px}body{background:#f7f5f0;color:#1a262a;margin:0 auto;font:16px/1.7 system-ui,'Microsoft YaHei',sans-serif}
 nav,header,main,footer{width:min(1180px,91vw);margin:auto}nav{position:sticky;top:0;display:flex;align-items:center;gap:22px;padding:16px 0;background:#f7f5f0f5;border-bottom:1px solid #cbd0c8;z-index:1;font-size:14px}nav b{margin-right:auto;letter-spacing:1px}a{color:#24544f;text-decoration:none}
 header{padding:54px 0 28px}h1,h2,h3,p,figure{margin:0}h1,h2{font-family:Georgia,'Songti SC',STSong,serif}h1{font-size:clamp(2rem,4vw,3.6rem);line-height:1.35}h2{font-size:1.7rem;margin:24px 0 18px}h3{font-size:1.14rem;font-weight:650}small{color:#88602d;font:15px ui-monospace,monospace;margin-right:12px}p{color:#485952;max-width:46em;margin-top:7px}
 section{display:grid;grid-template-columns:repeat(2,1fr);gap:34px 24px;margin-bottom:48px}figure{break-inside:avoid}button{font:inherit;cursor:pointer;background:none;padding:0;color:inherit;border:0}
 figure button{width:100%;cursor:zoom-in}img{width:100%;display:block}figure button:hover{outline:2px solid #927b51;outline-offset:3px}figcaption{padding:9px 2px 0}figcaption div{font:14px/1.9 ui-monospace,monospace;color:#786035}
 label{display:flex;align-items:center;gap:14px;color:#24544f;font-size:15px;margin:16px 0}
 select{border:1px solid #a3ada5;background:transparent;color:#1a262a;font:inherit;padding:6px 15px 6px 10px;border-radius:5px}
 .faces{grid-template-columns:repeat(3,1fr);margin-top:22px}footer{padding:20px 0 34px;border-top:1px solid #cbd0c8;font-size:.9rem}
 dialog{background:#10181c;color:#fff;max-width:100%;max-height:100%;border:none;padding:0;margin:auto}dialog::backdrop{background:#0a1015ee}dialog img{width:auto;max-width:98vw;max-height:84vh;margin:auto}dialog div{display:flex;gap:16px;align-items:center;justify-content:center;padding:14px}dialog button{padding:4px 9px;border:1px solid #ffffff60}dialog span{margin-right:auto}
 @media(max-width:770px){section,.faces{grid-template-columns:1fr}header{padding:32px 0 8px}nav{gap:13px}dialog div{gap:6px;font-size:13px;padding:8px}dialog span{max-width:52%}dialog button{padding:6px}}
 </style></head><body>
 <nav><b>R8 PHOTO LAB</b><a href="#views">风光课</a><a href="#faces">表情</a><a href="#gestures">手势</a></nav>
 <header><small>v0.1　/　实拍册</small><h1>从雾凇到星空</h1><p>选一张照片放大，看清焦点、光线和纹理。回到「摄影课程」输入课号，就能在同一处练习。所有照片均由模拟器拍摄，地点为教学布景。</p></header>
 <main><h2 id="views">第 28 章　风光专题</h2><section>${group(studies)}</section>
 <h2 id="faces">第 27 章　人像神态与手势</h2><p>打开「调姿态」的转盘，拖动时在取景器里比较效果。点「应用」保留，按 Esc 还原。这里用 85 mm 镜头拍摄 ${moods.length} 种表情。对比「惊喜」与「好奇」的眉眼、唇缝，再试着沿「侧眸浅笑」的视线留出空间。</p>
 <label>外拍地点<select>${sites.map(([, name], i) => '<option value="' + i + '">' + name + '</option>').join('')}</select></label>
 <section class="faces">${group(portraits)}</section>
 <h2 id="gestures">手势练习</h2><p>先试合手倚颊，注意手指别挡眼睛。再试指尖比心、轻掩嘴角或电话手，在手势转盘中央换到另一只手。保持机位不动，看看哪边的手指更容易从背景中分离。左右方向按模特自己的左右计算。</p>
 <section class="faces">${group(gestures)}</section></main>
 <footer>R8 Photo Lab　·　倒计时以 2 倍速运行，样片参数仍为模拟曝光值。</footer>
 <dialog><img alt=""><div><span></span><button aria-label="上一张">←</button><button aria-label="下一张">→</button><button>关闭</button></div></dialog>
 <script>
 const photos=[...document.querySelectorAll('figure button')],d=document.querySelector('dialog'),controls=d.querySelectorAll('button')
 const locationMenu=document.querySelector('select'),portraits=[...document.querySelectorAll('.faces img')]
 const locations=[portraits.map(img=>img.src),...${JSON.stringify(sets.slice(1))}]
 locationMenu.onchange=()=>portraits.forEach((img,i)=>img.src=locations[locationMenu.selectedIndex][i])
 let n=0
 function show(i){n=(i+photos.length)%photos.length;const img=photos[n].firstElementChild;d.querySelector('img').src=img.src;d.querySelector('img').alt=img.alt;d.querySelector('span').textContent=img.alt;if(!d.open)d.showModal()}
 photos.forEach((b,i)=>b.onclick=()=>show(i))
 controls[0].onclick=()=>show(n-1);controls[1].onclick=()=>show(n+1);controls[2].onclick=()=>d.close()
 d.onkeydown=e=>{if(e.key==='ArrowLeft')show(n-1);if(e.key==='ArrowRight')show(n+1)}
 d.onclick=e=>{if(e.target===d)d.close()}
 </script></body></html>`
  await page.setContent(html)
  await page.evaluate(() =>
    Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode())),
  )
  const changed = await page.evaluate(async () => {
    const menu = document.querySelector('select')
    const urls = new Set()
    for (let i = menu.options.length - 1; i >= 0; i--) {
      menu.selectedIndex = i
      menu.dispatchEvent(new Event('change'))
      await Promise.all(
        [...document.querySelectorAll('.faces img')].map(async (img) => {
          await img.decode()
          urls.add(img.src)
        }),
      )
    }
    return urls.size
  })
  assert.equal(changed, sites.length * previews.length)
  await page.locator('figure button').first().click()
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('dialog span').innerText(), gestures.at(-1).title)
  await page.keyboard.press('Escape')
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
  }
  await writeFile(guideDir + '/风光与表情实拍册.html', html)
  console.log(
    'Offline gallery · ' + studies.length + ' landscapes · ' + changed + ' portrait previews',
  )
})
