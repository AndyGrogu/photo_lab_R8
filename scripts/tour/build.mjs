import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { guideDir } from '../edition.mjs'

const sites = [
  [
    'zhangjiajie',
    '张家界',
    '云海峰林',
    '白天',
    '沿松冠向右找雾中的深浅层次。转身后，试着让栈道从画面边角进入树林。',
    ['raven', '山谷飞鸟'],
  ],
  [
    'huangshan',
    '黄山',
    '雾凇与雪松',
    '白天',
    '从松果移向远峰，比较同一焦距下的景深。逆着山径看，积雪勾出了石阶的边线。',
    ['gust', '风中雾凇'],
  ],
  [
    'yellowstone',
    '黄石国家公园',
    '大棱镜温泉',
    '白天',
    '向下俯拍温泉的色带，再转向 166° 的林间空地。换长焦等马鹿抬头，尽量避开树枝。',
    ['raven', '渡鸦掠过温泉'],
    ['wapiti', '林间马鹿'],
  ],
  [
    'tiantan',
    '北京天坛',
    '祈年殿与祈年门',
    '白天',
    '先让两侧配殿在取景器内对称，再靠近西侧屋檐。留一点天空，等雨燕飞离深色屋顶。',
    ['swift', '雨燕绕殿'],
  ],
  [
    'golden-gate',
    '旧金山',
    '金门大桥',
    '黄昏',
    '沿悬索找夕阳和海面反光。回头拍旧炮台时，比较混凝土直线和山坡曲线。',
    ['gull', '日落时的海鸥'],
  ],
  [
    'bund',
    '上海',
    '浦江两岸',
    '夜间',
    '以钟楼和水中倒影为一对主体。沿路灯看向江岸，再转向身后的东方明珠与陆家嘴三塔。',
    ['ferry', '夜游船与倒影'],
  ],
  [
    'manhattan',
    '纽约',
    '曼哈顿天际线',
    '夜间',
    '从帝国大厦转向露台另一端。走近护栏、升高机位，拍下中央公园。长焦朝向 160°，比较林边的车灯。',
    ['avenue', '林边车流'],
  ],
  [
    'arches',
    '拱门国家公园',
    '砂岩与银河',
    '夜间',
    '从精致拱门转向背后的天然岩窗。改变站位，用岩石遮住亮部，给星点留出空间。',
  ],
]
const photo = async (file) =>
  'data:image/jpeg;base64,' + (await readFile('test-results/' + file + '.jpg', 'base64'))
const json = async (file) => JSON.parse(await readFile('test-results/' + file + '.json', 'utf8'))
const data = await Promise.all(
  sites.map(async ([id, name, title, time, tip, ...moments]) => {
    const views = await json('vistas/' + id)
    const [faces, shots, pairs] = await Promise.all([
      Promise.all(Array.from({ length: 6 }, (_, i) => photo('tour/' + id + '-' + i))),
      Promise.all(
        views.map(async ({ view, label }, i) => ({
          name: view.name.zh,
          angle: view.bearing,
          mm: view.mm,
          label,
          url: await photo('vistas/' + id + '-' + i),
        })),
      ),
      Promise.all(
        moments.map(async ([key, name]) => {
          const file = 'conditions/' + id + '-' + key
          const labels = await json(file)
          const urls = await Promise.all([0, 1].map((i) => photo(file + '-shutter-' + i)))
          return { name, labels, urls }
        }),
      ),
    ])
    return { name, title, time, tip, faces, shots, pairs, pitch: views[0].view.elevation }
  }),
)
const template = await readFile('scripts/tour/view.html', 'utf8')
await mkdir(guideDir, { recursive: true })
await writeFile(
  guideDir + '/风光环拍册.html',
  template.replace(/\/\*SCENES\*\/\s*\[\]/, () => JSON.stringify(data)),
)
console.log('Saved 8 panoramas, 32 photographs and 8 shutter-speed comparisons.')
