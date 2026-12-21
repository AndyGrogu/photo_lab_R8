import type { Studio } from '../../studio/Studio'
import {
  allowedSizes,
  aspectChoices,
  photoSize,
  type JpegSize,
  type SensorArea,
} from '../../studio/format'
import { useLocale } from '../shared'

export function FormatOptions({ studio: s }: { studio: Studio }) {
  const { t } = useLocale()
  const panorama = s.mode === 'SCN' && s.state.scn === 'panorama'
  return (
    <>
      <label>
        {t('静止图像裁切 / 长宽比', 'Still crop / aspect ratio')}
        <select
          disabled={panorama}
          value={s.area}
          onChange={(e) => s.setFormat(e.target.value as SensorArea, s.size)}
        >
          {aspectChoices.map((a) => (
            <option value={a} key={a}>
              {a === '3:2'
                ? t('全画幅 · 3:2', 'Full frame · 3:2')
                : a === '1.6×'
                  ? t('1.6× 裁切', '1.6× crop')
                  : a}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('JPEG 图像画质', 'JPEG size')}
        <select
          disabled={panorama || s.composite}
          value={s.outputSize}
          onChange={(e) => s.setFormat(s.area, e.target.value as JpegSize)}
        >
          {allowedSizes(s.area).map((size) => {
            const { width, height } = photoSize(s.area, size, s.portrait)
            return (
              <option key={size} value={size}>
                {size} · {width} × {height}
              </option>
            )
          })}
        </select>
      </label>
      {s.size !== 'S2' && !s.composite && !panorama && (
        <label>
          {t('JPEG 压缩质量', 'JPEG quality')}
          <select
            value={s.fine ? 'fine' : 'normal'}
            onChange={(e) => s.setFormat(s.area, s.size, s.portrait, e.target.value === 'fine')}
          >
            <option value="fine">{t('优', 'Fine')}</option>
            <option value="normal">{t('普通', 'Normal')}</option>
          </select>
        </label>
      )}
      {panorama ? (
        <p className="fine-print">
          {t('全景使用独立的宽幅输出。', 'Panoramas use their own output size.')}
        </p>
      ) : (
        Math.max(s.dimensions.width, s.dimensions.height) >= 3700 && (
          <p className="fine-print">
            {t(
              '大幅输出需要更长时间。连续练习时建议选 S2。',
              'Large images take longer to develop. S2 is recommended for repeated practice.',
            )}
          </p>
        )
      )}
    </>
  )
}
