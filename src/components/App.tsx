import { useEffect, useRef, useState, useReducer } from 'react'
import { Controller } from '../app/controller'
import { seedCode, today } from '../app/routes'
import { feats, featNames } from '../app/feats'
import { machines, kinds, mods, sectors, type Kind } from '../game/content'
import { rail, ready, verb } from '../game/physics'
import { contracts, progress } from '../game/contracts'
import type { Run } from '../game/simulation'
import { isPiece } from '../game/pieces'
import { sprite } from '../render/sprites'

type Props = { app: Controller }
const score = (n: number) => Math.floor(n).toLocaleString('en-US')

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

function Machine({ kind }: { kind: Kind }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!.getContext('2d')!
    c.clearRect(0, 0, 52, 40)
    sprite(c, kind, 26, 38, 2)
  }, [kind])
  return <canvas ref={ref} width="52" height="40" aria-hidden />
}
function Speaker({ app }: Props) {
  return (
    <button className="speaker" aria-label={app.book.muted ? 'Unmute' : 'Mute'} onClick={app.mute}>
      <i />
      {app.book.muted ? '×' : '))'}
    </button>
  )
}
function Fullscreen({ app }: Props) {
  // An installed copy already opens full screen.
  const installed = !document.fullscreenElement && matchMedia('(display-mode: fullscreen)').matches
  return document.fullscreenEnabled && !installed ? (
    <button className="full" onClick={() => void app.fullscreen()}>
      {document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'}
    </button>
  ) : null
}
function Title({ app }: Props) {
  const book = app.book
  return (
    <section className="home">
      <div className="sparks" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + '%',
              top: 36 + ((i * 21) % 64) + '%',
              animationDelay: -i * 0.23 + 's',
            }}
          />
        ))}
      </div>
      <div className="mast">
        <h1>
          <small>PROJECT</small>PROTOCOL
        </h1>
        <div className="best">
          PERSONAL BEST <b>{score(book.best)}</b>
        </div>
      </div>
      <Fullscreen app={app} />
      <nav>
        <button className="primary" onClick={() => app.start()}>
          Play <span aria-hidden>❯❯</span>
        </button>
        {app.shared && (
          <button className="gold" onClick={() => app.start(app.shared)}>
            Shared route <small>#{seedCode(app.shared)}</small>
          </button>
        )}
        <button onClick={() => app.startDaily()}>
          Daily route <small>{book.day === today() ? score(book.daily) : 'New today'}</small>
        </button>
        <button onClick={() => app.show('help')}>How to play</button>
        <button onClick={() => app.show('archive')}>
          Archive{' '}
          <small>
            {book.feats.length} / {featNames.length} feats
          </small>
        </button>
        <button onClick={() => app.show('audio')}>Settings</button>
      </nav>
    </section>
  )
}
function Build({ g }: { g: Run }) {
  if (!g.mods.length) return null
  return (
    <ul className="build" aria-label="Installed mods">
      {g.mods.map((m) => (
        <li key={m} className={mods[m].family}>
          {m}
        </li>
      ))}
    </ul>
  )
}
function Menu({ app }: Props) {
  const g = app.game,
    b = app.book,
    s = app.screen
  const back = (
    <button className="return" onClick={() => app.show(app.back)}>
      ‹ Back
    </button>
  )
  if (s === 'help')
    return (
      <>
        <h2>How to play</h2>
        <p>Escape three sectors. You run automatically. The cyan core is you.</p>
        <dl>
          <dt>Space · Action</dt>
          <dd>Use your body’s ability. Hold for Drone thrust. Release to descend.</dd>
          <dt>E · Possess</dt>
          <dd>
            Jump straight into the cyan target. Q or Tab cycles brackets. Click or tap a machine to pick it
            directly.
          </dd>
          <dt>Read the factory</dt>
          <dd>
            Boost through amber. Charge armored doors. Fly or ride a pink rail over electricity. Stay low
            under presses.
          </dd>
          <dt>Payback</dt>
          <dd>
            Leave a body in the middle of its ability and it stays live. Let it break doors, hit fuel tanks or
            meet the patrol chasing it. Quick paybacks multiply.
          </dd>
          <dt>Surge</dt>
          <dd>
            Hit 100% Overclock to bank a surge. Spend it to possess a press with cyan cable, drop it with Action
            on whatever sits below, then hop on. A wreck loses the surge.
          </dd>
          <dt>Security</dt>
          <dd>
            Red tracks the current body. Hop to shed the lock. Bracketed patrols can be hijacked. Boost or
            charge to ram them.
          </dd>
          <dt>Contracts</dt>
          <dd>
            Each sector has one optional contract, shown under the route bar. Finish it to install two mods at
            the exit instead of one.
          </dd>
          <dt>Chain hops</dt>
          <dd>
            Link fresh bodies within 4.4 seconds to build speed and score. A wreck gives you one last hop.
          </dd>
          <dt>Esc · Pause</dt>
          <dd>On touchscreens, use the two thumb buttons and the pause icon.</dd>
        </dl>
        {back}
      </>
    )
  if (s === 'audio')
    return (
      <>
        <h2>Settings</h2>
        {(['music', 'effects'] as const).map((key) => (
          <label key={key}>
            {key} <b>{Math.round(b[key] * 100)}%</b>
            <input
              type="range"
              min="0"
              max="100"
              value={b[key] * 100}
              onChange={(e) => {
                b[key] = Number(e.target.value) / 100
                app.changeSound()
              }}
            />
          </label>
        ))}
        <button onClick={app.mute}>{b.muted ? 'Unmute all' : 'Mute all'}</button>
        {'vibrate' in navigator && matchMedia('(pointer: coarse)').matches && (
          <button
            aria-pressed={b.haptics}
            onClick={() => {
              b.haptics = !b.haptics
              app.changeSound()
            }}
          >
            Vibration {b.haptics ? 'on' : 'off'}
          </button>
        )}
        <button
          aria-pressed={b.ghosts}
          onClick={() => {
            b.ghosts = !b.ghosts
            app.changeSound()
          }}
        >
          Best-run ghost {b.ghosts ? 'on' : 'off'}
        </button>
        <button onClick={() => app.changePace()}>
          Game speed {Math.round(b.pace * 100)}%{b.pace < 1 && <small>Unranked</small>}
        </button>
        {back}
      </>
    )
  if (s === 'archive')
    return (
      <>
        <h2>Archive</h2>
        <div className="history">
          {b.seen.length}/5 linked · {b.wins}/{b.runs} escaped · Best chain {b.chain} · Contracts{' '}
          {b.contracts} · Fastest {b.fastest ? b.fastest.toFixed(1) + 's' : '—'}
        </div>
        {kinds.map((k) => (
          <article key={k}>
            <Machine kind={k} />
            <div>
              <strong style={{ color: machines[k].color }}>
                {k} / {machines[k].ability}
              </strong>{' '}
              {b.seen.includes(k) && <small>LINKED</small>}
              <p>{machines[k].detail}</p>
            </div>
          </article>
        ))}
        <h3>
          Feats{' '}
          <small>
            {b.feats.length} / {featNames.length}
          </small>
        </h3>
        <ul className="feats">
          {featNames.map((name) => (
            <li key={name} className={b.feats.includes(name) ? 'done' : ''}>
              <b>{name}</b>
              {feats[name].text}
            </li>
          ))}
        </ul>
        {back}
        {b.last > 0 && <button onClick={() => app.start(b.last)}>Replay #{seedCode(b.last)}</button>}
      </>
    )
  if (s === 'pause')
    return (
      <>
        <h2>Paused</h2>
        <Fullscreen app={app} />
        <p>
          {g.sector.name} · #{seedCode(g.seed)}
          <br />
          Contract: {progress(g).text}
          {g.deal === 'open' ? '' : g.deal === 'done' ? ' · Done' : ' · Lost'}
        </p>
        <Build g={g} />
        <button className="primary" onClick={app.pause}>
          Resume
        </button>
        <button onClick={app.replay}>
          Restart route <kbd>R</kbd>
        </button>
        <button onClick={() => app.show('audio')}>Settings</button>
        <button
          onClick={() => {
            app.sound.stop()
            app.show('title')
          }}
        >
          Main menu
        </button>
      </>
    )
  if (s === 'select')
    return (
      <>
        <div className="brief">
          <small>{g.sector.name} cleared</small>
          <h2>{g.pending ? 'Bonus mod' : 'Choose a mod'}</h2>
          <p>
            {g.pending
              ? 'Contract fulfilled. Install one more.'
              : g.picks > 1
                ? 'Contract fulfilled. Pick two. The first sets your next contract.'
                : 'Each card comes with a contract for the ' + sectors[g.stage + 1].name + '.'}
          </p>
          <Build g={g} />
        </div>
        {g.offers.map((m, i) => (
          <button className={'mod ' + mods[m].family} key={m} onClick={() => app.choose(m)}>
            <kbd>{i + 1}</kbd> {m} <small>{mods[m].family}</small>
            <span>{mods[m].text}</span>
            {!g.pending && <em>Contract // {g.terms(m).text}</em>}
          </button>
        ))}
      </>
    )
  return (
    <>
      <div className="report">
        <small>
          {app.day ? 'Daily ' + app.day : 'Route'} #{seedCode(g.seed)} · {g.time.toFixed(1)}s
        </small>
        <h2 className={s}>{s === 'escape' ? 'Escaped' : 'Signal lost'}</h2>
        {g.crash && <p className="cause">{g.crash}</p>}
        <div className="total">
          {score(g.score)}{' '}
          <small>
            {app.assisted
              ? 'Slowed run · Not ranked'
              : Math.floor(g.score) > app.previous
                ? 'New best' + (app.previous ? ' · +' + score(g.score - app.previous) : '')
                : app.ghost
                  ? 'Route best · ' +
                    (g.score > app.ghost.tape.score ? '+' : '') +
                    score(
                      g.score > app.ghost.tape.score ? g.score - app.ghost.tape.score : app.ghost.tape.score,
                    )
                  : 'Best · ' + score(b.best)}
          </small>
        </div>
        {app.fresh.length > 0 && (
          <p className="fresh">
            {app.fresh.length > 1 ? 'New feats' : 'New feat'} // {app.fresh.join(', ')}
          </p>
        )}
        <div className="stats">
          {Object.entries({
            Distance: g.distance + ' m',
            Possessions: g.hops,
            Paybacks: g.paybacks + (g.bestStreak > 1 ? ' (×' + g.bestStreak + ')' : ''),
            'Longest chain': g.longest,
            Contracts: g.fulfilled + ' / ' + (g.stage + 1),
            'Peak Overclock': Math.round(g.peak) + '%',
          }).map(([k, v]) => (
            <div key={k}>
              {k} <b>{v}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="exits">
        <Build g={g} />
        <div className="used">
          {[...g.seen].map((kind) => (
            <div key={kind}>
              <Machine kind={kind} />
              {kind}
            </div>
          ))}
        </div>
        <button className="primary" onClick={app.replay}>
          Replay route <kbd>R</kbd>
        </button>
        <button onClick={() => app.start()}>
          New run <kbd>N</kbd>
        </button>
        {'clipboard' in navigator && (
          <button onClick={() => void app.copyLink()}>
            {app.copied ? 'Link copied' : 'Copy route link'}
          </button>
        )}
        <button onClick={() => app.show('title')}>Main menu</button>
      </div>
    </>
  )
}
// Early runs get one extra line about throwing bodies.
function guide(g: Run, learning: boolean) {
  const p = g.player
  if (p.dead) return g.target ? 'WRECKED  //  POSSESS NOW' : 'SIGNAL FADING'
  if (g.inside) return g.inside.dropped ? 'Crushed // Hopping on' : 'Press // Drop it or hop on'
  if (g.hosts.some(isPiece)) return 'Surge // Possess the press'
  const lock = g.map.bodies.find((b) => b.lock?.victim === p)?.lock
  if (lock)
    return lock.type === 'Jammer'
      ? 'Jammer // Rear links blocked'
      : lock.type + (lock.type === 'Hunter' ? ' // Switch body' : ' // Hop or evade')
  if (learning && g.streakLeft > 0.2) return 'Payback // Your old body did that'
  if (g.stage === 0 && p.x < 770 && !g.hijacks) {
    if (p.kind === 'Runner' && p.x < 410) return 'Possess the Racer'
    if (p.kind === 'Racer')
      return g.targets.some((b) => b.kind === 'Drone') && p.drive ? 'Hop to Drone' : 'Boost through amber'
    if (p.kind === 'Drone') return p.x > 522 ? 'Chain to Runner' : 'Hold thrust above red gates'
  }
  if (
    p.kind === 'Drone' &&
    p.y > 90 &&
    g.map.walls.some((o) => o.type === 'crusher' && o.x - p.x > 0 && o.x - p.x < 185)
  )
    return 'Dive or hop to ground'
  if (
    p.kind === 'Racer' &&
    !p.drive &&
    g.map.walls.some((o) => !o.broken && o.type === 'shutter' && o.x - p.x > 0 && o.x - p.x < 165)
  )
    return 'Boost through amber'
  if (p.kind === 'Magnet' && !p.latched && rail(g, p)) return 'Latch onto pink rail'
  if (
    p.kind === 'Magnet' &&
    !p.latched &&
    !p.cool &&
    g.map.walls.some((o) => !o.broken && o.type === 'gate' && o.x > p.x && o.x - p.x < 170)
  )
    return 'Pulse shorts the gate'
  if (
    p.kind === 'Racer' &&
    p.ground &&
    !p.drive &&
    g.map.walls.some((o) => o.type === 'ramp' && o.x > p.x && o.x - p.x < 150)
  )
    return 'Boost off the ramp'
  if (
    p.kind === 'Demolisher' &&
    !p.drive &&
    g.map.walls.some((o) => !o.broken && o.type === 'armor' && o.x > p.x && o.x - p.x < 152)
  )
    return 'Charge the blast door'
  if (learning && (p.kind === 'Racer' || p.kind === 'Demolisher') && p.x > 900 && g.target) {
    if (p.drive) return 'Hop now to throw this body'
    if (!p.cool) return machines[p.kind].ability + ', then hop to throw it'
  }
  return ''
}
function Terms({ g }: { g: Run }) {
  const { text, goal, count } = progress(g)
  return (
    <small className={'terms ' + g.deal}>
      {g.deal === 'done'
        ? 'Contract fulfilled'
        : g.deal === 'lost'
          ? 'Contract lost'
          : text + (contracts[g.contract].count === 'wrecks' ? '' : ' · ' + count + '/' + goal)}
    </small>
  )
}
function Lead({ n }: { n: number }) {
  return (
    <small className={'lead' + (n < 0 ? ' behind' : '')} aria-label="Score against your best run">
      {(n < 0 ? '−' : '+') + compact.format(Math.abs(n))}
    </small>
  )
}
function Hud({ app }: Props) {
  const g = app.game,
    p = g.player,
    d = machines[p.kind],
    focus = g.focus
  const action = verb(g)
  const hint = guide(g, app.book.runs < 5)
  return (
    <section className={'hud' + (p.dead ? ' danger' : '')}>
      <header>
        <div className="body-name" style={{ color: g.inside ? 'var(--cyan)' : d.color }}>
          {g.inside ? 'Press' : p.kind}
          <small>{action}</small>
          <div
            className="ready"
            role="meter"
            aria-label="Ability readiness"
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={Math.round(ready(g) * 100) / 100}
          >
            <i style={{ width: Math.max(0, ready(g)) * 100 + '%' }} />
          </div>
        </div>
        <div className="route">
          <small>
            0{g.stage + 1} / {g.frontier >= g.map.finale ? g.sector.finale : g.sector.name}
          </small>
          <div>
            <i style={{ width: (g.frontier / g.map.end) * 100 + '%', background: g.sector.color }} />
          </div>
          <Terms g={g} />
        </div>
        <div className="points">
          {score(g.score)}
          {app.ghost && app.book.ghosts && <Lead n={app.ghost.lead(g)} />}
          <small>{g.chain > 1 ? '×' + g.chain + ' chain' : g.distance + ' m'}</small>
          {g.chain > 1 && <i className="fuse" style={{ width: g.chainLeft * 100 + '%' }} />}
          {g.streakLeft > 0 && (
            <small className="streak">
              Payback ×{g.streak}
              <i className="fuse" style={{ width: g.streakLeft * 100 + '%' }} />
            </small>
          )}
        </div>
        <Speaker app={app} />
        <button className="pause" aria-label="Pause" onClick={app.pause}>
          Ⅱ
        </button>
      </header>
      <div className={'heat' + (g.heat >= 75 ? ' hot' : '') + (g.surge ? ' surge' : '')}>
        <i style={{ width: g.heat + '%' }} />
        Overclock {Math.floor(g.heat)}%{g.surge && ' · Surge'}
      </div>
      {hint && (
        <div className="hint">
          {hint}
          {p.dead && ' · ' + g.emergency.toFixed(1)}
        </div>
      )}
      <footer>
        <button
          className="act"
          aria-label="Action"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            app.press()
          }}
          onPointerUp={app.release}
          onLostPointerCapture={app.release}
          onPointerCancel={app.release}
        >
          <kbd>Space</kbd> {action}
          <small>Action</small>
        </button>
        {g.hosts.length > 1 && (
          <span>
            <kbd>Q</kbd> Cycle
          </span>
        )}
        <button className="hop" aria-label="Possess" disabled={!focus} onPointerDown={app.possess}>
          <kbd>E</kbd> Possess<small>{focus ? (isPiece(focus) ? 'Press' : focus.kind) : 'Scanning'}</small>
        </button>
      </footer>
    </section>
  )
}
export function App() {
  const [app] = useState(() => new Controller())
  const [, redraw] = useReducer((n) => n + 1, 0)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    app.publish = redraw
    return app.attach(canvas.current!)
  }, [app])
  const s = app.screen
  const home = s === 'title' || s === 'archive' || s === 'help' || (s === 'audio' && app.back === 'title')
  return (
    <main>
      <canvas
        className="game"
        ref={canvas}
        aria-label="Project Protocol factory"
        style={{ visibility: home ? 'hidden' : 'visible' }}
      />
      {app.portrait ? (
        <section className="rotate">
          <div className="device" aria-hidden>
            ↻
          </div>
          <h2>Rotate to play</h2>
          <p>
            {s === 'play'
              ? 'Run paused. Turn sideways to resume.'
              : 'Turn your device sideways for Project Protocol.'}
          </p>
          <Fullscreen app={app} />
        </section>
      ) : (
        <>
          {home && <div className="cover" />}
          {s === 'title' ? (
            <Title app={app} />
          ) : s === 'play' ? (
            <Hud app={app} />
          ) : (
            <div className="veil">
              <section key={s} className={'panel ' + s}>
                <Menu app={app} />
              </section>
            </div>
          )}
        </>
      )}
    </main>
  )
}
