# 第 27 章人物制作 / Portrait assets

v0.1 在十二处现场使用同一位成年模特。来源是 `src/world/sets/people.ts` 的 `portrait() → sitter('classic')`。两份原始 GLB 位于 `public/sets/`。制模脚本只读取它们。每个地点的四课、备选动作和自由摄影共享一套服装。第 27 章共 48 课，课号 217–264。运行时读取 `public/cast/rim/` 内的十二份已着装 GLB 和三张原始贴图。

## 角色与服装

| 课号 | 场景 | 造型 | 在镜头里检查 |
| --- | --- | --- | --- |
| 217–220 | 玉渊潭 · 春樱 | 杏粉方领开衫、樱花刺绣、珠扣和莓色碎花裙 | 露出花夹，手指从耳边分开 |
| 221–224 | 颐和园 · 夏湖 | 湖绿无袖立领裙、斜襟盘扣与玉色耳坠 | 遮阳时不挡眼睛，交叉步看长裙下摆 |
| 225–228 | 地坛 · 秋银杏 | 酒红贝雷帽、焦糖翻领外套、腰带和短靴 | 迈步时松开手腕，让金色树隙衬出帽檐 |
| 229–232 | 故宫 · 冬雪 | 孔雀蓝双排扣大衣、米色围巾和毛线帽 | 托住围巾，抬起的手不埋进袖口 |
| 233–236 | 北戴河 · 潮汐 | 浅蓝雏菊连体泳装、白色侧系绣花短裙、偏分微卷长发、白色鸡蛋花与珍珠耳钉 | 撑坐时看右手与脚跟，斜倚时看左腕和膝盖，举杯时看拢发的手指，回眸时看视线和肩颈的先后顺序 |
| 237–240 | 798 · 艺术展 | 象牙白西装马甲、几何胸针和炭灰阔腿裤 | 留出手肘间隙，观察人脸与装置红环的关系 |
| 241–244 | 三里屯 · 霓虹 | 深紫短皮夹克、斜拉链、百褶裙与长靴 | 回身时看霓虹掠过脸颊与肩线 |
| 245–248 | 胡同 · 窗光 | 陶红交叠领上衣、咖色裙和长耳坠 | 窗光中保留闭眼与耳坠的细节 |
| 249–252 | 林间果园 · 青苹果 | 青绿色方领泡袖裙、同色绣花、细蝴蝶结 | 让手掌、果实与袖口分开，比较两档光圈下的树叶 |
| 253–256 | 书店 · 寻书 | 奶油色缎带针织衫、炭灰百褶裙与侧束发 | 看书架边缘是否切过手指或下颌 |
| 257–260 | 网球场 · 斜阳 | 白色海军蓝滚边背心、运动百褶裙、发带、球袜与系带球鞋 | 迈步时看足底与裙摆，换方向时看高马尾 |
| 261–264 | 画室 · 午后 | 梅子色斜肩长裙、珍珠胸针和盘发 | 侧窗光分开颈肩与裙褶，托肘时手指错开 |

肩峰和肘尖各用一个辅助关节。制模脚本在同一表面分配皮肤和衣袖的关节权重，运行时在手臂求解后更新肩部抬升、旋转和肘部弯曲。布料凹褶的遮光在导出时计算，运行时按面料设置织纹、粗糙度和纤维反光。北戴河的短裙腰口贴合连体泳装，裙结随腰部转动，刺绣沿实际下摆排布。坐下后，裙摆顺着大腿落在沙面上。

## 制模和复验

