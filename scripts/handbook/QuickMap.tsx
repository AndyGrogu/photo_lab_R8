import { Undo2 } from 'lucide-react'
import { Glyph } from '../../src/ui/quick/Glyph'
import { entries, label, tips } from '../../src/ui/quick/reference'

const pair = (zh: string, en: string) => (
  <>
    <span lang="zh-CN">{zh}</span>
    <span lang="en">{en}</span>
  </>
)
export function QuickMap() {
  const slots = entries.map(({ id, value, zh, en, values }) => (
    <button key={id} data-icon={id} data-q={id} aria-label={zh + ' · ' + en}>
      {values.map((v) => (
        <span key={String(v)} className="map-value" hidden={String(v) !== value}>
          <Glyph id={id} value={String(v)} text={en} />
        </span>
      ))}
    </button>
  ))
  return (
    <div id="find-quick" hidden>
      <div className="quick-example">
        <img alt="" id="example-camera-view" />
        <div className="r8-q">
          <div className="qc-col">{slots.slice(0, 6)}</div>
          <div className="qc-col qc-right">
            <button id="map-return" className="qc-return" aria-label="返回 / Back">
              <Undo2 />
            </button>
            {slots.slice(6)}
          </div>
          {entries.map(({ id, zh, en, values, value }) => (
            <div key={id} data-strip={id} hidden>
              <div className="qc-banner">
                <strong>{pair(zh, en)}</strong>
              </div>
              <div className="qc-strip" data-options={id}>
                {values.map((v) => {
                  const z = label(id, v, 'zh'),
                    e = label(id, v, 'en')
                  return (
                    <button
                      key={String(v)}
                      aria-pressed={String(v) === value}
                      data-z={z}
                      data-e={e}
                      aria-label={z + ' · ' + e}
                    >
                      <Glyph id={id} value={String(v)} text={e} inOption />
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="location-copy" aria-live="polite">
        <b id="icon-caption" />
        {entries.map(({ id }) => (
          <p data-tip={id} key={id} hidden>
            {pair(...tips[id]!)}
          </p>
        ))}
      </div>
      <p className="map-note">
        {pair(
          '照片 Av 档的图标练习。先点两侧项目，再点下方图标辨认。实机上拇指转速控转盘选项目，食指转主拨盘改值。各项独立演示，不会修改课内照片。',
          'Stills in Av. Tap a side control and identify the icons below. On the camera use Quick Control to select, then turn Main to adjust. The examples are independent and leave the photo unchanged.',
        )}
      </p>
    </div>
  )
}
