import { createRoot } from 'react-dom/client'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './styles/main.css'
import { Run } from './components/Run'
createRoot(document.getElementById('root')!).render(<Run />)
// The game works without it. Some browsers refuse workers in private windows.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
