# Thermal Loom UI
An etched-copper temperature reading room: radiant ceramic shutters disclose a sample interval; balanced lacquered thermometers show a signed difference; three lantern windows rehearse a threshold policy. The components are passive visualizations, not thermostats or alarms.

## Table of contents
- [Try it](#try-it)
- [Use the instruments](#use-the-instruments)
- [Check and build](#check-and-build)
- [Project files](#project-files)

## Try it
Serve the checkout from a local static server (for example `python3 -m http.server 4173`) and open `http://localhost:4173`. Each control runs on the main gallery and in a standalone relative route that imports only one component.

## Use the instruments
Copy the browser module from its directory and load it with `<script type="module">`, or use the umbrella entry when more than one control is needed. Packages in this checkout are locally packable; the package names below do not imply that any registry publication exists.

| Instrument | Standalone module | Local package name |
| --- | --- | --- |
| [Sample Aperture](aperture-sampler/) | [API](aperture-sampler/README.md) | `@brajesh31-dev/thermal-loom-ui-aperture-sampler` |
| [Gradient Comparator](gradient-comparator/) | [API](gradient-comparator/README.md) | `@brajesh31-dev/thermal-loom-ui-gradient-comparator` |
| [Band Preview](band-preview/) | [API](band-preview/README.md) | `@brajesh31-dev/thermal-loom-ui-band-preview` |

```html
<thermal-aperture-sampler id="log"></thermal-aperture-sampler>
<script type="module">
  import './aperture-sampler/aperture-sampler.js';
  const log = document.querySelector('#log');
  log.samples = [18.2, 18.9, 19.4, 21.1];
  log.window = { start: 1, end: 3, resolution: 2 };
  log.addEventListener('thermal-window', e => console.log(e.detail.statistics));
</script>
```

## Check and build
Run `npm test`, `npm run test:packages` (packs and installs four tarballs offline), and `CHROME_PATH=/path/to/chromium npm run test:browser` with Chromium available. `npm run build` writes the static Pages-compatible `dist/` with an exact source stamp. Set `SITE_ROOT=dist` to run the same browser checks against that output.

## Project files
[Architecture and flowchart](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Asset notice](NOTICE.md) · [MIT license](LICENSE).