在项目根目录使用 Python 3.13、NumPy 2.2.6、SciPy 1.16.3 和 pygltflib 1.16.5。运行桌面程序不需要 Python。制模输入在 `scripts/cast/data/`，随源码保存。四份 [MPFB 2 图形数据](https://github.com/makehumancommunity/mpfb2/tree/232321450cb8f1090efb30dd70465c6749dc94d6/src/mpfb/data) 分别来自 `3dobjs/base.obj`、`rigs/standard/rig.default.json`、`rigs/standard/weights.default.json` 和 `targets/macrodetails/asian-female-young.target.gz`。见 [CC0 许可](data/LICENSE.ASSETS.md)。

```powershell
python -B scripts/cast/rim.py
python -B scripts/cast/check.py
node scripts/render/previews.mjs --write yuyuantan summer-palace ditan palace-snow beidaihe gallery-798 sanlitun hutong-cafe orchard book-aisle sunset-court atelier
npm run portraits
npm run portrait:cards
npm run test:portrait-cards
npm run test:lessons
npm run handbook
npm run test:handbook
npm run handbook:pdf
npm run verify
```

单个地点可用 `python -B scripts/cast/rim.py ditan`。模型完成后再生成照片。`npm run portraits` 为第 27 章每课生成 9 帧分步图，共 432 帧。其中 48 组逆光与反光板对照使用同一机位和姿势，固定手动曝光与焦点，只改变补光。用 `node scripts/portraits/motion.mjs` 复查连续帧。加上 `--video` 用本机 FFmpeg 生成 `release/guides/动作与神情.mp4`，动作段以半速播放，笑容段为实时。

## Construction and limits

- `sitter.py` normalises the local Mint `east-asian-woman-head.glb` to 337 mm at (0, 1346, 26) mm and `chinese-woman-in-casual-clothes.glb` to 1680 mm. The exported head retains the original positions, triangles, normals, UVs, diffuse map, ORM map and normal map. The face and jaw turn with the skull. `sitter.py` and `forms.py` share a blend of chest, neck and head weights through the join. At runtime `rig/neck.ts` aligns the lower neck contour and normals with the shoulders, sets the pivot below and behind the head anchor and gathers the original bob at the nape. The gallery style keeps the bob ends. New hairstyles follow the original head and upper body.
- The scan is a single welded sweater-and-trousers mesh. `forms.py` fits connected torso, arm, hand and leg loops from the MakeHuman Team's CC0 data to the sitter's body and joint landmarks. The 53 primary joints and the reference sole sections set the proportions. Four extra joints shape the shoulders and elbows during movement. The body shape beneath the original clothing is an estimate.
- `fitting.py` cuts opaque garments and visible skin on each side of a common seam. `tailoring.py` and `appliques.py` draft separate pleats, trousers, footwear, facings and details. `styling/textiles.ts` and `styling/wardrobe.ts` add fabric finishes, hats and jewellery. `rig/movement.ts` controls balance and transitions. `rig/gestures.ts` sets elbow, wrist and finger targets in the joint space defined by `rig/space.ts`. The hair tips have a damped response to a turn. Eyes and mouth interiors use the original face surface with local shading. Cloth follows the rig without a physical cloth solver.
- At Beidaihe, `shore.py` fits the one-piece swimsuit and the waistband of the wrap skirt to the same surface. `src/portrait/beach/pose.ts` pairs each ankle rotation with a point on the sole and directs the resting and supporting hands separately. The focus landmarks and `beach/contacts.ts` follow those same points. `beach/print.ts` draws daisies and embroidery. `beach/drape.ts` keeps the hem over the seated legs. `styling/hair.ts` and `beach/flower.ts` attach the waves and plumeria.
- At the atelier, `appliques.py` turns the edges of the three diagonal folds into the satin. A contoured gold bezel joins the pearl and its nine surrounding beads to the dress.
- `tests/portrait/assets.test.ts` compares the original and exported heads, checks texture bytes, skin weights, UVs and colours. `scripts/cast/check.py` samples the exported geometry with transforms from the simulator. This is a finite set of pose checks. Also inspect the moving subject, side views, light, accessories and contacts in the photographs. `scripts/desktop/portrait-ui.mjs <exe> --all` exercises the 48 lessons with desktop controls in an isolated profile.
