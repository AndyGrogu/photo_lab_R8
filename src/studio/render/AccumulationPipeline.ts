import * as T from 'three'
import { longExposure } from '../../camera/longExposure'
import { PEAK_COLORS, type Peaking } from '../../camera/manualFocus'
import type { MovieSettings, ResolvedCamera } from '../../camera'
import type { World } from '../../world/types'
import { defocusFactor } from '../../optics/optics'
import { projectionMm } from '../../optics/rf85'
import { apertureDiameterM, buildSamples, grainAmount, zoomReadout } from './samples'
import type { Stack } from './sequence'
import { development, fullScreen, processSettings } from './develop'

export interface ImageRequest {
  camera: T.PerspectiveCamera
  world: World
  settings: ResolvedCamera
  sceneKelvin: number
  seconds: number
  cameraTime: number
  bands: readonly [number, number, number, number]
  exposureStops: number
  motionPx: number
  panSpeed: number
  crop: number
  peaking: Peaking
  stack: Stack | undefined
  crossover?: number
  movie: MovieSettings | null
}

function target(depth = false) {
  return new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: depth,
    depthTexture: depth ? new T.DepthTexture(1, 1, T.UnsignedIntType) : null,
    colorSpace: T.LinearSRGBColorSpace,
  })
}

// Upstream's linear accumulation, now split into an interactive pass and a
// high-resolution still. Only a moving exposure needs full temporal samples.
export class AccumulationPipeline {
  private readonly sample = target(true)
  private readonly integrated = target()
  private readonly photo = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  private readonly small = new T.WebGLRenderTarget(192, 128, { depthBuffer: false })
  private readonly lightGrid = new T.WebGLRenderTarget(24, 16, { depthBuffer: false })
  private readonly lightMeter = new T.ShaderMaterial({
    vertexShader: fullScreen,
    fragmentShader: /*glsl*/ `
      varying vec2 vUv;
      uniform sampler2D sceneLight;
      void main(){
        float sum=0.,low=64.,high=0.;
        for(int j=0;j<4;j++)for(int i=0;i<4;i++){
          vec2 uv=vUv+(vec2(float(i),float(j))-1.5)/vec2(96.,64.);
          float l=dot(texture2D(sceneLight,uv).rgb,vec3(.2126,.7152,.0722));
          sum+=l;
          low=min(low,l);
          high=max(high,l);
        }
        vec3 reading=log2(max(vec3(sum/16.,low,high),.000061035));
        gl_FragColor=vec4((reading+14.)/20.,1.);
      }
    `,
    uniforms: { sceneLight: { value: this.sample.texture } },
    depthTest: false,
    depthWrite: false,
  })
  private readonly quadScene = new T.Scene()
  private readonly quadCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly blend = new T.ShaderMaterial({
    vertexShader: fullScreen,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D sampleImage;
      uniform float weight, exposure;
      uniform bool hdr;
      void main(){
        vec3 rgb=texture2D(sampleImage,vUv).rgb;
        float w=weight;
        if(hdr){
          // A saturated pixel contains no highlight information. Give the
          // shorter exposure more weight there and the longer one in shade.
          vec3 signal=rgb*exposure;
          float high=max(max(signal.r,signal.g),signal.b);
          w=(.012+smoothstep(.002,.075,high))*(1.-.997*smoothstep(.8,1.,high));
          rgb=clamp(signal,0.,1.)/exposure;
        }
        gl_FragColor=vec4(rgb*w,w);
      }
    `,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    uniforms: {
      sampleImage: { value: this.sample.texture },
      weight: { value: 1 },
      hdr: { value: false },
      exposure: { value: 1 },
    },
  })
  private readonly parameters = {
    tMap: { value: this.sample.texture },
    tDepth: { value: this.sample.depthTexture },
    focus: { value: 1 },
    apertureFactor: { value: 1 },
    shake: { value: 0 },
    pixel: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    balance: { value: new T.Vector3() },
    strip: { value: new T.Vector2(0, 1) },
    level: { value: 0 },
    clarity: { value: 0 },
    alo: { value: 0 },
    bands: { value: new T.Vector4() },
    miniature: { value: new T.Vector2() },
    tone: { value: new T.Vector3(1, 1, 1) },
    tint: { value: new T.Vector3(1, 1, 1) },
    fused: { value: false },
    hdrPhoto: { value: false },
    backlight: { value: false },
    gain: { value: 1 },
    smoothing: { value: 0 },
    hotPixels: { value: 0 },
    grain: { value: 0 },
    seed: { value: 0 },
    saturation: { value: 1 },
    userStyle: { value: false },
    axes: { value: new Float32Array(18) },
    curve: { value: new Float32Array(11) },
    contrast: { value: 1 },
    softness: { value: 1 },
    effect: { value: 0 },
    taps: { value: 16 },
    flipY: { value: false },
    peakColor: { value: new T.Color() },
    peakThreshold: { value: 0 },
  }
  // Keep one composed RGBA8 image, irrespective of how many source frames
  // the photographer requests. Each band contributes its sharper pixels.
  private readonly composite = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  private readonly weave = new T.ShaderMaterial({
    vertexShader: fullScreen,
    fragmentShader: /*glsl*/ `
      varying vec2 vUv;
      uniform sampler2D band, tDepth;
      uniform vec2 clip, strip;
      uniform float crossover, part;
      void main(){
        vec2 uv=vec2(vUv.x,vUv.y*part);
        float z=texture2D(tDepth,vec2(uv.x,1.-strip.x-uv.y*strip.y)).r;
        float inverseDepth=(1.-z)/clip.x+z/clip.y;
        if(inverseDepth*crossover>1.)discard;
        gl_FragColor=texture2D(band,uv);
      }
    `,
    uniforms: {
      band: { value: this.photo.texture },
      tDepth: this.parameters.tDepth,
      strip: this.parameters.strip,
      clip: this.parameters.clip,
      crossover: { value: 0 },
      part: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
  })
  private readonly output = new T.ShaderMaterial({
    vertexShader: fullScreen,
    fragmentShader: development,
    uniforms: this.parameters,
    depthTest: false,
    depthWrite: false,
  })
  private readonly quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.output)
  constructor(private renderer: T.WebGLRenderer) {
    this.quad.frustumCulled = false
    this.quadScene.add(this.quad)
  }

  prepare(scene: T.Scene, camera: T.Camera) {
    // The first render goes to the linear sensor target. Compiling against
    // the display instead would build a separate colour-space variant.
    this.renderer.setRenderTarget(this.sample)
    try {
      return this.renderer.compileAsync(scene, camera)
    } finally {
      this.renderer.setRenderTarget(null)
    }
  }

  private present(dest: T.WebGLRenderTarget | null) {
    this.renderer.setRenderTarget(dest)
    this.renderer.render(this.quadScene, this.quadCamera)
    this.renderer.setRenderTarget(null)
  }

  private draw(
    request: ImageRequest,
    width: number,
    height: number,
    still: boolean,
    fast: boolean,
  ) {
    const { world, settings: s, camera, seconds, motionPx, panSpeed, crop, stack } = request
    const { renderer, sample, integrated } = this
    const { scene } = world
    const ambientRate = still ? (world.motionRate?.(camera, seconds) ?? 0) : 0
    const pixelsPerRadian = (projectionMm(s) * 1500 * crop) / 36
    const trail = Math.max(
      motionPx,
      Math.max(Math.abs(panSpeed), ambientRate) * s.effectiveShutterSeconds * pixelsPerRadian,
    )
    const water =
      world.setExposure && s.effectiveShutterSeconds > 0.12
        ? Math.min(17, 3 + 2 * Math.ceil(s.effectiveShutterSeconds * 1.5))
        : 1
    const temporal =
      trail > 0.6 ? Math.max(water, Math.min(49, 3 + 2 * Math.ceil(trail / 3))) : water
    const count = stack?.samples.length ?? (still && world.setTime ? temporal : 1)
    world.setExposure?.(still ? s.effectiveShutterSeconds : 0, count)
    const gain = 2 ** Math.max(-20, Math.min(20, request.exposureStops))
    const animated = count > 1
    // At 24 MP a 4x multisample colour + depth buffer alone exceeds 1 GB.
    const msaa = fast || animated || width * height > 4_000_000 ? 0 : 4
    if (sample.samples !== msaa) {
      sample.dispose()
      sample.samples = msaa
    }
    // Render the available detail once, then let the linear output pass
    // enlarge it. Zoom cannot reveal extra detail beyond the sensor crop.
    const readout = request.movie?.digitalZoom ? zoomReadout(width, height, crop) : null
    sample.setSize(readout?.width ?? width, readout?.height ?? height)
    const factor = defocusFactor(s.focalLengthMm, s.aperture, s.focusDistanceM, s.lens)
    const lensSpread = animated && !stack ? 0.46 : 0
    if (animated) {
      integrated.setSize(width, height)
      const pose = camera.position.clone()
      const aim = camera.quaternion.clone()
      const right = new T.Vector3(1, 0, 0).applyQuaternion(aim)
      const up = new T.Vector3(0, 1, 0).applyQuaternion(aim)
      // Sample several instants of the same object, restoring the centre instant
      // last for its depth buffer. Keep the image plane parallel when shifting
      // across the aperture. Rotating toward a point would warp the corners.
      const samples = buildSamples({
        count,
        shutterSeconds: s.effectiveShutterSeconds,
        apertureDiameterM:
          lensSpread *
          (s.lens === 'rf85'
            ? (factor * s.focusDistanceM) / projectionMm(s)
            : apertureDiameterM(s.focalLengthMm, s.aperture)),
        includeMotion: true,
      })
      samples.push(samples.splice(Math.floor(count / 2), 1)[0]!)
      this.blend.uniforms.weight!.value = 1 / count
      this.blend.uniforms.hdr!.value = stack?.hdr ?? false
      const alpha = renderer.getClearAlpha()
      this.quad.material = this.blend
      const proj = camera.projectionMatrix.clone()
      for (const [index, exposure] of samples.entries()) {
        const { timeOffsetSeconds, lensOffsetXM: dx, lensOffsetYM: dy } = exposure
        const layer = stack?.samples[index]
        const t = layer?.time ?? timeOffsetSeconds
        if (layer) {
          this.blend.uniforms.exposure!.value = Math.max(0.0001, gain * 2 ** layer.ev)
          world.setExposure?.(layer.duration, 1)
        }
        world.setTime?.(seconds + t)
        camera.position.copy(pose).addScaledVector(right, dx).addScaledVector(up, dy)
        camera.quaternion.copy(aim)
        camera.rotateY(-panSpeed * t)
        const e = camera.projectionMatrix.copy(proj).elements
        e[8] -= (dx * e[0]) / s.focusDistanceM
        e[9] -= (dy * e[5]) / s.focusDistanceM
        if (stack && !stack.align) {
          e[8] += 0.003 * Math.sin(t * 19)
          e[9] += 0.003 * Math.sin(t * 7)
        }
        renderer.setRenderTarget(sample)
        renderer.render(scene, camera)
        renderer.setRenderTarget(integrated)
        renderer.autoClear = index === 0
        if (index === 0) renderer.setClearAlpha(0)
        renderer.render(this.quadScene, this.quadCamera)
        if (index === 0) renderer.setClearAlpha(alpha)
        renderer.autoClear = true
      }
      world.setTime?.(seconds)
      camera.position.copy(pose)
      camera.quaternion.copy(aim)
      camera.projectionMatrix.copy(proj)
      camera.updateMatrixWorld()
    } else {
      renderer.setRenderTarget(sample)
      renderer.render(scene, camera)
    }
    const p = this.parameters
    const { effect, level, alo, saturation, contrast, red, green, blue, tint, profile } =
      processSettings(s, request.sceneKelvin, request.movie)
    p.tMap.value = animated ? integrated.texture : sample.texture
    p.tDepth.value = sample.depthTexture
    p.pixel.value.set(1 / width, 1 / height)
    p.strip.value.set(0, 1)
    p.clip.value.set(camera.near, camera.far)
    p.flipY.value = still
    p.focus.value = s.focusDistanceM
    p.apertureFactor.value = ((width * crop) / 72) * factor * Math.sqrt(1 - lensSpread ** 2)
    const peaking = !still && s.af === 'mf' && request.peaking
    p.peakThreshold.value = peaking ? (peaking.high ? 0.042 : 0.1) : 0
    if (peaking) p.peakColor.value.setHex(PEAK_COLORS[peaking.color])
    p.shake.value = still ? (s.shakePx * width) / 1500 : 0
    p.taps.value = still ? 48 : fast ? 8 : 20
    p.gain.value = gain
    p.fused.value = stack?.hdr ?? false
    p.hdrPhoto.value = s.hdr !== 'off'
    p.backlight.value = s.mode === 'SCN' && s.scn === 'hdrBacklight' && !request.movie
    p.hotPixels.value = still && !request.movie ? longExposure(s).hotPixels : 0
    p.grain.value = (Math.max(0, grainAmount(s.iso)) * 0.23) / (stack && !stack.hdr ? 2 : 1)
    const strength =
      still && !request.movie ? { off: 0, low: 0.2, standard: 0.4, high: 0.7 }[s.highIsoNR] : 0
    p.smoothing.value = strength * Math.min(1, Math.log2(s.iso / 100 + 1) / 6)
    p.grain.value *= 1 - p.smoothing.value
    if (readout) p.grain.value *= readout.noiseGain
    p.seed.value = request.movie
      ? Math.floor(request.cameraTime * request.movie.fps)
      : still
        ? seconds * 376.6
        : 0
    p.effect.value = effect
    p.saturation.value = saturation
    p.contrast.value = contrast
    p.level.value = level
    p.alo.value = alo
    // Canon C013 shows the effect on the recorded still, not the live display.
    p.clarity.value = still || request.movie ? s.clarity : 0
    p.bands.value.fromArray(request.bands)
    p.softness.value = width * (0.004 + 0.002 * level)
    p.miniature.value.set(s.miniatureAxis === 'vertical' ? 1 : 0, s.miniaturePosition)
    if (s.toyTone === 'warm') p.tone.value.set(1.24, 0.95, 0.55)
    else if (s.toyTone === 'cool') p.tone.value.set(0.79, 1, 1.18)
    else p.tone.value.set(1.08, 0.98, 0.74)
    p.balance.value.set(red, green, blue)
    p.tint.value.fromArray(tint)
    p.userStyle.value = !!profile
    if (profile) {
      p.axes.value.set(profile.axes)
      p.curve.value.set(profile.curve)
    }
    this.quad.material = this.output
  }

  /** A moving live view renders only one sample and never waits for a GPU readback. */
  live(request: ImageRequest, width: number, height: number, fast: boolean) {
    const canvas = this.renderer.domElement
    if (canvas.width !== width || canvas.height !== height)
      this.renderer.setSize(width, height, false)
    this.draw(request, width, height, false, fast)
    this.present(null)
  }

  async meteringPixels() {
    const { width, height } = this.lightGrid
    this.quad.material = this.lightMeter
    this.present(this.lightGrid)
    this.quad.material = this.output
    const pixels = new Uint8Array(width * height * 4)
    await this.renderer.readRenderTargetPixelsAsync(this.lightGrid, 0, 0, width, height, pixels)
    return pixels
  }

  async histogramPixels() {
    this.present(this.small)
    const { width, height } = this.small
    const pixels = new Uint8Array(width * height * 4)
    await this.renderer.readRenderTargetPixelsAsync(this.small, 0, 0, width, height, pixels)
    return pixels
  }

  async capture(request: ImageRequest, width: number, height: number) {
    this.draw(request, width, height, true, false)
    return this.readStill(request, width, height, true)
  }

  // One exposure, multiple JPEGs. Preserve the linear samples, movement,
  // grain seed and depth for the complete WB series. Read one file at a time.
  async *balanceSet(
    request: ImageRequest,
    width: number,
    height: number,
    series: ResolvedCamera[],
  ) {
    this.draw(request, width, height, true, false)
    for (const [i, settings] of series.entries()) {
      const { red, green, blue } = processSettings(settings, request.sceneKelvin, null)
      this.parameters.balance.value.set(red, green, blue)
      yield { i, pixels: await this.readStill(request, width, height, i === series.length - 1) }
    }
  }

  private async readStill(request: ImageRequest, width: number, height: number, last: boolean) {
    // Keep one shared linear image for correct blur and distortion across
    // boundaries. Develop and read back bands of at most four megapixels.
    const rows = Math.ceil(height / Math.ceil((width * height) / 4_000_000))
    this.photo.setSize(width, rows)
    const pixels = new Uint8Array(width * height * 4)
    const stride = width * 4
    for (let y = 0; y < height; y += rows) {
      this.parameters.strip.value.set(y / height, rows / height)
      this.present(this.photo)
      const lines = Math.min(height - y, rows)
      if (request.crossover !== undefined) {
        this.composite.setSize(width, height)
        this.composite.viewport.set(0, y, width, lines)
        this.weave.uniforms.crossover!.value = request.crossover
        this.weave.uniforms.part!.value = lines / rows
        this.quad.material = this.weave
        this.renderer.autoClear = false
        this.present(this.composite)
        this.renderer.autoClear = true
        this.quad.material = this.output
      }
      await this.renderer.readRenderTargetPixelsAsync(
        this.photo,
        0,
        0,
        width,
        lines,
        pixels.subarray(y * stride, (y + lines) * stride),
      )
    }
    if (last && rows < height && request.crossover === undefined) {
      this.sample.setSize(1, 1)
      this.integrated.setSize(1, 1)
    }
    return new ImageData(new Uint8ClampedArray(pixels.buffer), width, height)
  }

  async readComposite() {
    const { width, height } = this.composite
    const pixels = new Uint8Array(width * height * 4)
    for (let y = 0; y < height; y += 512) {
      const lines = Math.min(height - y, 512)
      await this.renderer.readRenderTargetPixelsAsync(
        this.composite,
        0,
        y,
        width,
        lines,
        pixels.subarray(y * width * 4, (y + lines) * width * 4),
      )
    }
    return new ImageData(new Uint8ClampedArray(pixels.buffer), width, height)
  }

  clearComposite() {
    this.composite.setSize(1, 1)
    this.sample.setSize(1, 1)
    this.integrated.setSize(1, 1)
  }

  dispose() {
    this.quad.geometry.dispose()
    this.composite.dispose()
    this.weave.dispose()
    this.lightGrid.dispose()
    this.lightMeter.dispose()
    this.blend.dispose()
    this.output.dispose()
    for (const renderTarget of [this.sample, this.integrated, this.photo, this.small])
      renderTarget.dispose()
  }
}
