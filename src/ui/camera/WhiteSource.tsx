import { useLayoutEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Undo2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import type { Studio } from '../../studio/Studio'
import { labelId, type RecordInfo } from '../../studio/album'
import { Glyph } from '../quick/Glyph'
import { delta, wrap } from '../quick/Layout'
import { useLocale } from '../shared'
import type { CameraScreen } from '../view'

export function CardTarget() {
  return (
    <div className="wb-target">
      <Glyph id="wb" value="custom" text="WB" />
    </div>
  )
}

export function useWhiteSource(
  s: Studio,
  display: CameraScreen,
  show: (value: CameraScreen) => void,
  album: RecordInfo[],
  toast: (text: string) => void,
) {
  const { t } = useLocale()
  const active = display?.type === 'wbSource'
  const [index, choose] = useState(0)
  const [confirm, ask] = useState<boolean | null>(null)
  useLayoutEffect(() => {
    if (active) {
      choose(0)
      ask(null)
    }
  }, [active])
  if (!active) return
  const items = album.filter((item) => !item.video && item.referenceK != null)
  const item = items[index]
  const back = () => show({ type: 'menu' })
  function input(key: BodyKey, d = 1) {
    if (key === 'menu') {
      if (confirm === null) back()
      else ask(null)
    } else if (key === 'set' || key === 'q') {
      if (item && confirm === null) ask(false)
      else if (confirm) save()
      else ask(null)
    } else if (key === 'quick' || key === 'left' || key === 'right') {
      if (confirm !== null) ask(!confirm)
      else if (item) choose(wrap(index + delta(key, d), items.length))
    } else if (!['main', 'up', 'down', 'info', 'erase', 'eraseAll'].includes(key)) return false
    return true
  }
  function save() {
    s.set({ customKelvin: item!.referenceK! })
    back()
    toast(
      t(
        '已导入。到「白平衡」选择自定义图标。',
        'Imported. Select the Custom icon in White balance.',
      ),
    )
  }
  const hint = !item
    ? t(
        '按 MENU 返回，半按快门取景。在拍照模式放入灰卡，镜筒拨至 MF，标准曝光拍一张。',
        'MENU to return. Half-press for live view. In stills insert a grey card, switch the lens to MF and shoot at standard exposure.',
      )
    : confirm !== null
      ? t(
          '按十字键左右选「确定」，按 Q/SET 导入。回到白平衡，选自定义图标。',
          'Use Left/Right to select OK and press Q/SET. Then select the Custom icon in White balance.',
        )
      : t(
          '转机顶右后侧速控转盘，选同一光线下拍的白纸或灰卡，按机背 Q/SET。',
          'Turn Quick Control at top rear to a neutral card shot in the same light. Press rear Q/SET.',
        )
  const highlight: BodyKey = !item
    ? 'menu'
    : confirm === false
      ? 'right'
      : confirm || item.frame.card
        ? 'set'
        : 'quick'
  const symbol = <Glyph id="wb" value="custom" text="WB" />
  const step = (d: number) => input('quick', d)
  return {
    input,
    highlight,
    hint,
    field: 'customKelvin',
    confirm,
    title: t('自定义白平衡', 'Custom White Balance') + (item ? ' · ' + labelId(item) : ''),
    screen: (
      <section
        className="r8-q wb-source"
        onWheel={(e) => {
          e.stopPropagation()
          step(Math.sign(e.deltaY))
        }}
      >
        {item ? (
          <img draggable="false" alt={labelId(item)} src={item.thumb} />
        ) : (
          <p>{t('没有可用的参考图像', 'No reference images available')}</p>
        )}
        <div className="wb-badge">{symbol}</div>
        {items.length > 1 && (
          <>
            <button
              className="wb-prev"
              aria-label={t('上一张', 'Previous')}
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button className="wb-next" aria-label={t('下一张', 'Next')} onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </>
        )}
        <footer>
          {item && (
            <button onClick={() => input('set')}>
              <b>SET</b>
              {symbol}
            </button>
          )}
          <button onClick={() => input('menu')}>
            <b>MENU</b>
            <Undo2 />
          </button>
        </footer>
        {confirm !== null && (
          <div className="wb-confirm">
            <div>
              <p>{t('使用此图像的白平衡数据', 'Use WB data from this image')}?</p>
              <button aria-pressed={!confirm} onClick={() => ask(null)}>
                {t('取消', 'Cancel')}
              </button>
              <button aria-pressed={confirm} onClick={save}>
                {t('确定', 'OK')}
              </button>
            </div>
          </div>
        )}
      </section>
    ),
  }
}
