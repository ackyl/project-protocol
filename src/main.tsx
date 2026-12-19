import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import '@fontsource/barlow-condensed/latin-900-italic.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './styles/main.css'
import { App } from './components/App'
import { Highway } from './chase/Highway'
// `#highway` opens the highway chase prototype instead of the main game.
const root = createRoot(document.getElementById('root')!)
const pick = () => root.render(location.hash === '#highway' ? <Highway key="highway" /> : <App key="app" />)
window.addEventListener('hashchange', pick)
pick()
// The game works without it. Some browsers refuse workers in private windows.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
