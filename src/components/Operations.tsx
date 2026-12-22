import { feeds, orders, restriction, stage } from '../game/engine'
import { agents, disciplines } from '../game/model'
import { useOps } from '../app/context'
import { sound } from '../audio/sound'
import { Icon, art, Face, num, Atmosphere } from './Visual'

export function Roster() {
  const { s, open } = useOps()
  return (
    <section className="panel roster">
      <h3>
        <Icon name="squad" />
        Squad 0<span className="rule" />
        <small>{s.ending ? 'HQ' : 'In field'}</small>
      </h3>
      {agents.map((name, i) => (
        <button className="agent" key={name} onClick={() => open({ kind: 'agent', n: i })}>
          <Face who={name} mood={!!s.ending || s.strain[i] >= 60} />
          <span>
            <strong>{name}</strong>
            <span>{disciplines[i]}</span>
          </span>
          <small className={s.strain[i] >= 60 ? 'warn' : 'green'}>
            <i className="dot" />
            {s.strain[i] ? s.strain[i] + '% exp.' : 'Ready'}
          </small>
        </button>
      ))}
    </section>
  )
}
function Transmission() {
  const { s, c, go } = useOps()
  const [speaker, line] = s.log.at(-1)!
  return (
    <button className="panel comm" onClick={() => go('Comms')}>
      <h3>
        <Icon name="radio" />
        Field comms
        <span className="rule" />
        <Icon name="arrow" />
      </h3>
      <div className="row">
        <strong>{speaker === 'Host' ? c.host : speaker}</strong>
        <span className="wave" aria-hidden>
          {Array.from({ length: 29 }, (_, i) => (
            <i
              key={i}
              style={{ height: 4 + Math.sin(i * 2) ** 4 * 14 + 'px', animationDelay: i * -0.34 + 's' }}
            />
          ))}
        </span>
      </div>
      <p>{line}</p>
    </button>
  )
}
function Objective() {
  const { s, go, open } = useOps()
  const available = orders(s).filter(({ o }) => !restriction(s, o))
  const canEnd = available.some(({ o }) => o.ending)
  const text = canEnd
    ? 'Review intervention options.'
    : available.length
      ? 'Issue a field command.'
      : s.found.length < 2
        ? 'Inspect marked points across camera feeds.'
        : 'Connect related clues to issue field commands.'
  return (
    <section className="panel objective">
      <h3>
        <Icon name="target" />
        Current objective
        <span className="rule" />
        <button aria-label="Field guide" onClick={() => open({ kind: 'guide' })}>
          ?
        </button>
      </h3>
      <p>{text}</p>
      {s.found.length >= 2 && (
        <button className="text" onClick={() => go(canEnd ? 'Report' : 'Evidence')}>
          {canEnd ? 'Open report' : 'Open evidence'} <Icon name="arrow" />
        </button>
      )}
    </section>
  )
}
export function Operations({
  cam,
  setCam,
  wide,
  setWide,
}: {
  cam: number
  setCam: (n: number) => void
  wide: boolean
  setWide: (v: boolean) => void
}) {
  const { s, c, go, open, dispatch } = useOps()
  const cameras = feeds(s)
  const [h, m] = c.time.split(':')
  const elapsed = s.progress - 8
  const [name, scene, spots] = cameras[cam]
  if (s.ending)
    return (
      <div className="workspace">
        <section className="panel scroll story">
          <img src={art(c.aftermath[s.ending][0])} alt="" />
          <h2>{s.ending}</h2>
          <p>{c.aftermath[s.ending][1]}</p>
          <button className="primary" onClick={() => go('Report')}>
            Case report <Icon name="arrow" />
          </button>
        </section>
        <div className="side">
          <Roster />
          <button className="panel action" onClick={() => go('Comms')}>
            Talk to the squad <Icon name="arrow" />
          </button>
        </div>
      </div>
    )
  return (
    <div className="workspace">
      <div className="surveillance">
        <div className={'viewer' + (wide ? ' enlarged' : '')}>
          <div className={'screen level' + stage(s)} key={scene}>
            <img alt={name} src={art(scene)} />
            <Atmosphere scene={scene} level={stage(s)} />
            <div className="shade" />
            <div className="osd">
              <small className="live">
                <i className="dot" />
                Live
              </small>
              <small>CAM {num(cam + 1)}</small>
              <button aria-label={wide ? 'Restore feed' : 'Enlarge feed'} onClick={() => setWide(!wide)}>
                <Icon name={wide ? 'close' : 'expand'} />
              </button>
            </div>
            <div className="osd bottom">
              {s.found.includes(c.footage[0]) && (
                <button className="replay" onClick={() => open({ kind: 'footage' })}>
                  ▶ Recovered
                </button>
              )}
              <small>
                {h}:{num(+m + Math.floor(elapsed / 60))}:{num(elapsed % 60)}
              </small>
              <Icon name="signal" />
            </div>
            {spots.map(([id, x, y]) => {
              const seen = s.found.includes(id)
              return (
                <button
                  key={id}
                  className={'spot' + (seen ? ' seen' : '')}
                  style={{ left: x + '%', top: y + '%' }}
                  title={c.clues[id][0]}
                  aria-label={'Inspect ' + c.clues[id][0]}
                  onClick={() => {
                    if (!seen) dispatch({ type: 'inspect', id }, 'find')
                    open({ kind: 'clue', id })
                  }}
                >
                  <span>{seen ? <Icon name="check" /> : <i />}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="filmstrip">
          {cameras.map(([label, img, points], i) => (
            <button
              className={'thumb' + (cam === i ? ' active' : '')}
              key={img}
              onClick={() => {
                setCam(i)
                sound.play('camera')
              }}
            >
              <img src={art(img)} alt="" />
              <span>
                <small>
                  CAM {num(i + 1)} {points.every(([id]) => s.found.includes(id)) && <Icon name="check" />}
                </small>
                <strong>{label}</strong>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="side">
        <Roster />
        <Transmission />
        <Objective />
      </div>
    </div>
  )
}
