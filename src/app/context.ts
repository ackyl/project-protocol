import { createContext, useContext } from 'react'
import type { State, Action } from '../game/engine'
import type { Incident } from '../game/model'
import type { Cue } from '../audio/sound'
export const tabs = ['Operations', 'Evidence', 'Comms', 'Archive', 'Report'] as const
export type Tab = (typeof tabs)[number]
export type Popup =
  | { kind: 'settings' | 'retry' | 'reset' | 'guide' | 'end' | 'chapter' | 'footage' }
  | { kind: 'agent'; n: number }
  | { kind: 'clue'; id: string }
  | { kind: 'send' | 'result'; i: number; j: number }
type Props = {
  s: State
  c: Incident
  dispatch: (action: Action, cue?: Cue) => void
  open: (popup: Popup | null) => void
  go: (tab: Tab) => void
  select: (ids: string[]) => void
  selection: string[]
}
export const Context = createContext<Props>(null!)
export const useOps = () => useContext(Context)
