import type { Cue, Effect, Run } from '../game/simulation'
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
  surge: [660, 1980, 0.34, 0.13],
  seize: [55, 1320, 0.3, 0.2],
  crush: [74, 20, 0.62, 0.36],
}
// The 96 s loop holds exactly 256 beats, so layers can count from its start.
const step = 60 / 160 / 4
const scale = [0, 2, 4, 7, 9, 12]
export class Sound {
  context?: AudioContext
  private filter?: BiquadFilterNode
  private music?: GainNode
  private effects?: GainNode
  private duck?: GainNode
  private riser = -1
  private source?: AudioBufferSourceNode
  private loading?: Promise<AudioBuffer>
  private noise?: AudioBuffer
  private playing = false
  private next = 0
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
      const master = ctx.createDynamicsCompressor()
      master.threshold.value = -9
      master.knee.value = 6
      master.ratio.value = 14
      master.attack.value = 0.002
      master.release.value = 0.12
      master.connect(ctx.destination)
      this.duck = ctx.createGain()
      this.filter.connect(this.duck).connect(this.music).connect(master)
      this.effects.connect(master)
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
    this.next = 0
    this.riser = -1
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
    // Queue sixteenths slightly ahead so a slow frame cannot smear the rhythm.
    const now = (ctx.currentTime - this.downbeat) / step
    if (this.next < now) this.next = Math.ceil(now)
    for (; this.next < now + 0.12 / step; this.next++)
      this.layer(g, this.next % 16, this.downbeat + this.next * step)
    if (g.frontier > g.map.end - 800 && this.riser !== g.stage) {
      this.riser = g.stage
      this.sweep(2.6)
    }
  }
  private layer(g: Run, n: number, at: number) {
    if (g.player.dead) return
    const final = g.frontier >= g.map.finale
    if (g.heat >= 75 && n % 2 === 0) this.hiss(0.046, 0.068, 6500, at)
    else if (g.heat >= 25 && n % 4 === 2) this.hiss(0.04, 0.045, 7800, at)
    if (g.heat >= 50 && n % 2 === 1) this.hiss(0.02, 0.022, 9200, at)
    if (!final) return
    if (n % 4 === 0) this.thump(at, 0.34)
    if (n === 14) this.thump(at, 0.2)
    if (n % 8 === 4) this.hiss(0.11, 0.12, 1900, at)
  }
  private thump(at: number, volume: number) {
    const ctx = this.context!
    const osc = ctx.createOscillator(),
      env = ctx.createGain()
    osc.frequency.setValueAtTime(142, at)
    osc.frequency.exponentialRampToValueAtTime(43, at + 0.09)
    env.gain.setValueAtTime(volume, at)
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
    osc.connect(env).connect(this.music!)
    osc.start(at)
    osc.stop(at + 0.17)
  }
  // Filtered noise that opens up toward a sector exit.
  private sweep(length: number) {
    const ctx = this.context!
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain()
    src.buffer = this.noise!
    src.loop = true
    filter.type = 'bandpass'
    filter.Q.value = 2.5
    filter.frequency.setValueAtTime(280, ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(6800, ctx.currentTime + length)
    env.gain.setValueAtTime(0.001, ctx.currentTime)
    env.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + length * 0.92)
    env.gain.linearRampToValueAtTime(0, ctx.currentTime + length)
    src.connect(filter).connect(env).connect(this.music!)
    src.start()
    src.stop(ctx.currentTime + length)
  }
  private hiss(duration: number, volume: number, freq: number, at?: number, out: AudioNode = this.effects!) {
    const ctx = this.context!
    const t = at ?? ctx.currentTime
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain()
    src.buffer = this.noise!
    filter.type = 'bandpass'
    filter.frequency.value = freq
    src.connect(filter).connect(env).connect(out)
    env.gain.setValueAtTime(volume, t)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    // A random offset keeps repeated hits from sounding like copies.
    src.start(t, Math.random() * 0.5)
    src.stop(t + duration)
  }
  cue({ cue: key, x }: Effect, g: Run) {
    const ctx = this.context
    if (!ctx || this.book.muted) return
    const [from, to, length, amp] = tones[key]
    const lift = key === 'payback' ? 2 ** (scale[Math.min(5, Math.max(0, g.streak - 1))] / 12) : 1
    const out = ctx.createStereoPanner()
    out.pan.value = Math.max(-0.75, Math.min(0.75, (x - g.player.x) / 340))
    out.connect(this.effects!)
    if (key === 'blast' || key === 'wreck' || key === 'crush') {
      const { gain } = this.duck!
      gain.cancelScheduledValues(ctx.currentTime)
      gain.setValueAtTime(0.38, ctx.currentTime)
      gain.linearRampToValueAtTime(1, ctx.currentTime + 0.4)
    }
    if (key === 'hop' || key === 'seize') {
      this.hiss(0.06, 0.36, 5900, undefined, out)
      this.hiss(0.16, 0.32, 180, undefined, out)
    }
    const heavy = key === 'wreck' || key === 'smash' || key === 'Demolisher' || key === 'blast' || key === 'crush'
    this.hiss(length, heavy ? 0.69 : 0.19, heavy ? 580 : 3100, undefined, out)
    const voices =
      key === 'escape' || key === 'contract'
        ? [1, 1.25, 1.5, 2]
        : key === 'hop' || key === 'sync' || key === 'payback' || key === 'seize'
          ? [1, 1.5, 2]
          : key === 'surge'
            ? [1, 1.26, 1.5, 2]
          : [1]
    voices.forEach((ratio, i) => {
      const osc = ctx.createOscillator(),
        env = ctx.createGain()
      const t = ctx.currentTime + i * (key === 'escape' ? 0.14 : key === 'contract' ? 0.08 : 0.038)
      osc.type = heavy ? 'sine' : i ? 'square' : 'triangle'
      osc.frequency.setValueAtTime(from * ratio * lift, t)
      osc.frequency.exponentialRampToValueAtTime(to * ratio * lift, t + length * 0.74)
      env.gain.setValueAtTime(0.0001, t)
      env.gain.exponentialRampToValueAtTime(amp / (1 + i * 2), t + 0.006)
      env.gain.exponentialRampToValueAtTime(0.0001, t + length)
      osc.connect(env).connect(out)
      osc.start(t)
      osc.stop(t + length)
    })
  }
}
