import type { Controller } from './controller'
// Standard mapping. A uses the body, X, B and the right bumper possess, Y and
// the left bumper cycle, Start pauses. The D-pad walks menu buttons.
export class Pad {
  private held = new Set<number>()
  private since = 0
  private screen = ''
  poll(app: Controller, now: number) {
    const pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === 'standard')
    if (app.screen !== this.screen) {
      this.screen = app.screen
      this.since = now
    }
    if (!pad) {
      if (this.held.has(0)) app.release()
      this.held.clear()
      return
    }
    pad.buttons.forEach((button, i) => {
      if (button.pressed === this.held.has(i)) return
      if (button.pressed) {
        this.held.add(i)
        this.press(app, i, now)
      } else {
        this.held.delete(i)
        if (i === 0) app.release()
      }
    })
  }
  private press(app: Controller, i: number, now: number) {
    if (i === 9) return app.pause()
    if (app.active) {
      if (i === 0) app.press()
      else if (i === 2 || i === 1 || i === 5) app.possess()
      else if (i === 3 || i === 4) app.cycle()
      return
    }
    // Ignore buttons still being mashed when a run ends.
    if (now - this.since < 450) return
    const items = [...document.querySelectorAll<HTMLElement>('nav button, .panel button, .panel input')]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const step = i === 12 || i === 14 ? -1 : i === 13 || i === 15 ? 1 : 0
    const slider = document.activeElement
    if (step && i > 13 && slider instanceof HTMLInputElement && items[at] === slider) {
      // Left and right move a focused slider. The event lets React see the change.
      if (step > 0) slider.stepUp(5)
      else slider.stepDown(5)
      slider.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }
    if (step) {
      const next = at < 0 ? 0 : (at + step + items.length) % items.length
      items[next]?.focus({ focusVisible: true } as FocusOptions)
    } else if (i === 0) (items[at] ?? items.find((b) => b.classList.contains('primary')) ?? items[0])?.click()
    else if (i === 1) items.find((b) => b.classList.contains('return'))?.click()
  }
}
