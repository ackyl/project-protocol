import { useState, useEffect, useRef } from 'react'
import { useOps } from '../app/context'
import { match, restriction, orders, price, atRisk, cases } from '../game/engine'
import { agents, type Line } from '../game/model'
import { art, Icon, Face, num } from './Visual'
import { archive } from '../game/archive'

export function Commands({ links, finalOnly = false }: { links: number[]; finalOnly?: boolean }) {
  const { s, c, open } = useOps()
  return (
    <>
      {links.map((i) => {
        const l = c.links[i]
        const pair = s.pairs.find(([a, b]) => match(c, a, b).includes(i))
        if (finalOnly && !l.orders.some((o) => o.ending)) return null
        return (
          <div className="theory" key={i}>
            <small>
              {l.orders.every((o) => o.falseLead && o.gain && s.found.includes(o.gain))
                ? 'Contradiction'
                : 'Hypothesis ' + num(s.theories.indexOf(i) + 1)}
            </small>
            <p>{l.idea}</p>
            {pair && (
              <div className="basis">
                {pair.map((x) => (
                  <button key={x} className="text" onClick={() => open({ kind: 'clue', id: x })}>
                    {c.clues[x][0]}
                  </button>
                ))}
              </div>
            )}
            {l.orders.map((o, j) => {
              const block = restriction(s, o)
              return (
                <button
                  className="order"
                  key={j}
                  disabled={!!block}
                  onClick={() => open({ kind: 'send', i, j })}
                >
                  <Face who={o.who} />
                  <span>
                    <small>
                      {o.who} · {block || (o.ending ? o.ending + ' · ' : '') + '+' + price(s, o) + '%'}
                    </small>
                    {o.label}
                  </span>
                  {!block && <Icon name="arrow" />}
                </button>
              )
            })}
          </div>
        )
      })}
    </>
  )
}
export function Evidence() {
  const { s, c, go, open, dispatch, selection: sel, select } = useOps()
  const [sort, setSort] = useState('Recent')
  const ids = [...s.found].reverse()
  if (sort === 'Source') ids.sort((a, b) => c.clues[a][1].localeCompare(c.clues[b][1]))
  if (sort === 'Unlinked')
    ids.sort(
      (a, b) => Number(s.pairs.some((p) => p.includes(a))) - Number(s.pairs.some((p) => p.includes(b))),
    )
  ids.sort((a, b) => Number(s.pinned.includes(b)) - Number(s.pinned.includes(a)))
  const paired = sel.length === 2 && s.pairs.some((p) => sel.every((x) => p.includes(x)))
  const result = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (paired) result.current?.scrollIntoView({ block: 'nearest' })
  }, [paired, sel])
  const links = paired ? match(c, sel[0], sel[1]) : []
  function toggle(id: string) {
    select(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel.slice(-1), id])
  }
  return (
    <div className="split">
      <section className="panel scroll">
        <h3>
          <Icon name="Evidence" />
          Evidence · {s.found.length}
          <span className="rule" />
          <select aria-label="Sort evidence" value={sort} onChange={(e) => setSort(e.target.value)}>
            {['Recent', 'Source', 'Unlinked'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </h3>
        {!ids.length ? (
          <>
            <p>Inspect marked details on the surveillance feeds or file a precedent from the Archive.</p>
            <button className="primary" onClick={() => go('Operations')}>
              View cameras
            </button>
          </>
        ) : (
          <p>
            {s.ending
              ? 'Closed case · inspect linked evidence.'
              : 'Select two cards or drag one onto another. Use the magnifier to read or pin a card.'}
          </p>
        )}
        <div className="cards">
          {ids.map((id) => {
            const [title, src, , pic] = c.clues[id]
            return (
              <div key={id} className={'card' + (sel.includes(id) ? ' chosen' : '')}>
                <button
                  draggable={!s.ending}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const other = e.dataTransfer.getData('text/plain')
                    if (other !== id && s.found.includes(other)) select([other, id])
                  }}
                  onClick={() => toggle(id)}
                  aria-pressed={sel.includes(id)}
                >
                  <img draggable={false} src={art(pic)} alt="" />
                  <small>{src}</small>
                  <strong>
                    {s.pinned.includes(id) && '✦ '}
                    {title}
                  </strong>
                  {s.pairs.some((p) => p.includes(id)) && <Icon name="link" />}
                </button>
                <button
                  className="magnify"
                  aria-label={'Read ' + title}
                  onClick={() => open({ kind: 'clue', id })}
                >
                  <Icon name="search" />
                </button>
              </div>
            )
          })}
        </div>
      </section>
      <section className="panel scroll" key={sel.join('-')}>
        <h3>
          <Icon name="link" />
          Deduction
          <span className="rule" />
          {!!sel.length && (
            <button className="text" onClick={() => select([])}>
              Clear
            </button>
          )}
        </h3>
        {sel.map((id) => (
          <button key={id} className="detail" onClick={() => toggle(id)}>
            <strong>{c.clues[id][0]} ×</strong>
            <p>{c.clues[id][2]}</p>
          </button>
        ))}
        {sel.length === 1 && <p>Select a second clue.</p>}
        {sel.length === 2 && !paired && !s.ending && (
          <button
            className="primary"
            onClick={() => dispatch({ type: 'connect', a: sel[0], b: sel[1] }, 'link')}
          >
            Connect evidence <Icon name="link" />
          </button>
        )}
        <div ref={result} aria-live="polite">
          {paired && !links.length && (
            <p>
              Association logged. Neither observation explains the other yet. Compare another source or look
              for a precedent.
            </p>
          )}
          {paired && <Commands links={links} />}
        </div>
        {!sel.length && (
          <>
            <Commands links={[...s.theories].reverse()} />
            {!s.theories.length && (
              <p>
                Field commands appear here when two clues suggest a testable idea. Only sending an order
                advances Expansion.
              </p>
            )}
          </>
        )}
        <button className="text" onClick={() => open({ kind: 'guide' })}>
          Field guide &amp; hint <Icon name="arrow" />
        </button>
      </section>
    </div>
  )
}
export function Archive() {
  const { s, dispatch, open } = useOps()
  const [search, set] = useState(''),
    [category, change] = useState('All files'),
    [id, read] = useState(s.index === cases.length - 1 && s.ending ? archive.length - 1 : 3)
  const files = archive
    .map((f, i) => ({ f, i }))
    .filter(
      ({ f }) =>
        f[2] <= s.index + Number(!!s.ending) &&
        (category === 'All files' || category === f[1]) &&
        [f[0], f[1], f[3]].join(' ').toLowerCase().includes(search.toLowerCase()),
    )
  const current = files.find((f) => f.i === id) ?? files[0]
  return (
    <div className="split library">
      <section className="panel scroll">
        <h3>
          <Icon name="Archive" />
          Archive <span className="rule" />
          <select value={category} aria-label="Section" onChange={(e) => change(e.target.value)}>
            {['All files', 'Incidents', 'Personnel', 'Research', 'History'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </h3>
        <input
          type="search"
          value={search}
          placeholder="Search records…"
          aria-label="Search records"
          onChange={(e) => set(e.target.value)}
        />
        {files.map(({ f, i }) => (
          <button className={'record' + (i === current.i ? ' active' : '')} key={i} onClick={() => read(i)}>
            <small>
              {num(i + 1)} / {f[1]}
            </small>
            {f[0]}
          </button>
        ))}
        {!current && <p>No matching files.</p>}
      </section>
      {current && (
        <section className="panel scroll document" key={current.i}>
          <img src={art(current.f[4])} alt="" />
          <small>
            File {num(current.i + 1)} / {current.f[1]}
          </small>
          <h2>{current.f[0]}</h2>
          <p>{current.f[3]}</p>
          {current.f[5] === s.index && !s.ending && (
            <button
              className="primary"
              onClick={() => {
                if (!s.found.includes('record')) dispatch({ type: 'inspect', id: 'record' }, 'find')
                open({ kind: 'clue', id: 'record' })
              }}
            >
              {s.found.includes('record') ? 'View evidence' : 'File as evidence'} <Icon name="Evidence" />
            </button>
          )}
        </section>
      )}
    </div>
  )
}
export function Message({ line, mood = false }: { line: Line; mood?: boolean }) {
  const { s, c } = useOps()
  return (
    <div className="message">
      <Face who={line[0]} mood={mood} index={s.index} />
      <div>
        <small>{line[0] === 'Host' ? c.host : line[0]}</small>
        <p>{line[1]}</p>
      </div>
    </div>
  )
}
export function Comms() {
  const { s, c, dispatch, go } = useOps()
  return (
    <div className="split">
      <section className="panel scroll" key={s.log.length}>
        <h3>
          <Icon name="radio" />
          Transmissions <span className="rule" />
          <small>Latest first</small>
        </h3>
        {[...s.log].reverse().map((line, i) => (
          <Message line={line} key={i} mood={!!s.ending || i === 0} />
        ))}
      </section>
      <section className="panel scroll story">
        <img src={art(s.ending ? 'squad' : 'desk')} alt="" />
        {s.ending ? (
          <>
            <h2>Off duty</h2>
            <p>{c.memory}</p>
            {agents.map((a) => (
              <button
                className="action"
                key={a}
                disabled={s.talked.includes(a)}
                onClick={() => dispatch({ type: 'talk', agent: a }, 'voice')}
              >
                Talk to {a} <Icon name={s.talked.includes(a) ? 'check' : 'arrow'} />
              </button>
            ))}
            <button className="primary" onClick={() => go('Report')}>
              Case report
            </button>
          </>
        ) : (
          <>
            <h3>Operator 16</h3>
            <p>{c.question[0]}</p>
            {([0, 1] as const).map((choice) => (
              <button
                className="action"
                key={choice}
                disabled={s.choice != null}
                onClick={() => dispatch({ type: 'respond', choice }, 'radio')}
              >
                Ask {(c.question[choice + 1] as Line)[0]}{' '}
                <Icon name={s.choice === choice ? 'check' : 'radio'} />
              </button>
            ))}
            <p>{c.brief}</p>
          </>
        )}
      </section>
    </div>
  )
}
export function Report() {
  const { s, c, open, go, dispatch } = useOps()
  const routes = orders(s).filter(({ o }) => o.ending)
  return (
    <div className="split">
      <section className="panel scroll story">
        <img src={art(s.ending ? c.aftermath[s.ending][0] : c.feeds[0][1])} alt="" />
        {s.index === cases.length - 1 && s.ending === 'Pacifist' && (
          <img className="epilogue" src={art('ending')} alt="Adam and Ellis at the gaming table" />
        )}
        <small>
          {c.date} / {c.place}
        </small>
        <h2>{s.ending || 'Incident brief'}</h2>
        <p>{s.ending ? c.aftermath[s.ending][1] : c.brief}</p>
        <h3>Anchor</h3>
        <p>{s.found.includes('key') ? c.clues.key[2] : 'Unidentified'}</p>
        <h3>Field findings</h3>
        {orders(s).map(
          ({ o }) =>
            o.gain &&
            s.found.includes(o.gain) && (
              <p key={o.gain}>
                <b>{c.clues[o.gain][0]} · </b>
                {c.clues[o.gain][2]}
              </p>
            ),
        )}
        {!s.ending && (
          <button className="text" onClick={() => open({ kind: 'guide' })}>
            Request guidance <Icon name="arrow" />
          </button>
        )}
      </section>
      <section className="panel scroll">
        <h3>
          <Icon name="Report" />
          {s.ending ? 'Debrief' : 'Interventions'}
        </h3>
        {s.ending ? (
          <>
            <p>
              {
                {
                  Pacifist: 'The host becomes a Survivor. The Anchor stabilizes into a Bloom Material.',
                  Containment: 'The host survives. Bloom abilities are permanently lost.',
                  Destruction: 'The host is dead. The Bloom is erased.',
                  Collapse: 'Host presumed dead. Recovery suspended.',
                }[s.ending]
              }
            </p>
            <p>
              {atRisk(s)
                ? c.loss
                : s.found.includes('safe')
                  ? 'Billy brought the bystanders out safely.'
                  : 'Bystanders recovered before critical exposure.'}
            </p>
            {agents.map((a, i) => (
              <p key={a}>
                {a} · {s.strain[i]}% exposure ·{' '}
                {s.strain[i] >= 100 ? 'Medical watch' : s.strain[i] >= 60 ? 'Decontamination' : 'Clear'}
              </p>
            ))}
            <button className="action" onClick={() => go('Comms')}>
              Talk to Squad 0 <Icon name="Comms" />
            </button>
            <button
              className="primary"
              onClick={() => {
                if (cases[s.index + 1]) {
                  dispatch({ type: 'next' }, 'radio')
                  go('Operations')
                } else open({ kind: 'chapter' })
              }}
            >
              {cases[s.index + 1] ? 'Next assignment' : 'Chapter epilogue'} <Icon name="arrow" />
            </button>
            <button className="text" onClick={() => open({ kind: 'retry' })}>
              Replay this case
            </button>
          </>
        ) : (
          <>
            {routes.length ? (
              <Commands finalOnly links={s.theories} />
            ) : (
              <p>
                Connect the Anchor to evidence of a possible intervention. Field orders are available in
                Evidence.
              </p>
            )}
            <button className="primary" onClick={() => go('Evidence')}>
              Open evidence <Icon name="Evidence" />
            </button>
            <h3>Zone status</h3>
            <p>
              {s.found.includes('safe')
                ? 'Bystanders secured.'
                : atRisk(s)
                  ? 'Bystanders in danger. Send Billy.'
                  : 'Bystanders still inside.'}{' '}
              {s.progress < 85 ? 'Emotional contact possible below 85%.' : 'Contact lost.'} Collapse at 100%.
            </p>
          </>
        )}
        {s.past.map((end, i) => (
          <details key={i}>
            <summary>
              {cases[i].title} · {end}
            </summary>
            <p>{cases[i].aftermath[end][1]}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
