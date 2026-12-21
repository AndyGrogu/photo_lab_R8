import { isAcceptablySharp, backgroundBlurPx } from '../optics/optics'
import { FULL_FRAME } from '../optics/types'
import { local as l, type Localized } from '../i18n'
import { SCENES } from '../world/catalog'
import { inside } from './frame'
import type { Picture } from './sensor'

export interface Observation {
  title: Localized
  detail: Localized
  tone: 'caution' | 'good' | 'note'
}

/** Offer a control that is actually available in the mode used for the shot. */
function exposureAdvice(f: Picture['frame']): Localized {
  const s = f.settings
  const dark = f.exposureStops < 0
  if (f.bracketEV)
    return l(
      '这张是包围曝光中的偏移帧。按回放和 INFO 对照整组，先找高光和暗部都合意的一张。',
      'This frame is offset in a bracket. Use playback and INFO to compare the whole set for the detail you want.',
    )
  if (s.actualMode === 'B')
    return dark
      ? l(
          '按 MENU → 拍摄 7 → B 门定时器延长时间。时长翻倍会多收一档光。',
          'Extend the Bulb timer in MENU → Shooting 7. Twice the duration adds one stop of light.',
        )
      : l(
          '在 MENU → 拍摄 7 → B 门定时器缩短时间。时长减半会少收一档光。',
          'Shorten the Bulb timer in MENU → Shooting 7. Half the duration removes one stop of light.',
        )
  if (s.actualMode === 'A+' && !f.movie)
    return dark
      ? l(
          '按机背十字键中央 Q/SET，进入创意辅助，把亮度调高一点，复查主体阴影。',
          'Press rear Q/SET for Creative Assist. Raise Brightness a little and check the subject’s shadows.',
        )
      : l(
          '按机背 Q/SET → 创意辅助，降低亮度，放大检查浅色区域的纹理。',
          'Use rear Q/SET → Creative Assist to lower Brightness. Magnify the pale areas to check texture.',
        )
  if (s.actualMode === 'M' && s.autoIso)
    return f.movie
      ? l(
          '在短片 MENU → 拍摄 2 → 曝光补偿调节自动 ISO 的目标，先试一小格再检查。',
          'Adjust the Auto ISO target in movie MENU → Shooting 2 → Exposure comp. Try one click and check again.',
        )
      : l(
          'M 和 ISO 自动可在 MENU → 拍摄 2 → 曝光补偿/AEB 用左右键调补偿。留意 ISO 是否已到上下限。',
          'In M with Auto ISO use left/right in MENU → Shooting 2 → Expo.comp./AEB. Check whether ISO has reached a limit.',
        )
  if (s.actualMode === 'Fv')
    return s.autoAperture || s.autoShutter || s.autoIso
      ? l(
          '用速控转盘选曝光标尺，主拨盘调补偿。观察相机改变了哪一个自动项。',
          'Select the exposure scale with the Quick Control dial and adjust with Main. Watch which Auto setting changes.',
        )
      : l(
          '用速控转盘选择快门或光圈，再用主拨盘调值。短按机背删除键可把所选项交回自动。',
          'Select shutter or aperture with Quick Control and change it with Main. Tap Erase in shooting view to restore Auto for that item.',
        )
  if (s.actualMode === 'M')
    return dark
      ? l(
          'M 下用拇指速控转盘开大光圈。主体静止时，也可把相机架稳，用食指主拨盘放慢快门。',
          'Open the aperture with the Quick Control dial. For a still subject, use a tripod and slow the shutter with Main.',
        )
      : l(
          'M 下用食指主拨盘加快快门，或用拇指速控转盘收小光圈，再看亮部纹理。',
          'In M use Main for a faster shutter or Quick Control for a smaller aperture, then check highlight texture.',
        )
  if (
    s.actualMode === 'A+' ||
    s.actualMode === 'SCN' ||
    s.actualMode === 'Filter' ||
    s.actualMode === 'Hybrid'
  )
    return l(
      '先调整受光方向。想手动改亮度，可转到 Av，用拇指速控转盘调曝光补偿。',
      'Try a different direction of light. For exposure compensation, turn to Av and use the Quick Control dial.',
    )
  if (dark && f.scene === 'backlit-portrait')
    return l(
      '想保留脸部时，用中央点测光对脸，按 AF-ON 右侧的星号锁曝光再构图。若有意拍剪影，查看轮廓即可。',
      'For face detail, spot-meter the centred face and press the star beside AF-ON before recomposing. For a silhouette, check the outline.',
    )
  if (dark && f.scene === 'snow-field')
    return l(
      '雪地会让测光趋向中灰。用拇指速控转盘逐步加正补偿，拍后放大看雪纹。',
      'Snow can meter as grey. Use the Quick Control dial to add compensation gradually, then magnify snow texture.',
    )
  if (dark && s.autoIso && s.iso >= s.autoIsoMax)
    return l(
      '自动 ISO 已到上限。要保住快门速度时，可在拍摄 2 → ISO 感光度设置里提高自动上限。',
      'Auto ISO reached its ceiling. To retain shutter speed, check the upper limit in Shooting 2 → ISO speed settings.',
    )
  return dark
    ? l(
        '半按测光后松开，用拇指速控转盘向正方向加一格，观察主体暗部有没有多出细节。',
        'Half-press to meter, release and turn Quick Control one click towards plus. Check shadow texture on the subject.',
      )
    : l(
        '半按后用速控转盘向负方向调一格。回放时按 INFO，观察柱状图的右端。',
        'After metering, turn Quick Control one click towards minus. Use INFO in playback to check the right edge of the histogram.',
      )
}

