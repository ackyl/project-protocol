import { useEffect, useReducer, useRef, useState } from 'react'
import { dt, fling, length, machines, zoneAt, type Kind } from './content'
import { Signal } from './sim'
import { SignalView, type Aim } from './render'
import { SignalAudio } from './audio'
import '../styles/run.css'

// Signal run: screens, aim input and the loop. Time always runs at full
// speed; the renderer draws between fixed steps so motion stays smooth.
type Screen = 'title' | 'play' | 'pause' | 'escape' | 'caught'
class RunApp {
  private orientation = matchMedia('(orientation: portrait)')
  screen: Screen = 'title'
  game = new Signal(1)
  view!: SignalView
  audio = new SignalAudio()
  portrait = this.orientation.matches
  coarse = matchMedia('(pointer: coarse)').matches
  publish = () => {}
  // A drag in progress, in client pixels; or a keyboard or stick aim offset in world pixels.
  drag?: { id: number; x0: number; y0: number; x: number; y: number }
  keyAim?: { x: number; y: number }
  padAim?: { x: number; y: number }
  private keys = new Set<string>()
  private pad: boolean[] = []
  private shown = 0
  show(screen: Screen) {
    this.screen = screen
    this.shown = performance.now()
    this.drag = this.keyAim = this.padAim = undefined
    this.audio.pause(screen === 'pause' || this.portrait)
    this.publish()
  }
  start(seed = 1 + Math.floor(Math.random() * 0xffffff)) {
    if (this.portrait) return
    this.game = new Signal(seed)
    this.view.bursts = []
    this.view.callouts = []
    this.view.follow(this.game, 0)
    void this.audio.start()
    if (this.coarse) void this.landscape()
    this.show('play')
  }
  // Phones play full screen and locked sideways where the browser allows it.
  private async landscape() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      const o = screen.orientation as ScreenOrientation & { lock?: (m: string) => Promise<void> }
      await o?.lock?.('landscape')
    } catch {
      /* Rotating by hand still works. */
    }
  }
  get active() {
    return this.screen === 'play' && !this.portrait
  }
  // Where the current aim points in the world, if the player is aiming.
  get aim(): Aim {
    const p = this.game.player
    if (this.drag) {
      const s = this.view.scale
      const dx = (this.drag.x - this.drag.x0) * s,
        dy = (this.drag.y - this.drag.y0) * s
      if (Math.hypot(dx, dy) < 6) return
      // Pull back like a slingshot: the fling goes the other way, further than the pull.
      return { x: p.x - dx * 1.7, y: p.y + dy * 1.7 }
    }
    const o = this.keyAim ?? this.padAim
    return o && { x: p.x + o.x, y: p.y + o.y }
  }
  release() {
    const a = this.aim
    this.drag = undefined
    this.keyAim = undefined
    if (a && this.active) this.game.fling(a.x, a.y)
  }
  act = () => {
    if (this.active) this.game.action()
  }
  pause = () => {
    if (this.screen === 'play') this.show('pause')
    else if (this.screen === 'pause') this.show('play')
  }
  private pollPad() {
    const pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === 'standard')
    if (!pad) return
    const [ax = 0, ay = 0, rx = 0, ry = 0] = pad.axes
    const [sx, sy] = Math.hypot(rx, ry) > Math.hypot(ax, ay) ? [rx, ry] : [ax, ay]
    this.padAim = this.active && Math.hypot(sx, sy) > 0.3 ? { x: sx * fling.range, y: -sy * fling.range } : undefined
    pad.buttons.forEach((b, i) => {
      if (b.pressed && !this.pad[i]) {
        if (i === 9) this.pause()
        else if (this.screen === 'play') {
          if (i === 0) this.act()
          else if (i === 1 || i === 2 || i === 5 || i === 7) {
            const a = this.aim ?? { x: this.game.player.x, y: this.game.player.y + fling.range * 0.7 }
            this.game.fling(a.x, a.y)
          }
        } else if (i === 0 && performance.now() - this.shown > 450)
          this.screen === 'pause' ? this.show('play') : this.start(this.screen === 'title' ? undefined : this.game.seed)
      }
      this.pad[i] = b.pressed
    })
  }
  attach(canvas: HTMLCanvasElement) {
    const view = (this.view = new SignalView(canvas))
    const aimKeys: Record<string, [number, number]> = {
      ArrowUp: [0, 1],
      KeyW: [0, 1],
      ArrowDown: [0, -1],
      KeyS: [0, -1],
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0],
    }
    const down = (e: KeyboardEvent) => {
      if (this.portrait) return
      if (e.code === 'Escape' && !e.repeat) return this.pause()
      if (e.code === 'KeyM') {
        this.audio.toggle()
        return this.publish()
      }
      if (!this.active) {
        if (performance.now() - this.shown < 300 || e.repeat) return
        if ((this.screen !== 'title' && e.code === 'KeyR') || (this.screen === 'pause' && e.code === 'KeyR')) this.start(this.game.seed)
        if (this.screen !== 'pause' && this.screen !== 'play' && e.code === 'KeyN') this.start()
        if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) this.start()
        return
      }
      if (aimKeys[e.code] || e.code === 'Space' || e.code === 'Tab') e.preventDefault()
      if (aimKeys[e.code]) {
        this.keys.add(e.code)
        this.keyAim ??= { x: 0, y: fling.range * 0.6 }
      }
      if (e.repeat) return
      if (e.code === 'Space') this.act()
      else if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'KeyF') this.release()
    }
    const up = (e: KeyboardEvent) => this.keys.delete(e.code)
    const blur = () => {
      this.keys.clear()
      this.drag = undefined
      if (this.screen === 'play') this.show('pause')
    }
    const resize = () => {
      const portrait = this.orientation.matches
      if (portrait !== this.portrait) {
        this.portrait = portrait
        if (portrait) {
          const pointer = this.drag?.id
          this.keys.clear()
          this.drag = this.keyAim = this.padAim = undefined
          if (pointer !== undefined && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
        }
        this.audio.pause(portrait || this.screen === 'pause')
        this.publish()
      }
      view.resize()
    }
    const press = (e: PointerEvent) => {
      if (!this.active || e.button || this.drag) return
      this.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }
      canvas.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (this.drag?.id !== e.pointerId) return
      this.drag.x = e.clientX
      this.drag.y = e.clientY
    }
    const lift = (e: PointerEvent) => {
      const d = this.drag
      if (d?.id !== e.pointerId) return
      if (Math.hypot(d.x - d.x0, d.y - d.y0) * view.scale < 6) {
        // A tap on a machine in reach flings straight to it.
        this.drag = undefined
        const at = view.world(e.clientX, e.clientY)
        const g = this.game
        const hit = g.catchable
          .filter((m) => Math.hypot(m.x - at.x, m.y - at.y) < 20 && Math.hypot(m.x - g.player.x, m.y - g.player.y) < fling.range + 10)
          .sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0]
        if (hit && this.active) g.fling(hit.x, hit.y)
        return
      }
      if (e.type === 'pointercancel') this.drag = undefined
      else this.release()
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
    const menu = (e: Event) => this.active && e.preventDefault()
    window.addEventListener('contextmenu', menu)
    let id = 0,
      last = performance.now(),
      bank = 0,
      update = 0
    const frame = (now: number) => {
      const real = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!this.portrait) this.pollPad()
      if (this.active) {
        const g = this.game
        // Keyboard aim moves the reticle while the keys are held.
        if (this.keyAim) {
          let [ix, iy] = [0, 0]
          for (const k of this.keys) {
            const v = aimKeys[k]
            if (v) {
              ix += v[0]
              iy += v[1]
            }
          }
          this.keyAim.x = Math.max(-fling.range, Math.min(fling.range, this.keyAim.x + ix * 260 * real))
          this.keyAim.y = Math.max(-fling.range, Math.min(fling.range, this.keyAim.y + iy * 260 * real))
        }
        bank += real
        while (bank >= dt) {
          g.tick()
          bank -= dt
        }
        for (const e of g.events) {
          view.add(e)
          this.audio.cue(e, g)
        }
        g.events.length = 0
        this.audio.update(g)
        view.draw(g, real, this.aim, g.phase === 'play' ? bank : 0)
        if (g.phase !== 'play') {
          this.audio.stop()
          this.show(g.phase)
        } else if (now - update > 70) {
          update = now
          this.publish()
        }
      } else if (!this.portrait && this.screen !== 'title') view.draw(this.game, 0)
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      window.removeEventListener('resize', resize)
      window.removeEventListener('contextmenu', menu)
      document.removeEventListener('visibilitychange', blur)
      this.audio.stop()
    }
  }
}
export function Run() {
  const [app] = useState(() => new RunApp())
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
      <canvas ref={canvas} className="game" aria-label="Signal run" aria-hidden={app.portrait} />
      {app.portrait ? (
        <section className="hw-panel">
          <h1 className="hw-total">Rotate to play</h1>
          <p>Turn your device to landscape.</p>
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
              <button onClick={() => app.show('title')}>Signal run menu</button>
            </>
          ) : (
            <Results app={app} g={g} />
          )}
        </section>
      )}
    </main>
  )
}
type Props = { app: RunApp }
function Title({ app }: Props) {
  return (
    <section className="hw-title">
      <div className="hw-intro">
        <small>Project Protocol</small>
        <h1>
          Signal <span>run</span>
        </h1>
        <p>
          You are a rogue signal. Never drive: fling yourself between moving machines, fire whatever they do, and escape the city, the rail
          yard and the harbor before the patrols run you down.
        </p>
        <div className="hw-start">
          <button className="primary" onClick={() => app.start()}>
            Run <span aria-hidden>❯❯</span>
          </button>
        </div>
        <dl>
          <dt>Fling</dt>
          <dd>Drag back anywhere and release, like a slingshot. Tap a machine to jump straight in</dd>
          <dt>Space · Action</dt>
          <dd>Car boosts, truck jackknifes, bike wheelies, train horn clears the line, drone dive-bombs</dd>
          <dt>Keys · pad</dt>
          <dd>Arrows aim, E flings · left stick aims, RB or X flings, A acts</dd>
          <dt>Smash</dt>
          <dd>Fling onto a patrol, a roadblock or the helicopter to wreck it and keep flying</dd>
          <dt>Miss</dt>
          <dd>Land on nothing and you have a moment to fling again</dd>
        </dl>
      </div>
    </section>
  )
}
function Hud({ app, g }: Props & { g: Signal }) {
  const p = g.player,
    m = p.ride
  const kind = m && m.kind !== 'Patrol' ? (m.kind as Kind) : undefined
  const spec = kind && machines[kind]
  const zone = zoneAt(p.y)
  const left = Math.max(0, Math.round((length - p.y) / 10))
  const locked = g.heli?.lock === m && m && g.heli?.state !== 'hover'
  const ready = m && spec ? (m.cool > 0 && spec.cool < 90 ? 1 - m.cool / spec.cool : m.cool > 0 ? 0 : 1) : 0
  let tip = ''
  if (p.mode === 'ground') tip = 'FLING NOW · ' + p.ground.toFixed(1)
  else if (locked) tip = 'MISSILE LOCK · FLING OFF'
  else if (g.time < 6) tip = app.coarse ? 'Drag back and release to fling' : 'Drag back with the mouse, or hold arrows and press E'
  else if (m?.kind === 'Train' && m.speed < 330) tip = 'End of the line · jump'
  return (
    <section className={'hw-hud' + (p.mode === 'ground' || locked ? ' danger' : '')}>
      <div className="hw-top">
        <div className="hw-ride">
          {p.mode === 'air' ? 'Flying' : p.mode === 'ground' ? 'Signal' : kind}
          <small>{spec ? spec.action : p.mode === 'air' ? 'In the air' : 'No machine'}</small>
          <i className="hw-meter">
            <b style={{ width: Math.max(0, ready) * 100 + '%' }} />
          </i>
          {m && spec && spec.hp < 90 && (
            <span className="hw-hp">
              {Array.from({ length: spec.hp }, (_, i) => (
                <b key={i} className={m.hp > i ? 'on' : ''} />
              ))}
            </span>
          )}
        </div>
        <div className="hw-route">
          <span className="hw-status">{zone.name}</span>
          <small>{left > 0 ? (left / 100).toFixed(1) + ' km to exit' : 'Exit'}</small>
          <i>
            <b style={{ width: Math.min(100, (p.y / length) * 100) + '%' }} />
          </i>
        </div>
        <div className="hw-score">
          {Math.floor(g.score).toLocaleString('en-US')}
          <small>{g.combo > 1 ? '×' + g.combo + ' combo' : 'Signal run'}</small>
        </div>
        <button className="hw-pause" aria-label="Pause" onClick={app.pause}>
          Ⅱ
        </button>
      </div>
      {tip && <div className="hw-hint">{tip}</div>}
      <div className="hw-bottom">
        <span className="hw-keys">{app.coarse ? 'Drag back, release to fling' : 'Drag back and release · arrows + E'}</span>
        <div className="hw-buttons">
          <button
            className="hw-act"
            disabled={!spec || (m?.cool ?? 0) > 0}
            onPointerDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
              app.act()
            }}
          >
            <kbd>Space</kbd> {spec?.action ?? 'Action'}
          </button>
        </div>
      </div>
    </section>
  )
}
function Results({ app, g }: Props & { g: Signal }) {
  const won = g.phase === 'escape'
  const rows: [string, string | number][] = [
    ['Time', g.time.toFixed(1) + ' s'],
    ['Distance', Math.round(g.best / 10) + ' of ' + length / 10 + ' m'],
    ['Flings', g.stats.flings],
    ['Landed', g.stats.lands],
    ['Best combo', '×' + g.stats.bestCombo],
    ['Takedowns', g.stats.takedowns],
    ['Smashed', g.stats.smashes],
    ['Clutch', g.stats.clutch],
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
        New route <kbd>N</kbd>
      </button>
      <button onClick={() => app.show('title')}>Signal run menu</button>
    </>
  )
}
