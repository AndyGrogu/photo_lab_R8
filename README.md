# R8 Photo Lab

在电脑上练习用 Canon EOS R8 拍照。转动拨轮、选好焦点、按下快门，马上就能看出参数对照片的影响。支持中文和英文，离线就能练，无需相机或账号。

**[下载 Windows x64 便携版](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-x64.exe)**　·　[下载 60 秒演示（1080p）](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-intro-1080p.mp4)　·　[全部下载与更新说明](https://github.com/AndyGrogu/photo_lab_R8/releases/tag/v0.1.0)　·　[English](#english)

## 60 秒看懂 R8 Photo Lab

https://github.com/user-attachments/assets/97b85021-74e1-4a9c-8e9c-a94e098c50f6

<details>
<summary>展开拍摄台全图，查看取景器和机身按键</summary>

![R8 Photo Lab 拍摄台，左侧用山湖帆船练习构图，右侧可操作模拟机顶和机背](docs/media/studio.jpg)

</details>

## 可以练什么

- **熟悉机身**　转模式拨盘，按 Q/SET，找到曝光补偿和对焦区域。可切换 RF 28–70mm、85mm 和 100–400mm 三支镜头。
- **看懂参数**　用两种光圈拍同一杯咖啡，看背景怎么变。再对准赛车，比较慢快门的拖影和高速快门的定格。
- **练人像和风光**　在 12 处人像外景试表情、手势和补光。去张家界看云海，在外滩练夜景长曝光。
- **拍完再进步**　对照示范和逐项反馈找出问题。两张照片可以左右滑动比较，也能放大看焦点、恢复原机位重拍。

| 转动表情盘，实时看模特回应 | 同一机位，比较 F2.8 和 F11 |
| :---: | :---: |
| [![果园人像的表情转盘和手势预览](docs/media/portraits.jpg)](docs/media/portraits.jpg) | [![相册并排显示两张咖啡照片及曝光参数](docs/media/compare.jpg)](docs/media/compare.jpg) |

## 第一次拍

1. 下载并运行 `R8-Photo-Lab-v0.1.0-x64.exe`。需要 Windows x64 和支持 WebGL 2 的显卡。首次启动会解包，程序未做代码签名。
2. 选 **我是摄影小白**，用 12 节入门课练习对焦和曝光。想解决具体问题，可以直接搜「照片模糊」或「逆光脸黑」。
3. 打开 **摄影课程**，按题材继续练。共 28 章、283 节课，覆盖 73 个三维场景，含 275 个拍照任务和 8 个短片任务。

照片和进度保存在本机。外拍前，可以[下载随身资料包](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-guides.zip)，把练习册、机身点按练习和人像提词卡带到手机上。

[学习路线](docs/courses.md) · [机身和镜头](docs/camera.md) · [人像引导](docs/portrait-direction.md) · [完整说明](docs/guide.md) · [三款机内照片风格与写入说明](public/styles/)

## English

R8 Photo Lab is an independent, offline photography simulator for the Canon EOS R8. Try the camera controls, move around 73 interactive 3D scenes and compare your shots with worked examples. The 283 lessons cover stills and video. Switch to **EN** in the top bar. No physical camera or account is required.

[Download for Windows x64](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-x64.exe) · [Offline guides and PDFs](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-guides.zip) · [Course guide](docs/courses.en.md) · [Camera guide](docs/camera.en.md)

## 从源码运行

使用 Node.js 24 和 npm，在仓库根目录执行以下命令。

```sh
npm ci
npm run desktop
```

`npm run dev` 启动浏览器开发版，`npm run verify` 运行测试和生产构建。Windows 上运行 `npm run package` 生成便携版。详见[项目目录和构建指南](docs/guide.md#项目目录)。

## 说明与许可

本项目独立开发，与佳能无隶属或授权关系。光学、对焦和色彩为教学模拟，实际效果以相机为准。

基于 Dhruv Chheda 的 [learn-photography](https://github.com/chhedadhruv/learn-photography/tree/ca9603a2382d5adf0fe9d0b33a55bd4d3de744a8) 开发，代码采用 [MIT 许可](LICENSE)。第三方资源请参阅[软件许可](docs/THIRD_PARTY_NOTICES.md)、[场景和模型来源](docs/sets.md)及 [FilmTone 使用条款](https://filmtone.pictures/en/terms)。
