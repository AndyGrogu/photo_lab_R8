[简体中文](README.md) · **English**

# R8 Photo Lab

R8 Photo Lab is a free, open-source photography simulator for Windows. Explore interactive 3D scenes, take photos and shoot video with a virtual **Canon EOS R8**. No camera required. Experiment on your own or follow a lesson, review the feedback and try again from the same spot.

**73 interactive scenes · 283 lessons in 28 chapters · English and Chinese · Works offline without an account**

**[Download for Windows x64](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-x64.exe)** · [Offline guides and field cards](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-guides.zip) · [Release notes](https://github.com/AndyGrogu/photo_lab_R8/releases/tag/v0.1.0)

Choose **EN** in the top bar to switch the app to English.

### 60-second tour (Chinese interface) · [Download in 1080p](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-intro-1080p.mp4)

https://github.com/user-attachments/assets/97b85021-74e1-4a9c-8e9c-a94e098c50f6

## What can I practice?

### Composition and lighting in 3D scenes

Explore still life, portraits, action, landscapes and city streets at night. Move around a scene and switch lenses to see how distance, perspective and light shape the image.

In **Free shoot**, you choose what to photograph and how to frame it. **Guided practice** puts the assignment and shooting tips beside the viewfinder. You can pull up an example at any time to see how the shot works.

[![Lesson 278 opens with the clock tower in the viewfinder and a guide to setting up the shot on the right](docs/media/bund-en.webp)](docs/media/bund-en.webp)

*Landscape photography · A night shoot on Shanghai’s Bund with the lesson guide open*

### Camera controls and lenses

Get to know the EOS R8 through its buttons, dials and **Q/SET Quick Control menu**. Practice switching modes, adjusting exposure compensation and choosing an autofocus area. You can also try back-button focus, customize buttons and assign a function to the lens control ring.

Switch between the **RF 28–70mm, 85mm and 100–400mm** lenses to compare framing and background blur at different focal lengths.

[![The EOS R8 Quick Control screen with Subject to detect highlighted and the available options along the bottom](docs/media/rear-en.webp)](docs/media/rear-en.webp)

<details>
<summary>Camera exercises · Quick Control icons and custom buttons</summary>

![The first Q icons question asks you to find the subject detection setting for a kingfisher](docs/media/icons-en.webp)

| Assign metering to the shutter button | Focus on the bead with AF-ON |
| :---: | :---: |
| [![Setting the shutter button half-press to Metering start](docs/media/meter-en.webp)](docs/media/meter-en.webp) | [![Practicing back-button focus on a chessboard in lesson 201](docs/media/chess-en.webp)](docs/media/chess-en.webp) |

</details>

### Exposure, focus and color

- **Exposure and depth of field** — See how aperture, shutter speed and ISO affect brightness, background blur, motion and noise.
- **Focus and tracking** — Practice with One-Shot AF, Servo AF and eye detection, or focus manually with peaking and magnification.
- **In-camera color** — Explore white balance and Picture Styles. Three simulated styles come with [matching .pf3 files](public/styles/) you can load onto an EOS R8.
- **Video** — Eight lessons cover frame rate, shutter speed and slow motion. Play your clips back to check camera stability and motion.

<details>
<summary>Sample photos · Shutter speed and motion</summary>

| 1/1000 s · Individual droplets | 1/2 s · Silky water |
| :---: | :---: |
| ![Water droplets frozen in midair](docs/media/waterfall-fast.webp) | ![The same waterfall at half a second](docs/media/waterfall-slow.webp) |
| **1/1000 s · A sharp car** | **1/30 s · A streak of red** |
| ![The number on the race car is easy to read](docs/media/race-fast.webp) | ![A moving car blurs against a sharp background](docs/media/race-slow.webp) |

</details>

<details>
<summary>Sample photos · Three simulated Picture Styles</summary>

| Portra 400 UC | Velvia | HP5 |
| :---: | :---: | :---: |
| ![Windmill and tulips with Portra 400 UC](docs/media/windmill-portra.webp) | ![The same view with Velvia](docs/media/windmill-velvia.webp) | ![The same view in black and white with HP5](docs/media/windmill-hp5.webp) |

</details>

### Portrait direction and lighting

Practice directing a model in **12 locations**. Preview expressions and gestures in the viewfinder as you turn the wheel. Guided conversations help you describe a pose, respond to questions and decide when to take the shot.

**Before & after** breaks each portrait down into posture, hands, expression, viewpoint and lighting. Comparing one change at a time makes it easier to see when to adjust a pose, move the camera or add fill light.

[![Lesson 239 compares two camera positions and explains how to line up the red sculpture behind the model](docs/media/direction239-en.webp)](docs/media/direction239-en.webp)

*Portrait photography · How a change in camera position reframes the same pose*

<details>
<summary>Lighting comparison · A backlit portrait with and without a reflector</summary>

![Lesson 217 shows the same portrait with and without a reflector alongside the shooting instructions](docs/media/direction217-en.webp)

</details>

### Feedback and review

After each assignment, see which goals you met and what to work on next. In the album, zoom in to check focus, review camera settings or drag a slider to compare two shots. When you’re ready, take a **Solo test** without hints.

| 50mm · 79/100 | 70mm · 100/100 |
| :---: | :---: |
| [![The feedback at 50mm flags the focal length](docs/media/score-en.webp)](docs/media/score-en.webp) | [![At 70mm the close-up meets every lesson objective](docs/media/pass-en.webp)](docs/media/pass-en.webp) |

*Two attempts at the same close-up. The score tracks the lesson objectives. Which photo you prefer is up to you.*

## Your first session

Run `R8-Photo-Lab-v0.1.0-x64.exe` on a 64-bit Windows PC with WebGL 2 support. The portable app is unsigned and unpacks on first launch. Your photos and progress stay on your computer.

Start with the 12 lessons in **New to photography**, or choose **Browse subjects** to jump to a topic. To troubleshoot a shot, open **Fix my shots** and search for terms like “blurry” or “backlit.”

**[Download for Windows](https://github.com/AndyGrogu/photo_lab_R8/releases/download/v0.1.0/R8-Photo-Lab-v0.1.0-x64.exe)** · [Course guide](docs/courses.en.md) · [Camera and lenses](docs/camera.en.md) · [Quick start](docs/guide.md#english-quick-start)

## Run from source

With Node.js 24 and npm installed, run these commands from the repository root.

```sh
npm ci
npm run desktop
```

Use `npm run dev` for the browser version and `npm run verify` to run the tests and production build. On Windows, `npm run package` creates the portable app.

## Credits and license

R8 Photo Lab is an independent project with no affiliation with or endorsement from Canon. The simulator approximates optics, autofocus and color for teaching purposes. Results on a real camera will vary.

Based on Dhruv Chheda’s [learn-photography](https://github.com/chhedadhruv/learn-photography/tree/ca9603a2382d5adf0fe9d0b33a55bd4d3de744a8). The code is available under the [MIT License](LICENSE). See the [third-party notices](docs/THIRD_PARTY_NOTICES.md), [scene and model credits](docs/sets.md) and [FilmTone terms](https://filmtone.pictures/en/terms) for asset licenses.
