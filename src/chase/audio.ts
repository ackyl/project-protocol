import { read } from '../app/storage'
import type { Chase, Effect } from './sim'

// Music, a siren while patrols can see the signal, and short synthesized cues.
// Volumes and mute come from the main game's settings.
const tones: Partial<Record<Effect['cue'], [number, number, number, number, OscillatorType]>> = {
  hop: [140, 2100, 0.12, 0.16, 'triangle'],
  ghost: [520, 1560, 0.4, 0.12, 'sine'],
  spotted: [880, 440, 0.25, 0.1, 'square'],
  lost: [440, 880, 0.3, 0.09, 'sine'],
  near: [1200, 700, 0.07, 0.06, 'triangle'],
  crash: [180, 40, 0.3, 0.2, 'sine'],
  takedown: [110, 28, 0.55, 0.3, 'sine'],
  payback: [523, 1046, 0.25, 0.14, 'square'],
  smash: [160, 50, 0.35, 0.24, 'sine'],
  wreck: [220, 30, 0.6, 0.28, 'sine'],
  escape: [330, 1320, 0.8, 0.16, 'triangle'],
  caught: [200, 50, 0.9, 0.18, 'sawtooth'],
  boost: [70, 340, 0.4, 0.12, 'sawtooth'],
  empty: [600, 300, 0.2, 0.08, 'triangle'],
}
export class ChaseAudio {
  muted = read().muted
  private book = read()
  private ctx?: AudioContext
  private music?: GainNode
  private fx?: GainNode
  private siren?: { osc: OscillatorNode; gain: GainNode }
  private source?: AudioBufferSourceNode
  private noise?: AudioBuffer
  async start() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      const master = ctx.createDynamicsCompressor()
      master.connect(ctx.destination)
      this.music = ctx.createGain()
      this.fx = ctx.createGain()
      this.music.connect(master)
      this.fx.connect(master)
      this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const osc = ctx.createOscillator(),
        gain = ctx.createGain()
      osc.type = 'square'
      gain.gain.value = 0
      osc.connect(gain).connect(this.fx)
      osc.start()
      this.siren = { osc, gain }
      this.mix()
    }
    void this.ctx.resume()
    if (this.source) return
    try {
      const buffer = await fetch('/drive.mp3')
        .then((r) => r.arrayBuffer())
        .then((b) => this.ctx!.decodeAudioData(b))
      if (this.source) return
      this.source = this.ctx.createBufferSource()
      this.source.buffer = buffer
      this.source.loop = true
      this.source.connect(this.music!)
      this.source.start()
    } catch {
      /* The chase plays silently without the track. */
    }
  }
  stop() {
    this.source?.stop()
    this.source = undefined
    if (this.siren) this.siren.gain.gain.value = 0
  }
  pause(paused: boolean) {
    if (paused) void this.ctx?.suspend()
    else void this.ctx?.resume()
  }
  toggle() {
    this.muted = !this.muted
    this.mix()
  }
  private mix() {
    if (!this.ctx) return
    this.music!.gain.value = this.muted ? 0 : this.book.music * 0.5
    this.fx!.gain.value = this.muted ? 0 : this.book.effects * 0.8
  }
  // The siren wails while a patrol can see the signal.
  update(g: Chase) {
    if (!this.ctx || !this.siren) return
    const on = g.phase === 'play' && g.status === 'seen'
    const now = this.ctx.currentTime
    this.siren.gain.gain.setTargetAtTime(on ? 0.035 : 0, now, 0.08)
    this.siren.osc.frequency.setTargetAtTime(Math.floor(g.time * 2.4) % 2 ? 960 : 720, now, 0.02)
  }
  cue(e: Effect, g: Chase) {
    const ctx = this.ctx,
      tone = tones[e.cue]
    if (!ctx || !tone || this.muted) return
    const [from, to, length, amp, type] = tone
    const t = ctx.currentTime
    const pan = ctx.createStereoPanner()
    pan.pan.value = Math.max(-0.8, Math.min(0.8, (e.x - g.player.x) / 300))
    pan.connect(this.fx!)
    const osc = ctx.createOscillator(),
      env = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.8)
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(amp, t + 0.008)
    env.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(env).connect(pan)
    osc.start(t)
    osc.stop(t + length)
    if (['crash', 'takedown', 'wreck', 'smash', 'payback'].includes(e.cue)) {
      const src = ctx.createBufferSource(),
        g2 = ctx.createGain(),
        filter = ctx.createBiquadFilter()
      src.buffer = this.noise!
      filter.type = 'lowpass'
      filter.frequency.value = 900
      g2.gain.setValueAtTime(amp * 2, t)
      g2.gain.exponentialRampToValueAtTime(0.0001, t + length)
      src.connect(filter).connect(g2).connect(pan)
      src.start(t)
      src.stop(t + length)
    }
  }
}
