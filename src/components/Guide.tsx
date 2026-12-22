import { useEffect, useState } from 'react'
import { art } from '../render/Art'

const calm = matchMedia('(prefers-reduced-motion: reduce)')

// A week in miniature: turn the day, pick a place, watch both of them move.
function Sketch() {
  const [t, tick] = useState(calm.matches ? 4 : 0)
  useEffect(() => {
    if (calm.matches) return
    const timer = setInterval(() => tick(t => (t + 1) % 7), 1000)
    return () => clearInterval(timer)
  }, [])
  const day = t < 1 ? 0 : t < 3 ? 1 : 2, stops = t < 2 ? 0 : t < 4 ? 1 : 2
  const ray = [[36, 26], [43, 50], [60, 32]][day]
  return <div className="guide-art sketch">
    <svg viewBox="0 0 100 40" aria-hidden>
      {stops === 0 && <ellipse cx="17" cy="24" rx="31" ry="21" />}
      {stops === 1 && <ellipse cx="43" cy="20" rx="42" ry="22" />}
      {stops > 0 && <path d="M17 24 L43 20" />}
      {stops > 1 && <path d="M43 20 L82 22" />}
    </svg>
    <img alt="" src={art('chart/home')} style={{ left: '17%', top: '58%', width: '17%' }} />
    <img alt="" src={art('chart/crystal')} style={{ left: '82%', top: '54%', width: '14%' }} />
    <img alt="" className="moves" src={art('chart/ray')} style={{ left: ray[0] + '%', top: ray[1] + '%', width: '15%' }} />
    <i style={{ left: '17%', top: '60%' }}>1</i>
    {stops > 0 && <i style={{ left: '43%', top: '50%' }}>2</i>}
    {stops > 1 && <i style={{ left: '82%', top: '55%' }}>3</i>}
    <div className="sketch-days">{['Today', 'Day 2', 'Day 3'].map((d, i) => <span key={d} className={i === day ? 'on' : ''}>{d}</span>)}</div>
  </div>
}

const pages = [
  {
    title: 'You keep the shop',
    text: 'Travelers come in with somewhere they want to reach. You’ve hardly left the island, but you can read the sky. They fly. You plan the trip.',
    picture: <div className="guide-art callers"><img alt="" src={art('people/ernie')} /><img alt="" src={art('people/sil')} /><img alt="" src={art('people/luna')} /></div>,
  },
  {
    title: 'Draw the route',
    text: 'Pick a day, then pick where they’ll be that evening. The Titans move every day, so look ahead. Inside the green line, their wings are enough.',
    picture: <Sketch />,
  },
  {
    title: 'Pack the bag',
    text: 'The route tells you what it asks for. Bags are small and so are budgets, so you won’t fit everything.',
    picture: <div className="guide-art packing"><img alt="" className="big" src={art('items/bag')} />{['food', 'water', 'rig', 'hook', 'cape'].map(id => <img key={id} alt="" src={art('items/' + id)} />)}</div>,
  },
  {
    title: 'Wait for the post',
    text: 'You’ll hear how it went. Whatever they saw goes on your chart for the next traveler. Nothing is timed, and you can always turn back the page and try again.',
    picture: <div className="guide-art posted"><img alt="" src={art('items/letter')} /><img alt="" src={art('items/map')} /></div>,
  },
]

export function Guide({ from, done, turn }: { from: number; done: () => void; turn: () => void }) {
  const [n, go] = useState(from), page = pages[n], last = n === pages.length - 1
  const move = (to: number) => { if (pages[to]) { go(to); turn() } }
  return <section className="paper guide" onKeyDown={e => { if (e.key === 'ArrowRight') move(n + 1); if (e.key === 'ArrowLeft') move(n - 1) }}>
    {page.picture}
    <div className="guide-text" aria-live="polite"><h2>{page.title}</h2><p>{page.text}</p></div>
    <footer>
      {n ? <button className="plain" onClick={() => move(n - 1)}>‹ Back</button> : <button className="plain" onClick={done}>Skip</button>}
      <span className="dots" aria-label={`Page ${n + 1} of ${pages.length}`}>{pages.map((p, i) => <b key={p.title}>{i === n ? '◆' : '◇'}</b>)}</span>
      <button className="primary" onClick={() => (last ? done() : move(n + 1))}>{last ? 'Got it' : 'Next ›'}</button>
    </footer>
  </section>
}
