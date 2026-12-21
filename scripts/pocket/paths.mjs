const menu = [
  '打开机身菜单',
  'Open the camera menu',
  '机背左上，取景器左下方的 MENU。',
  'Press MENU at the upper left, below the viewfinder.',
]
const set = [
  '按机背按钮确认',
  'Confirm with the rear button',
  '十字键中央的 Q/SET。',
  'Press Q/SET in the middle of the cross keys.',
]
const quick = [
  '用机身按钮打开速控',
  'Open Quick Control with a physical button',
  '背屏右侧，十字键中央的 Q/SET。',
  'Use Q/SET in the centre of the cross keys, to the right of the LCD.',
]
const half = [
  '半按快门返回取景',
  'Half-press to return to live view',
  '机顶右前方。食指轻压到第一段，感觉到阻力就停。',
  'Use your index finger at the front right of the grip. Stop at the first resistance.',
]
const gridPath = (automatic) => [
  menu,
  automatic
    ? [
        '翻到 A+ 的拍摄信息页',
        'Find the shooting information page in A+',
        '红色拍摄 3。转快门后方的主拨盘，或点页码 3。',
        'Turn Main behind the shutter or tap tab 3 in red Shoot.',
      ]
    : [
        '翻到 Av 的拍摄信息页',
        'Find the shooting information page in Av',
        '红色拍摄 9。转快门后方的主拨盘，或点页码 9。',
        'Turn Main behind the shutter or tap tab 9 in red Shoot.',
      ],
  [
    '打开「拍摄信息显示」',
    'Open Shooting info. disp.',
    automatic
      ? '第 4 项。拇指转速控转盘选行，再按 Q/SET。'
      : '第 3 项。拇指转速控转盘选行，再按 Q/SET。',
    'Choose row ' +
      (automatic ? 4 : 3) +
      ' with the Quick Control dial under your thumb, then press Q/SET.',
  ],
  [
    '找到构图网格的开关',
    'Find the composition grid control',
    '第 4 项「显示网格线」，在柱状图上一行。',
    'Select Grid display, row 4, above Histogram disp.',
  ],
  [
    '选九宫格，确认保存',
    'Set a rule-of-thirds grid',
    '点 3×3，或用速控转盘选中后按 Q/SET。',
    'Tap 3×3, or turn Quick Control to it and press Q/SET.',
  ],
  half,
]
export const paths = {
  subject: {
    lesson: 159,
    reference: 'UG-01_Preparations_0120.html',
    title: ['Q 速控 · 识别动物', 'Quick Control · animals'],
    intro: [
      '出门拍鸟前，先把检测类别从自动切到动物。',
      'Before birdwatching, switch subject detection from Auto to Animals.',
    ],
    steps: [
      quick,
      [
        '找到「检测的被摄体」',
        'Locate Subject to detect',
        '左列第 3 格。也能用机顶右后方的速控转盘或上下键选中。',
        'Third tile down on the left. Use the thumb dial or Up/Down on the camera.',
      ],
      [
        '选动物图标',
        'Choose Animals',
        '底部第 3 个，猫头剪影。也可用食指转主拨盘或按左右键。',
        'Tap the cat, third along the bottom. Main or Left/Right also changes the value.',
      ],
      [
        '用相同按键返回取景',
        'Use the same control to return to shooting',
        '看清左列第 3 格已换成猫头，按 Q/SET。',
        'Check for the cat on the left and press Q/SET.',
      ],
    ],
    check: [
      '此后在芦苇间拍鸟，先看框有没有落在鸟的眼睛上。被枝叶挡住时，尝试缩小自动对焦区域。',
      'Now try the bird in the reeds. Check the box is on its eye. Try a smaller AF area if leaves get in the way.',
    ],
  },
  grid: {
    lesson: 153,
    reference: 'UG-04_Shooting-1_0470.html',
    title: ['Av · 打开九宫格', 'Av · rule of thirds'],
    intro: [
      '用 3×3 网格检查水平，把帆船放到画面左下交点附近。',
      'Check the horizon and place the boat near the lower-left intersection.',
    ],
    steps: gridPath(false),
    check: [
      '横线帮助看清岸边是否倾斜。3×3 只辅助取景，拍出的照片没有网格线。再用第 8 课的近眼练一次。',
      'Use a horizontal line to level the shore. The grid stays out of the photograph. Repeat with the nearer eye in lesson 8.',
    ],
  },
  auto: {
    lesson: 195,
    reference: 'UG-04_Shooting-1_0020.html',
    title: ['A+ · 找到同一项', 'A+ · find the same item'],
    intro: [
      '转到绿色 A+ 后，红色拍摄组的页数变少了。重新找到九宫格。',
      'Green A+ has fewer shooting pages. Find the grid again.',
    ],
    steps: gridPath(true),
    check: [
      'A+ 用拍摄 3 第 4 项。换回 Av 时看拍摄 9 第 3 项。进入「拍摄信息显示」以后，操作相同。',
      'Use Shoot 3, row 4 for A+ and Shoot 9, row 3 for Av. The steps inside Shooting info. disp. are the same.',
    ],
  },
  focus: {
    lesson: 160,
    reference: 'UG-05_AF-Drive_0060.html',
    title: ['单点对焦 · 移点与回中', 'Single point · move and centre'],
    intro: [
      '在单点自动对焦下移动对焦框，再把它送回画面中央。',
      'Move a single AF point, then centre it again.',
    ],
    steps: [
      [
        '选择自动对焦点',
        'Select the AF point',
        '机背右上，星号正下方带方框的按钮。',
        'Use the boxed symbol directly under the star on the back.',
      ],
      [
        '把框向右移几格',
        'Move the point to the right',
        '按十字键右侧。这里点一次，会示范连续移动 8 格。',
        'Press Right on the cross keys. One tap here demonstrates eight presses.',
      ],
      [
        '框还在选点状态，回到中央',
        'Re-centre while selecting a point',
        '按机背右下角的删除键。选点时它能把框送回中央。',
        'Press Erase at bottom right. It centres the point while selecting.',
      ],
      [
        '用右拇指启动自动对焦',
        'Start AF with your right thumb',
        '按住右上方星号左侧的 AF-ON。',
        'Hold AF-ON immediately left of the star.',
      ],
    ],
    check: [
      '移框只改变位置。观察 AF-ON 后的颜色和清晰度。删除键的作用取决于当前画面，回放时会进入删除确认。',
      'Moving the box sets a location. Check the colour and sharpness after AF-ON. In playback, Erase opens a deletion prompt.',
    ],
  },
  guide: {
    lesson: 56,
    reference: 'UG-05_AF-Drive_0090.html',
    title: ['手动对焦 · 看懂三角', 'Manual focus · read the arrows'],
    intro: [
      'Av，镜头拨在 MF。把焦点从 7 米标尺移到 3 米标尺。',
      'In Av the lens is on MF. Pull focus from the 7 m chart to the 3 m chart.',
    ],
    steps: [
      menu,
      [
        '切换到自动对焦菜单组',
        'Switch to the AF group',
        '在屏幕顶行点紫色 AF，或按机背 INFO 切组。',
        'Tap magenta AF at the top or use rear INFO to change groups.',
      ],
      [
        '找手动对焦辅助所在页',
        'Locate manual focus aids',
        'Av 下转主拨盘到紫色 AF 第 5 页。',
        'In Av turn Main to magenta AF 5.',
      ],
      [
        '选择对焦向导',
        'Select Focus guide',
        '第 2 项。第 1 项用于设置峰值轮廓。',
        'Use row 2. Row 1 controls peaking outlines.',
      ],
      ['打开向导', 'Enable the guide', '选择「开」，按 Q/SET。', 'Select On and press Q/SET.'],
      half,
      [
        '转镜头前环，把焦点调近',
        'Turn the front lens ring nearer',
        'RF28–70mm 左侧已拨到 MF。点图中镜头，示范转到 3 米。',
        'The RF28–70mm switch is on MF. Tap the barrel to simulate turning to 3 m.',
      ],
      [
        '三角变绿，放大检查细节',
        'Arrows aligned. Magnify to check',
        '点取景画面右下角的放大镜。',
        'Tap the magnifying glass at lower right.',
      ],
    ],
    check: [
      '放大后向导和峰值会暂时消失。看 3 米标尺的细线是否分开。继续点放大镜依次到 10× 和整幅。',
      'Magnification temporarily hides the guide and peaking. Check the fine lines. Tap again for 10× and then full view.',
    ],
  },
  white: {
    lesson: 74,
    reference: 'UG-04_Shooting-1_0200.html',
    title: ['暖灯 · 白色优先', 'Warm light · White priority'],
    intro: [
      '让咖啡杯在暖光下更接近白色。当前为自动白平衡、氛围优先。',
      'Neutralise a white cup in warm light. Start with AWB Ambience priority.',
    ],
    steps: [
      menu,
      [
        '翻到白平衡页',
        'Locate white balance',
        '转主拨盘到红色拍摄 4，或点数字 4。',
        'Turn Main to red Shoot 4 or tap number 4.',
      ],
      [
        '打开白平衡',
        'Open White balance',
        '选第一项，按十字键中央 Q/SET。',
        'Select row 1 and press Q/SET.',
      ],
      [
        '在 AWB 上切换优先方式',
        'Open the AWB priority choices',
        '按机背右上星号正下方的对焦点选择键。',
        'Press the AF point button directly below the star.',
      ],
      [
        '用十字键选白色优先',
        'Select White priority with the cross keys',
        '按右键，选带 W 的自动白平衡。',
        'Press Right to select the AWB icon marked W.',
      ],
      set,
    ],
    check: [
      '白色优先减弱暖色偏。拍餐桌氛围可试第 73 课的氛围优先，比较白杯和木桌。',
      'White priority reduces a warm cast. Compare the cup and wood with Ambience priority in lesson 73.',
    ],
  },
  iso: {
    lesson: 161,
    reference: 'UG-01_Preparations_0100.html',
    title: ['M-Fn · 调到 ISO 800', 'M-Fn · set ISO 800'],
    intro: [
      '试着不进菜单，直接用右手调感光度。',
      'Use just your right hand to change ISO without opening MENU.',
    ],
    steps: [
      [
        '找到切换拨盘功能组的按钮',
        'Find the dial-function button',
        '快门与主拨盘之间的 M-Fn。点一次，演示连续按到第 3 组。',
        'Press M-Fn between shutter and Main. One tap here demonstrates cycling to the third pair.',
      ],
      [
        '用拇指把 ISO 调到 800',
        'Set ISO 800 with your thumb',
        '转机顶右后方、靠近电源开关的速控转盘。',
        'Turn Quick Control on the rear of the right shoulder, beside the power switch.',
      ],
    ],
    check: [
      '确认第 3 组的 ISO 读数。感光度升高可以在弱光下保住快门，拍完放大查看暗部颗粒。',
      'Confirm the number in the third pair. Raising ISO helps keep shutter times short in dim light. Inspect noise in the shadows.',
    ],
  },
  flicker: {
    lesson: 200,
    reference: 'UG-04_Shooting-1_0150.html',
    title: ['灯带 · 检测闪烁', 'LED strip · flicker detection'],
    intro: [
      '在灯带下拍键盘，检查有没有容易造成明暗不均的周期性闪烁。',
      'Check the keyboard lighting for periodic variations that can cause uneven exposure.',
    ],
    steps: [
      quick,
      [
        '选防闪烁拍摄',
        'Select anti-flicker shooting',
        '速控右列返回键正下方的 Flicker!。',
        'Tap Flicker! directly below Return on the right.',
      ],
      [
        '用机身按钮开始检测',
        'Use the body to run detection',
        '按机背十字键左上方的 INFO。',
        'Press INFO above and to the left of the cross keys.',
      ],
      [
        '检测到闪烁，选开',
        'Flicker detected. Enable it',
        '点底部 ON，或转快门后面的主拨盘。',
        'Tap ON at the bottom or turn Main behind the shutter.',
      ],
    ],
    check: [
      '训练场景设为 100 Hz。防闪烁会调整释放时机，实际灯具的频率和调光方式可能不同。',
      'This scene uses 100 Hz lighting. Anti-flicker changes release timing. Real light sources and dimmers vary.',
    ],
  },
  review: {
    lesson: 1,
    reference: 'UG-06_Playback_0040.html',
    title: ['回放 · 曝光与验焦', 'Playback · check the result'],
    intro: [
      '拍下帆船，调出机背拍摄信息，再放大检查船身。',
      'Photograph the boat, inspect shooting information and magnify the hull.',
    ],
    steps: [
      [
        '完全按下快门',
        'Press the shutter fully',
        '机顶手柄前端。先半按再平稳压到底。',
        'On the front of the right grip. Half-press first, then press fully.',
      ],
      [
        '打开机背回放',
        'Open in-camera playback',
        '机背十字键下方，蓝色三角形。',
        'Use the blue triangle below and to the left of the cross keys.',
      ],
      [
        '调出拍摄信息和柱状图',
        'Show shooting information and histogram',
        '按机背十字键左上方的 INFO。',
        'Press INFO above and to the left of the cross keys.',
      ],
      [
        '放大检查焦点',
        'Magnify to inspect focus',
        '按星号下方带蓝色放大镜标记的按钮。',
        'Press the button below the star, marked with the blue magnifier.',
      ],
      [
        '调高放大倍率',
        'Increase magnification',
        '食指顺时针转动快门后方的主拨盘。',
        'Turn the Main dial behind the shutter clockwise with your index finger.',
      ],
    ],
    check: [
      '看船身的边缘和细节。十字键移动检查区域，速控转盘可以保持当前倍率换片。',
      'Inspect the hull edges and detail. Pan with the cross keys. Turn Quick Control to compare frames at the same magnification.',
    ],
  },
}
