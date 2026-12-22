import { fill, sideways, waive, type Fit } from '../app/screen'
import { art, Logo } from '../render/Art'

// Stands in front of the game until the screen suits it.
export function Gate({ need, begun }: { need: Fit; begun: boolean }) {
  return <div className="gate" role="dialog" aria-label="Screen setup">
    <Logo />
    {need === 'ask' ? <>
      <p>{begun ? 'The shop’s waiting. Your page is just as you left it.' : 'Best played full screen, with your phone on its side.'}</p>
      <button className="gate-go" onClick={() => void fill()}>{begun ? 'Back to full screen' : 'Play full screen'}</button>
    </> : need === 'install' ? <>
      <p>To play full screen on this device, add Skydrifters to your Home Screen.</p>
      <ol>
        <li><b>1</b><span>Tap <strong>Share</strong> in your browser. It may be under the ••• button.</span></li>
        <li><b>2</b><span>Choose <strong>Add to Home Screen</strong>.</span></li>
        <li><b>3</b><span>Open Skydrifters from its new icon.</span></li>
      </ol>
      <button className="gate-skip" onClick={waive}>Play in the browser instead</button>
    </> : !sideways() && <div className="turn"><img src={art('items/compass')} alt="" /><p>Turn your screen sideways</p></div>}
  </div>
}
