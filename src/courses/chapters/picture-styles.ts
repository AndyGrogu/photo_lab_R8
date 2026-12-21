import { local as l } from '../../i18n'
import { manual, range, set } from '../guide'
import type { UserStyle } from '../../camera/pictureStyles'
import type { Unit } from '../types'

export function standardShot(aperture: number, mm: number) {
  return { mode: 'Av', aperture, focalLengthMm: mm, style: 'standard', wb: 'daylight' } as const
}

function comparison(style: UserStyle, aperture: number, mm: number) {
  const start = standardShot(aperture, mm)
  return {
    manual: manual.style,
    start,
    demo: { ...start, style },
    goals: [
      set('mode', 'Av'),
      range('focalLengthMm', mm, mm),
      set('aperture', aperture),
      set('wb', 'daylight'),
      set('style', style),
    ],
  }
}

export const styleCourse: Unit = {
  id: 26,
  title: l('机内直出 · 用户定义照片风格', 'In-camera JPEG · User Picture Styles'),
  description: l(
    '用标准风格拍 A，再用同机位、同光线拍 B。三款 FilmTone 风格对应随附的 .pf3 文件。',
    'Shoot A in Standard, then B with the same light and framing. Each FilmTone style corresponds to an included .pf3 file.',
  ),
  lessons: [
    {
      id: 281,
      scene: 'portrait',
      title: l('Portra 400 UC · 暖光与肤色', 'Portra 400 UC · Skin in warm light'),
      task: l(
        '固定日光白平衡，比较标准和用户定义 1 的脸颊、头发暗部和背景色。',
        'Lock Daylight WB. Compare cheeks, hair shadows and background in Standard and User Def. 1.',
      ),
      concept: l(
        '照片风格会影响取景预览和直出 JPEG。Portra 400 UC 是配方名，ISO 仍按现场光线选择。',
        'Picture Style affects the preview and the camera JPEG. The film name is a recipe label. Choose ISO to suit the light.',
      ),
      steps: [
        l(
          '模拟器已装好三个用户定义风格。真机先将 Portra400UC.pf3 用 EOS Utility 写入用户定义 1。',
          'The simulator has three styles preloaded. On the camera, register Portra400UC.pf3 in User Def. 1 with EOS Utility.',
        ),
        l(
          '切到拍照，Av、70 mm、f/4、日光白平衡。按 Q/SET，选照片风格中的标准，近眼合焦拍 A。',
          'Select stills, Av, 70 mm, f/4 and Daylight WB. In Q/SET choose Standard Picture Style. Focus on the near eye for A.',
        ),
        l(
          '保持机位。在照片风格选用户定义 1，拍 B。并排看脸颊与发丝，判断暗部抬升后层次是否合适。',
          'Keep the view. Choose User Def. 1 under Picture Style and shoot B. Compare the cheeks and hair to judge the lifted shadows.',
        ),
      ],
      why: l(
        '配方减弱了部分红黄和绿色的饱和度，抬高了中间调。白平衡固定后更容易比较皮肤和背景。',
        'The recipe softens some reds, yellows and greens and lifts midtones. A fixed WB helps isolate the changes.',
      ),
      ...comparison('user1', 4, 70),
    },
    {
      id: 282,
      scene: 'lake',
      title: l('Velvia · 红帆与湖岸', 'Velvia · Sail and shoreline'),
      task: l(
        '把红帆、树林和湖面留在同一画面，比较标准和用户定义 2 的色彩层次。',
        'Include the sail, trees and water. Compare colour separation in Standard and User Def. 2.',
      ),
      concept: l(
        '相机可以在拍摄时分别调整不同颜色。对比时要看相邻颜色还能否区分，也要留意暗部细节。',
        'A Picture Style can shift colours separately at capture. Judge neighbouring hues as well as shadow detail.',
      ),
      steps: [
        l(
          '真机用 EOS Utility 把 Velvia.pf3 注册到用户定义 2。在模拟器直接使用这个位置。',
          'Use EOS Utility to register Velvia.pf3 in User Def. 2 on the camera. The simulator already has it there.',
        ),
        l(
          '设 Av、40 mm、f/5.6、日光白平衡，标准风格。让船身居中，半按合焦，拍 A。',
          'Use Av, 40 mm, f/5.6, Daylight WB and Standard. Centre the hull, half-press to focus and shoot A.',
        ),
        l(
          '按 Q/SET，选择照片风格，切换至用户定义 2。保持取景拍 B，用滑动对比查看帆布和树林。',
          'Press Q/SET, select Picture Style and choose User Def. 2. Take B and swipe across the sail and foliage.',
        ),
      ],
      why: l(
        '这份配方对红、黄、绿的色相和明度分别作了调整。观察细小色差可以判断画面是否太浓。',
        'The recipe shifts the hue and lightness of reds, yellows and greens individually. Look for subtle differences inside strong colours.',
      ),
      ...comparison('user2', 5.6, 40),
    },
    {
      id: 283,
      scene: 'chess',
      title: l('HP5 · 黑白中的棋子轮廓', 'HP5 · Silhouettes on the chessboard'),
      task: l(
        '比较标准和用户定义 3 的黑白关系，检查棋冠亮边与深色棋子的分离。',
        'Compare Standard and User Def. 3. Examine the bright rim of the crown against dark pieces.',
      ),
      concept: l(
        '色彩消失后，相近的明度容易合并。用明暗、轮廓和光线方向来安排主体。',
        'Similar tones can merge when colour is removed. Use light direction, silhouettes and brightness to separate the subject.',
      ),
      steps: [
        l(
          '把 HP5.pf3 用 EOS Utility 注册到用户定义 3。若某个位置已有自用风格，请先确认原文件仍能找回。',
          'Register HP5.pf3 in User Def. 3 using EOS Utility. Keep the original file for any existing style before replacing it.',
        ),
        l(
          '用 Av、70 mm、f/4 和日光白平衡，标准风格。对白后冠顶合焦拍 A，记住棋盘的颜色。',
          'Use Av, 70 mm, f/4, Daylight WB and Standard. Focus on the white queen and shoot A. Note the board colours.',
        ),
        l(
          '按 Q/SET，将照片风格换为用户定义 3，拍 B。检查顶端圆珠、黑棋亮边与棋盘方格。',
          'Press Q/SET and choose User Def. 3 under Picture Style. Shoot B. Check the finial, rim of the dark pieces and board.',
        ),
      ],
      why: l(
        '配方把六个色轴的饱和度降到最低，曲线控制明暗过渡。灰度太接近时，可在下次拍摄前换角度或调整光线。',
        'The recipe removes saturation across all six axes and shapes the tones with a curve. If tones merge, change the light or viewpoint for your next shot.',
      ),
      ...comparison('user3', 4, 70),
    },
  ],
}
