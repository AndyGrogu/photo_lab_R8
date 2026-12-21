import { local as l, type Localized } from '../../i18n'
import type { BodyKey } from '../../camera/controls'

interface Step {
  key: BodyKey
  label: Localized
  hint: Localized
  basicHint?: Localized
}

function grid(name: string, english: string): Step {
  const route = (page: number, row: number) =>
    l(
      '机背左上 MENU。主拨盘到红色拍摄 ' +
        page +
        '，速控转盘选第 ' +
        row +
        ' 项「拍摄信息显示」，按 Q/SET。选第 4 项「显示网格线」→ ' +
        name +
        '。',
      'Rear MENU at top left. Turn Main to Shoot ' +
        page +
        ', Quick Control to row ' +
        row +
        '. Press Q/SET. Open Grid display on row 4 and select ' +
        english +
        '.',
    )
  return {
    key: 'menu',
    label: l('在机身菜单开启 ' + name, 'Set ' + english + ' in the camera menu'),
    hint: route(9, 3),
    basicHint: route(3, 4),
  }
}

function custom(label: Localized, hint: Localized): Step {
  return {
    key: 'menu',
    label,
    hint: l(
      '机背左上 MENU → 橙色自定义功能 3 → ' + hint.zh,
      'Rear MENU at top left → orange C.Fn3 → ' + hint.en,
    ),
  }
}

