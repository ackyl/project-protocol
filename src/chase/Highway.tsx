import { useEffect, useReducer, useRef, useState } from 'react'
import { dt, layout, rides, type Ride } from './content'
import { Chase, type Input, type Status } from './sim'
import { ChaseView } from './render'
import { ChaseAudio } from './audio'
import '../styles/chase.css'

// The highway chase prototype: its own screens, input and loop beside the main game.
type Screen = 'title' | 'play' | 'pause' | 'escape' | 'caught'
const clamp = (n: number) => Math.max(-1, Math.min(1, n))
class HighwayApp {
  screen: Screen = 'title'
  game = new Chase(1)
  view!: ChaseView
  audio = new ChaseAudio()
  portrait = innerHeight > innerWidth
  coarse = matchMedia('(pointer: coarse)').matches
  // The touch steering stick: where the thumb went down and where it is now.
  stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0 }
  publish = () => {}
  private keys = new Set<string>()
  private pad: boolean[] = []
  private shown = 0
  show(screen: Screen) {
    this.screen = screen
    this.shown = performance.now()
    this.audio.pause(screen === 'pause' || this.portrait)
    this.publish()
  }
  start(seed = 1 + Math.floor(Math.random() * 0xffffff)) {
    this.game = new Chase(seed)
    this.view.cam = this.game.player.x - 200
    this.view.bursts = []
    this.view.callouts = []
    void this.audio.start()
    this.show('play')
  }
  get active() {
    return this.screen === 'play' && !this.portrait
  }
  input(): Input {
    const k = this.keys
    let steer = (k.has('ArrowDown') || k.has('KeyS') ? 1 : 0) - (k.has('ArrowUp') || k.has('KeyW') ? 1 : 0)
    let throttle = (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? 1 : 0)
    if (this.stick.id >= 0) {
      steer = clamp((this.stick.y - this.stick.oy) / 30)
      throttle = clamp((this.stick.x - this.stick.ox) / 30)
    }
    const pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === 'standard')
    if (pad) {
      const [ax = 0, ay = 0] = pad.axes
      const d = (i: number) => (pad.buttons[i]?.pressed ? 1 : 0)
      if (Math.abs(ay) > 0.2 || d(12) || d(13)) steer = clamp(Math.abs(ay) > 0.2 ? ay : d(13) - d(12))
      const trigger = (pad.buttons[7]?.value ?? 0) - (pad.buttons[6]?.value ?? 0)
      if (Math.abs(ax) > 0.2 || d(14) || d(15) || Math.abs(trigger) > 0.1)
        throttle = clamp(Math.abs(ax) > 0.2 ? ax : Math.abs(trigger) > 0.1 ? trigger : d(15) - d(14))
    }
    return { steer, throttle }
  }
  use = () => this.active && this.game.use()
  hop = () => {
    if (this.active) this.game.hop()
  }
  cycle = () => this.active && this.game.cycle()
  pause = () => {
    if (this.screen === 'play') this.show('pause')
    else if (this.screen === 'pause') this.show('play')
  }
  private pollPad() {
    const pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === 'standard')
    if (!pad) return
    pad.buttons.forEach((b, i) => {
      if (b.pressed && !this.pad[i]) {
        if (i === 9) this.pause()
        else if (this.screen === 'play') {
          if (i === 0) this.use()
          else if (i === 1 || i === 2 || i === 5) this.hop()
          else if (i === 3 || i === 4) this.cycle()
        } else if (i === 0 && performance.now() - this.shown > 450)
          this.screen === 'pause' ? this.show('play') : this.start(this.screen === 'title' ? undefined : this.game.seed)
      }
      this.pad[i] = b.pressed
    })
  }
  attach(canvas: HTMLCanvasElement) {
    const view = (this.view = new ChaseView(canvas))
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !e.repeat) return this.pause()
      if (e.code === 'KeyM') {
        this.audio.toggle()
        return this.publish()
      }
      if (!this.active) {
        if (performance.now() - this.shown < 300 || e.repeat) return
        if (this.screen === 'pause' && e.code === 'KeyR') this.start(this.game.seed)
        if ((this.screen === 'escape' || this.screen === 'caught') && e.code === 'KeyR') this.start(this.game.seed)
        if ((this.screen === 'escape' || this.screen === 'caught' || this.screen === 'title') && e.code === 'KeyN')
          this.start()
        if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) this.start()
        return
      }
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault()
      this.keys.add(e.code)
      if (e.repeat) return
      if (e.code === 'Space') this.use()
      else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.hop()
      else if (e.code === 'KeyQ' || e.code === 'Tab') this.cycle()
    }
    const up = (e: KeyboardEvent) => this.keys.delete(e.code)
    const blur = () => {
      this.keys.clear()
      if (this.screen === 'play') this.show('pause')
    }
    const resize = () => {
      this.portrait = innerHeight > innerWidth
      this.audio.pause(this.portrait || this.screen === 'pause')
      view.resize()
      this.publish()
    }
    // Touch: a tap on a bracketed vehicle hops into it; elsewhere on the left
    // half a thumb steers like a stick.
    const press = (e: PointerEvent) => {
      if (!this.active || e.button) return
      const v = view.pick(this.game, e)
      if (v) {
        this.game.hop(v)
        return
      }
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.55 && this.stick.id < 0) {
        this.stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }
        canvas.setPointerCapture(e.pointerId)
        this.publish()
      }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== this.stick.id) return
      this.stick.x = e.clientX
      this.stick.y = e.clientY
    }
    const lift = (e: PointerEvent) => {
      if (e.pointerId !== this.stick.id) return
      this.stick.id = -1
      this.publish()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', blur)
    canvas.addEventListener('pointerdown', press)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', lift)
    canvas.addEventListener('pointercancel', lift)
    let id = 0,
      last = performance.now(),
      bank = 0,
      update = 0
    const frame = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!this.portrait) this.pollPad()
      if (this.active) {
        const g = this.game
        bank += delta
        while (bank >= dt) {
          g.tick(this.input())
          bank -= dt
        }
        for (const e of g.events) {
          view.add(e)
          this.audio.cue(e, g)
        }
        g.events.length = 0
        this.audio.update(g)
        view.draw(g, delta)
        if (g.phase !== 'play') {
          this.audio.stop()
          this.show(g.phase)
        } else if (now - update > 70) {
          update = now
          this.publish()
        }
      } else if (this.screen !== 'title') view.draw(this.game, 0)
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', blur)
      this.audio.stop()
    }
  }
}
const statusText: Record<Status, [string, string]> = {
  seen: ['SEEN', 'Patrols have eyes on you'],
  hunted: ['HUNTED', 'They lost sight. Hop now and they chase an empty car'],
  ghost: ['GHOSTED', 'They are chasing an empty car'],
  clear: ['CLEAR', 'Blend in: stay at traffic speed'],
}
function hint(g: Chase) {
  const p = g.player
  if (p.role === 'wreck') return g.target ? 'WRECKED // HOP NOW' : 'WRECKED // NOTHING IN REACH'
  const ahead = (d: number) => layout.blocks.find((b) => b.kind !== 'cones' && b.x > p.x && b.x - p.x < d)
  const block = ahead(520)
  if (block?.lanes.length === 4) return p.ride === 'Truck' ? 'Roadblock // Ram it' : 'Roadblock ahead // Take the ramp or find a truck'
  const ramp = layout.ramps.find((r) => r.from > p.x && r.from - p.x < 260 && layout.side.some((s) => s.from === r.from))
  if (ramp) return 'Ramp ahead // Service road, top lane'
  const end = layout.side.find((s) => p.y < 110 && s.to > p.x && s.to - p.x < 420)
  if (end) return 'Dead end // Drop back to the highway'
  if (p.hp <= 1 && g.target) return 'Vehicle failing // Hop out'
  return ''
}
export function Highway() {
  const [app] = useState(() => new HighwayApp())
  const [, redraw] = useReducer((n) => n + 1, 0)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    app.publish = redraw
    return app.attach(canvas.current!)
  }, [app])
  const g = app.game,
    s = app.screen
  return (
    <main className="hw">
      <canvas ref={canvas} className="game" aria-label="Highway chase" />
      {app.portrait ? (
        <section className="hw-panel">
          <h2>Rotate to play</h2>
          <p>Turn your device sideways.</p>
        </section>
      ) : s === 'title' ? (
        <Title app={app} />
      ) : s === 'play' ? (
        <Hud app={app} g={g} />
      ) : (
        <section className="hw-panel">
          {s === 'pause' ? (
            <>
              <h2>Paused</h2>
              <button className="primary" onClick={() => app.show('play')}>
                Resume
              </button>
              <button onClick={() => app.start(g.seed)}>
                Restart <kbd>R</kbd>
              </button>
              <button onClick={() => app.show('title')}>Highway menu</button>
            </>
          ) : (
            <Results app={app} g={g} />
          )}
        </section>
      )}
    </main>
  )
}
type Props = { app: HighwayApp }
function back() {
  location.hash = ''
}
function Title({ app }: Props) {
  return (
    <section className="hw-panel hw-title">
      <small>Project Protocol · prototype</small>
      <h1>Highway run</h1>
      <p>
        You are a rogue signal riding stolen traffic. Patrols chase the car they think you are in. Lose them under
        cover, hop when nobody is looking and reach the exit.
      </p>
      <dl>
        <dt>Steer</dt>
        <dd>Arrows or WASD · left stick · drag on the left of the screen</dd>
        <dt>Space · Action</dt>
        <dd>Car boosts, truck rams barricades and patrols, bike fires nitro</dd>
        <dt>E · Hop</dt>
        <dd>Jump into the bracketed vehicle. Q cycles, or tap one</dd>
        <dt>Shake them</dt>
        <dd>Tunnels and overpasses hide you. Hop out of sight and they chase the empty car. Speeding gives you away</dd>
      </dl>
      <button className="primary" onClick={() => app.start()}>
        Drive <span aria-hidden>❯❯</span>
      </button>
      <button onClick={back}>Back to Project Protocol</button>
    </section>
  )
}
function Hud({ app, g }: Props & { g: Chase }) {
  const p = g.player,
    ride = p.ride as Ride,
    spec = rides[ride]
  const [label, detail] = statusText[g.status]
  // The status detail fills the hint line when nothing more urgent needs it.
  const tip = hint(g) || (g.status === 'clear' ? '' : detail)
  const left = Math.max(0, Math.round((layout.exit - p.x) / 10))
  const ready = p.burst > 0 ? 1 : 1 - p.cool / spec.cool
  return (
    <section className={'hw-hud' + (p.role === 'wreck' ? ' danger' : '')}>
      <div className="hw-top">
        <div className="hw-ride">
          {ride}
          <small>{spec.action}</small>
          <i className="hw-meter">
            <b style={{ width: Math.max(0, ready) * 100 + '%' }} />
          </i>
          <span className="hw-hp" aria-label={'Integrity ' + Math.max(0, p.hp).toFixed(1)}>
            {Array.from({ length: Math.ceil(spec.hp) }, (_, i) => (
              <b key={i} className={p.hp > i + 0.5 ? 'on' : p.hp > i ? 'half' : ''} />
            ))}
          </span>
        </div>
        <div className="hw-route">
          <span className={'hw-status ' + g.status} title={detail}>
            {label}
          </span>
          <small>{left > 0 ? (left / 100).toFixed(1) + ' km to exit' : 'Exit'}</small>
          <i>
            <b style={{ width: Math.min(100, (p.x / layout.exit) * 100) + '%' }} />
          </i>
        </div>
        <div className="hw-score">
          {Math.floor(g.score).toLocaleString('en-US')}
          <small>{Math.round(p.v / 1.6)} km/h</small>
        </div>
        <button className="hw-pause" aria-label="Pause" onClick={app.pause}>
          Ⅱ
        </button>
      </div>
      {tip && (
        <div className="hw-hint">
          {tip}
          {p.role === 'wreck' && ' · ' + g.downed.toFixed(1)}
        </div>
      )}
      {app.stick.id >= 0 && (
        <div className="hw-stick" style={{ left: app.stick.ox, top: app.stick.oy }}>
          <i />
        </div>
      )}
      <div className="hw-bottom">
        {app.coarse ? (
          <span className="hw-steer">Drag here to steer</span>
        ) : (
          <span className="hw-keys">
            <kbd>WASD</kbd> steer <kbd>Q</kbd> cycle <kbd>M</kbd> {app.audio.muted ? 'unmute' : 'mute'}
          </span>
        )}
        <div className="hw-buttons">
          <button
            className="hw-act"
            onPointerDown={(e) => {
              e.preventDefault()
              app.use()
            }}
          >
            <kbd>Space</kbd> {spec.action}
          </button>
          <button
            className="hw-hop"
            disabled={!g.target}
            onPointerDown={(e) => {
              e.preventDefault()
              app.hop()
            }}
          >
            <kbd>E</kbd> Hop<small>{g.target?.ride ?? 'Nothing near'}</small>
          </button>
        </div>
      </div>
    </section>
  )
}
function Results({ app, g }: Props & { g: Chase }) {
  const won = g.phase === 'escape'
  const rows: [string, string | number][] = [
    ['Time', g.time.toFixed(1) + ' s'],
    ['Distance', Math.round(g.frontier / 10) + ' m of ' + layout.exit / 10],
    ['Hops', g.stats.hops],
    ['Ghosted', g.stats.ghosts],
    ['Takedowns', g.stats.takedowns],
    ['Close passes', g.stats.near],
    ['Spotted', g.stats.spotted],
  ]
  return (
    <>
      <small>{won ? 'Signal clear' : 'Signal lost'}</small>
      <h2 className={won ? 'won' : 'lost'}>{won ? 'Escaped' : 'Caught'}</h2>
      {!won && g.crash && <p>{g.crash}</p>}
      <div className="hw-total">{Math.floor(g.score).toLocaleString('en-US')}</div>
      <dl className="hw-stats">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <button className="primary" onClick={() => app.start(g.seed)}>
        Run it again <kbd>R</kbd>
      </button>
      <button onClick={() => app.start()}>
        New traffic <kbd>N</kbd>
      </button>
      <button onClick={() => app.show('title')}>Highway menu</button>
    </>
  )
}
