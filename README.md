# Pixel Snow

[![Pixel snow falling into the letters of “Pixel Snow”](site/media/pixel-snow.gif)](https://pixelsnow.anashk.in/)

Pixel snow for websites. Flakes fall, shatter into pixels on the elements you mark and settle into piles. One small JavaScript module with no dependencies and no build step, with a weather control from calm to blizzard.

**[Live demo and configurator →](https://pixelsnow.anashk.in/)** · [npm](https://www.npmjs.com/package/pixel-snow) · [Документация на русском](library/docs/README.ru.md)

## Quick start

```sh
npm install pixel-snow
```

```js
import { mountPixelSnow } from 'pixel-snow';

const snow = mountPixelSnow({ storm: 0.3, scroll: 'page' });
```

Mark the elements snow should land on:

```html
<header data-snow-obstacle>Snow shatters and settles here.</header>
```

Or skip npm: copy [`library/pixel-snow.js`](library/pixel-snow.js) to your site and load it with `<script type="module">`.

Full API, all options and performance notes are in the **[library README](library/README.md)**.

## Features

- **Obstacles from the DOM.** Any element matching `[data-snow-obstacle]` catches snow; moves, resizes and scrolling are tracked.
- **Piles that melt.** Snow settles on obstacles and the floor, melts layer by layer and is capped so it never covers the page.
- **Weather in one number.** `storm` goes from a slow calm fall (`0`) to a gusty blizzard from three sides (`1`), and can change live.
- **Polite by default.** The layer lets the pointer through, is hidden from assistive technology, pauses in hidden tabs and respects `prefers-reduced-motion`.
- **Fast.** Buried snow sleeps and is drawn from a cached image; a full blizzard with 24 000 settled cells costs about 2.5 ms per frame.
- **Tiny and typed.** One ES module, zero dependencies, TypeScript declarations included.

## Repository layout

| Path | What it is |
| --- | --- |
| [`library/`](library) | The npm package: `pixel-snow.js`, types, README, a standalone demo page |
| [`index.html`](index.html), [`site/`](site), [`assets/`](assets) | The demo site and configurator at [pixelsnow.anashk.in](https://pixelsnow.anashk.in/) |
| [`build-site.sh`](build-site.sh) | Collects the site into `dist/` for hosting |
| [`shots/`](shots) | Scenes and a renderer for promo videos |

## Run locally

No build step is needed. Serve the folder with any static server and open it:

```sh
python3 -m http.server 4174
# http://localhost:4174/
```

## License

Code: [MIT](LICENSE) © [Andrey Anashkin](https://anashk.in/).
The TikTok Sans font in `assets/` is under the [SIL Open Font License](assets/fonts/OFL.txt).
