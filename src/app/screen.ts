// Phones play full screen and sideways. Browsers differ a lot in how much of that a page can ask for.
type Rooted = HTMLElement & { webkitRequestFullscreen?: () => void }
type Doc = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean }
type Turn = ScreenOrientation & { lock?: (way: string) => Promise<void> }
const page = document as Doc, root = document.documentElement as Rooted
const portrait = matchMedia('(orientation: portrait)'), touch = matchMedia('(pointer: coarse)')
const app = matchMedia('(display-mode: fullscreen), (display-mode: standalone)')
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const able = (page.fullscreenEnabled ?? page.webkitFullscreenEnabled) === true && !!(root.requestFullscreen ?? root.webkitRequestFullscreen)
let waived = false
const listeners = new Set<() => void>()
const changed = () => listeners.forEach(f => f())

export const sideways = () => !portrait.matches
// ask: a tap can fill the screen. install: only the home screen can. fine: nothing to do.
export type Fit = 'ask' | 'install' | 'fine'
export function fit(): Fit {
  if (!touch.matches || waived || app.matches || (navigator as { standalone?: boolean }).standalone || page.fullscreenElement || page.webkitFullscreenElement) return 'fine'
  return able ? 'ask' : apple ? 'install' : 'fine'
}
// Must run from a tap. A browser that refuses is taken at its word, so nobody is locked out.
export async function fill() {
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' })
    else root.webkitRequestFullscreen!()
    await (screen.orientation as Turn | undefined)?.lock?.('landscape').catch(() => {})
  } catch { waive() }
}
export function waive() { waived = true; changed() }
export function watchScreen(f: () => void) {
  listeners.add(f)
  for (const m of [portrait, touch, app]) m.addEventListener('change', f)
  for (const e of ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange']) document.addEventListener(e, f)
  return () => {
    listeners.delete(f)
    for (const m of [portrait, touch, app]) m.removeEventListener('change', f)
    for (const e of ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange']) document.removeEventListener(e, f)
  }
}
