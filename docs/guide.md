# R8 Photo Lab 使用与开发指南 · v0.1.0

初代 Canon EOS R8 的中英文桌面摄影训练系统。备有两支 RF 变焦镜头和 RF85mm F2 定焦镜头，可在 73 个实时三维场景中练习。28 章 283 节课程包含 275 个拍照任务和 8 个短片任务。训练、示范、评分、相册均可离线工作。无需连接相机、注册账号或安装开发环境。

[机身与镜头手册](camera.md) · [学习路线](courses.md) · [English camera guide](camera.en.md) · [English course guide](courses.en.md) · [人像引导随身手记](portrait-direction.md) · [人像场景](locations.md) · [场景练习与素材来源](sets.md)

## Windows x64 运行

[前往 v0.1.0 下载页](https://github.com/AndyGrogu/photo_lab_R8/releases/tag/v0.1.0)。下表中的 `release/` 是本地打包和制作教材时的输出目录。下载便携版后即可在程序中保存三份 HTML 教材。也可以[单独下载随身资料包](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-guides.zip)，解压后用浏览器打开 HTML 练习，或用 PDF 阅读器打开中英文分册。

第一次打开，选「我是摄影小白」沿 4 个阶段练 12 课。也可以选「按题材选课」「我的照片出了问题」或「自由拍摄」。在摄影课程中输入「拍人像」「照片模糊」「逆光脸黑」或课号即可查找。引导练习、示范跟拍和独立考核分开记录。

| 使用方式   | 交付文件                                | 说明                                                                                     |
| ---------- | --------------------------------------- | ---------------------------------------------------------------------------------------- |
| 随身携带   | `release/R8-Photo-Lab-v0.1.0-x64.exe`   | 双击即可。每次启动先在临时目录解包，可能需要几秒。此版本未做商业代码签名                 |
| 日常使用   | `release/win-unpacked/R8 Photo Lab.exe` | 直接启动。复制时保留整个 win-unpacked 文件夹                                             |
| 拿着相机练 | `release/guides/R8-Field-Guide-v0.1.html`      | 可从「摄影课程」保存。单文件含中英文练习、按键定位图、样片、示范短片、参数、词典、实拍清单与单课打印 |
| 手机找按键 | `release/guides/R8-Pocket-Drills-v0.1.html` | 中英文 9 组 45 步。直接点机顶、机背和背屏练习。也能从「摄影课程」保存到本机 |
| 人像开口练习 | `release/guides/R8-Portrait-Cards-v0.1.html` | 从「摄影课程」第 27 章保存。手机离线看示范，翻到下一句前先用自己的话说，按情境练习邀请、微调和收工 |
| 机内直出 | `release/guides/R8-Picture-Styles-v0.1.zip` | 三个原版 .pf3 文件和写入说明。也可在第 26 章或随身练习册中单独保存 |

简体中文和英文打印分册单独提供在 `release/guides/`。每本 297 页，第 3 到 5 页是机身、速控定位图，第 6 页是现场速查。第 223–226 页为拍摄排障，227–229 页为机内直出，230–277 页为人像专题，278–289 页为风光专题。第 290 页起为 40 条摄影词典，可点击练习编号回到相应课程。

需要支持 WebGL 2 的图形环境，建议使用 1280 × 720 或更大的有效桌面。启动默认中文，右上角点 EN。仅当主动打开佳能指南或出处链接时需要联网。

## 第一次使用

1. 打开「摄影课程 → 学习路线与问题速查 → 我是摄影小白」，从第 1 课开始。轻触船身，半按机顶右前方的快门确认对焦，再按到底拍照。回放时查看评分和下一次应调整的项目。
2. 在「机身操作」选择「机背特写」，实时画面会显示在放大的机背屏幕中。点机身按钮，拖动或滚动拨盘。机身图的快门可以半按（右击）或全按（左击）。触屏长按合焦，手指下滑到底释放快门。
3. 找到机背十字键中央的 Q/SET，按它进入速控。转动机顶后侧的速控转盘选项目，转动快门后方的主拨盘改值。也能用十字键上下选项、左右改值或轻触屏幕。默认布局左列第 3 格是「检测的被摄体」。点「Q 认图」先试点两列图标，再做 11 道情境题。选对位置和数值各是一步，答错或看过提示的题目能单独重练。
4. 想练网格，可以从第 8 课开始拍近眼，或在第 153 课拍帆船。按机背左上角 MENU，食指转主拨盘到红色拍摄 9，拇指转速控转盘到第 3 项「拍摄信息显示」。按 Q/SET，进入第 4 项「显示网格线」，选 3×3 后按 Q/SET 确认，半按快门退出。第 195 课用 A+ 练同一操作，入口在拍摄 3 第 4 项。短片在拍摄 7 第 7 项。
5. 点「查看示范」看参考照片、操作和参数解释，或与自己的成片滑动对比。普通课应用示范会标记为跟拍。机身实操课选择「跟着示范练」会回到起点，需要亲自完成指定动作。第 18 章专练机身按键，第 21 章可练习 12 组居家静物，第 22 章为独立操作考核，第 23 章用 C.Fn3 练习背键对焦、景深预览和拨盘分配。第 24 章练习 A+ 创意辅助，可在第一章之后直接跳到第 209 课。
6. 按屏幕右侧十字键左下方的蓝色回放键。拇指转速控转盘换片，按 INFO 看直方图。按星号下方的放大键，再转主拨盘检查眼睛和纹理。点「分析成片」看评分与改进建议。
7. 随身练习册中，在「实机操作」旁点「按键位置」。选择本课按键名称，机顶或机背图会亮起对应位置。也能直接点图中按键查看默认用途。「Q 速控」页可以点选 11 个项目，练习辨认被摄体、对焦区域和白平衡等图标。
8. 在「摄影课程」左下选「保存手机按键练习」，把单个 HTML 文件复制到手机，在支持本地 JavaScript 的浏览器打开。第 1 组练 Q 键，第 2、3 组分别用 Av 和 A+ 找网格。从机顶或机背图点正确控件，首次找对得分，点错或点「显示位置」会标出提示。每组结束列出实机复习步骤。转盘和重复按键在手机练习中点一次代表一段操作，电脑上仍需逐档操作。
9. 自由拍摄中，点左上方的场景名，可以筛选动态主体、暗光、近摄、长焦和可调布光。点照片就能进入场景，点书本图标可选对应课程。课程使用临时按键分配、速控布局和取景信息，退出后恢复个人配置。

### 从引导到独立拍摄

点击「独立考核」会从初始状态开始，隐藏步骤、实时答案与示范。求助后会回到引导练习，想记录独立分数需重新考核。关闭提示仍属于当前练习方式。通过线为 80 分，学习记录可导出 CSV。

27 组练习需要连续拍摄 A、B 两张照片。以第 28 课为例，用 1/100 秒拍摄运动中的缆车作对照，再用 1/1000 秒拍同一机位。A 只检查对照条件，故意拍出的拖影不会记作失败。B 达标后自动展示两张原片，回答观察题，或从回放中重看对比。

### 第 25 章 · 拍摄排障

点取景框左上角的场景名称切换场景。右侧「参数调节」提供 Q、MENU 和分组设置总览。人像「调姿态」用带缩略图的转盘选择表情、手势、姿态和视线。转动时可在取景器中实时预览，下方滑杆可以微调角度。

试拍第 265–268 课。先体验未合焦拒拍，再用慢门拍室内静物，对比两秒江景曝光与拍后 BUSY，最后在灯下人像中区分欠曝和噪点。下一课按章节进入第 217 课，原人像课号不变。

模拟倒计时保留相机上设置的秒数，实际按 2 倍速运行。照片和短片自拍、慢门曝光、B 门定时与长曝降噪都标有 2×。例如 8 秒星空曝光约等 4 秒，成片的曝光、星点移动和拍摄信息按 8 秒计算。手动按住 B 门、录像和表情抓拍按实际时长运行。

### 第 26 章 · 机内直出

第 281–283 课分别比较标准与 Portra 400 UC、Velvia、HP5。打开第 26 章即可保存 [FilmTone](https://filmtone.pictures/en/films) 的三个原版文件，也可直接使用 [独立文件夹](../public/styles/)。用 USB 连接 EOS R8，在 EOS Utility 的「相机设置 → 注册照片风格文件」依次写入用户定义 1、2、3。覆盖前请保留原风格文件。按[佳能说明](https://cam.start.canon/zh/S003/manual/html/UG-02_CameraSetting_0020.html)完成注册后，在静态照片 Av 档选择 JPEG 和相应的照片风格。

模拟器按作者公开的六轴色彩参数和明暗曲线近似预览，随拍摄生成 JPEG。真机颜色以实际光线、曝光和白平衡下的直出为准。课程保留原有课号，按章节次序学习。

### 人像专题 · 第 217–264 课

打开「摄影课程」第 27 章「人像专题」，用「外拍地点」筛选同一地点的四节练习。「逆光人像」里的同一位成年模特换上十二套服装。林溪、闻夏等称呼是每组对话里的角色名，仍可按原名称搜索。课程以 36 mm 全身取景开始，先看重心，再决定最终景别。北京四季依次是玉渊潭春樱、颐和园夏湖、地坛银杏、故宫冬雪。另有北戴河沙滩、798 艺术展、三里屯霓虹和胡同咖啡馆。北戴河的苏澜穿浅蓝雏菊连体泳装和白色侧系绣花短裙，微卷长发上别一朵白色鸡蛋花，配珍珠耳钉。第 233 课从约 1.38 米俯拍屈膝坐姿，观察手指怎样顺着膝盖垂下。第 234 课把机位降到约 0.48 米，观察斜倚时撑地的手掌和前脚跟。两组动作可在 `release/guides/动作与神情.mp4` 中连着看。第 235 课借伞影和冰茶练习留白，第 236 课拍落日回眸。场地为教学创作。

1. 先选第 217 课「花下第一次对视」。点「分步对照」看引导前后两张照片。每对照片固定机位，分别练姿态、双手和神情。第四对保留动作和焦段，观察绕拍的变化。第五对固定机位、光圈、快门和 ISO，比较逆光场景里加反光板前后的细节。
2. 点课程标题。先读模特的问题，再选摄影师可以说的话。也可点「先自己说」，说完再看例句。每次等她回应再继续。这里读的是文字，程序不采集声音。
3. 点「找角度」，拖动俯视图的红色相机或调节下方刻度。机位图中央是肩线和脸部朝向，金色箭头指示主光。可绕一整圈，镜头靠近布景时会限制后退距离。看清近眼，拍背影时对焦后脑轮廓。最后检查手指、手持物、发顶和地面。第 218、226、230、239 课还会检查花瓣、叶片、雪花或展厅红环的相对位置。
4. 半按对焦，确认可见焦点，再全按拍摄。评分检查完成的三次引导、姿势、机位、构图、曝光和清晰度。指定用光的课程还要在「找角度」完成光线选择。80 分通过。使用示范机位记为跟拍，仍需亲自完成引导。每种示范只是一个可行方案。
5. 「自由调姿与取景 → 调姿态」提供各地的手持物和背影快捷动作。北戴河可切换屈膝和斜倚，咖啡馆、书店、画室可坐下。坐姿和持物的切换会重新布置现场。姿态、手势、眼神、表情、身体朝向、脸部朝向、下巴与头部倾斜均可微调。点选缩略图、拖动转盘、滚动滚轮或按方向键，直接在取景器里试姿。点「应用」或按 Enter 确认，取消或按 Esc 还原。15 种表情中，试试「侧眸浅笑＋合手倚颊」「元气甜笑＋双手比耶」「俏皮鼓腮＋指尖点脸」「冷感抬眸＋单手托颏」。取消勾选「搭配」可保留原手势和头部角度。手势转盘有指尖比心、轻掩嘴角、电话手、花式托脸、猫耳朵和合手倚颊等动作。10 组单手动作共用左右手切换键，以模特自己的左右为准。在沙滩上坐下或斜倚时右手撑地，站起来可试双手动作。Wink 时自动选眼优先对在模特睁开的右眼。展开「抓拍练习」试着在笑意刚起时按快门，选两张在相册对比。到「临场应变」练习先暂停，再看她愿不愿意改动作或收工。两条路径都不扣分。

每个地点四组分步引导，各有一套应变姿势。48 节课加 48 组自由应变，适合用同一机位比较两张。表情时间轴是放慢的示意。人物以骨骼和表情形变驱动，不同姿势组合下衣料、发丝和手指可能局部相交。实拍时先征得同意，听她的想法，按舒适程度调整。

### 四组人像试拍练习

| 课号 | 场景 | 取景时观察 |
| --- | --- | --- |
| 249–252 | 果园 · 沈青 | 拍下回眸，比较 f/2 和 f/5.6 下的近眼、青苹果与树叶光点 |
| 253–256 | 书店 · 陆遥 | 让前景书架框住侧脸，等视线从高层落回书脊 |
| 257–260 | 网球场 · 许晴 | 用斜线带出步幅，在到达画面边缘前留出空间 |
| 261–264 | 画室 · 陈曦 | 利用高窗侧光塑造脸颊，让画架与肩线错开 |

第 250、252、255、256、260、263 课检查 RF85 和指定光圈。在「找角度」的镜头列表选 RF85mm F2 MACRO IS STM，用「靠近或后退」调整景别。第 250 和 252 课的机位相同，分别使用 f/2 与 f/5.6。要只比较光圈，进入「自由调姿与取景」，保持同一个动作和焦点再拍两张。另见[景深与距离练习](courses.md#用-rf85mm-f2-练习景深和距离)。

### 第 28 章 · 风光专题

从人像第 264 课继续，或在「拍摄场景」选择「风光」。场景是为取景、曝光和对焦练习绘制的三维布景，比例与空间关系针对练习调整。点开 `release/guides/风光与表情实拍册.html` 可离线放大 12 张风光示范、180 张表情特写和 108 张手势示范，切换人像地点即可对照不同光线。

| 光线 | 课号 | 取景与练习 |
| --- | --- | --- |
| 日间 | 269–271 | 张家界的广角层次和黑白长焦，黄山约 0.96 米处的雾凇松果 |
| 日间 | 272–275 | 黄石大棱镜温泉的尺度与抽象色带，北京天坛中轴与匾额纹理 |
| 黄昏 | 276–277 | 金门大桥晚霞的曝光补偿，半秒慢门下的车灯线 |
| 夜间 | 278–280 | 上海外滩江面倒影，纽约帝国大厦冷暖对照，拱门国家公园固定星点 |

在风光场景点「360° 环顾」可切换四个推荐机位和对应焦距，角度以课程初始方向为 0°。也可以直接在取景框内拖动，自由环顾时保留当前镜头。W/S、A/D 在观景区域内前后左右移动，C/E 降低或升高，相机高度相对脚下平台显示。按 R 回到初始位置和方向。课内拍摄仍按课程主体评分，点任务栏的 × 退出练习，可以保留当前构图自由拍摄。

想抓拍时，先等风或动物自然出现，也可在环顾面板点「定格」进入指定瞬间，按播放继续。黄石的林间空地可用 250 mm 找到觅食的美洲马鹿。天坛的雨燕、金门大桥的海鸥也会飞入取景器。将「检测的被摄体」设为「动物」，选择全区域和伺服自动对焦，半按跟拍。暂停仅固定拍摄的起点，快门开启期间仍按曝光时长模拟位移。

用浏览器打开 `release/guides/风光环拍册.html`，可以离线拖动查看八地全景、32 张不同方向的样片和 8 组快慢快门对照。[取景与建模说明](sets.md#风光专题--landscapes)列出了各处可以观察的内容与参考资料。

### 常用操作

- 自由拍摄以 Av、RF28-70mm F2.8 IS STM 和山湖晴昼开始。点镜头名称或按 L，可改用 RF100-400mm F5.6-8 IS USM 或 RF85mm F2 MACRO IS STM。变焦镜头用镜身变焦环或滚轮调焦距，RF85 保持 85 mm。切换场景会载入推荐镜头、焦距和机位，退出当前课程。首次进入显示「机身操作」。自由拍摄会记住你最后选的操作面板。
- 点「移动与升降」选择机位。拖动画面转向，右键拖动平移（前后左右 W、S、A、D，降低 C、升高 E，配合 Shift 慢移）。平移机位和变焦产生的透视不同。
- 机背 INFO 循环切换信息屏幕（I）。按 Q/SET 进入速控（Q），点网格图标进入相应的菜单页（G）。直方图可在「拍摄信息显示 → 显示柱状图」切换亮度或 RGB。
- 在机顶拨到短片位置，按右肩红色按钮开始，再按一次停止。等待逐帧输出完成后回放。任务 145–152 评估短片。相册里的两张照片可并排或滑动对比。
- 在第 160 课按机背星号下方的对焦点选择键，十字键移点，机背右下删除键回中，半按对焦。在回放中按同一选择键可放大（Z）。从回放半按快门可返回取景（F）。机身速查、摄影词典与操作指南均可离线打开（F1、T、?）。
- 第 56 课练手动对焦。镜筒拨至 MF，按机背 MENU → 紫色 AF 5。第 2 项打开对焦向导，第 1 项调整峰值级别与颜色。轻触 3 米标尺，转对焦环，观察三角合拢变绿。放大后两项辅助都会隐藏。见[手动对焦练习](camera.md#第-56-课--让焦点从-7-米移到-3-米)。
- 第 73–76 课练白平衡。选 AWB 时按星号下的对焦点选择键比较两种优先方式。想在「午后咖啡」测色，按机背 Q/SET → 白平衡 → 自定义 → 机背右下删除键，镜筒拨到 MF，用当前光线拍灰卡。想拍包围组，在白平衡上按 INFO 后转速控转盘。详见[白平衡校正和注册](camera.md#在暖灯下用灰卡校正白平衡)。

### 保存和性能

- 相册原片、学习记录、偏好和自定义档位存在当前 Windows 用户的应用数据中。两个 EXE 共用同一台电脑的本地资料。复制 EXE 不会带走资料。请在回放里导出重要 JPEG 或 WebM，在「摄影课程 → 学习记录」保存 CSV。删除作品会保留学习分数。随身练习册的实机打勾保存在当前浏览器，独立于模拟成绩。
- 独立考核单独记录成绩。课程进度和成绩可以导出为 CSV。
- 默认使用自适应预览和 JPEG S2。可在偏好中选「流畅优先」。大尺寸成片单独渲染，取景器的预览分辨率不限制保存尺寸。3∶2 的 L 为 6000 × 4000，竖拍反向。高速连拍按场景时间采样，文件生成速度由硬件决定。
- 默认短片输出为 1280 × 720。偏好可改用机身所选全高清或 4K。导出无声 WebM，4K 使用 VP9，全高清和小尺寸使用 VP8，不使用麦克风。高帧频在 25p 或 29.97p 时间线上模拟慢放。高分辨率、长录制或大量包围照片需要更多时间、内存与空间。首次练习建议用短片段和 3–5 张堆栈。生成长片时可点「取消输出」（Esc）。

### 精度边界

按[佳能 EOS R8 高级用户指南 C013](https://cam.start.canon/zh/C013/manual/html/index.html)及[标准变焦](https://www.canon.com.cn/product/rf2870f28/spec.html)、[长焦变焦](https://www.canon.com.cn/product/rf100400f568is/spec.html)、[RF85mm F2 说明书](https://gdlp01.c-wss.com/gds/2/0300039602/01/rf85-f2-macroisstm-im-chi.pdf)核对。机身图和菜单覆盖训练所用项目，菜单保留所选项目的原页码及行号。根据镜头和模式计算可选值、视场、景深、曝光与运动模糊。变焦镜头的最近对焦距离在公布点之间插值，长焦变光圈分段取自实测资料。RF85 的最近对焦距离 0.35 m 从焦平面量起，镜头前端工作距离约 0.21 m，最大放大倍率为 0.5×。测光权重、自动决策、追焦、防抖、色彩、噪声、特殊效果及多帧合成均为教学近似。

本项目独立制作，与佳能无隶属关系。未运行佳能固件，不连接相机或外置闪光灯，不生成 CR3、HEIF 或机内编码文件。照片和视频的评分反映任务目标，构图表达、真实肤色及跟焦稳定性需要人眼和真机复核。详细依据与例外见[模拟范围](camera.md)。

## English quick start

Launch the portable EXE, or start **R8 Photo Lab.exe** inside the complete **win-unpacked** folder. Click **EN**. Choose **Courses → Start lesson 1**. Tap the hull, half-press the shutter on the front right, then press fully. Review the score, compare the result with the example and try again. Open **Camera body → Enlarge camera back** for a live LCD inside the rear view of the camera.

Press **Q/SET** in the centre of the rear cross keys. In live view, use the thumb dial to select an item and the Main dial behind the shutter to change its value. Open **Q icons** to explore the controls. Try all 11 scene questions, then repeat the ones that needed a hint or a correction. For the grid, try lessons 8 and 153. Press **MENU** at top left and go to **Shoot 9 → Shooting info. disp. → Grid display**. The same item is in Shoot 3 for Basic Zone modes and Shoot 7 for movies. The camera reference is available offline (F1).

The blue Playback triangle below the rear cross keys shows your photos on the camera. Turn Quick Control to browse. Press INFO for the histogram, or press the Magnify button below the star and use Main to zoom. Choose Analyse to see the review and lesson score. In chapter 23, try back-button focus and dial assignments. In chapter 24, try Creative Assist using Q/SET, Main, INFO and the star button. Exercises use temporary button assignments, Quick Control layouts and shooting displays.

Start with the 12 lessons on the beginner path, or search by subject or symptom. Only **Solo test** earns a solo score. Asking for help switches to guided practice. Earlier practice scores stay separate. Existing photos remain in the album. In 27 paired exercises, take the reference A first. Only B receives a score. Compare the two pictures and answer the observation question.

Chapter 26 covers in-camera JPEG colour. Save the three FilmTone files from the course or field guide. Register Portra 400 UC, Velvia and HP5 in User Def. 1, 2 and 3 with [EOS Utility](https://cam.start.canon/en/S003/manual/html/UG-02_CameraSetting_0020.html). Keep copies of any files you replace. The preview uses the published six-axis recipes and tone curves. Confirm the look with real photographs.

Open **Courses → 27 · Portrait direction** for lessons 217–264. Pick one of twelve solo sessions and inspect **Before & after**. Try a line in your own words, then choose a cue and watch the model respond. Practise finding the angle by dragging the red camera. In Fine-tune, open the Expression, Hands, Stance or Gaze wheel. Click a thumbnail, drag the ring, scroll or use the arrow keys to preview the pose in the viewfinder. Choose Apply or press Enter to keep it. Cancel, close the wheel or press Esc to restore the original pose. Among the 15 expressions, try Soft glance with Daydream, Spark with Double V, Puffed cheeks with Cheek tap or Cool gaze with Chin frame. Uncheck the pairing to keep the original hands and head angle. Ten gestures share a slot for both sides. Choose Left or Right from the model’s perspective. On the sand, her right hand supports her weight. Stand up to free both hands. In free practice, try **Fine-tune → Timing exercise** or **Adapt**. Follow the model’s preference, including the option to stop. Save the phone cue cards for offline rehearsal. Cues are text only. Likenesses are fictional, the scenes are interpreted in 3D and some combinations can show small hair or clothing intersections.

Try the orchard, bookshop, sunset tennis court and atelier in lessons 249–264. For the RF85, open **Frame → Lens** and choose **RF85mm F2 MACRO IS STM**. Move with **Camera distance** to frame at 85 mm. Compare lessons 250 and 252 at f/2 and f/5.6, then use **Free practice** to repeat with the same pose. See [Depth and distance](courses.en.md#depth-and-distance-with-the-rf85mm-f2).

Chapter 28 follows portraits. Lessons 269–280 cover eight original 3D landscape sets in China and the US, from close-up rime to telephoto architecture. Timed waits run at 2× while the recorded shutter duration and optical effects retain their set values. Held Bulb and movie recording run in real time.

The offline field guide is a single bilingual HTML file with 283 exercises across 73 scenes, images, eight silent example clips and a glossary. Open it in a browser that runs local JavaScript. Use Find buttons beside On your R8 to highlight each lesson’s controls on the camera. Practice checks are local to that browser. Use the desktop app to export JPEG, silent WebM and your CSV practice log. Progress and originals stay in the current Windows profile. This independent trainer approximates camera processing and AF behaviour. See the [simulation limits](camera.en.md) and [course plan](courses.en.md).

Save mobile button drills in Courses for a standalone bilingual HTML trainer with nine paths and 45 actions. Tap the illustrated body or LCD to advance. Each step earns one point for a first try without help. A single tap represents a dial movement or repeated presses in these phone drills. The desktop simulator uses individual dial steps. The score stays in the browser.

The [offline guides](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-guides.zip) include the interactive HTML files and printable Chinese and English editions. The two PDF books in `release/guides/` each have 297 pages. Find the top, rear and Quick Control maps on pages 3–5 and a four-step checklist on page 6. Troubleshooting occupies pages 223–226, Picture Styles 227–229, portraits 230–277 and landscapes 278–289. The linked glossary begins on page 290.

## 项目目录

| 位置 | 职责 |
| --- | --- |
| `desktop/`、`src/main.tsx`、`src/App.tsx` | Windows 入口、前端启动与主界面 |
| `src/camera/`、`src/optics/` | 机身设置和按键定义、镜头与曝光计算 |
| `src/studio/` | 对焦、快门、回放和相册。`render/` 负责多帧合成、显影及后台线程 |
| `src/world/` | `labs/` 实验布景，`locations/` 人像外景，`stills/` 静物，`sets/` 城市、风景、运动和野生动物场景 |
| `src/portrait/` | `rig/` 骨骼与表情，`styling/` 妆发服装，`scene/` 人物入景与构图，`direction/` 引导，`stories/` 分场课程，`beach/` 北戴河专用姿势、接触阴影和造型 |
| `src/courses/`、`src/ui/` | 课程框架与 `chapters/` 章节。界面按机身、参数、速控、取景器、相册、学习和人像分组。`ui/body/diagram/` 的机身图由桌面和教材共用 |
| `public/` | 正式素材和内置教材。`cast/` 人物，`posing/` 转盘图，`direction/` 分步图，`examples/` 样片与短片，`styles/` 机内照片风格 |
| `scripts/` | `cast/` 制模，`portraits/` 人像出图，`render/` 渲染工具，`tour/` 风光环拍，`courses/` 课程与课表，`desktop/` 桌面检查 |
| `scripts/handbook/`、`scripts/pocket/`、`scripts/portrait-cards/` | 练习册与打印分册、手机按键练习、人像提词卡 |
| `tests/` | 按相机、光学、工作室、场景、课程和人像分组的 Vitest 用例 |
| `docs/` | 学习说明、素材来源与开发计划 |
| `build/`、`dist/`、`test-results/` | 打包图标、前端构建、渲染和测试中间文件。后两项可重新生成 |
| `release/` | 便携版、快速启动目录和源码包。独立教材、对照图册、演示视频、照片风格包与 `lessons.csv` 统一放在 `guides/` |

## 源码和验证

基于 [chhedadhruv/learn-photography 的 main 提交 ca9603a](https://github.com/chhedadhruv/learn-photography/commit/ca9603a2382d5adf0fe9d0b33a55bd4d3de744a8) 二次开发。沿用光学、时域采样、直方图与原有九个实验情境，改造成 React、TypeScript、Three.js 与 Electron 桌面程序。源代码与资源可独立构建。

在 Windows x64 使用 Node.js 24 和 npm。首次安装依赖和生成便携包需要访问依赖源。本地渲染检查使用 Microsoft Edge。

```powershell
npm ci
npm run verify
npm run desktop
npm run package
```

| 命令                                                                                     | 用途                                                                                      |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`                                                                            | 启动 Vite 调试页面。浏览器调试资料独立于正式版                                            |
| `npm run verify`                                                                         | Vitest、TypeScript 及生产构建                                                             |
| `npm run test:camera`、`npm run test:formats`                                            | 测光、动态场景、拍摄与合成检查，横竖 JPEG 实际解码                                        |
| `npm run previews`                                                                       | 更新场景缩略图                                                                            |
| `npm run portraits` | 用三维场景生成 48 张专题示范及 432 张分步图，检查备选动作、眼部与后脑焦点、评分、手持物和反光板对照 |
| `npm run test:orbit` | 12 个场景各 8 个环拍机位，检查遮挡、近眼与背面焦点、道具边缘和固定曝光补光 |
| `npm run portrait:cards`、`npm run test:portrait-cards` | 生成并验证双语手机提词卡 |
| `npm run smoke:portraits` | 生产构建后，在独立资料中逐课核对 48 组引导、机位、镜头与评分，再逐场景拍摄并复现 12 组自由姿态 |
| `npm run test:lessons`                                                                   | 逐课载入模型，验证初始与示范分数。参考照片写入 `test-results/lessons/`，不改动正式素材                                      |
| `npm run handbook`、`npm run test:handbook`                                              | 基于上一步渲染结果生成练习册，验证中英文、手机及桌面页面                                  |
| `npm run pocket`、`npm run test:pocket` | 从已打包的 win-unpacked 版采集 108 幅双语机身和屏幕图及按键坐标，生成并离线实测 9 组点按训练 |
| `npm run test:landscapes` | 检查八个风光机位的环拍、地面与近景遮挡、对焦、定格和回放 |
| `npm run tour` | 使用本地 Edge 渲染并检查离线环拍册，包含六面环视图、机位样片及动态快门对照 |
| `npm run poses` | 用实际模型和取景器生成各场景的转盘缩略图，检查眨眼时的自动选眼 |
| `npm run gallery` | 使用转盘预览和风光样片生成「风光与表情实拍册」 |
| `npm run handbook:pdf` | 在 `test:lessons` 之后，用 Edge 离线排版两本 297 页的实拍手册，检查每课是否恰好一页 |
| `npm run test:performance` | 构建后测量切换、持续移动与连续转动速控转盘的响应，结果只对应运行机器和当次负载 |
| `npm run smoke:body`、`npm run smoke:rear`、`npm run smoke:operations` | 检查背屏、按键命中、菜单、速控、回放和 40 节指定按键课的实际成绩 |
| `npm run smoke:guidance`、`npm run smoke:register` | 复验 SCN、滤镜、A+ 创意辅助、B 门和照片／短片独立注册。涵盖新增 3 节指定按键课 |
| `npm run smoke:focus` | 在第 56 课用机背设置手动对焦向导、峰值、放大与镜头信息，检查取景和成片像素 |
| `npm run smoke:colour`、`npm run smoke:screens` | 验证灰卡、白平衡偏移与包围、AEB 联动、样片颜色和中英文 76 个模式画面的布局 |
| `npm run previews:modes` | 用内置场景重新生成 28 张机背模式预览 |
| `npm run smoke`、`npm run smoke:advanced`、`npm run smoke:media`、`npm run smoke:movies` | 完成构建后，依次检查桌面操作、机身边界、录制输出和 8 个短片任务。每次使用独立测试资料目录 |

版本号取自 `package.json`，`src/publications.ts` 为界面和三份离线教材提供统一的版本与文件名。仅在需要更新课程短片、风光和照片风格样片时运行 `npm run lessons:media`，随后重建手册。

源码包已经内置练习册、手机按键练习和人像提词卡。调整机身外观或菜单位置后，用 `npm run package` 生成当前桌面版，执行 `npm run pocket` 和 `npm run test:pocket` 更新点按练习，再打包一次，将新生成的 HTML 纳入 EXE。

新增布景或调整外观后，用 `npm run previews` 更新场景缩略图，用 `npm run poses` 更新人像转盘缩略图。使用 `node scripts/portraits/motion.mjs --video` 和本机 FFmpeg 制作完整演示。课程或渲染调整后按 `portraits → portrait:cards → test:portrait-cards → test:lessons → handbook → test:handbook → handbook:pdf → package` 顺序更新交付文件。用 `npm run test:shutter` 验证当前 `dist` 的取景尺寸、拒拍、长曝计时、降噪和人像筛选。最终 EXE 可用 `node scripts/desktop/smoke.mjs "release/win-unpacked/R8 Photo Lab.exe"` 检查，可追加 `--body`、`--guidance`、`--focus`、`--colour`、`--screens`、`--register`、`--rear`、`--operations`、`--advanced`、`--media` 或 `--movies` 逐项验证。

在不改动已安装目录的情况下制作三份教材，可分别执行 `node scripts/portrait-cards/build.mjs <暂存目录>`、`node scripts/handbook/build.mjs <暂存目录>` 和 `node scripts/pocket/build.mjs <暂存目录>`。预先生成各自需要的课程渲染记录和按键截图。`public/` 中的内置教材同步更新。

完整人像回归在 Windows 上运行 `node scripts/desktop/portrait-ui.mjs "release/win-unpacked/R8 Photo Lab.exe" --all`。定焦镜头的独立桌面验证见 `scripts/desktop/rf85-ui.mjs`。在 Windows 上运行 `node scripts/desktop/portable.mjs --all` 可直接打开正式单文件版，使用独立测试资料核对 73 张缩略图、三份离线教材、48 次引导拍照和 12 处自由姿态恢复。运行 `node scripts/courses/course-report.mjs` 导出课表和示范参数，表中记录可见目标的焦平面距离与对焦偏差。使用 Python 3 的 `python scripts/source-archive.py` 打包源码和照片风格文件。人物资产已随源码提供，如需重新制作可查阅 `scripts/cast/README.md`。

代码见 [MIT 许可](../LICENSE)。第三方软件及素材各有许可，见[软件许可](THIRD_PARTY_NOTICES.md)和[素材署名](sets.md)。
