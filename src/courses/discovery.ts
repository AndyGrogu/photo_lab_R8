import { local } from '../i18n'
import { CAST, isPortrait } from '../portrait/catalog'
import { SCENES } from '../world/catalog'
import { directionCourse } from './chapters/direction'
import { landscape } from './chapters/landscape'
import { chapters, courseOrder, lessons } from './index'
import type { Progress } from './progress'
import type { Lesson } from './types'

export const stages = [
  {
    title: local('先拍到，再拍清', 'Get a sharp first shot'),
    outcome: local(
      '会半按合焦、变焦取景，能自己选择焦点。',
      'Half-press, frame with zoom and pick a focus point.',
    ),
    ids: [1, 3, 7],
  },
  {
    title: local('控制清晰范围和动感', 'Control depth and motion'),
    outcome: local(
      '拍出背景虚化、前后都清楚和凝固运动三种效果。',
      'Blur the background, extend focus and freeze a moving subject.',
    ),
    ids: [19, 20, 28],
  },
  {
    title: local('面对亮暗反差', 'Work with contrast'),
    outcome: local(
      '把雪拍白，在同一片逆光里选择保留脸部细节或拍成剪影。',
      'Expose snow and choose between a lit face and a silhouette in backlight.',
    ),
    ids: [47, 49, 53],
  },
  {
    title: local('带着目的拍一张', 'Shoot to a brief'),
    outcome: local(
      '安排眼睛和留白，在陌生场景独立完成构图和曝光。',
      'Position the eyes, use negative space and complete a new assignment on your own.',
    ),
    ids: [8, 9, 105],
  },
]

export const beginnerPath = stages.flatMap((stage) => stage.ids.map((id) => lessons[id - 1]!))

export function nextPractice(progress: Progress) {
  const fresh = beginnerPath.find((l) => (progress[l.id]?.best ?? 0) < 80)
  if (fresh) return { lesson: fresh, mode: 'guided' as const }
  const retest = beginnerPath.find((l) => progress[l.id]!.independent < 80)
  return retest ? { lesson: retest, mode: 'solo' as const } : undefined
}

export const topics = [
  local('拍人像', 'Portraits'),
  local('旅行', 'Travel'),
  local('夜景', 'Night'),
  local('运动', 'Sports'),
  local('静物', 'Still life'),
  local('风光', 'Landscapes'),
  local('机内直出', 'Picture Styles'),
]
export const symptoms = [
  local('照片模糊', 'Blurry photos'),
  local('按快门没反应', 'Shutter stuck'),
  local('逆光脸黑', 'Backlit face'),
  local('背景不够虚', 'Blur background'),
  local('照片太暗', 'Too dark'),
  local('噪点多', 'Noisy photo'),
  local('颜色偏黄', 'Too yellow'),
  local('一直 BUSY', 'Busy'),
]

