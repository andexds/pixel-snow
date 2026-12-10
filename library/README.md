# Pixel Snow

[![Pixel snow falling into the letters of “Pixel Snow”](https://pixelsnow.anashk.in/site/media/pixel-snow.gif)](https://pixelsnow.anashk.in/)

Pixel snow for websites. Flakes fall, shatter into pixels on the elements you mark and settle into piles. One small JavaScript module with no dependencies and no build step.

**[Live demo and configurator →](https://pixelsnow.anashk.in/)**

```sh
npm install pixel-snow
```

```js
import { mountPixelSnow } from 'pixel-snow';

mountPixelSnow();
```

Or copy `pixel-snow.js` to your site and load it as a module:

```html
<div data-snow-obstacle>Snow shatters and settles here.</div>
<div>Flakes fly past this one.</div>

<script type="module">
  import { mountPixelSnow } from './pixel-snow.js';

  const snow = mountPixelSnow({
    cellSize: 2,
    scroll: 'page',
    mobile: 'simple',
    storm: 0.3,
    density: 1,
    meltInterval: 4000,
    maxSettled: 8000,
  });

  // snow.pause();
  // snow.resume();
  // snow.configure({ storm: 1, density: 1.5, meltInterval: 3000, maxSettled: 5000 });
  // snow.destroy(); // Removes the layer and its event listeners.
</script>
```

The snow layer is fixed over the page and lets the pointer through: buttons, links, text selection and scrolling all work underneath it. The animation is decorative and hidden from assistive technology. It stops in a hidden tab and when the system asks for reduced motion.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `cellSize` | `2` | Size of one pixel cell in CSS px, an integer from 1 to 12. A whole flake is 13 cells wide and 15 tall. |
| `scroll` | `'fixed'` | `'fixed'` keeps the snow in viewport coordinates; obstacles still follow the page. With `'page'`, scrolling down lifts parts of the floor pile to different heights as you scroll. Some cells stay on the floor, the rest fall at different speeds and drift to different sides. |
| `mobile` | `'simple'` | Behaviour on touch screens. `'simple'` keeps the snow on the screen and ignores obstacles, so it only piles on the floor: phones scroll and resize their toolbars in ways a page layer can't follow smoothly. `'full'` uses every option as on desktop. |
| `storm` | `0.3` | Weather from `0` to `1`. At `0` it is calm: snow falls slowly (40 px/s) from the top with a light sway. Higher values fall faster (up to 400 px/s) and spawn more often. Above `0.3` a gusty wind picks up and turns. At `1` it is a blizzard: snow comes from the top, the left and the right, and blows in past the window edges. Can be changed live with `configure`. |
| `density` | `1` | How often flakes appear, from `0` to `4`. `0` stops new flakes. |
| `meltInterval` | `4000` | How often the bottom layer of every pile melts, in milliseconds, from 500 to 60 000. `0` turns melting off. |
| `maxSettled` | `8000` | Maximum settled cells on the floor and on obstacles together, from 0 to 24 000. Above it, or above 30% of the screen area, the extra cells are cleared from the bottom. When a heap on the floor reaches 30% of the screen height, the whole floor pile sinks from below and keeps its shape. `0` keeps the snowfall without piles. |
| `maxFlakes` | `48` | Upper limit of whole flakes in the air, from 1 to 96. |
| `zIndex` | `1000` | Stacking order of the decorative layer. |
| `selector` | `'[data-snow-obstacle]'` | CSS selector for obstacles. The element's visible bounding box is used. |

Any number of obstacles is supported. When a marked element moves, appears or disappears, the snow picks up the change. Nested scrolling moves the obstacles, and `'page'` mode shifts the snow when the whole page scrolls. Resizing the window rebuilds the grid.

## Performance

Snow buried in a pile falls asleep: it is no longer simulated and is drawn from a baked image that only repaints where something changed. A heavy scene with blizzard settings and 24 000 settled cells takes about 2.5 ms of simulation per frame.

## Types

TypeScript types are included.

## License

MIT © [Andrey Anashkin](https://anashk.in/)
