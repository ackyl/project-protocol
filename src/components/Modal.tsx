import { useEffect, useRef } from 'react'
import { useOps, type Popup } from '../app/context'
import { agents, disciplines, materials } from '../game/model'
import { feeds, levels, price } from '../game/engine'
import { channels } from '../app/save'
import { Icon, num, art, Face } from './Visual'
import { Message } from './Workspace'
export function Modal({
  popup,
  volume,
  adjust,
  reset,
}: {
  popup: Popup
  volume: number[]
  adjust: (v: number[]) => void
  reset: () => void
}) {
  const { s, c, open, go, dispatch, select, selection } = useOps()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }, [popup])
  function body() {
    switch (popup.kind) {
      case 'settings':
        return (
          <>
            <h2>Console settings</h2>
            {channels.map((label, i) => (
              <label key={label}>
                {label}{' '}
                <input
                  type="range"
                  value={volume[i]}
                  onChange={(e) => adjust(volume.map((v, j) => (i === j ? +e.target.value : v)))}
                />
                {volume[i]}%
              </label>
            ))}
            <p>
              Progress saves automatically on this device. Use 1–5 to switch apps, Esc to return and Tab to
              move between controls.
            </p>
            <button className="action" onClick={() => open({ kind: 'guide' })}>
              Field guide <Icon name="arrow" />
            </button>
            <button className="action" onClick={() => open({ kind: 'retry' })}>
              Restart case
            </button>
            <button className="action" onClick={() => open({ kind: 'reset' })}>
              New campaign
            </button>
          </>
        )
      case 'reset':
      case 'retry':
        return (
          <>
            <h2>{popup.kind === 'reset' ? 'Start over?' : 'Restart this case?'}</h2>
            <p>
              This replaces {popup.kind === 'reset' ? 'all three case files' : 'the current investigation'} on
              this device.
            </p>
            <button
              className="primary"
              onClick={() => {
                if (popup.kind === 'reset') reset()
                else dispatch({ type: 'retry' })
                go('Operations')
              }}
            >
              Confirm restart
            </button>
          </>
        )
      case 'footage':
        return (
          <>
            <img className="exhibit" src={art(c.footage[1])} alt="" />
            <small>Recovered footage / Signal fragment</small>
            <p>{c.footage[2]}</p>
            <button className="action" onClick={() => open(null)}>
              Return to live feed
            </button>
          </>
        )
      case 'guide':
        return (
          <>
            <h2>Field guide</h2>
            <p>{c.brief}</p>
            <p>
              Inspect diamonds on different feeds. Select two related cards in Evidence and connect them. Send
              a field agent to test your idea, then link the findings to new clues. File historical precedents
              from the Archive.
            </p>
            <p>
              Only field orders advance Expansion. At 65% civilians are in danger and Control authorizes
              destruction. At 85% you lose contact with the host. At 100% the Zone collapses.
            </p>
            <details>
              <summary>Reveal a lead</summary>
              <p>{c.hints.find(([id]) => !s.found.includes(id))?.[1]}</p>
            </details>
          </>
        )
      case 'agent': {
        const n = popup.n
        return (
          <>
            <Face who={agents[n]} mood={s.strain[n] >= 60 || !!s.ending} />
            <h2>{agents[n]}</h2>
            <small>
              {disciplines[n]} · {materials[n]}
            </small>
            <p>
              {
                [
                  'My bird needs time close to a Bloom. Once it learns the rules, I can try them too. What do you think it feels like to be a room?',
                  'Give me enough observations to map every seam and I can change a structure. One wrong angle is enough to bury us.',
                  'I can pull people out. If that fails, I can use his watch. Don’t ask me to do both at once.',
                ][n]
              }
            </p>
            <p>
              Material exposure · {s.strain[n]}%. At 60% each assignment adds 4% extra Expansion. Saturation
              requires medical observation.
            </p>
            <button className="primary" onClick={() => go(s.ending ? 'Comms' : 'Evidence')}>
              {s.ending ? 'Open comms' : 'Field commands'} <Icon name="arrow" />
            </button>
          </>
        )
      }
      case 'clue': {
        const { id } = popup,
          [title, source, text, pic] = c.clues[id]
        const related = s.pairs.filter((p) => p.includes(id)).map((p) => p.find((x) => x !== id)!)
        return (
          <>
            <img className="exhibit" src={art(pic)} alt="" />
            <small>Evidence / {source}</small>
            <h2>{title}</h2>
            <p>{text}</p>
            {related.length > 0 && <p>Linked to {related.map((x) => c.clues[x][0]).join(' · ')}</p>}
            <button
              className="primary"
              onClick={() => {
                select([...selection.filter((x) => x !== id).slice(-1), id])
                go('Evidence')
              }}
            >
              View in evidence <Icon name="Evidence" />
            </button>
            {!s.ending && (
              <button className="action" onClick={() => dispatch({ type: 'pin', id })}>
                {s.pinned.includes(id) ? 'Unpin card' : 'Pin to top'} <Icon name="pin" />
              </button>
            )}
            <button className="action" onClick={() => open(null)}>
              Continue inspection <Icon name="arrow" />
            </button>
          </>
        )
      }
      case 'send':
      case 'result': {
        const { i, j } = popup,
          l = c.links[i],
          o = l.orders[j],
          after = s.progress + price(s, o)
        if (popup.kind === 'send')
          return (
            <>
              <small>
                {o.ending || 'Field command'} / {o.who}
              </small>
              <h2>{o.label}</h2>
              <p>{l.idea}</p>
              <Message
                line={[
                  o.who,
                  after >= 100
                    ? 'There isn’t enough time. We’ll lose the Zone before I can finish.'
                    : o.ending
                      ? o.result
                      : 'Ready on your signal.',
                ]}
              />
              <p className={after >= 85 ? 'warn' : ''}>
                Expansion {s.progress}% → {Math.min(after, 100)}%.{' '}
                {after >= 100
                  ? 'This will cause Collapse.'
                  : after >= 85 && !o.ending
                    ? 'Contact with the host will be lost.'
                    : after >= 65 && !s.found.includes('safe') && o.gain !== 'safe'
                      ? 'Bystanders at risk.'
                      : ''}
              </p>
              <button
                className="primary"
                onClick={() => {
                  dispatch(
                    { type: 'send', link: i, option: j },
                    after >= 100
                      ? 'Collapse'
                      : (o.ending ?? (levels.some((t) => t > s.progress && t <= after) ? 'danger' : 'field')),
                  )
                  open(o.ending || after >= 100 ? { kind: 'end' } : { kind: 'result', i, j })
                }}
              >
                Confirm {after >= 100 ? 'Collapse' : o.ending || 'order'} <Icon name="radio" />
              </button>
            </>
          )
        const clue = c.clues[o.gain!]
        return (
          <>
            <img className="exhibit" src={art(o.scene || clue[3])} alt="" />
            <small>
              {o.falseLead ? 'Contradiction' : 'New finding'} / {clue[1]}
            </small>
            <h2>{clue[0]}</h2>
            <Message line={[o.who, o.result]} mood />
            <p>{clue[2]}</p>
            {o.gain === 'key' && <Message line={['Host', c.witness]} />}
            {s.log.at(-1)?.[0] === 'Control' && <p className="warn">{s.log.at(-1)?.[1]}</p>}
            {feeds(s).some((f) => f[3] === o.gain) && (
              <button className="primary" onClick={() => go('Operations')}>
                View new feed <Icon name="Operations" />
              </button>
            )}
            <button
              className="action"
              onClick={() => {
                select([o.gain!])
                go('Evidence')
              }}
            >
              Connect finding <Icon name="link" />
            </button>
          </>
        )
      }
      case 'end':
        return (
          <>
            <img className="exhibit" src={art(c.aftermath[s.ending!][0])} alt="" />
            <small>Case {num(s.index + 1)} / Signal ended</small>
            <h2>{s.ending}</h2>
            <p>{c.aftermath[s.ending!][1]}</p>
            <Message line={c.followup[s.ending!]} mood />
            <button className="primary" onClick={() => go('Report')}>
              Case report <Icon name="arrow" />
            </button>
          </>
        )
      case 'chapter':
        return (
          <>
            <img className="exhibit" src={art('squad')} alt="" />
            <small>2012 / Chapter 01 complete</small>
            <h2>Room for one more</h2>
            <p>
              Adam has drawn a fourth chair on the mission photograph. “Where do you think you were?” he asks
              me. “You were there the whole time.”
            </p>
            <p>
              I almost tell him what I wanted to be when I was little. Instead I write my number on the chair.
            </p>
            <button className="primary" onClick={() => go('Archive')}>
              Read the addendum <Icon name="Archive" />
            </button>
          </>
        )
    }
  }
  return (
    <dialog
      ref={ref}
      aria-label={popup.kind}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null)
      }}
    >
      <div className="modal">
        <button className="close" aria-label="Close" onClick={() => open(null)}>
          <Icon name="close" />
        </button>
        {body()}
      </div>
    </dialog>
  )
}
