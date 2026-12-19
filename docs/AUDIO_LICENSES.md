# Project Protocol — Audio licenses

## Current sources

**Music: Drum and Bass** by **bertsz**. The creator lists this individual upload under CC0 1.0 Universal. [OpenGameArt listing](https://opengameart.org/content/drum-and-bass) · [Original ld47.wav](https://opengameart.org/sites/default/files/ld47.wav) · [CC0 dedication](https://creativecommons.org/publicdomain/zero/1.0/)

The bundled file is `public/drive.mp3`. The 96-second stereo source was encoded at 192 kbps with a 2 ms fade-in and a 6 ms fade-out to soften the loop seam. The Web Audio buffer loops at its decoded bounds. The arrangement fits a 160 BPM pulse. Overclock opens a filter and adds synthesized percussion in three steps at 25, 50 and 75. Finales add a kick and a backbeat, and filtered noise rises into each exit. These layers are scheduled in sixteenths from the start of the loop, which holds exactly 256 beats. Losing a body muffles the music. Explosions duck it.

The other candidates evaluated were [Chase by Adiutorium](https://opengameart.org/content/chase-2) and the DarkDnB material from [Royalty Free Game Music Loops by Pudgyplatypus](https://opengameart.org/content/royalty-free-game-music-loops). The selected recording supplies both a sustained breakbeat and melodic variation across a short run.

**Effects.** The game synthesizes its own effects in [sound.ts](../src/audio/sound.ts) with oscillators, envelopes and filtered noise. No third-party effect samples are bundled. Effects are panned by position, payback notes climb with the streak, and a compressor limits the final mix.

## Adding licensed audio

Record the source, author, license version, attribution and bundled filename for any audio added to the game. Bundle files locally under `public/`, keep the separate music and effect gains, and keep the mute and volume settings working for new material.
