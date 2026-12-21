import { mkdir, writeFile } from 'node:fs/promises'
import { guideDir, guides } from '../edition.mjs'
import { withRenderer } from './renderer.mjs'

const pairs = [
  [
    265,
    '按不下去',
    '距离太近，镜头无法合焦',
    '释放优先 · 仍然失焦',
    '换标准镜头 · 对焦优先',
    '花蕊离相机 46 厘米。200 mm 时这支长焦镜头最近只能对到 88 厘米，单次 AF 默认拒拍。左图是在 AF 3 改选释放优先后记录的照片。右图换用 RF28–70mm，拍摄距离不变。',
    { releasePriority: 'release' },
  ],
  [
    266,
    '整个画面都糊',
    '先看静止的陶罐边缘',
    '手持慢门',
    '开大光圈并提高 ISO',
    '两次都关闭防抖。Av 会在小光圈和低 ISO 下延长曝光。左图虽然亮度正常，两秒内的手抖仍会模糊整个画面。右图缩短曝光，代价是暗部颗粒增多。',
  ],
  [
    30,
    '只有主体糊',
    '用店招判断相机有没有动',
    '快速快门 · 冻结车身',
    '慢速快门 · 保留方向',
    '对照同一辆车和后方的招牌。两次都固定机位，右图车灯沿行驶方向拖长。防抖或脚架能稳定相机，无法让行驶中的车停住。',
    { tripod: true },
  ],
  [
    267,
    '快门关了还在等',
    '两秒曝光之后还有两秒 BUSY',
    '关闭长曝降噪',
    '启用长曝降噪',
    '两张都用脚架。放大比较暗部的零星亮点。拍摄 5 → 长时间曝光降噪功能设为启用时，一秒及以上曝光后会有等长的处理倒计时。两段都按 2 倍速运行，两秒曝光与两秒处理合计实际约等两秒。自动档按时间和 ISO 估计，真机处理时长会有差异。',
    { tripod: true },
  ],
  [
    268,
    '照片太暗',
    '先恢复亮度，再处理颗粒',
    '固定 ISO 400',
    '提高至 ISO 6400 · 标准降噪',
    '两张都用 M 挡和相同的快门、光圈。左图仍能拍下，脸部却接近黑色。右图提高四档感光度，再在拍摄 5 选标准高 ISO 降噪。放大对照脸部与头发。',
  ],
]

await mkdir(guideDir, { recursive: true })
await withRenderer('courses/verify-lessons', async ({ page }) => {
  const cards = []
  for (const [id, symptom, title, left, right, why, adjust] of pairs) {
    const images = await page.evaluate(
      async ([id, adjust]) => {
        const { lessons } = await import('/src/courses/index.ts')
        const { Studio, setup } = await import('/src/studio/Studio.ts')
        const { shutterLabel } = await import('/src/camera/labels.ts')
        const lesson = lessons[id - 1]
        const s = new Studio(document.createElement('canvas'))
        s.active = false
        await s.load(lesson.scene)
        const results = []
        for (const demo of [false, true]) {
          const initial = setup(lesson.scene, lesson, demo)
          if (!demo) Object.assign(initial.state, adjust)
          const { image, frame } = await s.reference(initial)
          const a = frame.settings
          const url = await new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.readAsDataURL(image)
          })
          results.push({
            url,
            caption: [
              a.focalLengthMm + ' mm',
              shutterLabel(a.shutterSeconds),
              'f/' + a.aperture,
              'ISO ' + a.iso,
            ].join('　'),
          })
        }
        s.dispose()
        return results
      },
      [id, adjust],
    )
    console.log(
      id,
      images.map((x) => x.caption),
    )
    const photos = images
      .map(
        ({ url, caption }, i) =>
          `<figure><button aria-label="放大${i ? right : left}"><img src="${url}" alt="${i ? right : left}"></button><figcaption><b>${i ? right : left}</b><span>${caption}</span></figcaption></figure>`,
      )
      .join('')
    cards.push(
      `<section><a href="${guides.field}#lesson-${id}">第 ${id} 课 ↗</a><small>${symptom}</small><h2>${title}</h2><div>${photos}</div><p>${why}</p></section>`,
    )
  }
  await writeFile(
    guideDir + '/快门实拍对照.html',
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>快门实拍对照 · R8 Photo Lab</title>
<style>
*{box-sizing:border-box}body{background:#111317;color:#f3f3f4;font:16px/1.72 "Segoe UI","Microsoft YaHei UI",sans-serif;margin:0}main{width:min(1120px,92%);margin:45px auto}header,section{border-bottom:1px solid #373c43;padding:0 0 22px;margin-bottom:35px}section div{display:grid;grid-template-columns:1fr 1fr;gap:16px}h1,h2{margin:4px 0 16px;line-height:1.4}h1{font-size:clamp(28px,4vw,44px)}small{color:#ff8974;font-weight:bold;letter-spacing:.08em}a{float:right;color:#ffb49a;text-decoration:none;font-size:14px}figure,button{margin:0;padding:0;border:0;background:none}figure{background:#1c2026;border-radius:8px;overflow:hidden}button{cursor:zoom-in;display:block;width:100%}img{width:100%;display:block}figcaption{padding:10px 15px}span{display:block;font:14px/2 Consolas,monospace;color:#aebdcc}p{max-width:55em;color:#c2cad4}dialog{max-width:98vw;max-height:98vh;border:0;padding:0;background:#111317}dialog::backdrop{background:#090a0ce8}dialog img{width:auto;cursor:zoom-out}dialog button{position:fixed;right:24px;top:20px;width:auto;background:#111317dd;border:1px solid #888;color:white;padding:8px 16px;border-radius:8px;cursor:pointer}@media(max-width:700px){main{margin:24px auto}section div{grid-template-columns:1fr}h2{font-size:21px}}
</style><main><header><small>R8 PHOTO LAB　 /　 v0.1</small><h1>按完快门，照片怎么了？</h1><p>五组模拟器成片。点击照片查看原尺寸，再点一次关闭。点击课号打开同目录的随身练习册。</p></header>${cards.join('')}</main><dialog><img alt="原尺寸成片"><button>关闭　×</button></dialog><script>
const dialog=document.querySelector('dialog')
for(const button of document.querySelectorAll('figure button'))button.onclick=()=>{dialog.querySelector('img').src=button.children[0].src;dialog.showModal();dialog.scrollTo((dialog.scrollWidth-dialog.clientWidth)/2,(dialog.scrollHeight-dialog.clientHeight)/2)}
dialog.onclick=()=>dialog.close()
</script></html>`,
  )
})
