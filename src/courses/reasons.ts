import type { Lang } from '../i18n'
import type { Frame } from '../studio/frame'

/** Explain the live result, including resolved Auto values and the current camera position. */
export function settingReason(field: string, frame: Frame, lang: Lang): string {
  const { settings: s, movie, scene, subjectDistanceM: distance } = frame
  const t = (zh: string, en: string) => (lang === 'zh' ? zh : en)
  const moving = Math.abs(frame.approachMps) > 0.2 || Math.abs(frame.panTarget) > 0.01
  const f = s.focalLengthMm
  const seconds = s.effectiveShutterSeconds

  switch (field) {
    case 'shootingInfo':
    case 'profiles':
      return t(
        '网格与水准仪帮助摆正构图，柱状图帮助判断曝光。这些标记只用于取景。',
        'Use the grid and level to line up a shot. Check exposure with the histogram. These marks stay out of your photo.',
      )
    case 'focusGuide':
      return t(
        '微距时焦点容易偏移。镜筒拨到 MF，轻触花蕊或刻度，转对焦环让三角重合变绿。',
        'At close range, a tiny movement matters. Set MF, tap the detail and turn the focus ring until the arrows meet in green.',
      )
    case 'mfPeak':
    case 'peaking':
      return t(
        '手动对焦时着色标记清晰边缘。放大看细节时轮廓消失，照片也不会带上颜色。',
        'Peaking marks sharp edges in MF. It hides for magnification and never colors the saved image.',
      )
    case 'peakLevel':
      return t(
        '高能看到更多轮廓。草地、织物等细节太密时改低，更容易找出最清楚的边缘。',
        'High shows more edges. Try Low on busy fabric or grass to isolate the strongest edges.',
      )
    case 'peakColor':
      return t(
        '选和主体反差大的颜色。例如拍红花时选蓝色，便于辨认花瓣边缘。',
        'Pick a color that contrasts with your subject. Blue is easier to see on a red flower.',
      )
    case 'lensInfo':
    case 'distanceDisplay':
    case 'distanceTiming':
    case 'distanceUnit':
      return t(
        '距离从机顶的焦平面标记算起。拍小物件时留意最近对焦距离，太近就后退。',
        'Focus distance starts at the focal plane mark on top. Step back if a detail is inside the lens limit.',
      )
    case 'focalDisplay':
      return t(
        '焦距表示取景范围。变焦时看毫米数，拍完后在机背回放核对。',
        'Focal length changes how much fits in the frame. Read the millimetres as you zoom, then check in playback.',
      )
    case 'grid':
      return t(
        '3×3 帮你找三分点，6×4 方便对齐建筑，对角线适合寻找引导线。',
        'Use 3×3 for thirds, 6×4 to align buildings, and diagonals to spot leading lines.',
      )
    case 'histogram':
    case 'luminance':
      return t(
        '亮度图看明暗，RGB 分开看各通道。拍红花时先检查红色有没有挤到最右边。',
        'Brightness shows overall tone. RGB checks each channel separately. Watch the right edge of red when shooting a flower.',
      )
    case 'meterTimer':
      return t(
        '重新构图慢时延长测光时间，锁好的曝光就不会太早失效。',
        'A longer timer keeps the exposure reading active while you recompose.',
      )
    case 'playFocus':
      return t(
        '红框记录对焦位置。放大看细节，检查拍摄时有没有晃动。',
        'The red frame marks the focus point. Magnify the photo to check for shake.',
      )
    case 'playAlert':
      return t(
        '亮部闪烁时，先看它是否是需要保留纹理的地方。',
        'If highlights blink, check whether texture in that part of the photo matters.',
      )
    case 'playGrid':
      return t(
        '用网格检查已拍照片的地平线。取景时的网格在拍摄信息显示中另设。',
        'Check the horizon in a saved photo. Set the live grid separately under Shooting info. disp.',
      )
    case 'buttons':
      return t(
        '让快门只负责测光，把对焦交给 AF-ON，重新构图时更容易保留焦点。',
        'Meter with the shutter and focus with AF-ON to keep the same focus distance as you recompose.',
      )
    case 'dials':
    case 'swapDials':
      return t(
        '把常调的项目交给手指最容易够到的拨盘，再看屏幕读数确认。',
        'Put a frequently changed setting on the dial you can reach easily, then check its readout.',
      )
    case 'wbEdit':
      return t(
        'A/B 校正冷暖，G/M 校正偏绿或偏洋红。先用画面中的白色物体判断。',
        'A/B changes warmth. G/M corrects green or magenta casts. Check a neutral white object first.',
      )
    case 'mode':
    case 'customMode':
      if (movie && s.actualMode === 'SCN')
        return t(
          '短片的 SCN 用 HDR 留住亮部，快动作可能出现重影。',
          'Movie SCN uses HDR for highlights. Check fast movement for ghosting.',
        )
      switch (s.actualMode) {
        case 'Av':
          return t(
            '主拨盘先定景深，半按检查快门是否够快。',
            'Choose depth with the Main dial, then half-press to check the speed.',
          )
        case 'Tv':
          return t(
            '主拨盘先定动作的清晰程度，半按再查光圈和 ISO。',
            'Set motion blur with the Main dial, then check aperture and ISO.',
          )
        case 'M':
          return s.autoIso
            ? t(
                '两只拨盘定快门和光圈，自动 ISO 跟随现场明暗。',
                'Both dials hold speed and aperture while Auto ISO follows the light.',
              )
            : t(
                '三项曝光都固定了，重新构图时亮度不随背景改变。',
                'With all three values fixed, changing the background leaves exposure alone.',
              )
        case 'P':
          return movie
            ? t(
                '自动曝光适合快速开录，先看灯光变化会不会让画面忽明忽暗。',
                'Autoexposure is quick to start. Watch for brightness changes as lights pass.',
              )
            : t(
                '想改变动感，半按后转主拨盘试试同亮度的另一组参数。',
                'For different motion blur, half-press and turn Main to shift the program.',
              )
        case 'Fv':
          return t(
            '拇指选项目、食指改值，短按删除键将该项交回自动。',
            'Select with your thumb, set with your index finger and tap Erase for Auto.',
          )
        case 'B':
          return t(
            '超过 30 秒可用 B 门定时器，架稳机身再曝光。',
            'For more than 30 s use a tripod and the Bulb timer.',
          )
        case 'Hybrid':
          return t(
            '按快门前先稳住几秒，让摘要短片有一段完整的开头。',
            'Frame steadily for a few seconds before the shot to lead into the digest.',
          )
        case 'SCN':
          return t(
            '先选最像现场的题材，再看自动设置能否应付动作。',
            'Choose the closest scene, then check how it handles movement.',
          )
        case 'A+':
          return t(
            '相机负责曝光，先确认四角和对焦框再拍。',
            'The camera handles exposure. Check the corners and focus frame first.',
          )
        case 'Filter':
          return t(
            '用同一构图对照滤镜前后，留意细节有没有被效果盖住。',
            'Keep the framing fixed to see what detail the effect hides.',
          )
      }
    case 'lens':
    case 'focalLengthMm':
      if (frame.tooClose)
        return t(
          '这个焦段至少要离目标 ' + s.minFocusM + ' 米，先退后再对焦。',
          'Allow at least ' + s.minFocusM + ' m at this focal length. Step back and refocus.',
        )
      if (s.lens === 'rf85')
        return t(
          '85 mm 定焦靠前后移动取景。拍人像时对准近眼，拍细节时留意焦点前后极浅的清晰范围。',
          'Move to frame with the 85 mm prime. Focus on the nearer eye for portraits. Watch the narrow band of sharpness up close.',
        )
      if (s.lens === 'tele')
        return f >= 300
          ? t(
              '长端视野窄，先在 100 mm 找到目标，再拉近检查眼睛或轮廓。',
              'The long end is narrow. Find the subject at 100 mm before zooming in.',
            )
          : t(
              '长焦先留出跟随空间，再拉近并核对最大光圈。',
              'Leave tracking room. Zoom in and recheck the widest aperture.',
            )
      if (scene === 'group')
        return t(
          '先看两端肩膀有没有被切掉，再考虑把人物拍得更大。',
          'Check both ends of the group for cropped shoulders before zooming in.',
        )
      return f <= 35
        ? t(
            '广角带进更多环境，按快门前沿四边检查一次杂物。',
            'A wider view adds context. Scan all four edges for distractions.',
          )
        : t(
            '从原位变焦能收紧画面，想改变前后物体的比例要换机位。',
            'Zoom to tighten framing. Move the camera to change relative sizes.',
          )
    case 'assistBlur':
      if (!s.assistBlur)
        return t(
          '自动会根据亮度选择背景模糊程度。手动数值越低，背景越柔。闪光摄影时此项不可用。',
          'Auto responds to the light. Lower values soften the background. This control is unavailable with flash.',
        )
      return t(
        '当前约 f/' + s.aperture + '。数值调低，远处灯点会变大。拍人像先检查近眼是否清楚。',
        'About f/' +
          s.aperture +
          ' here. Lower values spread distant lights. Check the nearer eye in a portrait.',
      )
    case 'aperture': {
      const { nearM, farM } = s.dof
      if (scene === 'group') {
        const span = nearM.toFixed(1) + '–' + (farM === Infinity ? '∞' : farM.toFixed(1))
        return t(
          '估算景深 ' + span + ' 米，要给前后排轻微晃动都留余量。',
          'Estimated depth is ' + span + ' m. Allow for slight movement in both rows.',
        )
      }
      if (distance < 1 && Number.isFinite(farM)) {
        const mm = Math.round((farM - nearM) * 1000)
        return t(
          '近摄景深估计约 ' + mm + ' 毫米，先对最重要的纹理合焦。',
          'Close-up depth is about ' + mm + ' mm. Focus on the most important texture.',
        )
      }
      if (scene === 'portrait' || scene === 'night-portrait' || scene === 'studio-portrait')
        return s.aperture <= 4
          ? t(
              '较大的开口让背景变柔，先确认近眼清楚。',
              'A wide aperture softens the background. Check the nearer eye.',
            )
          : t(
              '收小光圈给前后晃动留余地，也会带出更多背景。',
              'Stopping down allows some sway, but brings out more background detail.',
            )
      if (farM === Infinity)
        return t(
          '远界已经到无穷远，先看近处是否够清楚再继续收光圈。',
          'Depth reaches infinity. Check the foreground before stopping down more.',
        )
      return t(
        '当前景深约 ' + nearM.toFixed(1) + '–' + farM.toFixed(1) + ' 米，收小光圈能延伸范围。',
        'Depth is about ' +
          nearM.toFixed(1) +
          '–' +
          farM.toFixed(1) +
          ' m. Stop down to extend it.',
      )
    }
    case 'shutterSeconds':
      if (movie)
        return seconds > 1 / movie.fps
          ? t(
              '曝光长于一帧间隔，回放动作可能不连贯。',
              'Exposure exceeds one frame interval. Movement may look uneven.',
            )
          : t(
              '每帧曝光约占帧间隔的 ' +
                Math.round(seconds * movie.fps * 100) +
                '%，比例越小，单帧拖影越短。',
              'Exposure fills about ' +
                Math.round(seconds * movie.fps * 100) +
                '% of each interval. Less gives shorter trails.',
            )
      if (scene === 'waterfall')
        return seconds >= 0.1
          ? t(
              '慢门把水流连成线，放大旁边岩石检查脚架是否稳定。',
              'A long exposure joins the water into lines. Check rocks for shake.',
            )
          : t(
              '要看清水珠，继续缩短曝光并留意 ISO 是否过高。',
              'For distinct droplets use a brief exposure and watch ISO.',
            )
      if (scene === 'skyline')
        return seconds >= 1
          ? t(
              '数秒曝光能连起车灯，桥索是否清楚能帮你判断机震。',
              'Seconds of exposure join headlights. Check the cables for shake.',
            )
          : t(
              '短曝光保留分开的灯组，延长时间再看车轨怎样相连。',
              'Short exposures separate headlights. Try longer to join the trails.',
            )
      if (s.mode === 'SCN' && s.scn === 'panning')
        return t(
          '曝光越长，背景线越长，按到底后仍要跟住车身。',
          'Longer exposure stretches the background. Follow through after release.',
        )
      if (frame.shakePx > 1 && !s.tripod)
        return t(
          '手震可能影响细节，试更快的快门或把机身架稳。',
          'Shake may soften detail. Try a faster shutter or steady support.',
        )
      if (moving)
        return frame.motionPx > 2
          ? t(
              '主体已有可见拖影，想保轮廓就加快快门，想表现速度可保留。',
              'The subject leaves a trail. Shorten exposure for detail or keep it for speed.',
            )
          : t(
              '此刻主体位移很小，拍摄时机和速度都影响清晰度。',
              'Little movement at this instant. Timing matters alongside speed.',
            )
      return seconds >= 1
        ? t(
            '长曝光能让低 ISO 收够光，拍完前不要碰脚架。',
            'Time lets low ISO collect enough light. Leave the tripod untouched.',
          )
        : t(
            '主体若很稳，可试慢一档，看看能否降低 ISO。',
            'With a still subject, try a stop slower to see if you can lower ISO.',
          )
    case 'iso':
      if (s.actualMode === 'B' && frame.state.iso === 0)
        return t(
          'B 门下自动 ISO 使用 400，要固定在 100 请手选。',
          'Auto ISO in Bulb uses 400. Select 100 manually if needed.',
        )
      if (s.autoIso && s.iso >= s.autoIsoMax)
        return t(
          '已到自动上限，画面仍暗时检查光圈与曝光时间。',
          'Auto ISO is at its limit. If still dark, check aperture and exposure time.',
        )
      if (s.iso >= 3200)
        return moving
          ? t(
              '较高 ISO 帮你保住短曝光，拍后放大检查暗处颗粒。',
              'Higher ISO supports brief exposures. Magnify shadows to check noise.',
            )
          : t(
              '暗部可能显出颗粒，静物可架稳相机，延长曝光再降 ISO。',
              'Shadows may look noisy. For still subjects use support, more time and lower ISO.',
            )
      return s.autoIso
        ? t(
            '机身选到 ISO ' + s.iso + '，半按后同时检查速度和光圈。',
            'Auto chose ISO ' + s.iso + '. Half-press to check speed and aperture too.',
          )
        : t(
            '固定 ISO 便于比较两张照片，光线变了要重新测光。',
            'Fixed ISO helps comparison. Meter again if the light changes.',
          )
    case 'assistBrightness':
      if (scene === 'snow-field')
        return frame.exposureStops < -0.5
          ? t(
              '大片白雪容易显灰。向更亮调，留意路桩下的浅灰投影。',
              'Large areas of snow can look grey. Raise Brightness and watch the faint shadows at the posts.',
            )
          : t(
              '雪的亮度已足够。检查阴影和雪面是否还能分开。',
              'The snow is bright enough. Check for separation between the surface and its shadows.',
            )
      return t(
        '亮度会影响自动曝光。调亮后半按检查快门，避免运动主体拖影。',
        'Brightness affects automatic exposure. After raising it, half-press to check shutter speed for motion blur.',
      )
    case 'compensation':
      if (scene === 'snow-field')
        return frame.exposureStops < -0.5
          ? t(
              '雪容易被测成灰色，逐步加补偿，观察雪纹。',
              'Snow can meter grey. Add compensation gradually and check texture.',
            )
          : t(
              '雪已经够亮，查看柱状图右端和枝头积雪的纹理。',
              'The snow is bright. Check the histogram’s right edge and texture on the branches.',
            )
      if (scene === 'backlit-portrait')
        return t(
          '优先脸部可向正补偿调，剪影则以亮背景为准。',
          'Add compensation for the face or expose for the bright background for a silhouette.',
        )
      return t(
        '以主体为准，偏暗加补偿，偏亮减补偿，拍完记得归零。',
        'If the subject looks too dark, add compensation. Reduce it if too bright, then reset.',
      )
    case 'programShift':
      return t(
        'P 的偏移保留接近的亮度，让快门和光圈交换余量。',
        'Program shift trades aperture for speed at similar brightness.',
      )
    case 'tripod':
    case 'isOn':
      if (s.tripod)
        return t(
          '脚架稳住机身，慢门时仍会记录水流或人物的动作。',
          'A tripod steadies the camera. A slow shutter still records subject movement.',
        )
      if (moving)
        return t(
          '镜头 IS 减轻手震，主体拖影还要靠快门或跟随控制。',
          'Lens IS reduces hand shake. Use speed or tracking to control subject blur.',
        )
      return s.isOn
        ? t(
            '半按让防抖稳定下来，再平稳按到底。',
            'Half-press to let stabilisation settle, then squeeze the shutter smoothly.',
          )
        : t(
            '手持先用焦距倒数附近的快门试拍，再放大看边缘。',
            'Try a shutter near the reciprocal of focal length, then check edges.',
          )
    case 'focusDistanceM':
    case 'af':
      if (frame.tooClose)
        return t(
          '最近可对焦 ' + s.minFocusM + ' 米，先后退，换对焦区域帮不上忙。',
          'Closest focus is ' + s.minFocusM + ' m. Step back before changing AF area.',
        )
      if (s.af === 'mf')
        return t(
          '放大关键纹理，转对焦环找最清楚的位置再恢复整幅取景。',
          'Magnify a key detail, turn the focus ring for sharpness, then restore full view.',
        )
      if (movie)
        return s.af === 'servo'
          ? t(
              '短片伺服会持续调整焦点，观察前景遮挡时有没有跳焦。',
              'Movie Servo adjusts focus continuously. Watch it as foreground objects pass.',
            )
          : t(
              '先对准要清楚的位置再开录，留意主体有没有离开焦平面。',
              'Set focus before recording. Watch for movement out of the focus plane.',
            )
      if (s.af === 'oneShot')
        return Math.abs(frame.approachMps) > 0.2
          ? t(
              '主体正在改变距离，单次锁焦后拍慢了就容易失焦。',
              'Distance is changing. Delaying after One-Shot can lose focus.',
            )
          : t(
              '合焦后保持半按能锁住距离，适合静止主体。',
              'Keep a half-press after focus locks for a stationary subject.',
            )
      if (s.af === 'aiFocus')
        return t(
          '主体从静到动时相机尝试切换对焦方式，留意框的变化。',
          'The camera can switch focus as movement starts. Watch the AF frame.',
        )
      return t(
        '半按保持伺服追踪，等框稳定跟住再全按。',
        'Maintain a half-press for Servo tracking and shoot when the frame follows.',
      )
    case 'afArea':
      switch (s.afArea) {
        case 'spot':
          return t(
            '定点范围最小，适合避开花瓣，移动时容易偏出。',
            'Spot AF can avoid a petal. A moving target may slip out.',
          )
        case 'point':
          return t(
            '把单点放在有明暗反差的细节上，避免纯色平面。',
            'Place one point over a contrast edge. Avoid blank surfaces.',
          )
        case 'expand':
        case 'around':
          return t(
            '先把中心点对准主体，周围辅助点给跟随误差留余地。',
            'Start on the subject. Neighbouring points allow small tracking errors.',
          )
        case 'whole':
          return t(
            '全区域给运动留空间，背景复杂时要看框究竟跟住了谁。',
            'Whole area allows movement. Check what the frame follows in clutter.',
          )
        default:
          return t(
            '让区域框覆盖预计路线，尽量避开抢焦的前景。',
            'Cover the expected path with the zone and exclude foreground distractions.',
          )
      }
    case 'servoWhole':
      return s.servoWhole
        ? t(
            '可从小区域开始追踪，再让主体移到画面其他位置。',
            'Start in a small area, then let tracking follow the subject across the frame.',
          )
        : t(
            '要限定搜索范围，检查区域大小与被摄体检测设置。',
            'To limit the search, check both area size and subject detection.',
          )
    case 'subject':
      if (scene === 'wildlife')
        return t(
          '狐狸是训练替身，R8 列出的动物为狗、猫、鸟、马。',
          'The fox is a stand-in. Canon lists dogs, cats, birds and horses.',
        )
      switch (s.subject) {
        case 'animals':
          return t(
            '让相机优先找动物，半按确认框在眼睛或头部。',
            'Prioritise animals and half-press to check the eye or head frame.',
          )
        case 'vehicles':
          return t(
            '让相机优先找车辆，车身被遮挡后重新检查追踪框。',
            'Prioritise vehicles and check the frame again after an obstruction.',
          )
        case 'people':
          return t(
            '优先定位人物，合影时还要确认跟到了哪一张脸。',
            'Prioritise people. Check which face is selected in a group.',
          )
        case 'none':
          return t(
            '要自己指定细节，可配合单点自动对焦。',
            'Use 1-point AF to select a specific detail yourself.',
          )
        case 'auto':
          return t(
            '现场只有一个明显主体时可先用自动，认错再指定类别。',
            'Start with Auto for one clear subject. Choose a category if it picks the wrong one.',
          )
      }
    case 'vehicleSpot':
      return t(
        '需要突出驾驶者时留意小框是否落在头盔等关键部位。',
        'For the driver, check whether the small frame reaches the helmet.',
      )
    case 'eye':
      return s.eye === 'off'
        ? t(
            '拍近距离人像时可打开眼睛检测，避免只对到脸部轮廓。',
            'Try eye detection for close portraits to focus more precisely than the face outline.',
          )
        : t(
            '看眼睛小框是否落在近眼，光圈越大越要确认。',
            'Check for a small frame on the near eye, especially at wide apertures.',
          )

    case 'drive':
    case 'timerCount':
      if (s.drive === 'single')
        return t(
          '每次全按只触发一张，便于自己选定动作时机。',
          'Single shooting lets you choose the instant for each frame.',
        )
      if (s.drive === 'timer10')
        return t(
          '十秒方便加入合影，先让同伴站在合焦位置。',
          'Ten seconds lets you join a group. Focus on someone in your row first.',
        )
      if (s.drive === 'timer2')
        return t(
          '两秒能让按快门造成的振动先停下来，适合架上静物。',
          'Two seconds lets vibrations settle for a tripod still life.',
        )
      if (s.drive === 'timerContinuous')
        return t(
          '倒数后连拍，合影多几次机会避开眨眼。',
          'Several frames after the countdown give a group more chances to avoid blinks.',
        )
      return frame.motionPx > 2
        ? t(
            '连拍增加选片机会，单帧仍有拖影时要加快快门。',
            'A burst gives choices. For sharper individual frames shorten the exposure.',
          )
        : t(
            '动作到顶点前短连拍，回放比较相邻姿态。',
            'Start a short burst just before the peak and compare adjacent poses.',
          )
    case 'metering':
      if (scene === 'snow-field')
        return t(
          '白雪占满测光区时，换测光方式仍可能偏灰，试加曝光。',
          'If snow fills the sample it can still meter grey. Try adding exposure.',
        )
      if (s.metering === 'spot')
        return t(
          '点测光始终看中央一小块，按星号锁读数再改变构图。',
          'Spot reads a small central patch. Press the star before recomposing.',
        )
      if (s.metering === 'partial')
        return t(
          '局部测光取样比点测更宽，脸太小时亮背景也会被算入。',
          'Partial covers more than Spot. A small face lets bright background into the reading.',
        )
      if (s.metering === 'center')
        return t(
          '中央权重较高，画框边缘的亮背景仍会影响结果。',
          'The centre matters most, but a bright edge still influences the reading.',
        )
      return scene === 'backlit-portrait'
        ? t(
            '明亮背景可能压暗脸，试中央点测脸部作对照。',
            'A bright background may darken the face. Compare a central spot reading.',
          )
        : t(
            '评价测光兼顾全画面，先看主体亮度再决定是否补偿。',
            'Evaluative considers the whole picture. Check the subject before compensating.',
          )
    case 'shutterMode':
      return s.shutterMode === 'electronic'
        ? t(
            '电子快门更安静，快速横移时检查直线有无倾斜。',
            'Electronic release is quieter. Check verticals for skew in fast crossings.',
          )
        : t(
            '电子前帘最快 1/4000 秒，亮光下大光圈要留意过曝。',
            'Electronic first curtain stops at 1/4000 s. Check wide apertures in bright sun.',
          )
    case 'releasePriority':
      return t(
        '对焦优先会等合焦再拍。释放优先可能记录失焦照片。',
        'Focus waits for a lock. Release can save an out-of-focus image.',
      )
    case 'highIsoNR':
      return t(
        '降噪越强，暗部越平滑，也更容易损失细纹。',
        'Stronger noise reduction smooths shadows at the cost of fine texture.',
      )
    case 'longExposureNR':
      return t(
        '曝光达到一秒时可减少亮点，处理期间无法再拍。',
        'Reduces bright specks on exposures of one second or longer. Shooting pauses during processing.',
      )
    case 'antiFlicker': {
      if (s.shutterMode === 'electronic')
        return t(
          '普通防闪烁拍摄需电子前帘，先检查快门模式。',
          'Standard anti-flicker needs electronic first curtain. Check the shutter mode.',
        )
      const hz = frame.flicker.hz
      if (!hz)
        return t(
          '这里没有模拟灯光闪烁。到键帽或工作台场景比较连续照片的亮度。',
          'There is no simulated flicker here. Compare successive shots at the keyboard or workbench.',
        )
      if (s.antiFlicker)
        return t(
          '灯光每秒闪动 ' + hz + ' 次。等合适时刻释放快门，连拍间隔可能变化。',
          'Timing release for this ' + hz + ' Hz lamp can change the interval between shots.',
        )
      return t(
        '这里的灯以 ' + hz + ' Hz 闪动。按 Q/SET 选防闪烁拍摄，再按 INFO 检测。',
        'This lamp flickers at ' +
          hz +
          ' Hz. In Q/SET select Anti-flicker and press INFO to detect.',
      )
    }
    case 'wb':
    case 'kelvin':
    case 'customKelvin':
      if (field === 'customKelvin')
        return t(
          '无色的参照物能让相机辨认光源的偏色。灰卡要放在主体的位置，换光源后再拍。',
          'A neutral target reveals the colour of the light. Put the card where the subject is and repeat when the light changes.',
        )
      if (s.wb === 'auto' || s.wb === 'white')
        return s.wb === 'white'
          ? t(
              '暖灯下更偏向还原白色，适合检查杯壁和浅色衣物。',
              'White priority reduces warm casts. Check pale clothing and ceramics.',
            )
          : t(
              '氛围优先保留一些灯光暖意，拍产品时和白色优先对照。',
              'Ambience priority keeps some warmth. Compare White priority for products.',
            )
      if (s.wb === 'kelvin' && frame.lighting) {
        const k = frame.lighting.kelvin
        return t(
          '主灯约 ' + k + ' K，机身设得更高会偏暖，更低会偏冷。',
          'The key is about ' +
            k +
            ' K. Set the camera higher for warmth or lower for cooler tones.',
        )
      }
      if (s.wb === 'custom')
        return t(
          '实拍在同一光线下用白色参照物设定，换灯后重新测。',
          'Use a white reference in the same light and repeat when the lighting changes.',
        )
      if (scene === 'dusk')
        return t(
          '想留住日落暖色，可和约 5200 K 的日光设置对比。',
          'Compare with Daylight near 5200 K to preserve sunset warmth.',
        )
      return t(
        '同一光源下提高机身 K 值会偏暖，降低则偏冷。',
        'In the same light a higher camera K setting warms the photo. Lower cools it.',
      )
    case 'wbAB':
    case 'assistAB': {
      const shift = s[field]
      if (shift < 0)
        return t(
          '已向蓝色移到 B' +
            -shift +
            '，检查浅色' +
            (scene === 'tea' ? '杯沿' : '物体') +
            '是否仍偏黄。',
          'At B' +
            -shift +
            ', check for remaining yellow on ' +
            (scene === 'tea' ? 'the cup rim.' : 'a pale object.'),
        )
      if (shift > 0)
        return t(
          '向琥珀色移到 A' + shift + ' 能减弱蓝调。看白色参照有没有变黄。',
          'A' +
            shift +
            ' adds amber to counter blue. Check that a white reference stays free of yellow.',
        )
      return t(
        '蓝色能减轻偏黄，琥珀色能减轻偏蓝，先看白色参照。',
        'Blue counters yellow. Amber counters blue. Check a white reference.',
      )
    }
    case 'wbGM':
    case 'assistGM':
      if (s[field] > 0)
        return t(
          '向绿色偏移能减弱洋红。检查白色或灰色物体有没有变绿。',
          'Green reduces a magenta cast. Look for excess green on white or grey surfaces.',
        )
      if (s[field] < 0)
        return t(
          '向洋红色偏移能减轻绿调。看中性灰里是否开始泛紫。',
          'Magenta reduces a green cast. Check neutral greys for a purple tint.',
        )
      return t(
        '白色发绿时往洋红调，发紫时试向绿色微调。',
        'Shift towards magenta for a green cast or towards green for a magenta cast.',
      )
    case 'style':
      switch (s.style) {
        case 'user1':
          return t(
            'Portra 400 UC，先固定白平衡，比较脸颊与背景的颜色。',
            'Portra 400 UC. Lock WB, then compare the colours of cheeks and background.',
          )
        case 'user2':
          return t(
            'Velvia，注意红帆和树叶里相邻颜色的分界。',
            'Velvia. Look for separation between neighbouring reds and greens.',
          )
        case 'user3':
        case 'monochrome':
          return t(
            '单色靠亮度分离主体，衣服与背景同灰时试换角度。',
            'Monochrome separates tones. Change angle if clothing blends into the background.',
          )
        case 'portrait':
          return t(
            '人像风格着重肤色，放大眼睛检查焦点是否仍清楚。',
            'Portrait favours skin tones. Magnify the eye to check focus.',
          )
        case 'landscape':
          return t(
            '风光强调蓝与绿，留意天空和叶片有没有失去层次。',
            'Landscape emphasises blues and greens. Check sky and leaf detail.',
          )
        case 'fineDetail':
          return t(
            '细线纹理便于比较锐度，先排除失焦和机震。',
            'Use fine patterns to compare sharpness after ruling out shake and missed focus.',
          )
        case 'faithful':
          return t(
            '在约 5200 K 的日光下对照实物，观察花瓣或布料的色差。',
            'Compare petals or fabric with the original in daylight near 5200 K.',
          )
        case 'neutral':
          return t(
            '较低反差保留柔和过渡，方便后期再调整。',
            'Gentler contrast leaves room for later adjustments.',
          )
        default:
          return t(
            '先把白平衡定好，再用同一构图比较颜色和反差。',
            'Set white balance first, then compare colour and contrast with the same framing.',
          )
      }
    case 'aloDisableManual':
      return s.aloDisableManual
        ? t(
            '已勾选，M 和 B 下会暂停优化。要在这两档使用，按 INFO 取消勾选。',
            'This checkmark disables optimisation in M and Bulb. Press INFO to clear it.',
          )
        : t(
            '已取消勾选，M 和 B 也沿用所选强度。手动减曝光时留意阴影。',
            'M and Bulb now use the selected level. Watch shadow detail as you reduce exposure.',
          )
    case 'alo':
      if (s.aloDisableManual && (s.actualMode === 'M' || s.actualMode === 'B'))
        return t(
          'M 和 B 暂停了自动亮度优化。要提亮阴影，先在此项按 INFO 取消勾选。',
          'Optimisation is suspended in M and Bulb. Use INFO here to clear that option.',
        )
      return s.alo === 'off'
        ? t(
            '关闭后更容易保留深色剪影。要看清阴影细节，试试弱或标准。',
            'Off helps keep silhouettes dark. Compare Low or Standard for more shadow detail.',
          )
        : t(
            '自动亮度优化可能提亮阴影，逆光人像看脸颊，剪影看暗部。',
            'Auto Lighting Optimizer may lift shadows. Check cheeks in backlight or blacks in silhouettes.',
          )
    case 'clarity':
      if (s.clarity > 0)
        return scene === 'chess'
          ? t(
              '棋子边缘反差增强了。放大棋格交界，检查有没有多出的亮边。',
              'Piece edges gain contrast. Magnify the edges of the squares and check for bright halos.',
            )
          : t(
              '加清晰度会增强边缘反差。放大检查亮边和暗边。',
              'Positive Clarity raises edge contrast. Magnify edges to check for light or dark halos.',
            )
      if (s.clarity < 0)
        return t(
          '降低边缘反差能柔化纹理。用同一焦点拍一张零档作对照。',
          'Negative Clarity softens texture. Keep the focus fixed and compare with zero.',
        )
      return t(
        '清晰度增强局部明暗边缘，不能补救失焦。',
        'Clarity changes local edge contrast. It cannot fix missed focus.',
      )
    case 'displaySimulation':
      return s.displaySimulation === 'exposureDof'
        ? t(
            '亮度和景深都可预估，放大回放再确认关键细节。',
            'Preview exposure and depth together. Magnify playback to verify detail.',
          )
        : t(
            '取景与成片可能不同，按住已分配的景深预览键检查。',
            'The view may differ from the photo. Hold your assigned depth-preview button.',
          )
    case 'exposureStep':
      return s.exposureStep === 'half'
        ? t(
            '半级两格就是一档，快速改变曝光时容易数。',
            'Two half-stop clicks make one stop, handy for quick changes.',
          )
        : t(
            '三小格合一档，微调雪地或皮肤高光时更细。',
            'Three clicks make a stop for finer control over snow or skin highlights.',
          )
    case 'isoStep':
      return t(
        '手动可选整档，自动 ISO 仍能用三分之一档调节。',
        'Manual ISO can use whole stops while Auto ISO retains thirds.',
      )
    case 'manualIsoMin':
    case 'manualIsoMax':
    case 'extendedIso':
      return t(
        '扩大手选范围能应付极端亮度，扩展值要检查高光和噪点。',
        'Expanded values help in extreme light. Check highlights and shadow noise.',
      )
    case 'autoIsoMin':
    case 'autoIsoMax':
      return t(
        '自动范围限制相机能用的 ISO，上限太低可能欠曝或拖慢快门。',
        'A low Auto ISO ceiling can mean underexposure or a slower shutter.',
      )
    case 'minShutter':
    case 'minShutterBias':
      return t(
        'P、Av 下可给自动 ISO 设速度目标，触及上限后仍可能变慢。',
        'In P or Av set a speed target for Auto ISO. Its ceiling can still force slower speeds.',
      )
    case 'aeb':
    case 'aebCount':
    case 'aebOrder':
    case 'aebAutoCancel':
      return s.aeb
        ? t(
            '每组 ' + s.aebCount + ' 张独立照片，比较最亮与最暗两张后将间隔归零。',
            'Compare the lightest and darkest of ' +
              s.aebCount +
              ' separate frames, then reset the spread.',
          )
        : t(
            '间隔为零时不包围，转主拨盘分开曝光标记。',
            'Zero spread disables bracketing. Use the Main dial to separate the marks.',
          )
    case 'hdr':
    case 'hdrRange':
    case 'hdrEach':
    case 'hdrAlign':
      if (s.hdr === 'moving')
        return t(
          '有流水等运动时试移动被摄体，放大看高光与运动边缘。',
          'Try Moving subjects for flowing water. Check highlights and moving edges.',
        )
      if (s.hdr === 'range')
        return s.tripod
          ? t(
              '三张合成适合静物，脚架上可关自动对齐，注意移动重影。',
              'Three frames suit still scenes. Disable alignment on a tripod and check ghosting.',
            )
          : t(
              '手持三张合成要稳住，启用自动对齐并给画框边缘留余量。',
              'For three handheld exposures enable alignment and leave room at the edges.',
            )
      return t(
        '明暗反差大时可试 HDR，和普通照片比较阴影。',
        'In hard contrast compare shadow detail with and without HDR.',
      )
    case 'focusBracket':
    case 'focusCount':
    case 'focusIncrement':
      return t(
        '先对准最近要清楚的细节，焦点会逐张向远处推进。',
        'Focus on the nearest desired detail. Each frame advances farther away.',
      )
    case 'focusSmooth':
    case 'focusComposite':
    case 'focusCrop':
      return t(
        '合成时机身和主体都要稳，边缘预留对齐和裁切空间。',
        'Keep body and subject still. Leave room at the edges for alignment and cropping.',
      )
    case 'scn':
    case 'panoDirection':
    case 'panEffect':
    case 'foodTone':
      if (s.scn === 'panorama')
        return t(
          '沿箭头预演起止点，避开太近的栏杆以减少接缝。',
          'Rehearse along the arrow. Avoid nearby railings to reduce seams.',
        )
      if (s.scn === 'panning')
        return t(
          '效果越强越要跟稳，先半按跟随，拍下后再转一小段。',
          'Stronger trails need a steadier pan. Track before and after release.',
        )
      if (s.scn === 'food')
        return t(
          '以瓷盘或奶泡作参照，太红时把色调往冷调一格。',
          'Check white dishes or foam. Move one step cooler if they look too red.',
        )
      return t(
        '场景模式代选曝光，仍由你确定机位、取景和拍摄时机。',
        'Scene mode sets exposure. You still choose viewpoint, framing and timing.',
      )
    case 'filter':
    case 'shootFilter':
    case 'filterLevel':
    case 'toyTone': {
      const effect = s.actualMode === 'Filter' ? s.filter : s.shootFilter
      switch (effect) {
        case 'miniature':
          return t(
            '让单个对焦点落进清晰带，让上下景物模糊。',
            'Put one AF point inside the sharp band and let surrounding areas soften.',
          )
        case 'soft':
          return t(
            '柔焦先对准近眼，再用亮边判断模糊强度。',
            'Focus the near eye first, then judge softness around highlights.',
          )
        case 'grainy':
          return t(
            '提高反差时注意暗部是否连成一片。',
            'As contrast rises, check whether dark areas merge.',
          )
        case 'fisheye':
          return t(
            '把主体放中央，四周的直线更容易看出弯曲。',
            'Keep the subject central and check straight lines near the edges for curvature.',
          )
        case 'watercolor':
          return t(
            '大色块比细线更醒目，先用山形或花瓣比较色彩密度。',
            'Large shapes stand out. Compare colour density on hills or petals.',
          )
        case 'toy':
          return t(
            '暗角会压低四周亮度，把重要细节留在中央。',
            'Corners darken. Keep important detail near the centre.',
          )
        case 'oil':
          return t(
            '放大一块有纹理的表面，判断笔触有没有盖过细节。',
            'Magnify a textured surface to check whether the effect masks fine detail.',
          )
        case 'off':
          return t(
            '保留一张无滤镜的参照，方便比较细节和色彩。',
            'Keep an unfiltered frame to compare detail and colour.',
          )
        default:
          return t(
            'HDR 绘画会合并多张，主体静止更容易对齐。',
            'HDR art combines exposures. A still subject makes alignment easier.',
          )
      }
    }
    case 'miniatureAxis':
    case 'miniaturePosition':
      return t(
        '让清晰带顺着主体排列，单点对焦框放在带内。',
        'Run the sharp band along your subjects and keep the AF point inside.',
      )
    case 'assist':
      return t(
        '主拨盘选效果，按 Q/SET 后转主拨盘改值。确认后按 MENU 返回取景。',
        'Main selects an effect. Press Q/SET, turn Main to adjust and confirm. MENU returns to live view.',
      )
    case 'assistContrast':
      return s.assistContrast < 0
        ? t(
            '负值缩小明暗差，便于观察阴影里的纹理。完全过曝的细节无法恢复。',
            'Negative values narrow the tonal gap and help reveal shadows. Clipped highlights cannot be recovered.',
          )
        : t(
            '反差越高，轮廓越突出。留意黑色物体表面的细小亮边。',
            'Higher contrast defines outlines. Watch the fine highlights on dark surfaces.',
          )
    case 'assistSaturation':
      return scene === 'pagoda'
        ? t(
            '留意朱红柱子和橙色枫叶。两者难以分辨时，试着降低饱和度。',
            'Compare the red pillars and orange maple leaves. Lower saturation if their colours start to merge.',
          )
        : t(
            '饱和度作用于整幅画面。增加时，观察鲜艳区域有没有失去色彩层次。',
            'Saturation affects the whole frame. Look for loss of subtle colours in vivid areas as you increase it.',
          )
    case 'assistKeep':
      return s.assistKeep
        ? t(
            '再次开机或切回 A+ 时沿用上次的效果，换题材前检查色调。',
            'The previous look carries over on power-up or return to A+. Check the tint before a new subject.',
          )
        : t(
            '切换模式或关机后会复位。想保留几组效果，可在创意辅助列表按 INFO 注册。',
            'Changing modes or powering off resets effects. Use INFO on the effect list to save several looks.',
          )
    case 'assistMono':
      return s.assistMono === 'off'
        ? t(
            '切到黑白，看看原本靠颜色区分的两个物体能否靠明暗分开。',
            'Switch to B&W. Can objects separated by colour still be distinguished by brightness?',
          )
        : t(
            '单色下先看明暗与轮廓。关闭单色才能再调饱和度和两条色调轴。',
            'Judge tone and outline in monochrome. Switch it off to adjust saturation and both colour axes again.',
          )
    case 'area':
      if (frame.area === '1.6×')
        return t(
          '约等于全画幅 ' + Math.round(f * 1.6) + ' mm 的视角，镜头焦距不变。',
          'This view matches about ' +
            Math.round(f * 1.6) +
            ' mm on full frame. The lens stays the same.',
        )
      return frame.area === '3:2'
        ? t(
            '全画幅 3:2 保留传感器完整视角，便于之后再裁切。',
            'Full-frame 3:2 keeps the whole sensor view for later cropping.',
          )
        : t(
            '改变比例会裁去部分画面，重新检查画框边缘。',
            'An aspect change crops the picture. Check the edges again.',
          )
    case 'jpeg':
      return frame.jpegFine
        ? t(
            '优先保留纹理时用优画质，文件通常更大。',
            'Fine compression favours texture and usually needs larger files.',
          )
        : t(
            '标准压缩节省空间，放大检查细线和文字边缘。',
            'Normal compression saves space. Check fine lines and lettering at high magnification.',
          )
  }

  if (!movie) return ''
  switch (field) {
    case 'system':
      return movie.system === 'PAL'
        ? t(
            'PAL 提供 25p 和 50p 等选择，切换制式后复查帧频。',
            'PAL includes 25p and 50p. Recheck the rate after changing systems.',
          )
        : t(
            'NTSC 提供 29.97p 和 59.94p 等选择，注意现场灯光闪烁。',
            'NTSC includes 29.97p and 59.94p. Check for flicker under local lighting.',
          )
    case 'fps':
    case 'recordSize':
    case 'resolution':
      if (movie.fps >= 100) {
        const ratio = movie.fps >= 150 ? 6 : 4
        return t(
          '高帧频录 1 秒能慢放约 ' + ratio + ' 秒，实机该模式不录声音。',
          'One second plays for about ' + ratio + ' seconds. High Frame Rate records no sound.',
        )
      }
      if (field === 'resolution')
        return movie.resolution === '4K'
          ? t(
              '4K 留出更多细节，长时间记录要留意容量与机温。',
              '4K captures more detail. Check storage and temperature on long takes.',
            )
          : t(
              '全高清适合较小的输出，也可在支持的模式下使用高帧频。',
              'Full HD suits smaller output and permits high rates in compatible modes.',
            )
      return movie.fps >= 50
        ? t(
            '每秒采样更多动作，短曝光下留意 ISO 是否升高。',
            'More samples per second describe movement. Watch ISO with short exposures.',
          )
        : t(
            '先试接近半帧间隔的快门，再看运动边缘是否自然。',
            'Try an exposure near half a frame interval and check moving edges.',
          )
    case 'crop':
      return movie.crop
        ? t(
            '裁切缩窄视角，需要高帧频时先关短片裁切。',
            'Cropping narrows the view. Disable it before High Frame Rate.',
          )
        : t(
            '关闭短片裁切保留更多视角，数码 IS 仍可能缩窄画面。',
            'Disabling movie crop keeps a wider view. Digital IS can still trim it.',
          )
    case 'digitalZoom':
      return movie.digitalZoom
        ? t(
            '数字变焦放大中央，倍率越高越要检查噪点和细节。',
            'Digital zoom enlarges the centre. Check noise and detail as it increases.',
          )
        : t(
            '先用镜头光学变焦，再决定是否放大中央区域。',
            'Use optical zoom first, then decide whether to enlarge the central area.',
          )
    case 'digitalIs':
      if (!s.isOn)
        return t(
          '先把镜头 IS 拨到 ON，短片数码防抖才能工作。',
          'Switch lens IS on first for Movie Digital IS to work.',
        )
      if (s.tripod)
        return t(
          '架稳时建议关闭短片数码 IS，保留边缘视角。',
          'Disable Movie Digital IS on a tripod to keep more of the frame.',
        )
      return movie.digitalIs === 'off'
        ? t(
            '关闭能保留视角，手持晃动明显时可试开启。',
            'Off preserves the view. Try enabling it if handheld shake is obvious.',
          )
        : t(
            '数码防抖需要裁边，增强时视角更窄，记得给主体留空。',
            'Digital IS crops the edges. Enhanced crops more, so leave space.',
          )
    case 'autoSlow':
      return t(
        '允许自动放慢快门可改善暗处亮度，动作可能更模糊。',
        'Auto slow shutter brightens dark scenes but can blur movement.',
      )
    case 'movieTimer':
      return t(
        '延迟开录能让按键带来的晃动先停下。',
        'A short delay lets shake from pressing the button settle.',
      )
    case 'movieFilter':
    case 'shootMovieFilter':
    case 'movieFilterLevel':
    case 'miniatureSpeed':
      if ((s.actualMode === 'Filter' ? movie.movieFilter : movie.shootMovieFilter) === 'miniature')
        return t(
          '微缩按 ' +
            movie.miniatureSpeed +
            ' 倍回放，想要 2 秒成片需录 ' +
            movie.miniatureSpeed * 2 +
            ' 秒。',
          'At ' +
            movie.miniatureSpeed +
            '× miniature playback, record ' +
            movie.miniatureSpeed * 2 +
            ' s for a 2 s clip.',
        )
      return t(
        '正式开录前先试短片段，观察滤镜怎样改变运动边缘。',
        'Make a brief test before recording and check how the effect treats moving edges.',
      )
    default:
      return ''
  }
}