export function observations(
  picture: Pick<Picture, 'histogram' | 'frame' | 'referenceK'>,
): Observation[] {
  const { frame: f, histogram: h, referenceK } = picture
  if (f.card) {
    if (!referenceK)
      return [
        {
          tone: 'caution',
          title: l('灰卡采样失败', 'Grey card not usable'),
          detail: l(
            '过暗或过亮会损失颜色。检查曝光量指示标记，回到零附近后再拍。原白平衡参考值已保留。',
            'Clipped or dark channels lose colour. Meter close to zero and try again. Your earlier reference was kept.',
          ),
        },
      ]
    const k = ' ≈ ' + referenceK + ' K'
    const saved = f.card === 'register'
    return [
      {
        tone: 'good',
        title: saved
          ? l('已注册自定义白平衡' + k, 'Custom WB registered' + k)
          : l('已拍下白平衡参考图像' + k, 'WB reference captured' + k),
        detail: saved
          ? l(
              '移开灰卡，将镜头拨回 AF，再拍一张对比白色和肤色。光线改变后需要重新注册。',
              'Remove the grey card, set the lens back to AF and compare whites and skin tones. Repeat under new lighting.',
            )
          : l(
              '按机背左上 MENU，进入拍摄 4 → 自定义白平衡。转速控转盘选这张，按 Q/SET 选确定。回到白平衡，选择自定义。',
              'Press rear MENU at top left. Under Shoot 4 → Custom White Balance select this photo with Quick Control. Press Q/SET and select OK. In White balance choose Custom.',
            ),
      },
    ]
  }
  const scene = SCENES[f.scene],
    s = f.settings
  const observations: Observation[] = []
  const note = (title: Localized, detail: Localized, tone: Observation['tone'] = 'caution') =>
    observations.push({ title, detail, tone })
  const ev = Math.round(Math.abs(f.exposureStops) * 10) / 10
  if (!inside(f) && scene.theme !== 'landscape')
    note(
      l('主训练对象出画', 'Practice target out of frame'),
      s.lens === 'rf85'
        ? l(
            '85 mm 定焦需要移动机位。先后退找回' +
              scene.subject.zh +
              '，再半按对焦。按 R 可复位机位。',
            'Step back to find the ' +
              scene.subject.en.toLowerCase() +
              ' with the 85 mm prime, then half-press. R resets the viewpoint.',
          )
        : l(
            '转动变焦环退到广角端，找回' + scene.subject.zh + '，再拉近重新半按（R 复位机位）。',
            'Zoom out to find the ' +
              scene.subject.en.toLowerCase() +
              ', then zoom in and half-press again (R resets the viewpoint).',
          ),
    )
  if (f.exposureStops < -0.5) {
    note(l('主体偏暗约 ' + ev + ' 档', 'Subject about ' + ev + ' stops dark'), exposureAdvice(f))
  } else if (f.exposureStops > 0.5) {
    note(l('主体偏亮约 ' + ev + ' 档', 'Subject about ' + ev + ' stops bright'), exposureAdvice(f))
  } else {
    note(
      l('主体曝光接近参考值', 'Subject near the reference exposure'),
      l(
        '主体亮度在参考值半档以内。按回放和 INFO 看柱状图两端，再放大检查最重要的亮暗细节。',
        'Within half a stop of the reference. Use playback and INFO to check both histogram edges, then inspect key detail.',
      ),
      'good',
    )
  }
  if (
    inside(f) &&
    !(scene.theme === 'landscape' && f.targetIndex) &&
    !isAcceptablySharp(s, f.subjectDistanceM, FULL_FRAME)
  )
    note(
      l('焦点偏离主体', 'Focus misses the subject'),
      f.tooClose
        ? l(
            '从机顶焦平面标记算起，这个焦段至少需要 ' + s.minFocusM + ' 米。后退一点再半按。',
            'Allow at least ' +
              s.minFocusM +
              ' m from the focal plane mark at this focal length. Step back and half-press again.',
          )
        : s.af === 'mf'
          ? l(
              '镜身在 MF。按机背星号下方的放大键，缓转对焦环，找轮廓最清楚的位置。',
              'The lens is in MF. Press the magnifier below the rear star and turn the focus ring slowly for the sharpest edge.',
            )
          : Math.abs(f.approachMps) > 0.2 && s.af === 'oneShot'
            ? l(
                '主体在改变距离，单次锁焦后很快会离开清晰区。按机背 Q/SET 改用伺服，保持半按跟住再拍。',
                'Distance is changing after focus locks. Use rear Q/SET for Servo and maintain a half-press to follow.',
              )
            : l(
                '先轻触屏幕上要清楚的纹理，再半按。回放时用星号下方的放大键检查焦点。',
                'Touch the texture you want sharp and half-press. Check focus in playback with the magnifier below the star.',
              ),
    )
  if (f.shakePx > 1.2)
    note(
      l('存在机震', 'Camera shake'),
      l(
        '手持先把镜头 STABILIZER 拨至 ON，半按等画面稳定。再试 Tv，转主拨盘缩短曝光。长曝光可用脚架。',
        'For handheld shots switch lens STABILIZER to ON and half-press to settle. Try a faster speed with the Main dial in Tv. Use a tripod for long exposures.',
      ),
    )
  if (f.manualPan && inside(f)) {
    const error = +f.motionPx.toFixed(1)
    const matched = error <= 8
    note(
      l('跟随后的拖影约 ' + error + ' px', 'Residual trail about ' + error + ' px'),
      matched
        ? l(
            '跟随速度接近。保持转动到曝光结束，再用更强的摇摄效果比较背景线条。',
            'Your pan nearly matched the subject. Follow through and compare a stronger panning effect for longer background streaks.',
          )
        : f.panSpeed * f.panTarget < 0
          ? l(
              '相机转向和主体相反。先半按跟住车身，腰部顺着行驶方向转动。保持同速再全按。',
              'The camera turned against the subject. Half-press on the car, turn from your waist in its direction and shoot as your speeds match.',
            )
          : Math.abs(f.panSpeed) < Math.abs(f.panTarget)
            ? l(
                '机身跟得慢了。提前转动，让主体在画面里保持同一位置。',
                'Your pan fell behind. Start earlier and keep the subject in the same part of the frame.',
              )
            : l(
                '机身转得太快。放慢一点，按下时继续跟随。',
                'The camera moved ahead. Slow the pan and follow through the shutter release.',
              ),
      matched ? 'good' : 'caution',
    )
  } else if (f.motionPx > 2)
    note(
      l('主体留下运动轨迹', 'Subject motion trail'),
      l(
        '若想定格，模式转盘选 Tv，食指转主拨盘加快快门。若想表现速度，放大静止边缘确认机身够稳。',
        'To freeze action, turn to Tv and use the Main dial for a faster shutter. For deliberate trails, check that stationary edges are sharp.',
      ),
      'note',
    )
  if (h.clippedHighlights > 0.01)
    note(
      l('有高光溢出', 'Clipped highlights'),
      l(
        '先放大纯白处。若只是灯芯或水面闪点可保留，若是皮肤或雪纹，试减 1/3 档再比较。',
        'Magnify pure white areas. Light sources and glints may be fine. For lost skin or snow texture try one third of a stop less.',
      ),
    )
  if (h.clippedShadows > 0.03)
    note(
      l('部分暗部丢失细节', 'Blocked shadows'),
      l(
        '按回放与 INFO 检查柱状图。想找回暗部纹理，先看右边能否再容纳一点亮度，剪影则看轮廓。',
        'Use playback and INFO to check the histogram. For more shadow detail, first check highlight room. For silhouettes, inspect the outline.',
      ),
    )
  if (s.iso >= 3200)
    note(
      l('高感光度噪点', 'High-ISO noise'),
      l(
        '回放时按星号下方的放大键看暗处。静物可架稳机身延长曝光，再用 M-Fn 和速控转盘降低 ISO。',
        'Use the magnifier below the star to inspect shadows. For still life, try support and a longer exposure, then lower ISO with M-Fn and Quick Control.',
      ),
      'note',
    )
  const sourceK = f.lighting?.kelvin ?? scene.kelvin
  const temp = s.wbKelvin - sourceK
  if (Math.abs(temp) > 950)
    note(
      temp > 0 ? l('色调偏暖', 'Warm cast') : l('色调偏冷', 'Cool cast'),
      l(
        '想让白色更中性，转到创意区，按 MENU → 拍摄 4 → 白平衡，选 K，主拨盘调至约 ' +
          sourceK +
          ' K。',
        'For neutral whites use a Creative Zone mode. Choose K in MENU → Shooting 4 → White balance. Turn Main to about ' +
          sourceK +
          ' K.',
      ),
      'note',
    )
  const bg = backgroundBlurPx(s, f.backgroundDistanceM, FULL_FRAME, 1500 * f.crop)
  if (observations.length === 1 && inside(f))
    note(
      bg > 3
        ? l('主体和背景分离', 'Background separation')
        : l('比较景深', 'Compare depth of field'),
      bg > 3
        ? l(
            '保持机位，模式转盘选 Av。主拨盘收小光圈，再拍一张比较背景纹理和主体轮廓。',
            'Stay in position and turn to Av. Stop down with the Main dial and compare background texture and subject outlines.',
          )
        : l(
            '机顶转 Av，主拨盘开大光圈。若已开到最大，试着增加主体与背景之间的距离，再比较虚化。',
            'Select Av and open the aperture with the Main dial. If already wide open, increase the subject-to-background gap and compare blur.',
          ),
      'note',
    )
  return observations
}
