import { local as l } from '../../i18n'
import { manual, set, max, range } from '../guide'
import type { Unit } from '../types'

export const troubleshooting: Unit = {
  id: 25,
  title: l('拍不下、等太久、拍糊了', 'When a shot goes wrong'),
  description: l(
    '先按一次快门，分清未合焦、慢门、拍后处理和欠曝，再只改影响结果的设置。',
    'Try the starting shot. Separate missed focus, slow shutters, processing and underexposure before changing settings.',
  ),
  lessons: [
    {
      id: 265,
      scene: 'flower',
      manual: 'UG-05_AF-Drive_0110.html',
      title: l('按下快门，为什么没有照片？', 'Why was no photo saved?'),
      task: l(
        '先用长焦近拍花蕊，比较单次对焦的两种优先方式。最后恢复对焦优先，改用标准镜头拍清花蕊。',
        'Compare both One-Shot priorities with the telezoom. Restore Focus priority and make a sharp close-up with the standard zoom.',
      ),
      concept: l(
        '花蕊离机身约 46 厘米，长焦镜头在 200 mm 时最近只能对到 88 厘米。单次 AF 选择对焦优先时，未合焦就不会拍。',
        'The flower is about 46 cm away. At 200 mm the telezoom focuses no closer than 88 cm. One-Shot with Focus priority waits for focus.',
      ),
      steps: [
        l(
          '对准花蕊，用空格或机身快门全按。观察橙色对焦框和未拍摄提示，检查相册没有新增照片。',
          'Aim at the flower and press Space or the shutter. Look for the orange AF frame and check the album count.',
        ),
        l(
          'MENU → AF 3 → 单次自动对焦释放优先，选释放。再拍一张，放大看花蕊。触摸快门不使用这项释放优先设置。',
          'Select Release in MENU → AF 3 → One-Shot AF release priority. Shoot again and magnify the flower. Touch Shutter ignores this preference.',
        ),
        l(
          '恢复对焦优先。点镜头名称换 RF28-70mm，转到 70 mm。半按确认绿框后拍摄。',
          'Restore Focus. Click the lens name, fit the RF28-70mm and zoom to 70 mm. Half-press for a green frame and shoot.',
        ),
      ],
      why: l(
        '释放优先只改变能否拍下照片，无法缩短镜头的最近对焦距离。实拍也可以后退再重新构图。',
        'Release priority cannot change the minimum focus distance. You can also step back and recompose.',
      ),
      start: { mode: 'Av', lens: 'tele', focalLengthMm: 200, aperture: 8, af: 'oneShot' },
      demo: {
        mode: 'Av',
        lens: 'standard',
        focalLengthMm: 70,
        aperture: 8,
        af: 'oneShot',
        releasePriority: 'focus',
      },
      goals: [
        set('af', 'oneShot'),
        set('releasePriority', 'focus'),
        set('lens', 'standard'),
        range('focalLengthMm', 70, 70),
      ],
    },
    {
      id: 266,
      scene: 'dim-interior-evening',
      manual: manual.av,
      title: l('光圈一收，整个画面都糊了', 'Why does stopping down blur the whole frame?'),
      task: l(
        '手持拍台灯旁的陶罐。先试 f/8，再开大光圈、提高 ISO，把快门缩短到 1/60 秒或更快。',
        'Handhold a shot of the vase at f/8. Open the lens and raise ISO to reach 1/60 s or faster.',
      ),
      concept: l(
        'Av 下你选光圈，相机配快门。室内收小光圈又固定低 ISO，测光可能正常，曝光却要几秒。',
        'In Av the camera chooses the shutter. A small aperture and low ISO indoors can give a normal meter reading and a multi-second exposure.',
      ),
      steps: [
        l(
          '先保持 ISO 100、防抖关闭。半按读出秒数，全按后等倒计时结束。',
          'Keep ISO 100 and IS off. Half-press to read the seconds, then shoot and wait for the countdown.',
        ),
        l(
          '回放放大陶罐和背景。如果固定的边缘也一起拖长，优先排查手抖。',
          'Magnify the vase and the background. Streaks across stationary edges suggest camera shake.',
        ),
        l(
          '保持手持，主拨盘开至 f/2.8，ISO 设 1600。半按确认快门后重拍。',
          'Stay handheld. Turn Main to f/2.8 and set ISO 1600. Check the speed and reshoot.',
        ),
      ],
      why: l(
        '从 f/8 到 f/2.8 多进三档光，ISO 100 到 1600 又允许缩短四档。若只有移动主体模糊，还要按它的速度选快门。',
        'Opening from f/8 to f/2.8 gains three stops and ISO 1600 buys four more. If only moving subjects blur, choose a speed for their motion.',
      ),
      start: { mode: 'Av', aperture: 8, iso: 100, isOn: false },
      demo: { mode: 'Av', aperture: 2.8, iso: 1600, isOn: false },
      goals: [set('mode', 'Av'), set('tripod', false), max('shutterSeconds', 1 / 60)],
    },
    {
      id: 267,
      scene: 'skyline',
      manual: 'UG-04_Shooting-1_0290.html',
      title: l('快门已关，为什么还显示 BUSY？', 'Why is the camera still busy?'),
      task: l(
        '用三脚架拍两秒江景，启用长时间曝光降噪，分辨曝光与处理两个阶段。',
        'Make a two-second cityscape on a tripod with long exposure NR enabled. Identify exposure and processing separately.',
      ),
      concept: l(
        '曝光达到一秒时，启用长曝光降噪可减少亮点。真机处理可能与曝光一样久，期间不能再拍。',
        'From one second, long exposure NR can reduce bright dots. Processing can take as long as the exposure and prevents another shot.',
      ),
      steps: [
        l(
          '保持 M、f/8、2 秒、ISO 100，开启三脚架。先在降噪关闭时拍一张。',
          'Keep M, f/8, 2 s and ISO 100. Mount a tripod and make a shot with reduction off.',
        ),
        l(
          '到 MENU → 拍摄 5 → 长时间曝光降噪功能，选启用。自动只在判断有长曝噪点时处理。',
          'Choose Enable under MENU → Shooting 5 → Long exp. noise reduction. Auto only processes shots when long-exposure noise is detected.',
        ),
        l(
          '再拍，观察曝光倒计时和随后 BUSY 的时长。等回放出现后放大暗部比较。',
          'Shoot again, timing the exposure and BUSY stages. When playback opens, magnify and compare shadows.',
        ),
      ],
      why: l(
        '这里曝光和降噪都按 2 倍速倒计时，各显示两秒，实际各等一秒。降噪不能修复震动，拍连续光轨时还要为处理留出间隔。',
        'At 2×, each two-second countdown takes one real second. NR cannot undo movement. Allow for this gap when shooting successive trails.',
      ),
      start: { mode: 'M', aperture: 8, iso: 100, shutterSeconds: 2 },
      demo: {
        mode: 'M',
        aperture: 8,
        iso: 100,
        shutterSeconds: 2,
        tripod: true,
        longExposureNR: 'on',
      },
      goals: [set('tripod', true), set('shutterSeconds', 2), set('longExposureNR', 'on')],
    },
    {
      id: 268,
      scene: 'night-portrait',
      manual: 'UG-04_Shooting-1_0300.html',
      title: l('照片很暗，降噪能救回来吗？', 'Can noise reduction rescue a dark portrait?'),
      task: l(
        '保持 f/2.8 和 1/250 秒，先恢复脸部亮度，再用标准高 ISO 降噪保留发丝。',
        'Keep f/2.8 and 1/250 s. Restore facial brightness, then use Standard high ISO NR to preserve hair detail.',
      ),
      concept: l(
        'M 挡固定 ISO 时，严重欠曝也能拍下照片。降噪改变颗粒与细节，不能替你补足曝光。',
        'Manual exposure with fixed ISO still records a dark frame. Noise reduction trades grain for detail and does not correct exposure.',
      ),
      steps: [
        l(
          '在 ISO 400 拍一张。看测光标尺和回放直方图，确认暗部集中在左侧。',
          'Shoot at ISO 400. Read the meter and look for shadows crowded to the left of the playback histogram.',
        ),
        l(
          '保持快门与光圈，ISO 提到 6400，半按确认测光标尺。',
          'Keep shutter and aperture fixed. Set ISO 6400 and half-press to check the meter.',
        ),
        l(
          'MENU → 拍摄 5 → 高 ISO 感光度降噪功能，选择标准，拍 B。放大暗部，比较两张里的亮度和噪点。',
          'Under MENU → Shooting 5 → High ISO speed NR choose Standard and take B. Magnify the shadows to compare brightness and noise.',
        ),
      ],
      why: l(
        '这里需要约 ISO 6400。强降噪让阴影更平滑，也会抹去部分细纹。现场可以给脸补光，降低所需 ISO。',
        'This light calls for about ISO 6400. High NR smooths shadows but can erase fine texture. Adding light to the face lets you lower ISO.',
      ),
      start: { mode: 'M', shutterSeconds: 1 / 250, aperture: 2.8, iso: 400, highIsoNR: 'off' },
      demo: { mode: 'M', shutterSeconds: 1 / 250, aperture: 2.8, iso: 6400, highIsoNR: 'standard' },
      goals: [set('shutterSeconds', 1 / 250), set('aperture', 2.8), set('highIsoNR', 'standard')],
    },
  ],
}