export const operations = {
  assistEdit: {
    key: 'set',
    label: l('用主拨盘和 Q/SET 调亮度', 'Set brightness with Main and Q/SET'),
    hint: l(
      'A+ 取景时按机背中央 Q/SET。主拨盘选「亮度」，按 Q/SET，转主拨盘调值再按 Q/SET 确认。按 MENU 退出。',
      'Press rear Q/SET in A+ live view. Turn Main to Brightness, press Q/SET, turn Main to adjust and press Q/SET to confirm. Exit with MENU.',
    ),
  },
  assistSave: {
    key: 'set',
    label: l('用 INFO 注册创意辅助预设', 'Register a Creative Assist preset with INFO'),
    hint: l(
      '按 Q/SET 进入创意辅助。在效果列表按机背 INFO 注册，选可用的 USER 槽位并确定。按 MENU 退出。',
      'Open Creative Assist with Q/SET. At the effect list, press rear INFO to register. Choose an available USER slot and confirm. Press MENU to exit.',
    ),
  },
  assistReset: {
    key: 'set',
    label: l('用星号键重设创意辅助', 'Reset Creative Assist with the star button'),
    hint: l(
      '在 A+ 按 Q/SET 进入创意辅助。效果列表中按机背 AF-ON 右侧的星号键，选择确定。按 MENU 退出。',
      'In A+ press Q/SET for Creative Assist. On the effect list press the star to the right of AF-ON and choose OK. Use MENU to exit.',
    ),
  },
  halfMeter: custom(
    l('让半按快门只启动测光', 'Meter with the shutter button'),
    l(
      '自定义按钮 → 半按快门按钮 → 开始测光。返回拍摄，半按机顶右前方的快门。',
      'Customize buttons → shutter half-press → Metering start. Return to shooting, then half-press the shutter at top right.',
    ),
  ),
  backFocus: custom(
    l('把对焦交给右手拇指', 'Use back-button focus'),
    l(
      '自定义按钮 → 半按快门按钮 → 开始测光。回到取景，用机背右上的 AF-ON 对焦。',
      'Customize buttons → shutter half-press → Metering start. Return to live view and focus with AF-ON at top right on the back.',
    ),
  ),
  rightSubject: custom(
    l('用右键切换检测的被摄体', 'Select a subject with the right key'),
    l(
      '自定义按钮 → 右按钮 → 直接选择检测的被摄体。返回取景，按十字键右侧。',
      'Customize buttons → right button → Direct select subject to detect. Return to live view, then press the right cross key.',
    ),
  ),
  dofButton: custom(
    l('用 M-Fn 预览景深', 'Preview depth of field with M-Fn'),
    l(
      '自定义按钮 → M-Fn → 景深预览。返回拍摄，按住快门后方的 M-Fn，观察远处细节。',
      'Customize buttons → M-Fn → Depth-of-field preview. Return to shooting. Hold M-Fn behind the shutter and inspect distant detail.',
    ),
  ),
  swapDials: custom(
    l('用机顶主拨盘调 M 档的光圈', 'Control aperture with Main in M'),
    l(
      '第 3 项「拍摄期间切换主拨盘/速控转盘」→ 启用。回到拍摄，转动快门后方的主拨盘。',
      'Row 3, Switch Main/Quick Control → Enable. Return to shooting. Turn the Main dial behind the shutter.',
    ),
  ),
  dialIso: custom(
    l('用速控转盘直接改变 ISO', 'Set ISO with Quick Control'),
    l(
      '自定义转盘 → 速控转盘 → 设置 ISO 感光度。返回拍摄，用拇指转动机顶后侧转盘。',
      'Customize dials → Quick Control dial → Set ISO speed. Return to shooting and turn the rear dial with your thumb.',
    ),
  ),
  ringIso: custom(
    l('用 RF 镜头控制环调 ISO', 'Adjust ISO on the RF lens'),
    l(
      '自定义转盘 → 控制环 → 设置ISO感光度。返回后点机顶图的镜筒，转动控制环。',
      'Customize dials → Control ring → Direct ISO. Return to shooting and open the lens barrel on the top view to turn the ring.',
    ),
  ),
  resetControls: custom(
    l('找回出厂按键分配', 'Restore the default assignments'),
    l(
      '先在「自定义按钮」更改一个按钮。回到第 6 项「清除自定义设置」，选确定。',
      'Change one button under Customize buttons. Return to row 6, Clear customized settings. Choose OK.',
    ),
  ),
  gridThirds: grid('3×3', '3×3'),
  gridFine: grid('6×4', '6×4'),
  gridDiagonal: grid('3×3+对角', '3×3+diag'),
  info: {
    key: 'info',
    label: l('用 INFO 显示柱状图', 'Show the histogram with INFO'),
    hint: l(
      '按机背十字键左上方的 INFO，循环到显示柱状图的画面。',
      'Press INFO above and left of the rear cross keys until the histogram appears.',
    ),
  },
  quickAfArea: {
    key: 'set',
    label: l('从 Q 速控改变自动对焦区域', 'Change the AF area in Quick Control'),
    hint: l(
      '按机背十字键中央的 Q/SET，选左列「自动对焦区域」，转动食指下的主拨盘选择。',
      'Press Q/SET at the centre of the rear cross keys. Choose AF area on the left and turn Main with your index finger.',
    ),
  },
  quickSubject: {
    key: 'set',
    label: l('从 Q 速控改变检测的被摄体', 'Change the subject in Quick Control'),
    hint: l(
      '按机背的 Q/SET，选左列「检测的被摄体」，用左右键或主拨盘切换图标。',
      'Press the rear Q/SET button. Select Subject to detect on the left. Use the left/right cross keys or Main dial to change it.',
    ),
  },
  afPoint: {
    key: 'afPoint',
    label: l('移动对焦点再用删除键回中央', 'Move the AF point, then press Erase to centre'),
    hint: l(
      '按机背星号下方的对焦点选择键，用十字键移开方框。按右下删除键回中央，再半按快门对焦。',
      'Press AF point selection below the star. Move with the cross keys. Erase at lower right recentres the frame. Half-press to focus.',
    ),
  },
  mfnIso: {
    key: 'mfn',
    label: l('用 M-Fn 和速控转盘设置 ISO', 'Use M-Fn and Quick Control for ISO'),
    hint: l(
      '按快门后方的 M-Fn 切到第 3 组。用右手拇指转动机顶后侧速控转盘。',
      'Cycle M-Fn just behind the shutter to group 3. Turn the rear Quick Control dial with your thumb.',
    ),
  },
  mfnDrive: {
    key: 'mfn',
    label: l('用 M-Fn 和主拨盘设置驱动', 'Set drive with M-Fn and Main'),
    hint: l(
      '按快门后方的 M-Fn 切到第 2 组，再转动食指下的主拨盘选择驱动。',
      'Use M-Fn behind the shutter to select group 2. Turn the Main dial under your index finger to choose drive mode.',
    ),
  },
  rgbHistogram: {
    key: 'menu',
    label: l('设置 RGB 柱状图', 'Set the RGB histogram'),
    hint: l(
      '机背 MENU → 拍摄 9 → 拍摄信息显示 → 显示柱状图 → 亮度/RGB，选 RGB。退出后按 INFO 到柱状图画面。',
      'Rear MENU → Shoot 9 → Shooting info. disp. → Histogram disp. → Brightness/RGB. Choose RGB, exit and use INFO to show the graphs.',
    ),
  },
  wbShift: {
    key: 'menu',
    label: l('在机身菜单校正白平衡', 'Adjust WB shift on the camera'),
    hint: l(
      '按机背左上 MENU，转主拨盘至拍摄 4，选第 3 项。按 Q/SET，用十字键移动校正点，按 Q/SET 保存。',
      'Press MENU at top left. Turn Main to Shoot 4 and choose row 3. Press Q/SET. Move the dot with the cross keys and confirm with Q/SET.',
    ),
  },
  blackIso: {
    key: 'info',
    label: l('从黑底信息屏调节 ISO', 'Change ISO from the black settings screen'),
    hint: l(
      '按机背 INFO 切换到黑底信息屏。按十字键中央的 Q/SET，选右上角 ISO，转主拨盘或速控转盘。',
      'Use rear INFO to find the black settings screen. Press Q/SET, select ISO at top right and turn either dial.',
    ),
  },
  aebMenu: {
    key: 'menu',
    label: l('在拍摄菜单调节包围曝光', 'Set AEB from the shooting menu'),
    hint: l(
      '机背 MENU → 拍摄 2 → 曝光补偿/AEB。食指转主拨盘定间隔，机背十字键左右定补偿，Q/SET 确认。',
      'Rear MENU → Shoot 2 → Expo.comp./AEB. Turn Main for the range, press left/right for compensation, then Q/SET.',
    ),
  },
  afAreaMfn: {
    key: 'afPoint',
    label: l(
      '用对焦点选择键和 M-Fn 切换对焦区域',
      'Use AF point selection and M-Fn to switch AF area',
    ),
    hint: l(
      '按机背右上星号正下方的对焦点选择键，再按快门后方的 M-Fn，观察取景框形状。',
      'Press AF point selection below the star at upper right. Press M-Fn behind the shutter and watch the AF frame change.',
    ),
  },
  flickerCheck: {
    key: 'set',
    label: l('在速控里用 INFO 检测闪烁', 'Detect flicker with INFO in Quick Control'),
    hint: l(
      '机背 Q/SET → 右列返回键下方的防闪烁拍摄。按机背 INFO 检测，再转主拨盘开启。',
      'Press Q/SET and choose Anti-flicker below the return arrow. Press INFO to detect and turn Main to enable.',
    ),
  },
  aeLock: {
    key: 'aeLock',
    label: l('按星号键锁定曝光', 'Press the star button to lock AE'),
    hint: l(
      '让测光区域覆盖主体，按机背 AF-ON 右侧的 ✱，保持锁定再重新构图。',
      'Meter the subject, press the star to the right of AF-ON, then recompose with exposure locked.',
    ),
  },
  afOn: {
    key: 'afOn',
    label: l('用 AF-ON 启动对焦', 'Start focus with AF-ON'),
    hint: l(
      '用右手拇指按机背右上方的 AF-ON。确认对焦框后再按下快门。',
      'Use your thumb on AF-ON at the upper right of the back. Check the AF frame before pressing the shutter.',
    ),
  },
} satisfies Record<string, Step>

export type Operation = keyof typeof operations
export function operationHint(action: Operation, basic: boolean) {
  const step: Step = operations[action]
  return basic && step.basicHint ? step.basicHint : step.hint
}
export const gridOperations = [null, 'gridThirds', 'gridFine', 'gridDiagonal'] as const
