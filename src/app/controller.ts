import { dt, type Mod } from '../game/content'
import { Run } from '../game/simulation'
import { Renderer } from '../render/renderer'
import { Sound } from '../audio/sound'
import { finish, read, save } from './storage'
export type Screen = 'title' | 'play' | 'pause' | 'select' | 'escape' | 'fail' | 'help' | 'audio' | 'archive'
export class Controller {
  book = read()
  sound = new Sound(this.book)
  portrait = innerHeight >= innerWidth
  get active() {
    return this.screen === 'play' && !this.portrait
  }
  async fullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }
      await document.documentElement.requestFullscreen()
      const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: string) => Promise<void> }
      await orientation?.lock?.('landscape')
    } catch {
      /* Physical rotation remains available without screen lock. */
    }
    this.publish()
  }
  screen: Screen = 'title'
  back: Screen = 'title'
  game = new Run(1)
  view!: Renderer
  previous = 0
  private bank = 0
  private bufferedHop = 0
  publish = () => {}
  show(screen: Screen) {
    if (screen === 'audio' || screen === 'help' || screen === 'archive') this.back = this.screen
    this.bufferedHop = 0
    this.screen = screen
    this.game.held = false
    this.sound.pause(this.portrait || screen === 'pause' || (this.back === 'pause' && screen === 'audio'))
    this.publish()
  }
  start(seed = 1 + Math.floor(Math.random() * 0xffffff)) {
    this.sound.stop()
    this.previous = this.book.best
    this.game = new Run(seed)
    this.book.last = seed
    if (!this.book.seen.includes('Runner')) this.book.seen.push('Runner')
    save(this.book)
    this.view.stage = -1
    this.bank = 0
    this.bufferedHop = 0
    this.show('play')
    void this.sound.start()
  }
  pause = () => {
    if (this.screen === 'pause') this.show('play')
    else if (this.active) this.show('pause')
  }
  choose(mod: Mod) {
    this.game.choose(mod)
    this.show(this.game.phase === 'select' ? 'select' : 'play')
  }
  changeSound() {
    this.sound.mix()
    save(this.book)
    this.publish()
  }
  mute = () => {
    this.book.muted = !this.book.muted
    this.changeSound()
  }
  press = () => {
    if (this.active) {
      this.game.action()
      this.publish()
    }
  }
  release = () => {
    this.game.held = false
  }
  possess = () => {
    if (this.active) {
      if (this.game.target) this.game.hop()
      else this.bufferedHop = 0.115
      this.publish()
    }
  }
  attach(canvas: HTMLCanvasElement) {
    const view = (this.view = new Renderer(canvas))
    const resize = () => {
      this.portrait = innerHeight >= innerWidth
      if (this.portrait) this.release()
      this.sound.pause(
        this.portrait || this.screen === 'pause' || (this.screen === 'audio' && this.back === 'pause'),
      )
      this.publish()
      if (this.portrait) return
      view.resize()
      if (this.screen !== 'title') view.draw(this.game, 0)
    }
    const down = (e: KeyboardEvent) => {
      if (this.portrait) return
      if (e.code === 'Escape') {
        if (['audio', 'archive', 'help'].includes(this.screen)) this.show(this.back)
        else if (!e.repeat) this.pause()
        return
      }
      if (!this.active) return
      if (!['Space', 'KeyE', 'Tab', 'KeyQ', 'KeyM'].includes(e.code)) return
      e.preventDefault()
      if (e.repeat) return
      if (e.code === 'Space') this.press()
      else if (e.code === 'KeyE') this.possess()
      else if (e.code === 'KeyM') this.mute()
      else {
        this.game.cycle()
        this.publish()
      }
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') this.release()
    }
    const blur = () => {
      if (this.active) this.pause()
    }
    const tap = (e: PointerEvent) => {
      if (e.button || !this.active) return
      const b = view.pick(this.game, e)
      if (b) {
        this.bufferedHop = 0
        this.game.hop(b)
        this.publish()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('resize', resize)
    document.addEventListener('fullscreenchange', resize)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', blur)
    canvas.addEventListener('pointerdown', tap)
    let id = 0,
      last = performance.now(),
      update = 0
    const frame = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      if (this.active) {
        const g = this.game
        this.bank += delta
        while (this.bank >= dt) {
          if (this.bufferedHop > 0) {
            this.bufferedHop -= dt
            if (g.target) {
              g.hop()
              this.bufferedHop = 0
            }
          }
          g.tick()
          this.bank -= dt
        }
        for (const event of g.events) {
          this.sound.cue(event.cue)

          if (event.cue === 'hop') {
            for (const k of g.seen)
              if (!this.book.seen.includes(k)) {
                this.book.seen.push(k)
                save(this.book)
              }
          }
          view.add(event)
        }
        g.events.length = 0
        this.sound.intensity(g)
        view.draw(g, delta)
        if (g.phase !== 'play') {
          if (g.phase !== 'select') {
            finish(this.book, g)
            save(this.book)
            this.sound.stop()
          }
          this.show(g.phase)
        } else if (now - update > 65) {
          update = now
          this.publish()
        }
      }
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('resize', resize)
      document.removeEventListener('fullscreenchange', resize)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', blur)
      canvas.removeEventListener('pointerdown', tap)
      this.sound.stop()
    }
  }
}
