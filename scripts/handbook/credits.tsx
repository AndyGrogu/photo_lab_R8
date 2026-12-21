import type { ReactNode } from 'react'
import { X } from 'lucide-react'

const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/'
const by = 'https://creativecommons.org/licenses/by/4.0/'
const fox = 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox'
const source = (url: string, text: ReactNode) => (
  <a href={url} rel="noreferrer" target="_blank">
    {text}
  </a>
)
const text = (zh: string, en: string) => (
  <>
    <span lang="zh-CN">{zh}</span>
    <span lang="en">{en}</span>
  </>
)

const haven = [
  ['Greg Zaal', 'eilenriede_park', 'lakeside', 'lebombo', 'neuer_zollhof'],
  ['Andreas Mischok', 'cambridge', 'xanderklinge', 'lago_disola'],
  ['Greg Zaal, Jarod Guest', 'qwantani_dusk_2'],
  ['Sergej Majboroda', 'autumn_road'],
  ['Dimitrios Savva', 'wood_table', 'clean_asphalt'],
  ['Rob Tuytel', 'bark_brown_01', 'mossy_rock'],
  ['Kless Gyzen', 'rock_moss_set_01'],
  ['eye-candy.xyz', 'forest_floor'],
  ['Dario Barresi, Greg Zaal', 'croissant'],
] as const
const mint = [
  'chinese-woman-in-casual-clothes',
  'east-asian-woman-head',
  'woman-in-summer-dress',
  'young-woman-head',
  'korean-man-in-casual-clothes',
  'east-asian-man-head',
  'tourist-with-camera',
  'common-kingfisher',
  'monarch-butterfly',
  'birman-cat',
  'red-crowned-crane',
  'moorish-idol',
  'red-cable-car-gondola',
  'red-sports-car',
  'croissant',
]

/** Keep attribution attached when a single portrait of the fox travels on paper. */
export function FoxPrintCredit() {
  return (
    <small className="fox-print">
      Fox · {text('动画重制与渲染', 'Adapted animation and render')} · © 2014 tomkranis · © 2017
      AsoboStudio &amp; scurest · CC BY 4.0
      <br />
      {source(fox, 'github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox')} ·{' '}
      {source(by, 'creativecommons.org/licenses/by/4.0/')}
    </small>
  )
}

export function Credits() {
  return (
    <dialog id="credits" aria-labelledby="credits-title">
      <section className="catalog-head">
        <div className="row">
          <h2 id="credits-title">{text('素材来源与许可', 'Assets and licences')}</h2>
          <button className="square" data-close>
            <X />
            {text('关闭', 'Close')}
          </button>
        </div>
      </section>
      <section className="credit-list">
        <p>
          {text(
            '图例来自 R8 Photo Lab 的模拟渲染。原始项目与素材链接需联网打开。',
            'Examples are simulated renders from R8 Photo Lab. Original project and asset links open online.',
          )}
        </p>
        <h3>{source(fox, 'Fox · Khronos glTF Sample Assets')}</h3>
        <p>
          {text('模型', 'Model')} © 2014{' '}
          {source('https://opengameart.org/content/fox-and-shiba', 'PixelMannen')} ·{' '}
          {source(cc0, 'CC0 1.0')}
          <br />
          {text('骨骼和动画', 'Rig and animation')} © 2014{' '}
          {source(
            'https://sketchfab.com/3d-models/low-poly-fox-by-pixelmannen-animated-371dea88d7e04a76af5763f2a36866bc',
            'tomkranis',
          )}{' '}
          · {source(by, 'CC BY 4.0')}
          <br />
          {text('glTF 转换', 'glTF conversion')} © 2017{' '}
          {source(
            'https://github.com/KhronosGroup/glTF-Sample-Models/pull/150#issuecomment-406300118',
            'AsoboStudio & scurest',
          )}{' '}
          · {source(by, 'CC BY 4.0')}
        </p>
        <p>
          {text(
            '模拟器调整尺寸、奔跑节奏及脚掌接地，重绘毛色，添加立体毛发、脸部和脚掌细节、追焦目标与循环路径。',
            'The simulator rescales the fox, retimes its run, adjusts paw contact, recolours the coat and adds fur, face and paw details, an AF target and a looping route.',
          )}
        </p>
        <h3>
          {source('https://polyhaven.com/license', 'Poly Haven')} · {source(cc0, 'CC0 1.0')}
        </h3>
        <p>
          {text(
            '全景、贴图、岩石与牛角包模型用于搭建场景。',
            'Panoramas, textures, rocks and croissant model used in the scenes.',
          )}
        </p>
        <details>
          <summary>{text('作者与原作链接', 'Creators and original files')}</summary>
          {haven.map(([name, ...assets]) => (
            <p key={name}>
              <b>{name}</b>{' '}
              {assets.map((asset) => (
                <span key={asset}>
                  {' '}
                  {source('https://polyhaven.com/a/' + asset, asset.replaceAll('_', ' '))}{' '}
                </span>
              ))}
            </p>
          ))}
        </details>
        <h3>
          {source('https://mint.gg/free-3d-models', 'Mint')} · {source(cc0, 'CC0 1.0')}
        </h3>
        <p>
          {text(
            '人物、动物和车辆模型按场景组合。模拟器添加服饰、触角、毛发、眼神光与轮辐等细节，并模拟鱼尾摆动和缆车运行。',
            'People, animals and vehicles are combined with clothing, antennae, fur, catchlights and spokes. The simulator animates the fish and gondola.',
          )}
        </p>
        <details>
          <summary>{text('模型来源', 'Original models')}</summary>
          <p>
            {mint.map((asset) => (
              <span key={asset}>
                {' '}
                {source('https://mint.gg/free-3d-models/' + asset, asset.replaceAll('-', ' '))}{' '}
              </span>
            ))}
          </p>
        </details>
        <h3>
          {source('https://static.makehumancommunity.org/assets/assetpacks.html', 'MakeHuman')}
          {' · '}
          {source(cc0, 'CC0 1.0')}
        </h3>
        <p>
          {text(
            '人像专题沿用 Mint 的「逆光人像」原头模和身形标记。躯干、四肢和手指采用 MakeHuman 的 CC0 网格与初始权重，按原角色的关节位置拟合并制衣。',
            'The original Mint head and body landmarks are retained. The articulated torso, limbs and hands use MakeHuman CC0 geometry and weights fitted to the sitter.',
          )}
        </p>
        <h3>
          {source('https://filmtone.pictures/en/films', 'FilmTone')} ·{' '}
          {source('https://filmtone.pictures/en/terms', text('使用条款', 'Terms'))}
        </h3>
        <p>
          {text(
            '第 281–283 课内含免费分享的普通六轴版照片风格文件。模拟示例按公开配方近似呈现，三款风格均由 FilmTone 提供。',
            'Lessons 281–283 include the shareable six-axis files from FilmTone. Simulated images approximate the published recipes.',
          )}
        </p>
        <h3>{text('项目与图标', 'Project and icons')}</h3>
        <p>
          {source('https://github.com/chhedadhruv/learn-photography', 'learn-photography')} · © 2026
          Dhruv Chheda · MIT
          <br />
          {source('https://lucide.dev/license', 'Lucide')} · ISC / Feather · MIT
        </p>
        <p>
          {text(
            '项目与图标的许可全文保留在本 HTML 的源代码注释中。',
            'The HTML source includes the project and icon licence notices.',
          )}
        </p>
      </section>
    </dialog>
  )
}
