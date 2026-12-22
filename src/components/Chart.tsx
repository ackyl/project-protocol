import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { airLine, chart, flight, fresh, week } from '../game/config'
import { supply, weigh, type Kit } from '../game/kit'
import { howFar, note, warnings, weather } from '../game/notes'
import { atlas, currents, places, reachOutline, truth, type Place, type Point, type Sky } from '../game/sky'
import { bestReach, broken, canPlot, hop, lastStop, needs, open, type Stop } from '../game/route'
import { chartNow, outcome, preview, stamina, visitor, type Action, type Game } from '../game/visit'
import { visitors } from '../game/visitors'
import { art } from '../render/Art'

export type Props = { g: Game; send: (a: Action) => void }
const px = (p: Point) => [p.x * 4.8, p.y * 3] as const
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches
const at = (p: Point) => ({ left: p.x + '%', top: p.y + '%' })
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

// Where a traveler goes between two stops: along with the Titan, then across.
function track(sky: Sky, from: Stop, to: Stop): Point[] {
  const out: Point[] = []
  for (let d = from.day; d < to.day; d++) out.push(sky.body(from.id, d))
  return [...out, sky.body(to.id, to.day)]
}

interface Ink {
  sky: Sky
  day: number
  route: Stop[]
  ringed: Place[] // bodies whose forecast could drift
  wings?: Point[]
  rigged?: Point[]
  furthest?: Point[]
  hint?: { a: Point; b: Point; color: string }
  ghost?: Point[] // the next few days of a Titan's path
  walked?: Point[] // where they really went
  drag: { current: Point | null }
  origin?: Point
}
function Currents(ink: Ink) {
  const ref = useRef<HTMLCanvasElement>(null), latest = useRef(ink), shown = useRef(ink.day), drawn = useRef({ route: ink.route, t: 0 })
  latest.current = ink
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    let t = 0
    const line = (points: Point[], close = false) => {
      c.beginPath()
      points.forEach((p, i) => (i ? c.lineTo(...px(p)) : c.moveTo(...px(p))))
      if (close) c.closePath()
    }
    const ring = (p: Point, r: number) => {
      c.beginPath()
      c.ellipse(...px(p), (r / chart.w) * 480, (r / chart.h) * 300, 0, 0, Math.PI * 2)
    }
    function draw() {
      if (document.hidden || matchMedia('(orientation:portrait)').matches) return
      const s = latest.current, calm = still(), { sky } = s
      const gap = s.day - shown.current
      shown.current = calm || Math.abs(gap) < 0.07 ? s.day : shown.current + Math.sign(gap) * Math.max(0.07, Math.abs(gap) / 9)
      const lo = Math.floor(shown.current), hi = Math.ceil(shown.current), f = shown.current - lo
      const now = <T extends Point>(get: (d: number) => T | null): T | null => {
        const a = get(lo), b = get(hi)
        return a && b ? { ...b, ...mix(a, b, f) } : f < 0.5 ? a : b
      }
      c.clearRect(0, 0, 480, 300)
      // Thin air
      const line30 = airLine * 3
      c.fillStyle = '#5c8fa31f'
      c.fillRect(6, 5, 468, line30 - 5)
      c.fillStyle = '#4a7f94'
      for (let x = 8; x < 472; x += 8) c.fillRect(x, line30, 4, 1)
      // Reach
      if (s.wings) {
        line(s.wings, true)
        c.fillStyle = '#2f756326'; c.fill()
        c.strokeStyle = '#2b6a5b'; c.lineWidth = 1.5; c.stroke()
      }
      if (s.rigged) { line(s.rigged, true); c.setLineDash([5, 4]); c.strokeStyle = '#a8641fcc'; c.lineWidth = 1.2; c.stroke() }
      if (s.furthest) { line(s.furthest, true); c.setLineDash([1, 5]); c.strokeStyle = '#a8641f99'; c.lineWidth = 1.2; c.stroke() }
      c.setLineDash([])
      // Wind
      for (const id of ['trade', 'upper'] as const) {
        if (id === 'upper' && !sky.marked('upper')) continue
        const w = id === 'trade' ? sky.wind(s.day) : { dir: 1, guess: false }, path = currents[id]
        c.globalAlpha = w.guess ? 0.4 : 1
        c.strokeStyle = '#457e7988'; c.lineWidth = 1
        for (const off of [-1.7, 0, 1.7]) { line(path.map(p => ({ x: p.x, y: p.y + off }))); if (w.guess) c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]) }
        c.fillStyle = '#33686a'
        for (let j = 0; j < 7; j++) {
          let k = (t * 0.05 + j / 7) % 1
          if (w.dir < 0) k = 1 - k
          const i = Math.min(path.length - 2, Math.floor(k * (path.length - 1))), [x, y] = px(mix(path[i], path[i + 1], k * (path.length - 1) - i))
          for (let n = -3; n <= 3; n++) c.fillRect(Math.round(x - Math.abs(n) * w.dir), Math.round(y + n), 2, 1)
        }
        c.globalAlpha = 1
      }
      // Weather and birds
      const storm = now(sky.storm)
      if (storm) {
        ring(storm, storm.r); c.fillStyle = '#34436233'; c.fill(); c.strokeStyle = '#344362'; c.lineWidth = 1; c.stroke()
        if (storm.spread > 0.5) { ring(storm, storm.r + storm.spread); c.setLineDash([2, 4]); c.strokeStyle = '#34436288'; c.stroke(); c.setLineDash([]) }
      }
      const birds = now(sky.hawks)!
      ring(birds, birds.r); c.fillStyle = '#ac533a1c'; c.fill(); c.setLineDash([3, 3]); c.strokeStyle = '#ac533a'; c.lineWidth = 1; c.stroke(); c.setLineDash([])
      // How far each Titan might have strayed
      for (const id of s.ringed) {
        const p = now(d => sky.body(id, d))!
        if (p.spread < 0.6) continue
        ring(p, p.spread); c.setLineDash([2, 3]); c.strokeStyle = '#6f4a86'; c.lineWidth = 1; c.stroke(); c.setLineDash([])
      }
      if (s.ghost) {
        line(s.ghost); c.setLineDash([1, 4]); c.strokeStyle = '#4d5f8f'; c.lineWidth = 1.5; c.stroke(); c.setLineDash([])
        c.fillStyle = '#4d5f8f'
        for (const p of s.ghost) { const [x, y] = px(p); c.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4) }
      }
      // The route, drawn stop by stop
      if (drawn.current.route !== s.route) drawn.current = { route: s.route, t: 0 }
      drawn.current.t += 0.09
      const plan = s.walked ? '#a6342366' : '#a63423'
      for (let i = 1; i < s.route.length; i++) {
        const path = track(sky, s.route[i - 1], s.route[i])
        const grow = i === s.route.length - 1 && !calm ? Math.min(1, drawn.current.t) : 1
        const end = path.length - 1
        path[end] = mix(path[end - 1] ?? path[0], path[end], grow)
        line(path); c.lineJoin = 'round'
        if (!s.walked) { c.lineWidth = 4; c.strokeStyle = '#fff1c1'; c.stroke() }
        c.setLineDash([6, 3]); c.lineWidth = 2.5; c.strokeStyle = plan; c.stroke(); c.setLineDash([])
      }
      if (s.walked && s.walked.length > 1) {
        line(s.walked); c.lineWidth = 4.5; c.strokeStyle = '#fff1c1'; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#1f6a62'; c.stroke()
      }
      const loose = s.drag.current && s.origin ? { a: s.origin, b: s.drag.current, color: '#a63423' } : null
      for (const h of [s.hint, loose]) if (h) {
        line([h.a, h.b]); c.lineWidth = 3.5; c.strokeStyle = '#fff1c1cc'; c.stroke()
        c.setLineDash([3, 3]); c.lineDashOffset = -t * 6; c.lineWidth = 2; c.strokeStyle = h.color; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0
      }
      if (!calm) t += 0.05
    }
    draw()
    const timer = setInterval(draw, 40)
    return () => clearInterval(timer)
  }, [])
  return <canvas className="currents" ref={ref} width={480} height={300} />
}

