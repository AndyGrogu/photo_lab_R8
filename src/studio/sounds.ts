// Short, non-musical camera mechanism noises. The electronic shutter stays silent.
let audio: AudioContext | undefined

function click(time: number, length: number, volume: number, frequency: number) {
  const ctx = (audio ??= new AudioContext())
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * length), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++)
    samples[i] = (Math.random() * 2 - 1) * Math.exp((-6 * i) / samples.length)
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  const gain = ctx.createGain()
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(ctx.currentTime + time)
}
export function shutterSound() {
  click(0, 0.035, 0.23, 3400)
  click(0.02, 0.11, 0.33, 1350)
  click(0.095, 0.05, 0.15, 2200)
}
export function focusSound() {
  click(0, 0.044, 0.09, 4100)
}
