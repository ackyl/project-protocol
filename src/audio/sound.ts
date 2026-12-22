const cues = {
  click: [540],
  camera: [130, 85],
  find: [523, 784, 988],
  link: [330, 494, 660, 988],
  radio: [840, 420, 590],
  field: [247, 294, 440, 659],
  danger: [147, 139, 73],
  Pacifist: [294, 440, 554, 659, 880],
  Containment: [440, 330, 294],
  Destruction: [220, 110, 55],
  Collapse: [138, 130, 65, 62],
  voice: [260, 390],
}
export type Cue = keyof typeof cues
class Sound {
  ctx?: AudioContext
  buses: GainNode[] = []
  step = 0
  incident = 0
  severity = 0
  silent = false
  noise?: AudioBuffer
  start(volume: number[]) {
    if (!window.AudioContext) return
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume()
      return
    }
    const c = (this.ctx = new AudioContext())
    this.buses = volume.map(() => {
      const b = c.createGain()
      b.connect(c.destination)
      return b
    })
    this.mix(volume)
    const noise = (this.noise = c.createBuffer(1, c.sampleRate * 4, c.sampleRate))
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const air = c.createBufferSource(),
      filter = c.createBiquadFilter()
    air.buffer = noise
    air.loop = true
    filter.frequency.value = 450
    air.connect(filter).connect(this.buses[1])
    air.start()
    this.score()
    window.setInterval(() => this.score(), 2880)
  }
  mix(v: number[]) {
    const c = this.ctx
    if (c)
      this.buses.forEach((b, i) =>
        b.gain.setTargetAtTime((v[i] / 100) ** 1.5 * [0.54, 0.34, 0.56][i], c.currentTime, 0.03),
      )
  }
  pause(p: boolean) {
    if (this.ctx) void (p ? this.ctx.suspend() : this.ctx.resume()).catch(() => {})
  }
  tone(hz: number, t: number, d: number, vol: number, bus = 0, wave: OscillatorType = 'sine') {
    const c = this.ctx!,
      o = c.createOscillator(),
      g = c.createGain(),
      at = c.currentTime + t
    o.type = wave
    o.frequency.value = hz
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(vol, at + (bus === 0 ? d * 0.31 : 0.012))
    g.gain.exponentialRampToValueAtTime(0.0001, at + d)
    o.connect(g).connect(this.buses[bus])
    o.start(at)
    o.stop(at + d + 0.01)
  }
  score() {
    if (!this.ctx || this.ctx.state !== 'running' || this.silent) return
    const beat = this.step++ % 16,
      base = [73.42, 65.41, 82.41][this.incident]
    if (beat % 2 === 0) {
      const note = base * 2 ** ([0, 0, -5, -5, 3, 3, -2, -2][beat / 2] / 12)
      this.tone(note, 0, 11, 0.29)
      this.tone(note * 1.502, 0.2, 10, 0.14)
      this.tone(note * (2 + 0.009 * this.severity), 0.4, 9, 0.09)
    }
    if (beat % 3 === 1) {
      const f = base * 2 ** ([24, 19, 22, 14, 15][Math.floor(beat / 3)] / 12)
      this.tone(f, 0, 5, 0.1, 0, 'triangle')
      this.tone(f * 2, 0.55, 4, 0.045)
    }
  }
  play(name: Cue) {
    const c = this.ctx
    if (!c) return
    const slow = name === 'danger' || name === 'field' || name[0] === name[0].toUpperCase()
    cues[name].forEach((hz, i) =>
      this.tone(
        hz,
        i * (slow ? 0.21 : 0.065),
        slow ? 1.6 : name === 'click' ? 0.053 : 0.23,
        0.14,
        2,
        'triangle',
      ),
    )
    if (['radio', 'danger', 'camera'].includes(name)) {
      const n = c.createBufferSource(),
        g = c.createGain()
      n.buffer = this.noise!
      g.gain.value = 0.09
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (slow ? 0.8 : 0.14))
      n.connect(g).connect(this.buses[2])
      n.start()
      n.stop(c.currentTime + 1)
    }
  }
}
export const sound = new Sound()
