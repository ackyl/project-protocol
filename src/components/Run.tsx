import { useEffect, useRef, useState } from 'react'
import { Context, tabs, type Popup, type Tab } from '../app/context'
import { cases, step, start, phase, stage, feeds, type Action } from '../game/engine'
import { restore, persist, append } from '../app/save'
import { sound, type Cue } from '../audio/sound'
import { Icon, num } from './Visual'
import { Operations } from './Operations'
import { Evidence, Archive, Report, Comms } from './Workspace'
const orientation = matchMedia('(orientation: portrait)')
import { Modal } from './Modal'
export function Run() {
  const [save, set] = useState(restore),
    { state: s, actions, volume } = save
  const c = cases[s.index]
  const [page, pageTo] = useState<Tab>(s.ending ? 'Report' : 'Operations'),
    [popup, open] = useState<Popup | null>(null)
  const [portrait, rotate] = useState(orientation.matches),
    [selection, select] = useState<string[]>([]),
    [cam, setCam] = useState(0),
    [wide, setWide] = useState(false),
    [saved, mark] = useState(true)
  const muted = volume.every((v) => v === 0)
  const beforeMute = useRef([36, 34, 54])
  function go(tab: Tab) {
    pageTo(tab)
    open(null)
    setWide(false)
    if (tab !== 'Evidence') select([])
  }
  function dispatch(a: Action, cue: Cue = 'click') {
    if (orientation.matches) return
    const next = step(s, a)
    if (next === s) return
    if (a.type === 'retry' || a.type === 'next') {
      setCam(0)
      select([])
    }
    if (a.type === 'send') {
      select([])
      if (feeds(next).length > feeds(s).length) setCam(feeds(next).length - 1)
      if (next.ending) go('Report')
    }
    sound.play(cue)
    set({ state: next, actions: append(actions, a), volume })
  }
  function adjust(v: number[]) {
    sound.mix(v)
    set({ ...save, volume: v })
  }
  useEffect(() => {
    mark(persist(actions, volume))
    sound.incident = s.index
    sound.severity = stage(s)
    sound.silent = s.ending === 'Collapse'
  }, [save])
  useEffect(() => {
    const resize = () => {
      rotate(orientation.matches)
      sound.pause(orientation.matches || document.hidden)
    }
    function key(e: KeyboardEvent) {
      if (orientation.matches || e.ctrlKey || e.metaKey || e.altKey) return
      sound.start(volume)
      if (popup || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      if (e.key === 'Escape') go('Operations')
      if (/^[1-5]$/.test(e.key)) {
        select([])
        go(tabs[+e.key - 1])
      }
    }
    orientation.addEventListener('change', resize)
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', resize)
    return () => {
      orientation.removeEventListener('change', resize)
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', resize)
    }
  }, [popup, volume])
  useEffect(() => {
    let id = 0,
      old: boolean[] | undefined
    function poll() {
      id = requestAnimationFrame(poll)
      const pad = navigator.getGamepads?.()[0]
      if (!pad || orientation.matches || document.hidden) {
        old = undefined
        return
      }
      const now = pad.buttons.map((b) => b.pressed)
      const previous = old ?? now
      const press = (i: number) => now[i] && !previous[i]
      old = now
      if (!now.some((_, i) => press(i))) return
      const scope = document.querySelector('dialog[open],.enlarged') ?? document
      const list = [...scope.querySelectorAll<HTMLElement>('button,summary,input[type="range"]')].filter(
        (b) => !b.matches(':disabled') && b.offsetWidth,
      )
      const pos = list.indexOf(document.activeElement as HTMLElement)
      if (list[pos] instanceof HTMLInputElement && (press(14) || press(15))) {
        const slider = list[pos] as HTMLInputElement
        slider.stepUp(press(14) ? -5 : 5)
        slider.dispatchEvent(new Event('input', { bubbles: true }))
        return
      }
      if (press(12) || press(14)) list[(pos - 1 + list.length) % list.length]?.focus()
      if (press(13) || press(15)) list[(pos + 1) % list.length]?.focus()
      if (press(0)) list[Math.max(0, pos)]?.click()
      if (press(1)) {
        if (popup) open(null)
        else go('Operations')
      }
    }
    poll()
    return () => cancelAnimationFrame(id)
  }, [popup])
  if (portrait)
    return (
      <div className="rotate">
        <img src="/sigil.svg" alt="" />
        <h2>Rotate to landscape</h2>
        <p>Your investigation is paused.</p>
      </div>
    )
  return (
    <Context.Provider value={{ s, c, dispatch, open, go, selection, select }}>
      <div
        className={'console case' + s.index + (s.progress >= 85 ? ' crisis' : '')}
        onPointerDownCapture={() => {
          if (!orientation.matches) sound.start(volume)
        }}
        onClickCapture={(e) => {
          if (orientation.matches) {
            e.stopPropagation()
            return
          }
          sound.start(volume)
          if ((e.target as HTMLElement).closest('button')) sound.play('click')
        }}
      >
        <header>
          <div className="bar">
            <div className="brand">
              <img src="/sigil.svg" alt="" />
              Project Adam
            </div>
            <nav>
              {tabs.map((t) => (
                <button
                  key={t}
                  aria-current={page === t ? 'page' : undefined}
                  onClick={() => {
                    select([])
                    go(t)
                  }}
                >
                  <Icon name={t} />
                  <span>{t}</span>
                  {t === 'Evidence' && !!s.found.length && <small>{s.found.length}</small>}
                </button>
              ))}
            </nav>
            <div className="tools">
              <button
                aria-label={muted ? 'Unmute' : 'Mute'}
                onClick={() => {
                  if (!muted) beforeMute.current = volume
                  adjust(muted ? beforeMute.current : [0, 0, 0])
                }}
              >
                <Icon name={muted ? 'mute' : 'sound'} />
              </button>
              <button aria-label="Settings" onClick={() => open({ kind: 'settings' })}>
                <Icon name="settings" />
              </button>
            </div>
          </div>
        </header>
        <main>
          <div className="incident">
            <div>
              <small>
                Case {num(s.index + 1)} <b>/</b> {c.place}
              </small>
              <h1>{c.title}</h1>
            </div>
            <button className="bloom" onClick={() => open({ kind: 'guide' })}>
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => (
                  <path
                    key={i}
                    transform={'rotate(' + i * 45 + ' 24 24)'}
                    d="M24 24Q13 15 24 2Q35 15 24 24Z"
                  />
                ))}
              </svg>
              <span>
                <small>
                  {phase(s)} {stage(s) === 0 && !s.ending ? 'expansion' : ''}{' '}
                  <strong>{num(s.progress)}%</strong>
                </small>
                <i>
                  <b style={{ width: s.progress + '%' }} />
                </i>
              </span>
            </button>
          </div>
          {page === 'Operations' ? (
            <Operations cam={cam} setCam={setCam} wide={wide} setWide={setWide} />
          ) : page === 'Evidence' ? (
            <Evidence />
          ) : page === 'Comms' ? (
            <Comms />
          ) : page === 'Archive' ? (
            <Archive />
          ) : (
            <Report />
          )}
        </main>
        <footer>
          <div>
            <small>
              <i className="dot" />
              Operator 16 <b>/</b> {s.ending ? 'Standby' : 'Connected'}
            </small>
            <span className="rule" />
            <small>
              {saved ? 'Autosave on' : 'Save unavailable'} <b>/</b> {c.date}
            </small>
          </div>
        </footer>
        {popup && (
          <Modal
            popup={popup}
            volume={volume}
            adjust={adjust}
            reset={() => {
              set({ state: start(), volume, actions: [] })
              setCam(0)
            }}
          />
        )}
      </div>
    </Context.Provider>
  )
}
