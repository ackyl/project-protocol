import { useEffect, useRef } from 'react'
import { agents, type Speaker, type Agent } from '../game/model'
const paths = {
  Operations: 'M2 4h20v13H2zM8 21h8m-4 0v-4M6 8h3m-3 3h1',
  Evidence: 'M3 3h6v6H3zM15 3h6v6h-6zM9 15h6v6H9zM6 9v3h12V9m-6 3v3',
  Comms: 'M2 11v2m4-6v10m4-14v18m4-15v12m4-9v6m4-4v2',
  Archive: 'M2 5h8l2 2h10v13H2zM2 10h20',
  Report: 'M5 2h10l4 4v16H5zM14 2v5h5M9 11h6m-6 4h6m-6 4h3',
  settings: 'M4 6h8m4 0h4M4 12h3m4 0h9M4 18h9m4 0h3M12 4h4v4h-4zM7 10h4v4H7zM13 16h4v4h-4z',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6l-6 6',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  close: 'M5 5l14 14M5 19 19 5',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  squad:
    'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 21v-2a7 5 0 0 1 14 0v2M18 5a4 4 0 0 1 0 7m1 2q4 1 4 6M6 5a4 4 0 0 0 0 7m-1 2q-4 1-4 6',
  target: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 1v6m0 10v6M1 12h6m10 0h6M11 12h2',
  signal: 'M3 21v-4h2v4zM9 21v-9h2v9zM15 21V7h2v14zM21 21V3h2v18z',
  check: 'M3 12l6 6L21 5',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13M9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  link: 'M9 9l4-4q6-6 9 1 1 3-5 8m-2 1-4 4q-6 6-9-1-1-3 5-8m1 6 8-8',
  radio:
    'M12 12l-5 10m5-10 5 10m-7-11a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 6q-5 5 0 10m10-10q5 5 0 10M4 3q-7 8 0 16M20 3q7 8 0 16',
  search: 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6',
}
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d={paths[name]} />
    </svg>
  )
}
export const art = (id: string) => '/art/' + id + '.webp'
export const num = (n: number) => String(n).padStart(2, '0')
export function Face({ who, mood = false, index = 0 }: { who: Speaker; mood?: boolean; index?: number }) {
  const n = agents.indexOf(who as Agent)
  return (
    <img
      className="face"
      alt=""
      src={
        who === 'Control'
          ? '/sigil.svg'
          : art(who === 'Operator 16' ? 'desk' : 'p' + (n < 0 ? 6 + index : n + (mood ? 3 : 0)))
      }
    />
  )
}
export function Atmosphere({ scene, level }: { scene: string; level: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = ref.current!.getContext('2d')
    if (!ctx) return
    let tick = 0
    const id = setInterval(() => {
      if (document.hidden || matchMedia('(orientation: portrait)').matches) return
      tick++
      ctx.clearRect(0, 0, 544, 306)
      for (let i = 0; i < 45 + level * 35; i++) {
        const x = (i * 191 + Math.sin(tick * 0.023 + i) * 8 + 544) % 544 | 0
        const y = (i * 77 + 306 - ((tick * (0.18 + (i % 4) * 0.1)) % 306)) % 306 | 0
        ctx.fillStyle = 'rgba(255,237,169,' + (0.35 + 0.33 * Math.sin(i + tick * 0.06)) + ')'
        if (scene !== 'hall' || x > 260) ctx.fillRect(x, y, i % 4 ? 1 : 2, 1)
        if (scene === 'wall' || scene === 'street' || (scene === 'hall' && x < 102 && y < 142)) {
          ctx.fillStyle = '#a6ebff40'
          ctx.fillRect(x, (i * 47 + tick * 7) % (scene === 'hall' ? 140 : 306), 1, 6)
        }
      }
      ctx.fillStyle = '#c2faff0a'
      ctx.fillRect(0, tick % 320, 544, 3)
      if (level && tick % (100 - level * 20) < 3) {
        ctx.fillStyle = '#b394ff35'
        for (let i = 0; i < level * 4; i++)
          ctx.fillRect((i * 37) % 80, (tick * 97 + i * 31) % 306, 420 + i * 13, 1 + (i % 3))
      }
    }, 55)
    return () => clearInterval(id)
  }, [scene, level])
  return <canvas ref={ref} width="544" height="306" aria-hidden />
}
