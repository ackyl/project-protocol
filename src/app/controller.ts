import { dt } from '../game/content'
import { Run } from '../game/simulation'
import { Renderer } from '../render/renderer'
import { Sound } from '../audio/sound'
import { finish, read, save } from './storage'
export type Screen = 'title' | 'play' | 'pause' | 'select' | 'escape' | 'fail' | 'help' | 'audio' | 'archive'
export class Controller {
  book = read()
  sound = new Sound(this.book)
  screen: Screen = 'title'
  back: Screen = 'title'
  game = new Run(1)
  view!: Renderer
  previous = 0
  private bank = 0
  private freeze = 0
  publish = () => {}
  show(screen: Screen) {
    if (screen === 'audio' || screen === 'help' || screen === 'archive') this.back = this.screen
    this.screen = screen
    this.game.held = false
    this.sound.pause(screen === 'pause' || (this.back === 'pause' && screen === 'audio'))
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
    this.freeze = 0
    this.show('play')
    void this.sound.start()
  }
  pause = () => {
    if (this.screen === 'pause') this.show('play')
    else if (this.screen === 'play') this.show('pause')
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
    if (this.screen === 'play') {
      this.game.action()
      this.publish()
    }
  }
  release = () => {
    this.game.held = false
  }
  possess = () => {
    if (this.screen === 'play') {
      this.game.hop()
      this.publish()
    }
  }
  attach(canvas: HTMLCanvasElement) {
    const view = (this.view = new Renderer(canvas))
    const resize = () => {
      view.resize()
      if (this.screen !== 'title') view.draw(this.game, 0)
    }
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (['audio', 'archive', 'help'].includes(this.screen)) this.show(this.back)
        else if (!e.repeat) this.pause()
        return
      }
      if (this.screen !== 'play') return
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
      if (this.screen === 'play') this.pause()
    }
    const tap = (e: PointerEvent) => {
      if (e.button || this.screen !== 'play') return
      const b = view.pick(this.game, e)
      if (b) {
        this.game.hop(b)
        this.publish()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('resize', resize)
    window.addEventListener('blur', blur)
    document.addEventListener('visibilitychange', blur)
    canvas.addEventListener('pointerdown', tap)
    let id = 0,
      last = performance.now(),
      update = 0
    const frame = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      if (this.screen === 'play') {
        const g = this.game
        if (this.freeze > 0) this.freeze -= delta
        else this.bank += delta
        while (this.bank >= dt) {
          g.tick()
          this.bank -= dt
        }
        for (const event of g.events) {
          this.sound.cue(event.cue)
          if ((event.cue === 'smash' || event.cue === 'wreck') && Math.abs(g.player.x - event.x) < 180)
            this.freeze = 0.044
          if (event.cue === 'hop') {
            for (const k of g.seen)
              if (!this.book.seen.includes(k)) {
                this.book.seen.push(k)
                save(this.book)
              }
          }
          view.bursts.push({ ...event, age: 0 })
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
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', blur)
      canvas.removeEventListener('pointerdown', tap)
      this.sound.stop()
    }
  }
}