type Intent = { match: RegExp; ids: number[]; chapter?: number }
export const intents: Intent[] = [
  {
    match: /人像|肖像|人物|拍人|拍女友|模特|摆姿|拍照姿势|portrait|posing/,
    ids: [217, 8, 61, 82, 105, 79, 137, 49, 111, 91, 281],
    chapter: directionCourse.id,
  },
  {
    match: /风景|风光|山水|landscape|scenery/,
    ids: [269, 84, 27, 170, 276, 282],
    chapter: landscape.id,
  },
  {
    match: /旅[行游]|旅拍|出游|travel|trip photos/,
    ids: [165, 168, 171, 173, 10, 11, 269, 274, 276, 278],
    chapter: 19,
  },
  {
    match: /夜景|夜拍|夜间|晚上|夜里|低光|night|low light/,
    ids: [92, 91, 33, 34, 41, 42, 112, 267, 268, 277, 278, 279, 280],
  },
  {
    match: /运动|体育|抓拍|跑动|跑步|移动的|sports?|action|moving/,
    ids: [28, 31, 58, 86, 178, 179, 32, 57, 62, 180, 181],
  },
  {
    match: /静物|产品照|商品照|美食|still life|product photo|food/,
    ids: [184, 186, 107, 90, 22, 191],
    chapter: 21,
  },
  { match: /星空|星星|银河|stars?|milky way/, ids: [280, 44, 69] },
  { match: /飞鸟|拍鸟|鸟眼|打鸟|birds?/, ids: [60, 94, 109, 118, 159, 176] },
  {
    match:
      /背景.*(?:虚|糊|模糊|不清)|虚化|浅景深|大光圈|奶油焦外|bokeh|blur(?:red)? background|shallow depth/,
    ids: [19, 210, 105, 82, 13, 22],
  },
  {
    match: /都清楚|都清晰|全清晰|大景深|合影|合照|group photo|deep focus/,
    ids: [20, 21, 83, 106, 63, 26],
  },
  {
    match:
      /模糊|[发拍很太总]糊|糊了|不清[楚晰]|虚焦|手[抖震]|拖影|糊片|blurr?y|out of focus|camera shake/,
    ids: [266, 28, 7, 16, 17, 18, 61, 58, 56, 55],
  },
  {
    match: /对不上|对不[准上]|不合焦|跑焦|无法对焦|focus issue|won.?t focus/,
    ids: [16, 7, 56, 55, 265, 61],
  },
  {
    match:
      /拍不[了下出成]|按不[下动]|没(?:有)?反应|快门.*(?:不|没)|没(?:有)?照片|shutter stuck|won.?t shoot/,
    ids: [265, 16, 267, 5],
  },
  { match: /busy|转圈|等太久|一直在处理|卡住/, ids: [267, 266, 265] },
  {
    match: /逆光|[人面脸].{0,4}[黑暗]|[黑暗]脸|背光|大光比|backli[gt]|dark face/,
    ids: [49, 111, 53, 163, 93, 52, 51],
  },
  {
    match: /太暗|太黑|欠曝|不够亮|偏暗|提亮|too dark|underexpos/,
    ids: [268, 47, 49, 46, 121, 209, 191],
  },
  { match: /过曝|太亮|发白|死白|曝光过度|too bright|overexpos/, ids: [46, 54, 47, 170, 126] },
  { match: /噪[点声]|颗粒感|降噪|高感|nois[ey]|grainy/, ids: [41, 42, 268, 43, 267, 18] },
  {
    match:
      /偏[黄蓝绿红橙]|发[黄蓝绿红]|太黄|偏色|色偏|颜色不对|色温|白平衡|too yellow|white balance|color cast/,
    ids: [75, 73, 74, 76, 77, 142, 186, 213],
  },
  { match: /直出|胶片|pf3|用户定义|film look|picture styles/, ids: [281, 282, 283, 79, 80] },
  { match: /新手|入门|小白|零基础|第一次拍|beginner/, ids: beginnerPath.map((l) => l.id) },
]
const normalize = (s: string) => s.normalize('NFKC').trim().toLowerCase()
const index = courseOrder.map((lesson) => {
  const { title, scene, chapter, task } = lesson
  const terms = [title, task, SCENES[scene].name, chapters[chapter - 1]!.title]
  if (isPortrait(scene)) terms.push(CAST[scene].name)
  return {
    lesson,
    title: normalize(title.zh + ' ' + title.en),
    text: normalize(terms.flatMap((v) => [v.zh, v.en]).join(' ')),
  }
})

/** Rank combined intents first, then exact wording and related exercises. */
export function findLessons(query: string): Lesson[] {
  const q = normalize(query)
  if (!q) return []
  const number = /^(?:#|第|lesson\s*)?\s*(\d{1,3})\s*(?:节|课)?$/.exec(q)
  if (number) return lessons.filter((l) => l.id === Number(number[1]))
  const goals = intents.filter((intent) => intent.match.test(q))
  const words = q.split(/[\s，、,？?!！。]+/).filter(Boolean)
  const ranked: { lesson: Lesson; score: number }[] = []
  for (const { lesson, title, text } of index) {
    let score = title.includes(q)
      ? 95
      : text.includes(q)
        ? 40
        : words.length && words.every((w) => text.includes(w))
          ? 25
          : 0
    let matches = 0
    for (const intent of goals) {
      const at = intent.ids.indexOf(lesson.id)
      if (at >= 0 || intent.chapter === lesson.chapter) {
        matches++
        score += at >= 0 ? (at === 0 ? 130 : 70 - at) : 10
      }
    }
    if (score) ranked.push({ lesson, score: score + 180 * matches })
  }
  return ranked.sort((a, b) => b.score - a.score).map((r) => r.lesson)
}
