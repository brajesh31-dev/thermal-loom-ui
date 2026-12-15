# Contributing to Thermal Loom UI

## Choose the right layer
For calculation changes, start with the exported pure helper and a boundary test. Keep readings immutable at the API boundary. If a visual change needs the selected value, render it from the accepted state; never decide the value from CSS or a timer. A brush preview may change the plot, but must not update the committed summary or emit a commit until release.

For artwork or timing changes, edit the SVG in the component that owns it. Keep scene-specific contours inside the component's shadow root. Art must work with the control's exact state and look different for each instrument; avoid decoration that could be mistaken for a measurement, threshold, or sample marker. No external images/fonts/scripts. New assets should be original or isolated with a documented compatible license.

## Reproduce and verify
1. Serve the checkout and open the exact standalone route, then check the root gallery mounts the same instrument.
2. Use the keyboard: check native fields, visible focus, meaningful status and validation. Verify Escape during a graph draft.
3. At a mobile width, confirm vertical scrolling works and a horizontal brush change does not commit early. Verify touch cancellation separately.
4. Toggle reduced motion and verify identical interaction outcomes.
5. Run the model, browser and offline package checks documented in the README. Build to `dist/` and run the browser suite against it too.

Keep commits scoped, ideally one real source or documentation file per commit. Report the version or source revision used for any reproduction, whether it was the standalone or gallery route, and your input method. Do not include private real sensor readings in a report.
