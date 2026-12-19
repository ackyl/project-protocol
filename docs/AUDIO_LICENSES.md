# Project Protocol — Audio licenses

## Current sources

**Music: Drum and Bass** by **bertsz**. The creator lists this individual upload under CC0 1.0 Universal. [OpenGameArt listing](https://opengameart.org/content/drum-and-bass) · [Original ld47.wav](https://opengameart.org/sites/default/files/ld47.wav) · [CC0 dedication](https://creativecommons.org/publicdomain/zero/1.0/)

The bundled file is `public/drive.mp3`. The 96-second stereo source was encoded at 192 kbps with a 2 ms fade-in and a 6 ms fade-out to soften the loop seam. Signal Run loops the decoded Web Audio buffer, suspends playback in portrait or when paused, and offers mute through the keyboard. It reads the stored music and effects levels.

The other candidates evaluated were [Chase by Adiutorium](https://opengameart.org/content/chase-2) and the DarkDnB material from [Royalty Free Game Music Loops by Pudgyplatypus](https://opengameart.org/content/royalty-free-game-music-loops). The selected recording supplies both a sustained breakbeat and melodic variation across a short run.

**Effects.** The game synthesizes its own effects in [fling/audio.ts](../src/fling/audio.ts) with oscillators, envelopes and filtered noise. Transfer and impact cues pan by position, a siren rises when a patrol is close, and a compressor limits the final mix.

## Adding licensed audio

Record the source, author, license version, attribution and bundled filename for any audio added to the game. Bundle files locally under `public/` and preserve the separate gains and mute behavior.
