import type { SceneId } from '../../world/types'
import type { IconField } from './reference'

export interface IconTask {
  field: IconField
  value: string
  scene: SceneId
  reason: [string, string]
  zh: string
  en: string
}

// One diagnostic situation per factory stills slot. Each one starts from
// the same displayed settings so that changing an earlier answer cannot help.
export const iconTasks: IconTask[] = [
  {
    field: 'subject',
    reason: [
      '选「动物」后，R8 会优先寻找鸟类等动物。树枝仍会干扰识别，必要时缩小区域并把框放在鸟眼附近。',
      'Animals gives birds priority. If branches compete with the eye, use a smaller AF area and move it onto the bird.',
    ],
    value: 'animals',
    scene: 'bird',
    zh: '一只翠鸟停在芦苇间。要指定识别动物，哪一格管识别类别？',
    en: 'A kingfisher rests among reeds. Where do you tell the camera to recognise animals?',
  },
  {
    field: 'drive',
    reason: [
      '自拍 2 秒让快门松手时的震动先平息。它不会凝固车流，夜景中的灯轨仍由快门速度决定。',
      'The two-second delay lets the tripod settle. Traffic still moves during the exposure, so shutter speed determines trail length.',
    ],
    value: 'timer2',
    scene: 'skyline',
    zh: '刚把相机架好。想松开手等两秒后拍夜景，怎样设置？',
    en: 'The camera is on a tripod. Give it two seconds to settle before a night exposure.',
  },
  {
    field: 'af',
    reason: [
      '选择伺服自动对焦并持续半按快门。距离变了，伺服会继续调整焦点。高速快门负责抑制运动模糊。',
      'Hold a half-press in Servo to update focus as the car approaches. A fast shutter speed limits motion blur.',
    ],
    value: 'servo',
    scene: 'race',
    zh: '车头正在接近。让相机在半按快门期间持续对焦。',
    en: 'A car is approaching. Keep focusing continuously while the shutter is half-pressed.',
  },
  {
    field: 'metering',
    reason: [
      'R8 点测光读画面中央，移动自动对焦框不会移动测光点。先测脸，按 AF-ON 右侧星号锁住读数，再构图。',
      'Spot metering reads the centre, even when the AF point moves. Meter the face, press the star next to AF-ON and recompose.',
    ],
    value: 'spot',
    scene: 'backlit-portrait',
    zh: '人物背后很亮。只测画面正中央的一小块脸部区域。',
    en: 'There is bright light behind your subject. Meter only a small spot at the centre of the face.',
  },
  {
    field: 'wb',
    reason: [
      '日光预设保持固定的色彩参考。夕阳变暖时，照片也会变暖，相同场景的连续照片更容易比较。',
      'Daylight keeps the reference fixed, so the warm shift of sunset is visible across a sequence.',
    ],
    value: 'daylight',
    scene: 'dusk',
    zh: '想让夕阳保留暖意。把色温固定到日光预设。',
    en: 'Keep the warm glow of the sunset. Choose the daylight preset.',
  },
  {
    field: 'afArea',
    reason: [
      '定点自动对焦覆盖范围比单点更小，有助于避开相邻刻度。对准有清晰边缘的刻度，手持时注意前后晃动。',
      'Spot AF covers less area than 1-point AF. Aim at an engraved edge and avoid rocking towards the watch.',
    ],
    value: 'spot',
    scene: 'watch',
    zh: '表盘上细节紧挨着。选比单点更小的定点自动对焦区域。',
    en: 'Pick a smaller AF area than a single point for the tiny markings on this watch.',
  },
  {
    field: 'area',
    reason: [
      '1:1 截取画面中央的正方形。拍摄时看清壶嘴离边缘的距离。镜头焦距没有改变。',
      '1:1 records a central square. Check that the spout clears the edges. The focal length stays the same.',
    ],
    value: '1:1',
    scene: 'tea',
    zh: '这组茶具要拍成正方形。保持机位，选择正方形画幅。',
    en: 'Frame this tea set as a square without changing the camera position.',
  },
  {
    field: 'jpeg',
    reason: [
      '全画幅 3:2 的 M 为 3984 × 2656。圆滑弧形代表优画质，台阶代表普通。同尺寸下优画质压缩更少。',
      'Full-frame 3:2 M records 3984 × 2656 pixels. The smooth arc indicates Fine, which applies less compression than Normal at the same size.',
    ],
    value: 'FM',
    scene: 'guitar',
    zh: '成片不打算大幅裁切。选 M 尺寸、优画质的 JPEG。',
    en: 'No heavy cropping this time. Select a medium-sized, Fine JPEG.',
  },
  {
    field: 'antiFlicker',
    reason: [
      '按 INFO 检测后启用。普通防闪烁针对 100 Hz 和 120 Hz，可减少连拍之间的亮暗差，快门响应可能变慢。',
      'Use INFO to check the light. Anti-flicker times the exposure under 100 or 120 Hz light. It may delay release.',
    ],
    value: 'true',
    scene: 'keyboard',
    zh: '电子前帘下灯光以 100 Hz 闪烁。找到并启用防闪烁拍摄。',
    en: 'Under 100 Hz lights with electronic first-curtain, enable anti-flicker shooting.',
  },
  {
    field: 'style',
    reason: [
      '风光照片风格强化蓝色和绿色。机顶仍是 Av，你可以继续用光圈控制前后景的清晰范围。',
      'Landscape Picture Style enhances blues and greens. Staying in Av keeps depth of field under your control.',
    ],
    value: 'landscape',
    scene: 'lake',
    zh: '希望蓝天和树木更鲜明。保留 Av，选择风光照片风格。',
    en: 'For stronger blues and greens, stay in Av and choose the Landscape Picture Style.',
  },
  {
    field: 'shootFilter',
    reason: [
      '玩具相机效果使四角变暗并改变色调。把纸鹤的头留在中央亮处，注意四角是否损失重要细节。',
      'Toy camera effect darkens the corners and tints the scene. Keep the head in the central light and check detail near the edges.',
    ],
    value: 'toy',
    scene: 'paper-cranes',
    zh: '想用暗角把注意力引向纸鹤。留在 Av，选择玩具相机效果。',
    en: 'Draw attention to the paper crane with darker corners. Stay in Av and select Toy camera effect.',
  },
]
