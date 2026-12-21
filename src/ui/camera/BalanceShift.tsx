import { useLayoutEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Trash2, Undo2 } from 'lucide-react'
import type { BodyKey } from '../../camera/controls'
import { balanceGrid, balanceSeries, cameraLabel } from '../../camera'
import type { Studio } from '../../studio/Studio'
import { useLocale } from '../shared'
import { Glyph } from '../quick/Glyph'
import { delta } from '../quick/Layout'
import type { CameraScreen } from '../view'

export function returnScreen(from?: 'wb' | 'wbAB' | 'direct'): CameraScreen {
  if (!from) return { type: 'menu' }
  return from === 'direct' ? { type: 'direct', field: 'wb' } : { type: 'quick', field: from }
}

export function useBalanceShift(
  s: Studio,
  display: CameraScreen,
  show: (screen: CameraScreen) => void,
  target?: { wbAB?: number; wbGM?: number },
) {
  const { t, lang } = useLocale()
  const active = display?.type === 'wbShift'
  const [point, place] = useState(() => balanceGrid(s.state))
  useLayoutEffect(() => {
    if (active) place(balanceGrid(s.state))
  }, [active])
  useLayoutEffect(() => {
    if (!active) return
    s.previewBalance(point)
    return () => s.previewBalance(null)
  }, [active, point, s])
  if (!active) return
  const back = () => show(returnScreen(display.from))
  const { wbAB: ab, wbGM: gm, wbBracket: steps } = point
  const span = !!s.options.wbBracket
  const move = (ab: number, gm: number, steps: number) =>
    place(balanceGrid({ ...s.state, wbAB: ab, wbGM: gm, wbBracket: steps }))
  function input(key: BodyKey, d = 1) {
    if (key === 'set' || key === 'q') {
      s.set(point)
      if (ab || gm) s.operate('wbShift')
      back()
    } else if (key === 'menu') back()
    else if (key === 'erase' || key === 'eraseAll') move(0, 0, 0)
    else if (key === 'right' || key === 'left') move(ab + delta(key, d), gm, steps)
    else if (key === 'up' || key === 'down') move(ab, gm - delta(key, d), steps)
    else if (key === 'quick') {
      if (span) move(ab, gm, steps + d)
    } else return false
    return true
  }
  const summary =
    (ab ? cameraLabel('wbAB', ab, lang) : '0') +
    ', ' +
    (gm ? cameraLabel('wbGM', gm, lang) : '0') +
    (span ? (steps ? ' / ' + cameraLabel('wbBracket', steps, lang) : ' / ±0') : '')
  const dx = (target?.wbAB ?? ab) - ab,
    dy = (target?.wbGM ?? gm) - gm
  const highlight: BodyKey = dx
    ? dx < 0
      ? 'left'
      : 'right'
    : dy
      ? dy < 0
        ? 'down'
        : 'up'
      : 'set'
  const hint =
    dx || dy
      ? t(
          '机背十字键左右移向 B/A，上下移向 G/M。按中央 Q/SET 确认。',
          'Move left/right for B/A or up/down for G/M. Press Q/SET to save.',
        )
      : span
        ? t(
            '十字键调偏移，速控转盘设包围，删除键清零，Q/SET 保存。',
            'Use the cross keys for shift and Quick Control for bracketing. Erase resets. Q/SET saves.',
          )
        : t(
            '十字键移动，删除键清零，按 Q/SET 确认。',
            'Use the cross keys to move, Erase to reset and Q/SET to confirm.',
          )
  return {
    input,
    highlight,
    hint,
    field: 'wbAB',
    point,
    title: t('白平衡校正', 'WB correction') + ' · ' + summary,
    screen: (
      <section
        className="r8-q menu-wb"
        onWheel={(e) => {
          e.stopPropagation()
          input('quick', Math.sign(e.deltaY))
        }}
      >
        <button className="wb-zero" onClick={() => input('erase')}>
          <b>
            <Trash2 />
          </b>
          {t('全部清除', 'Clear all')}
        </button>
        <button className="wb-back" aria-label={t('返回', 'Return')} onClick={() => input('menu')}>
          <Undo2 />
        </button>
        <div className="wb-reading">
          <span>{summary}</span>
          <Glyph id="wb" value={s.state.wb} text="WB" />
        </div>
        <div className="wb-graph">
          <button
            className="wb-map"
            aria-label={t('点选白平衡偏移', 'Set WB shift')}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              move(
                Math.floor(((e.clientX - r.left) / r.width) * 19) - 9,
                9 - Math.floor(((e.clientY - r.top) / r.height) * 19),
                steps,
              )
            }}
          >
            {balanceSeries({ ...s.state, ...point }).map(({ wbAB, wbGM }) => (
              <i
                key={wbAB + ',' + wbGM}
                style={{ left: (100 * (wbAB + 9)) / 19 + '%', top: (100 * (9 - wbGM)) / 19 + '%' }}
              />
            ))}
          </button>
          <b className="wb-left">B</b>
          <b className="wb-right">A</b>
          <b className="wb-up">G</b>
          <b className="wb-down">M</b>
        </div>
        <div className="wb-adjust">
          <span>✥ {t('偏移', 'Shift')}</span>
          {span && (
            <>
              <button
                aria-label={t('向洋红色与绿色包围', 'Toward M/G bracketing')}
                onClick={() => input('quick', -1)}
              >
                <ChevronLeft />
              </button>
              <span>
                <i className="dial-mark" />
                {t('包围', 'Bkt.')}
              </span>
              <button
                aria-label={t('向蓝色与琥珀色包围', 'Toward B/A bracketing')}
                onClick={() => input('quick', 1)}
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </section>
    ),
  }
}
