import type { Cue, Run } from '../game/simulation'
import type { RecordBook } from '../app/storage'
const tones: Record<Cue, [number, number, number, number]> = {
  alarm: [870, 480, 0.23, 0.1],
  hijack: [270, 2380, 0.24, 0.17],
  hop: [122, 2250, 0.115, 0.19],
  Runner: [240, 660, 0.13, 0.09],
  Drone: [110, 370, 0.35, 0.08],
  Racer: [65, 320, 0.46, 0.15],
  Magnet: [1250, 160, 0.16, 0.14],
  Demolisher: [120, 49, 0.55, 0.19],
  wreck: [220, 31, 0.48, 0.28],
  smash: [116, 35, 0.26, 0.3],
  near: [980, 425, 0.1, 0.07],
  sync: [320, 1280, 0.38, 0.17],
  escape: [220, 880, 0.78, 0.18],
  sector: [330, 660, 0.32, 0.14],
  fail: [160, 42, 0.92, 0.18],
  ramp: [180, 720, 0.2, 0.09],
  slam: [640, 60, 0.17, 0.16],
  pulse: [1900, 90, 0.32, 0.15],
  blast: [90, 24, 0.6, 0.34],
  payback: [523, 1046, 0.22, 0.13],
  contract: [440, 1760, 0.5, 0.16],
}
export class Sound {
  context?: AudioContext
  private filter?: BiquadFilterNode
  private music?: GainNode
  private effects?: GainNode
  private source?: AudioBufferSourceNode
  private loading?: Promise<AudioBuffer>
  private noise?: AudioBuffer
  private playing = false
  private pulse = -1
  private downbeat = 0
  constructor(private book: RecordBook) {}
  unlock() {
    if (!window.AudioContext) return
    if (!this.context) {
      const ctx = (this.context = new AudioContext())
      this.music = ctx.createGain()
      this.effects = ctx.createGain()
      this.filter = ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 13200
      this.filter.connect(this.music).connect(ctx.destination)
      this.effects.connect(ctx.destination)
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      this.mix()
    }
    void this.context.resume()
  }
  mix() {
    if (!this.context) return
    const { muted, music, effects } = this.book
    this.music!.gain.setTargetAtTime(muted ? 0 : music * 0.57, this.context.currentTime, 0.012)
    this.effects!.gain.setTargetAtTime(muted ? 0 : effects * 0.84, this.context.currentTime, 0.012)
  }
  async start() {
    this.unlock()
    const ctx = this.context
    if (!ctx) return
    this.playing = true
    this.pulse = -1
    try {
      this.loading ??= fetch('/drive.mp3')
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
      const buffer = await this.loading
      if (!this.playing || this.source) return
      const source = (this.source = ctx.createBufferSource())
      source.buffer = buffer
      source.loop = true
      this.downbeat = ctx.currentTime
      source.connect(this.filter!)
      source.start(this.downbeat)
    } catch {
      this.loading = undefined
    }
  }
  stop() {
    this.playing = false
    this.source?.stop()
    this.source = undefined
  }
  pause(paused: boolean) {
    if (paused) void this.context?.suspend()
    else void this.context?.resume()
  }
  intensity(g: Run) {
    const ctx = this.context
    if (!ctx || !this.source) return
    this.filter!.frequency.setTargetAtTime(
      g.player.dead ? 540 : Math.min(19000, 6900 + g.heat * 160),
      ctx.currentTime,
      0.07,
    )
    const beat = Math.floor(((ctx.currentTime - this.downbeat) * 160) / 30)
    if (this.pulse !== beat && g.heat >= 75) this.hiss(0.046, 0.068, 6500)
    this.pulse = beat
  }
  private hiss(duration: number, volume: number, freq: number) {
    const ctx = this.context!
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain()
    src.buffer = this.noise!
    filter.type = 'bandpass'
    filter.frequency.value = freq
    src.connect(filter).connect(env).connect(this.effects!)
    env.gain.value = volume
    env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
    src.start()
    src.stop(ctx.currentTime + duration)
  }
  cue(key: Cue) {
    const ctx = this.context
    if (!ctx || this.book.muted) return
    const [from, to, length, amp] = tones[key]
    if (key === 'hop') {
      this.hiss(0.06, 0.36, 5900)
      this.hiss(0.16, 0.32, 180)
    }
    const heavy = key === 'wreck' || key === 'smash' || key === 'Demolisher' || key === 'blast'
    this.hiss(length, heavy ? 0.69 : 0.19, heavy ? 580 : 3100)
    const voices =
      key === 'escape' || key === 'contract'
        ? [1, 1.25, 1.5, 2]
        : key === 'hop' || key === 'sync' || key === 'payback'
          ? [1, 1.5, 2]
          : [1]
    voices.forEach((ratio, i) => {
      const osc = ctx.createOscillator(),
        env = ctx.createGain()
      const t = ctx.currentTime + i * (key === 'escape' ? 0.14 : key === 'contract' ? 0.08 : 0.038)
      osc.type = heavy ? 'sine' : i ? 'square' : 'triangle'
      osc.frequency.setValueAtTime(from * ratio, t)
      osc.frequency.exponentialRampToValueAtTime(to * ratio, t + length * 0.74)
      env.gain.setValueAtTime(0.0001, t)
      env.gain.exponentialRampToValueAtTime(amp / (1 + i * 2), t + 0.006)
      env.gain.exponentialRampToValueAtTime(0.0001, t + length)
      osc.connect(env).connect(this.effects!)
      osc.start(t)
      osc.stop(t + length)
    })
  }
}
