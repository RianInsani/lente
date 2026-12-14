# Lente

A slow downhill skiing game with two art styles, two cameras, classical piano, and 32 astronomy notes. Open the Pages link on your phone and start a descent.

- On Android Chrome, open the browser menu and choose **Install app** or **Add to Home screen**.
- On iPhone Safari, open **Share**, choose **Add to Home Screen**, and enable **Open as Web App** if shown.
- After the first successful online load and offline cache startup, the installed game can run offline.
- On desktop, use the arrow keys or A/D to steer, Space to jump, and Esc or P for the menu. On a phone, use the on-screen controls. Rotate to portrait to play.

## Publishing

This site is static. GitHub Pages can serve the root of the main branch. The app manifest and service worker use relative paths so they also work under a project URL such as /lente/.

The game can be opened as a standalone local HTML file. App installation and the offline cache for the hosted site require HTTPS or localhost. When updating the website, update the cache version in sw.js when a cached asset changes.

## Media credits

- Erik Satie, *Gymnopédie No. 1*, performed by Robin Alciatore. [Wikimedia Commons / Musopen](https://commons.wikimedia.org/wiki/File:Erik_Satie_-_gymnopedies_-_la_1_ere._lent_et_douloureux.ogg) marks the recording as public domain.
- Claude Debussy, *Clair de lune*, performed by Laurens Goedhart. [Recording source](https://commons.wikimedia.org/wiki/File:Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.ogg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The game embeds an encoded copy and loops playback.
- Vincent van Gogh, *The Starry Night* (1889). [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:VanGogh-starry_night.jpg), public domain. Cropped and color graded in the game.
- Astronomy references appear under **Menu → Credits → Star Notes and sources**.
