import { dt, type Mod } from '../game/content'
import { Run, type Cue } from '../game/simulation'
import { Renderer } from '../render/renderer'
import { Sound } from '../audio/sound'
import { earned, type FeatName } from './feats'
import { finish, paces, read, save } from './storage'
import { Pad } from './gamepad'
import { Ghost, loadTapes, record, saveTapes, shelve, type Tape } from './ghost'
import { dailySeed, parseCode, routeLink, today } from './routes'
import { drill, drillSeed } from './drill'
const buzz: Partial<Record<Cue, number | number[]>> = {
  hop: 8,
  payback: 16,
  blast: 28,
  crush: 34,
  seize: 14,
  hijack: 22,
  contract: [12, 40, 12],
  wreck: [45, 30, 70],
}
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
  private pad = new Pad()
  private shown = 0
  private bank = 0
  private bufferedHop = 0
  publish = () => {}
  show(screen: Screen) {
    if (screen === 'audio' || screen === 'help' || screen === 'archive') this.back = this.screen
    this.bufferedHop = 0
    this.shown = performance.now()
    this.screen = screen
    this.game.held = false
    this.sound.pause(this.portrait || screen === 'pause' || (this.back === 'pause' && screen === 'audio'))
    this.publish()
  }
  // A route opened from a shared link, and the date when playing the daily.
  shared = parseCode(location.hash)
  day?: string
  copied = false
  // The best recorded run of the current route, and the one being recorded.
  private tapes = loadTapes()
  private tape: Tape = { seed: 0, score: 0, data: [] }
  ghost?: Ghost
  // Feats earned by the run on the results sheet.
  fresh: FeatName[] = []
  // True once any part of this run was played below full speed.
  assisted = false
  startDaily() {
    const day = today()
    this.start(dailySeed(day), day)
  }
  async copyLink() {
    try {
      await navigator.clipboard.writeText(routeLink(this.game.seed))
      this.copied = true
      this.publish()
    } catch {
      /* The route code stays visible on the results sheet. */
    }
  }
  start(seed = 1 + Math.floor(Math.random() * 0xffffff), day?: string) {
    const practice = import.meta.env.DEV ? new URLSearchParams(location.search).get('drill') : null
    if (practice) seed = drillSeed(practice) ?? seed
    this.sound.stop()
    this.day = day
    this.copied = false
    this.assisted = false
    this.fresh = []
    this.previous = this.book.best
    this.game = new Run(seed)
    if (practice) {
      drill(this.game, practice)
      this.assisted = true
    }
    this.tape = { seed, score: 0, data: [] }
    const best = this.tapes.find((t) => t.seed === seed)
    this.ghost = best && new Ghost(best)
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
  changePace() {
    this.book.pace = paces[(paces.indexOf(this.book.pace) + 1) % paces.length]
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
  cycle() {
    this.game.cycle()
    this.publish()
  }
  replay = () => this.start(this.game.seed, this.day)
  // Single-key menu actions. A short guard absorbs keys mashed during a crash.
  private shortcut(code: string) {
    if (performance.now() - this.shown < 300) return
    const { screen, game } = this
    if (screen === 'select' && /^(Digit|Numpad)[123]$/.test(code)) {
      const mod = game.offers[Number(code.slice(-1)) - 1]
      if (mod) this.choose(mod)
    } else if (screen === 'fail' || screen === 'escape' || screen === 'pause') {
      if (code === 'KeyR') this.replay()
      else if (code === 'KeyN' && screen !== 'pause') this.start()
    }
  }
  possess = () => {
    if (this.active) {
      if (this.game.focus) this.game.possess()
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
      if (!this.active) {
        if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) this.shortcut(e.code)
        return
      }
      if (!['Space', 'KeyE', 'Tab', 'KeyQ', 'KeyM'].includes(e.code)) return
      e.preventDefault()
      if (e.repeat) return
      if (e.code === 'Space') this.press()
      else if (e.code === 'KeyE') this.possess()
      else if (e.code === 'KeyM') this.mute()
      else this.cycle()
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
        this.game.possess(b)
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
    // A long press on the thrust button must not open a menu.
    const menu = (e: Event) => {
      if (this.active) e.preventDefault()
    }
    window.addEventListener('contextmenu', menu)
    const coarse = matchMedia('(pointer: coarse)').matches
    let id = 0,
      last = performance.now(),
      update = 0
    const frame = (now: number) => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!this.portrait) this.pad.poll(this, now)
      if (this.active) {
        const g = this.game,
          pace = this.book.pace
        this.bank += delta * pace
        if (pace < 1) this.assisted = true
        while (this.bank >= dt) {
          if (this.bufferedHop > 0) {
            this.bufferedHop -= dt
            if (g.focus) {
              g.possess()
              this.bufferedHop = 0
            }
          }
          g.tick()
          record(this.tape, g)
          this.bank -= dt
        }
        for (const event of g.events) {
          this.sound.cue(event, g)
          const pattern = buzz[event.cue]
          if (pattern && this.book.haptics && coarse) navigator.vibrate?.(pattern)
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
        view.draw(g, delta * pace, this.book.ghosts ? this.ghost?.shade(g) : undefined)
        if (g.phase !== 'play') {
          if (g.phase !== 'select') {
            finish(this.book, g, this.day, this.assisted)
            const context = { day: this.day, rival: this.ghost?.tape.score }
            this.fresh = earned(g, context, this.assisted, this.book.feats)
            this.book.feats.push(...this.fresh)
            save(this.book)
            if (!this.assisted) {
              this.tape.score = Math.floor(g.score)
              this.tapes = shelve(this.tapes, this.tape)
              saveTapes(this.tapes)
            }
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
      window.removeEventListener('contextmenu', menu)
      window.removeEventListener('resize', resize)
      document.removeEventListener('fullscreenchange', resize)
      window.removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', blur)
      canvas.removeEventListener('pointerdown', tap)
      this.sound.stop()
    }
  }
}
