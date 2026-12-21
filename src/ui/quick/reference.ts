import {
  DEFAULT_CAMERA,
  cameraOptions,
  cameraLabel,
  fieldLabel,
  updateCamera,
  type CameraField,
} from '../../camera'
import { photoLayout } from './items'
import { allowedSizes, aspectChoices } from '../../studio/format'
import type { Lang } from '../../i18n'

// Still-photography diagram shared by the field guide and the two-step
// Quick Control drill. The starting configuration matches the reference LCD.
const sample = updateCamera(DEFAULT_CAMERA, {
  mode: 'Av',
  af: 'oneShot',
  afArea: 'point',
  metering: 'center',
  style: 'portrait',
  antiFlicker: true,
})
const choices = cameraOptions(sample)
export const tips: Record<string, [string, string]> = {
  afArea: [
    '单点适合指定一枚键帽。追移动主体可扩大区域，减少目标出框的机会。',
    'Use one point for a single keycap. Choose a larger area to help keep a moving subject in the frame.',
  ],
  af: [
    '静物用单次自动对焦。拍摄距离一直在变时试伺服，持续半按。',
    'One-Shot suits still subjects. Try Servo and keep a half-press when distance keeps changing.',
  ],
  subject: [
    '一个明显主体可先试自动。隔着枝叶拍鸟选动物，多人同框选人物，再点要拍的脸。',
    'Try Auto for one obvious subject. Choose Animals for a bird behind branches, or People and tap the face in a group.',
  ],
  jpeg: [
    '大尺寸给后期裁切留空间。弧面代表优，台阶代表普通。这里展示 JPEG 选项。',
    'Choose L for more cropping room. The smooth curve means Fine. The steps mean Normal. This guide shows JPEG.',
  ],
  drive: [
    '静物从单拍开始，转瞬即逝的表情用连拍。脚架拍慢门可用 2 秒自拍减轻按快门时的晃动。',
    'Start with single shooting. Try continuous drive for a fleeting expression, or the 2-second timer to let a tripod settle.',
  ],
  metering: [
    '评价测光先看全局。点测光放在画面中央，测好主体后可用星号键锁定再构图。',
    'Evaluative uses the whole scene. Spot metering reads the centre. Meter the subject, lock AE with the star, then recompose.',
  ],
  antiFlicker: [
    '室内灯光下使用电子前帘，按 INFO 检查闪烁。解决亮度不匀比单纯提高 ISO 更合适。',
    'Under indoor lighting use electronic first-curtain and press INFO to check flicker. Raising ISO alone cannot even out bands.',
  ],
  wb: [
    '白纸偏橙或偏蓝时检查白平衡。暖灯下可比较两种 AWB 对氛围和白色的取舍。',
    'Check white balance when paper looks orange or blue. Compare the two AWB settings under warm lights.',
  ],
  style: [
    '人像风格偏重肤色。想比较风格的影响，先固定曝光、构图和白平衡。',
    'Portrait prioritises skin tones. Keep exposure, framing and white balance fixed when comparing styles.',
  ],
  shootFilter: [
    '创意滤镜改变成片效果。练习判断锐度、噪点和色彩时先关闭。',
    'Creative filters change the result. Switch them off to judge sharpness, noise or colour.',
  ],
  area: [
    'FULL 使用全画幅。1.6× 只记录中央区域，视角变窄，镜头本身的焦距不变。',
    'FULL uses the full frame. 1.6× records only the centre, narrowing the view without changing lens focal length.',
  ],
}
export type IconField = CameraField | 'jpeg' | 'area'
function options(id: IconField) {
  if (id === 'area') return [...aspectChoices]
  if (id === 'jpeg')
    return allowedSizes('3:2').flatMap((size) =>
      size === 'S2' ? ['FS2'] : ['F' + size, 'N' + size],
    )
  return choices[id]!.filter((v) => v !== 'mf' && v !== 'white')
}
function name(id: IconField, lang: Lang) {
  if (id === 'area')
    return lang === 'zh' ? '静止图像裁切/长宽比' : 'Still img cropping/aspect ratio'
  if (id === 'jpeg') return lang === 'zh' ? '图像画质' : 'Image quality'
  return fieldLabel(id, lang, sample)
}
export function label(id: IconField, v: string | number | boolean, lang: Lang) {
  if (id === 'area') return v === '3:2' ? 'FULL 3:2' : String(v)
  if (id === 'jpeg')
    return (
      String(v).slice(1) +
      ' · ' +
      (String(v)[0] === 'F' ? (lang === 'zh' ? '优' : 'Fine') : lang === 'zh' ? '普通' : 'Normal')
    )
  return cameraLabel(id, v as (typeof sample)[CameraField], lang, sample)
}

export const entries = (photoLayout as IconField[]).map((id) => {
  const value = String(id === 'jpeg' ? 'FL' : id === 'area' ? '3:2' : sample[id])
  const zh = name(id, 'zh'),
    en = name(id, 'en')
  const values = options(id)
  return { id, value, values, zh, en }
})