// Consecutive nights in one place read as a single line.
function stays(route: Stop[]) {
  const out: { id: Place; from: number; to: number; index: number }[] = []
  route.forEach((s, index) => {
    const last = out[out.length - 1]
    if (last?.id === s.id) last.to = s.day
    else out.push({ id: s.id, from: s.day, to: s.day, index })
  })
  return out
}
export const calendar = (day: number, start: number) => (day === start ? 'Today' : `Day ${day}`)
export function Wear({ strain, stamina }: { strain: number; stamina: number }) {
  const word = strain === 0 ? 'Rested' : strain <= fresh ? 'A little worn' : strain < stamina ? 'Worn down' : 'Spent'
  return <span className={'wear' + (strain > fresh ? ' over' : '')}>{word} <i>{'◆'.repeat(Math.min(strain, stamina))}{'◇'.repeat(Math.max(0, stamina - strain))}</i></span>
}
export function Asks({ g, kit }: { g: Game; kit?: Kit }) {
  const v = visitor(g), { sky } = chartNow(g), list = needs(sky, v.who, g.route)
  const sum = weigh(kit ?? list.filter(n => n.sure).flatMap(n => Array(n.count).fill(n.id)), v.who)
  return <div className="asks">
    <div>{list.map(n => <span key={n.id} className={n.sure ? '' : 'perhaps'} title={`${supply(n.id).name}. ${n.why}`}><img src={art('items/' + n.id)} alt={supply(n.id).name} />{n.count > 1 && <b>{n.count}</b>}</span>)}</div>
    <small className={sum.over ? 'over' : ''}>{`${sum.mass} of ${v.who.capacity} kg\n${sum.cost} of ${v.who.budget} cr`}</small>
  </div>
}

