import { useEffect, useReducer, useRef, useState } from 'react'
import { art, Atmosphere, Logo } from '../render/Art'
import { fill, fit, sideways, watchScreen } from '../app/screen'
import { keep, levels, load, read, save } from '../app/storage'
import { weather } from '../game/notes'
import { atlas, truth } from '../game/sky'
import { begin, dialogue, homecoming, outcome, past, visit, visitor, type Action, type Game } from '../game/visit'
import type { Person } from '../game/people'
import { Sound } from '../audio/sound'
import { Chart } from './Chart'
import { Gate } from './Gate'
import { Guide } from './Guide'
import { Pack } from './Pack'
import { Journal } from './Journal'

// On the title page the button itself fills the screen, so only a phone held upright is stopped there.
const barred = (inside: boolean) => !sideways() || fit() === 'install' || (inside && fit() === 'ask')
type Panel = 'journal' | 'letter' | 'sound' | 'restart' | 'guide'
function SoundIcon({ off }: { off: boolean }) {
  return <svg viewBox="0 0 18 16" aria-hidden shapeRendering="crispEdges" fill="currentColor"><path d="M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1Z" /><path d={off ? 'M11 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2Z' : 'M11 5h1v1h1v4h-1v1h-1z M13 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1Z'} /></svg>
}
export function Run() {
  const [saved] = useState(load)
  const [g, dispatch] = useReducer(visit, null, (): Game => saved ?? begin())
  const [inside, enter] = useState(false)
  const [panel, open] = useState<Panel | null>(null)
  const [audio] = useState(() => new Sound())
  const [vol, setVol] = useState<number[]>(levels)
  const within = useRef(false)
  const pause = () => barred(within.current) || document.hidden
  const [gated, gate] = useState(() => barred(false))
  const [blocked, block] = useState(pause)
  const [need, wants] = useState(fit)
  const [temporary, warn] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const v = visitor(g), stage = inside ? g.stage : 'title'
  const title = stage === 'title', meet = stage === 'meet', home = stage === 'home', closing = stage === 'closing', end = stage === 'end'
  const shop = meet || home, departure = stage === 'depart', framed = title || shop || departure || closing || end
  const begun = g.plans.length > 0 || g.stage !== 'meet' || g.line > 0

  useEffect(() => {
    const change = () => { gate(barred(within.current)); wants(fit()); block(pause()); audio.pause(pause()) }
    const stop = watchScreen(change)
    return () => { stop(); audio.close() }
  }, [audio])
  useEffect(() => {
    if (panel && !blocked) {
      dialog.current?.showModal()
      dialog.current?.querySelector<HTMLElement>('.guide .primary')?.focus()
    } else dialog.current?.close()
  }, [panel, blocked])
  useEffect(() => { if (inside) warn(!keep(g)) }, [g, inside])

  function send(a: Action) {
    if (pause() || panel) return
    const after = visit(g, a)
    if (after === g) { if (a.type === 'pack') audio.play('thud'); return }
    if (a.type === 'plot') audio.plot(after.route.length)
    else if (a.type === 'forecast') audio.play('tick')
    else if (after.stage !== g.stage) audio.play(after.stage === 'depart' || after.stage === 'closing' ? 'call' : after.stage === 'meet' ? 'chime' : after.stage === 'review' && outcome(after)?.finds.length ? 'find' : 'paper')
    else audio.play(a.type === 'pack' ? 'brass' : 'tap')
    dispatch(a)
  }
  function show(p: Panel | null) {
    if (pause()) return
    if (panel === 'guide') save('intro', true)
    open(p); audio.play('paper')
  }
  function adjust(values: number[]) { setVol(values); audio.set(values); save('audio', values) }
  async function start(fresh: boolean) {
    if (pause()) return
    if (fit() === 'ask') { await fill(); if (pause()) return }
    // Anyone new gets the introduction once.
    open(!begun && !fresh && !read('intro') ? 'guide' : null)
    if (fresh) dispatch({ type: 'restart' })
    within.current = true
    enter(true)
    audio.play('chime')
  }

  const o = outcome(g), news = home && o ? v.tell(o, past(g.plans)) : undefined
  const lines = meet || closing || (home && news?.how === 'person') ? dialogue(g) : []
  const waiting = home && g.line < 0
  const [speaker, text] = lines[Math.max(0, g.line)] ?? []
  const last = g.line >= lines.length - 1
  // Whoever is across the counter keeps the look from the last thing they said.
  const guest: Person = v.id === 'stairs' ? 'Ernie' : v.who.name
  const mood = lines.slice(0, Math.max(0, g.line) + 1).filter(l => l[0] === guest).pop()?.[2]
  const day = home ? homecoming(g) : v.start, sky = weather(truth, day)
  const kept = Object.values(past(g.plans).results).filter(r => r.id !== 'stairs' && (r.grade === 'kept' || r.grade === 'done')).length
  const farewell = v.id === 'note' ? 'scenes/departure' : 'farewell'

  return <>
    <main inert={blocked} onPointerDownCapture={() => { if (!pause()) audio.unlock(vol) }} onKeyDownCapture={e => {
      if (pause() || !inside) return
      audio.unlock(vol)
      if (panel) return
      const arrow = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (e.key === 'Escape') send({ type: 'back' })
      if (arrow && (stage === 'map' || stage === 'review')) send({ type: 'forecast', day: g.day + arrow })
      if (arrow && lines.length && !waiting) send({ type: arrow > 0 ? 'next' : 'back' })
    }}>
      <div key={stage + (stage === 'meet' ? g.visit : '')} className={'stage ' + (shop ? 'shop' : stage) + (shop && sky.name !== 'Fair skies' ? ' grey' : '') + (shop && day > 36 ? ' season' : '')}>
        {framed && <img alt="" className="background" src={art(title ? 'title' : departure ? farewell : closing || end ? 'scenes/star' : day > 5 ? 'shop-after' : 'shop')} />}
        {title && <><Atmosphere sky /><div className="welcome"><Logo />
          <button className="primary enter" onClick={() => start(false)}><span>✦</span> {need === 'ask' ? 'Play full screen' : begun ? 'Back to the shop' : 'Enter shop'} <span>✦</span></button>
          <div className="welcome-links"><button className="plain" onClick={() => show('guide')}>How to play</button>
            {begun && <button className="plain" onClick={() => show('restart')}>Start again from Day 1</button>}</div></div></>}
        {shop && <>
          <div className="lamp-glow" />
          <div className="date"><span>{sky.name === 'Fair skies' ? '☀' : '☁'}</span> Day {day} &nbsp;·&nbsp; {sky.name}</div>
          {(meet || news?.how === 'person') && !waiting && <div className="visitor"><img src={art('people/' + guest.toLowerCase() + (mood ? '-alt' : ''))} alt={guest} /></div>}
          <Atmosphere />
        </>}
        {(closing || end || departure) && <Atmosphere sky />}
        {(meet || closing || (home && news?.how === 'person' && !waiting)) && <section className="speech frame">
          <div className="name">{speaker}</div>
          <p aria-live="polite">{text}</p>
          <div className="speak-buttons">
            {g.line > 0 && <button className="previous" aria-label="Previous line" onClick={() => send({ type: 'back' })}>‹</button>}
            <button className="primary" onClick={() => send({ type: 'next' })}>{!last ? 'Next' : meet ? 'Open chart' : closing ? 'Stay a while' : 'Sky chart'} ›</button></div>
        </section>}
        {waiting && <section className="frame mail"><img alt="" src={art('items/map')} />
          <div><h2>No word from {v.who.name}</h2><p>Last seen aboard {lastSeen(g)}. I’ve left the lamp in the window.</p></div>
          <button className="primary" onClick={() => send({ type: 'next' })}>Wait ›</button></section>}
        {home && !waiting && news?.how === 'post' && <section className="frame mail">
          <img alt="" src={art('items/letter')} />
          <div><h2>Post from {v.who.name}</h2><p>{temporary ? 'Saved for this visit only.' : o!.finds.length ? 'And something for the chart.' : 'The stamp’s on upside down.'}</p></div>
          <button className="primary" onClick={() => show('letter')}>Read letter</button>
          <button className="plain" onClick={() => send({ type: 'next' })}>Sky chart</button>
        </section>}
        {(stage === 'map' || stage === 'review') && <Chart key={g.visit + stage} g={g} send={send} refuse={() => audio.play('thud')} />}
        {(stage === 'pack' || stage === 'confirm') && <Pack g={g} send={send} />}
        {departure && <><section className="frame mail"><img alt="" src={art('items/bag')} /><div><h2>{v.who.name} sets off</h2><p className="quote">{v.send}</p></div><button className="primary" onClick={() => send({ type: 'next' })}>Mind the shop ›</button></section></>}
        {end && <section className="paper finale"><div className="eyebrow">Skydrifters &nbsp; ◆ &nbsp; End of the first chapter</div>
          <h2>The rig under the stairs</h2>
          <p>Six people went out on lines you drew. {kept === 6 ? 'All six found what they went for.' : kept ? `${words[kept]} found what they went for.` : 'None of them found quite what they went for. All of them came back in for a bun.'} The seventh line is pinned above the till, and it hasn’t got a name on it yet.</p>
          <div><button className="primary" onClick={() => show('journal')}>Read the journal</button><button className="plain" onClick={() => send({ type: 'replan' })}>Redraw it</button><button className="plain" onClick={() => show('restart')}>Start again from Day 1</button></div>
        </section>}
      </div>
      {framed && <div className="tools">
        {(shop || end) && <button className="journal-link" onClick={() => show('journal')}><img alt="" src={art('items/journal')} />Journal</button>}
        {shop && <button className="help" aria-label="How to play" onClick={() => show('guide')}>?</button>}
        <button className="sound" aria-label="Sound settings" onClick={() => show('sound')}><SoundIcon off={!vol.some(Boolean)} /></button>
      </div>}
      {(stage === 'map' || stage === 'pack') && <button className="help corner" aria-label="How to play" onClick={() => show('guide')}>?</button>}
      <dialog ref={dialog} aria-label={panel === 'guide' ? 'How to play' : panel === 'sound' ? 'Sound settings' : panel === 'letter' ? 'Letter' : panel === 'restart' ? 'Start again' : 'Visitor journal'} onCancel={e => { e.preventDefault(); show(null) }}>
        {panel === 'sound' ? <section className="paper settings"><h2>Sound</h2>
          {['Music & wind', 'Effects'].map((name, i) => <label key={i}>{name} <input type="range" value={vol[i]} onChange={e => { const next = vol.slice(); next[i] = +e.target.value; adjust(next) }} /></label>)}
          <button className="primary" onClick={() => adjust(vol.some(Boolean) ? [0, 0] : [50, 65])}>{vol.some(Boolean) ? 'Mute all' : 'Restore sound'}</button>
        </section> : panel === 'restart' ? <section className="paper settings"><h2>Start again?</h2><p>This clears the journal and the chart back to Day 1.</p>
          <button className="primary" onClick={() => start(true)}>Clear it all</button><button className="primary" onClick={() => show(null)}>Keep my journal</button></section>
          : panel === 'letter' && news?.letter ? <section className="paper letter"><article tabIndex={0}>{news.letter.map((p, i) => <p key={i}>{p}</p>)}{!news.letter.includes('L.') && <h3>{v.who.name}</h3>}</article>{news.keepsake && <p className="enclosed">Enclosed: {news.keepsake.toLowerCase()}.</p>}</section>
          : panel === 'guide' ? <Guide from={stage === 'map' ? 1 : stage === 'pack' ? 2 : 0} done={() => show(null)} turn={() => audio.play('paper')} />
          : panel && <Journal g={g} />}
        <button aria-label="Close" className="close" onClick={() => show(null)}>×</button>
      </dialog>
    </main>
    {gated && <Gate need={need} begun={inside || begun} />}
  </>
}
const lastSeen = (g: Game) => atlas[outcome(g)!.trace.steps[outcome(g)!.trace.steps.length - 1].id].name
const words = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']