export function Chart({ g, send, refuse }: Props & { refuse: () => void }) {
  const v = visitor(g), review = g.stage === 'review'
  const known = useMemo(() => chartNow(g), [g.plans, g.visit])
  const past = review ? outcome(g) : undefined
  const sky = useMemo<Sky>(() => (review ? { ...truth, marked: known.sky.marked } : known.sky), [review, known])
  const [hover, setHover] = useState<Place | null>(null)
  const [shake, setShake] = useState<Place | null>(null)
  const drag = useRef<Point | null>(null), press = useRef<{ x: number; y: number } | null>(null), sheet = useRef<HTMLDivElement>(null)
  const { route, day } = g
  const last = lastStop(route)
  const plotting = !review && day > last.day && open(sky, last.id, day - 1)
  const origin = plotting ? sky.body(last.id, day - 1) : undefined
  const reach = useMemo(() => origin && {
    wings: reachOutline(sky, origin, v.who.wings, day),
    rigged: reachOutline(sky, origin, v.who.wings + flight.rig, day),
    furthest: reachOutline(sky, origin, bestReach(v.who), day),
  }, [sky, route, day, plotting])
  const shown = places.filter(id => sky.marked(id) && sky.body(id, day).phase !== 'gone')
  const verdict = (id: Place) => canPlot(sky, v.who, v.start, route, id, day)
  const focus = hover && shown.includes(hover) ? hover : null
  const seen = focus && !review ? verdict(focus) : null
  const color = (n: number) => (n <= v.who.wings ? '#2b6a5b' : n <= bestReach(v.who) ? '#b0641b' : '#8d8073')
  const plan = useMemo(() => (review ? null : preview(g)), [g])
  const fault = review ? '' : broken(sky, v.who, v.start, route)
  const wx = weather(sky, day)
  const steps = past?.trace.steps ?? []
  const walked = past ? [sky.body('home', v.start), ...steps.flatMap(s => (s.hop ? [s.hop.a, s.at] : [s.at]))] : undefined
  const ghost = focus && atlas[focus].kind === 'titan' ? Array.from({ length: v.start + week - day }, (_, i) => day + i).filter(d => open(sky, focus, d)).map(d => sky.body(focus, d)) : undefined

  function choose(id: Place) {
    if (review) return setHover(id)
    if (verdict(id).ok) { setHover(null); send({ type: 'plot', id }) }
    else { setHover(id); setShake(id); refuse(); setTimeout(() => setShake(null), 350) }
  }
  const spot = (e: PointerEvent) => {
    const r = sheet.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }
  const siteAt = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY)?.closest('.site') as HTMLElement | null)?.dataset.id as Place | undefined
  const release = () => { drag.current = null; press.current = null }

  const storm = sky.storm(day), birds = sky.hawks(day)
  const list = stays(route), roll = useRef<HTMLOListElement>(null)
  useEffect(() => { roll.current?.scrollTo({ top: 1e4 }) }, [route.length])
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const line = log.current?.querySelector<HTMLElement>('.today')
    if (line) log.current!.scrollTop = line.offsetTop - log.current!.offsetTop
  }, [review, day])
  return <section className={'table chart' + (review ? ' looking-back' : '')}>
    <div className="paper atlas" ref={sheet}
      onPointerDown={e => { if (plotting) press.current = { x: e.clientX, y: e.clientY } }}
      onPointerMove={e => {
        if (!press.current) return
        if (!drag.current && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) < 9) return
        drag.current = spot(e)
        const over = siteAt(e)
        if (over !== hover) setHover(over ?? null)
      }}
      onPointerUp={e => {
        const dragged = !!drag.current, over = siteAt(e), from = press.current
        release()
        if (dragged && over && from && document.elementFromPoint(from.x, from.y)?.closest('.site') !== document.elementFromPoint(e.clientX, e.clientY)?.closest('.site')) choose(over)
      }}
      onPointerLeave={release} onPointerCancel={release}>
      <img className="rose" alt="" src={art('chart/rose')} />
      <span className="air-mark">Thin air</span>
      {origin && <span className="legend"><i className="solid" />wings <i className="dash" />with a rig <i className="dot" />rig and cell <i className="drift" />might drift</span>}
      {!sky.marked('reef') && <span className="unexplored">· · · &nbsp; ? &nbsp; · · ·</span>}
      <Currents sky={sky} day={day} route={route} ringed={shown.filter(id => atlas[id].kind !== 'island')} {...reach} drag={drag} origin={origin}
        hint={seen?.hop ? { a: seen.hop.a, b: seen.hop.b, color: color(seen.hop.effort) } : undefined} ghost={ghost} walked={walked} />
      {storm && <img className="storm" alt="Storm front" src={art('chart/storm')} style={{ ...at(storm), width: (storm.r * 1.75) / 0.69 + '%' }} />}
      <img className="flock" src={art('chart/hawks')} alt="Hawk hunting ground" style={at(birds)} />
      {sky.mist(day) && <img className="mist" alt="Mist at Lantern Spire" src={art('chart/clouds')} style={at(sky.body('lamp', day))} />}
      {shown.map(id => {
        const body = sky.body(id, day), place = atlas[id], star = body.phase === 'star'
        const can = plotting && verdict(id).ok
        return <button key={id} data-id={id} style={{ ...at(body), width: place.size + '%' }}
          className={['site', id, body.phase, plotting && !can && id !== last.id ? 'beyond' : '', shake === id ? 'shake' : '', past?.finds.some(f => f.mark === id) ? 'new' : ''].join(' ')}
          onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
          onClick={() => choose(id)}>
          <img draggable={false} src={art('chart/' + (star ? 'star' : place.art))} alt="" />
          <strong>{star ? 'Shooting star' : place.name}</strong>
        </button>
      })}
      {(review ? [] : list).map((s, i) => <span key={s.id + s.from} className="pin" style={at(sky.body(s.id, s.from))}>{i + 1}</span>)}
      {origin && last.id !== 'home' && <span className="pin here" style={at(origin)} title="Where they set off from" />}
      {review && steps.filter(s => s.day === day).map(s => <span key={s.day} className="pin walker" style={at(s.at)}><img src={art('items/bag')} alt={`${v.who.name} on Day ${day}`} /></span>)}
    </div>
    <aside className="paper plan">
      <div className="eyebrow">{review ? 'What happened' : `${v.who.name}’s journey`}</div>
      <h2>{v.title}</h2>
      {review && past ? <>
        <ul className="wishes">{v.wishes.map((w, i) => <li key={w.text} className={past.wishes[i] ? 'granted' : ''}><i>{past.wishes[i] ? '◆' : '◇'}</i>{w.text}</li>)}</ul>
        <Wear strain={past.trace.strain} stamina={stamina(v, past.kit).stamina} />
        <div className="log" tabIndex={0} ref={log}>{past.finds.map(f => <p key={f.mark} className="find"><b>New on the chart</b>{f.title}. {f.text}</p>)}
          {past.trace.log.map((e, i) => <button key={i} className={'tone-' + e.tone + (e.day === day ? ' today' : '')} onClick={() => send({ type: 'forecast', day: Math.min(e.day, v.start + week - 1) })}><b>Day {e.day}</b> {e.text}</button>)}
          {!past.finds.length && <p className="find">Nothing new for the chart this time.</p>}
        </div>
      </> : <>
        <ul className="wishes">{v.wishes.map((w, i) => <li key={w.text} className={plan && ideal(g).wishes[i] ? 'granted' : ''}><i>{ideal(g).wishes[i] ? '◆' : '◇'}</i>{w.text}</li>)}</ul>
        <ol ref={roll}>{list.map((s, i) => {
          const h = i ? hop(sky, list[i - 1].id, s.id, s.from) : null, risks = h ? warnings(h) : []
          return <li key={i} className={h && (h.effort > bestReach(v.who) || !open(sky, s.id, s.from)) ? 'broken' : ''}>
            <b>{i + 1}</b>
            <span>{atlas[s.id].name}<small>{i ? <>{`Day ${s.from}`}{s.to > s.from ? `–${s.to}` : ''}{h && ` · ${Math.round(h.effort)} lg`}{risks.length > 0 && <em> · {risks.join(', ')}</em>}</> : 'Set off ' + (list[1] ? `on Day ${list[1].from - 1}` : 'when ready')}</small></span>
            {i > 0 && <nav>
              <button aria-label={`Reach ${atlas[s.id].name} a day earlier`} onClick={() => send({ type: 'shift', index: s.index, by: -1 })}>‹</button>
              <button aria-label={`Reach ${atlas[s.id].name} a day later`} onClick={() => send({ type: 'shift', index: s.index, by: 1 })}>›</button>
              <button aria-label={`Take ${atlas[s.id].name} off the route`} onClick={() => send({ type: 'cut', index: s.index })}>×</button>
            </nav>}
          </li>
        })}</ol>
        {route.length > 1 && <Asks g={g} />}
      </>}
      <div className="observation" aria-live="polite">{focus ? <><b>{atlas[focus].name}</b>
        {seen && !seen.ok && day > v.start ? <>{seen.why}</> : seen?.ok && !seen.hop ? 'Stay here another night.' : seen?.hop ? <>{howFar(seen.hop, v.who)} {warnings(seen.hop).join('. ')}</> : note(focus, sky, day)}
        {seen?.hop && seen.hop.worst > v.who.wings && seen.hop.effort <= v.who.wings ? ' Could drift further.' : ''}</>
        : <><b>{wx.name}</b>{wx.text}</>}</div>
    </aside>
    <div className="timeline">
      <button className="plain" onClick={() => send({ type: 'back' })}>‹ Shop</button>
      <div className="dates" aria-label={review ? 'Days of the journey' : 'Forecast'}>{Array.from({ length: week }, (_, i) => v.start + i).map(d => {
        const w = weather(sky, d)
        return <button key={d} aria-pressed={d === day} className={route.some(s => s.day === d && s.id !== 'home') ? 'planned' : ''} onClick={() => send({ type: 'forecast', day: d })}>{calendar(d, v.start)}<small>{sky.storm(d) ? 'Storm' : sky.mist(d) ? 'Mist' : 'Fair'} {w.sign}</small></button>
      })}</div>
      {review ? <button className="plain" onClick={() => send({ type: 'replan' })}>Try again</button> : <button disabled={route.length === 1} className="plain" onClick={() => send({ type: 'undo' })}>Undo</button>}
    </div>
    <div className="guidance" aria-live="polite">{review ? <button className="primary" onClick={() => send({ type: 'next' })}>{g.visit < visitors.length - 1 ? `Open on Day ${visitors[g.visit + 1].start}` : 'Close up'}  ›</button>
      : route.length === 1 ? (day === v.start ? 'Turn the forecast ahead a day' : 'Pick a place inside the ring') : fault ? <span className="fault">{fault}</span>
      : <button className="primary" onClick={() => send({ type: 'next' })}>Pack supplies  ›</button>}</div>
  </section>
}

// The wishes this route would grant if every bag were bottomless.
const everything: Kit = ['hook', 'rig', 'tools', 'compass', 'cape', 'med', 'food', 'food', 'food', 'food', 'food', 'water', 'water', 'water', 'water', 'air', 'air', 'air', 'cell', 'cell', 'cell', 'flare', 'flare', 'flare']
const cache = new WeakMap<Stop[], boolean[]>()
export function ideal(g: Game) {
  let wishes = cache.get(g.route)
  if (!wishes) cache.set(g.route, (wishes = preview({ ...g, kit: everything }).wishes))
  return { wishes }
}
